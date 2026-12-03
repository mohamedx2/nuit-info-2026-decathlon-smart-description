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
