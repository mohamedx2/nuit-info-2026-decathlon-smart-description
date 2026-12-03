import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import {
  AdaptedContentSchema,
  SYSTEM_PROMPT,
  adaptContent,
  buildUserPrompt,
  findJargon,
  isExpertiseLevel,
  type AdaptContentResponse,
} from '@smart/ai-content';
import { getProductById } from '@smart/product-data';

export const DEFAULT_MODEL = 'claude-opus-5-5';

export interface AdaptHandlerOptions {
  /** Injected for tests; defaults to `new Anthropic()` when an API key is configured. */
  client?: Pick<Anthropic, 'beta'>;
  /** Defaults to process.env.ANTHROPIC_API_KEY presence. */
  llmEnabled?: boolean;
  model?: string;
  log?: (message: string) => void;
}

export interface HandlerResult {
  status: number;
  body: AdaptContentResponse | { error: string };
}

/** Framework-agnostic handler for POST /api/ai/adapt (Express app and Vercel function share it). */
export async function handleAdaptRequest(
  body: unknown,
  options: AdaptHandlerOptions = {},
): Promise<HandlerResult> {
  const { productId, level, intent } = (body ?? {}) as Record<string, unknown>;
  if (typeof productId !== 'string' || !isExpertiseLevel(level)) {
    return {
      status: 400,
      body: {
        error:
          'Expected { productId: string, level: "beginner" | "intermediate" | "expert" }',
      },
    };
  }
  const product = getProductById(productId);
  if (!product) return { status: 404, body: { error: 'Product not found' } };

  const safeIntent =
    typeof intent === 'string' && intent.trim()
      ? intent.trim().slice(0, 300)
      : undefined;
  const fallback = adaptContent(product, level, safeIntent);
  const llmEnabled =
    options.llmEnabled ?? Boolean(process.env['ANTHROPIC_API_KEY']);
  if (!llmEnabled && !options.client) return { status: 200, body: fallback };

  try {
    const client = options.client ?? new Anthropic();
    const response = await client.beta.messages.parse({
      model: options.model ?? process.env['LLM_MODEL'] ?? DEFAULT_MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: {
        effort: 'low',
        format: betaZodOutputFormat(AdaptedContentSchema),
      },
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        { role: 'user', content: buildUserPrompt(product, level, safeIntent) },
      ],
    });

    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      options.log?.(
        `ai/adapt: no usable output (stop_reason=${response.stop_reason}), using rules`,
      );
      return { status: 200, body: fallback };
    }
    const content = response.parsed_output;
    return {
      status: 200,
      body: {
        ...content,
        productId: product.id,
        level,
        glossary:
          level === 'expert'
            ? []
            : findJargon([content.summary, ...content.highlights]),
        source: 'llm',
      },
    };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError)
      options.log?.('ai/adapt: rate limited, using rules');
    else if (error instanceof Anthropic.AuthenticationError)
      options.log?.('ai/adapt: invalid API key, using rules');
    else if (error instanceof Anthropic.APIError)
      options.log?.(`ai/adapt: API error ${error.status}, using rules`);
    else options.log?.(`ai/adapt: ${(error as Error).message}, using rules`);
    return { status: 200, body: fallback };
  }
}
