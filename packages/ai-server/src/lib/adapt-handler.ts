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
  type AdaptedContent,
} from '@smart/ai-content';
import { getProductById } from '@smart/product-data';
import { callOpenRouter } from './openrouter.ts';

export const DEFAULT_MODEL = 'claude-opus-5-5';

export type LlmProvider = 'openrouter' | 'anthropic' | 'none';

export interface AdaptHandlerOptions {
  /** Defaults from env: OPENROUTER_API_KEY → openrouter, else ANTHROPIC_API_KEY → anthropic, else none. */
  provider?: LlmProvider;
  /** Injected for tests (Anthropic path). */
  client?: Pick<Anthropic, 'beta'>;
  /** Injected for tests (OpenRouter path). */
  fetchImpl?: typeof fetch;
  /** @deprecated use `provider: 'none'`. */
  llmEnabled?: boolean;
  model?: string;
  log?: (message: string) => void;
}

export interface HandlerResult {
  status: number;
  body: AdaptContentResponse | { error: string };
}

export function resolveProvider(
  env: Record<string, string | undefined> = process.env,
): LlmProvider {
  if (env['OPENROUTER_API_KEY']) return 'openrouter';
  if (env['ANTHROPIC_API_KEY']) return 'anthropic';
  return 'none';
}

async function callAnthropic(
  client: Pick<Anthropic, 'beta'>,
  model: string,
  user: string,
  log?: (m: string) => void,
): Promise<AdaptedContent | null> {
  const response = await client.beta.messages.parse({
    model,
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
    messages: [{ role: 'user', content: user }],
  });
  if (response.stop_reason === 'refusal' || !response.parsed_output) {
    log?.(`ai/adapt: no usable output (stop_reason=${response.stop_reason})`);
    return null;
  }
  return response.parsed_output;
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
  const provider =
    options.provider ??
    (options.client
      ? 'anthropic'
      : options.llmEnabled === false
        ? 'none'
        : resolveProvider());
  if (provider === 'none') return { status: 200, body: fallback };

  const user = buildUserPrompt(product, level, safeIntent);
  const modelOverride =
    (options.model ?? process.env['LLM_MODEL'])?.trim() || undefined;
  try {
    let content: AdaptedContent | null = null;
    if (provider === 'openrouter') {
      const result = await callOpenRouter({
        apiKey: process.env['OPENROUTER_API_KEY'] ?? '',
        model: modelOverride,
        system: SYSTEM_PROMPT,
        user,
        fetchImpl: options.fetchImpl,
      });
      content = result?.content ?? null;
      if (!content)
        options.log?.('ai/adapt: OpenRouter answer missing or off-schema');
    } else {
      content = await callAnthropic(
        options.client ?? new Anthropic(),
        modelOverride ?? DEFAULT_MODEL,
        user,
        options.log,
      );
    }
    if (!content) return { status: 200, body: fallback };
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
