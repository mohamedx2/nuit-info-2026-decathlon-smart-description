import { z } from 'zod';
import { AdaptedContentSchema, type AdaptedContent } from '@smart/ai-content';

/** OpenRouter's router over its free models (structured outputs supported). Override with LLM_MODEL. */
export const OPENROUTER_DEFAULT_MODEL = 'openrouter/free';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface OpenRouterCallOptions {
  apiKey: string;
  model?: string;
  system: string;
  user: string;
  /** Injected for tests. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const JSON_SCHEMA = z.toJSONSchema(AdaptedContentSchema);

/** Strips ```json fences some free models add despite response_format. */
function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return JSON.parse((fenced ? fenced[1] : text).trim());
}

/**
 * Calls OpenRouter's OpenAI-compatible chat completions API with a JSON-schema response format.
 * Returns null when the answer is missing or does not match the schema (caller falls back to rules).
 */
export async function callOpenRouter(
  options: OpenRouterCallOptions,
): Promise<{ content: AdaptedContent; model: string } | null> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const res = await fetchImpl(OPENROUTER_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(options.timeoutMs ?? 25_000),
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Smart Description',
    },
    body: JSON.stringify({
      model: options.model ?? OPENROUTER_DEFAULT_MODEL,
      messages: [
        { role: 'system', content: options.system },
        { role: 'user', content: options.user },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'adapted_content',
          strict: true,
          schema: JSON_SCHEMA,
        },
      },
      max_tokens: 2000,
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
  const data = (await res.json()) as {
    model?: string;
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;
  try {
    const parsed = AdaptedContentSchema.safeParse(extractJson(text));
    return parsed.success
      ? {
          content: parsed.data,
          model: data.model ?? options.model ?? OPENROUTER_DEFAULT_MODEL,
        }
      : null;
  } catch {
    return null;
  }
}
