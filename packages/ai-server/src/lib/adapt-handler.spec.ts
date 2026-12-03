import { GRAVEL_BIKE_ID } from '@smart/product-data';
import {
  handleAdaptRequest,
  type AdaptHandlerOptions,
} from './adapt-handler.ts';

type FakeClient = NonNullable<AdaptHandlerOptions['client']>;
const fakeClient = (parse: (...args: unknown[]) => Promise<unknown>) =>
  ({ beta: { messages: { parse } } }) as unknown as FakeClient;

describe('handleAdaptRequest', () => {
  it('rejects invalid bodies', async () => {
    expect(
      (
        await handleAdaptRequest(
          { productId: GRAVEL_BIKE_ID, level: 'pro' },
          { llmEnabled: false },
        )
      ).status,
    ).toBe(400);
  });

  it('404s on unknown products', async () => {
    expect(
      (
        await handleAdaptRequest(
          { productId: 'nope', level: 'expert' },
          { llmEnabled: false },
        )
      ).status,
    ).toBe(404);
  });

  it('uses the rules engine without an API key', async () => {
    const res = await handleAdaptRequest(
      { productId: GRAVEL_BIKE_ID, level: 'beginner' },
      { llmEnabled: false },
    );
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ source: 'rules', level: 'beginner' });
  });

  it('returns LLM content with model, fallbacks and structured output set', async () => {
    const parse = vi.fn().mockResolvedValue({
      stop_reason: 'end_turn',
      parsed_output: {
        headline: 'H',
        summary: 'Transmission 1x12',
        highlights: ['a'],
        advice: ['b'],
      },
    });
    const res = await handleAdaptRequest(
      { productId: GRAVEL_BIKE_ID, level: 'beginner', intent: 'bikepacking' },
      { client: fakeClient(parse) },
    );
    expect(res.body).toMatchObject({ source: 'llm', headline: 'H' });
    expect(
      (res.body as { glossary: { term: string }[] }).glossary.map(
        (g) => g.term,
      ),
    ).toContain('1x12');
    const params = parse.mock.calls[0][0] as Record<string, unknown>;
    expect(params).toMatchObject({
      model: 'claude-opus-5-5',
      fallbacks: 'default',
      betas: ['server-side-fallback-2026-07-01'],
    });
  });

  it('falls back to rules on refusal or error', async () => {
    const refused = fakeClient(
      vi
        .fn()
        .mockResolvedValue({ stop_reason: 'refusal', parsed_output: null }),
    );
    expect(
      (
        await handleAdaptRequest(
          { productId: GRAVEL_BIKE_ID, level: 'expert' },
          { client: refused },
        )
      ).body,
    ).toMatchObject({ source: 'rules' });
    const failing = fakeClient(
      vi.fn().mockRejectedValue(new Error('network down')),
    );
    expect(
      (
        await handleAdaptRequest(
          { productId: GRAVEL_BIKE_ID, level: 'expert' },
          { client: failing },
        )
      ).body,
    ).toMatchObject({ source: 'rules' });
  });
});

describe('OpenRouter provider', () => {
  const okResponse = (content: string) =>
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        model: 'some/free-model',
        choices: [{ message: { content } }],
      }),
    });

  it('picks OpenRouter when OPENROUTER_API_KEY is set', async () => {
    const { resolveProvider } = await import('./adapt-handler.ts');
    expect(
      resolveProvider({ OPENROUTER_API_KEY: 'x', ANTHROPIC_API_KEY: 'y' }),
    ).toBe('openrouter');
    expect(resolveProvider({ ANTHROPIC_API_KEY: 'y' })).toBe('anthropic');
    expect(resolveProvider({})).toBe('none');
  });

  it('sends the free router model with a JSON schema and returns LLM content', async () => {
    const fetchImpl = okResponse(
      '```json\n{"headline":"H","summary":"S","highlights":["a"],"advice":[]}\n```',
    );
    const res = await handleAdaptRequest(
      { productId: GRAVEL_BIKE_ID, level: 'expert' },
      { provider: 'openrouter', fetchImpl },
    );
    expect(res.body).toMatchObject({ source: 'llm', headline: 'H' });
    const body = JSON.parse(
      (fetchImpl.mock.calls[0][1] as { body: string }).body,
    );
    expect(body.model).toBe('openrouter/free');
    expect(body.response_format.type).toBe('json_schema');
  });

  it('falls back to rules on off-schema answers or HTTP errors', async () => {
    const bad = okResponse('{"oops":true}');
    expect(
      (
        await handleAdaptRequest(
          { productId: GRAVEL_BIKE_ID, level: 'expert' },
          { provider: 'openrouter', fetchImpl: bad },
        )
      ).body,
    ).toMatchObject({ source: 'rules' });
    const failing = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    expect(
      (
        await handleAdaptRequest(
          { productId: GRAVEL_BIKE_ID, level: 'expert' },
          { provider: 'openrouter', fetchImpl: failing },
        )
      ).body,
    ).toMatchObject({ source: 'rules' });
  });
});
