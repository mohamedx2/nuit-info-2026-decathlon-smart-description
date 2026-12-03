import request from 'supertest';
import { createApp } from './app.ts';

describe('@smart/api', () => {
  it('exposes health and product catalog endpoints', async () => {
    const app = createApp({ apiKey: '' });

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: 'ok', aiEnabled: false });

    const list = await request(app).get('/api/products');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(2);
    expect(list.body[0]).toHaveProperty('profile');

    const bike = await request(app).get('/api/products/342976');
    expect(bike.status).toBe(200);
    expect(bike.body.profile).toBe('technical');

    const missing = await request(app).get('/api/products/unknown');
    expect(missing.status).toBe(404);
  });

  it('validates /api/ai/adapt requests and falls back cleanly without API key', async () => {
    const app = createApp({ apiKey: '' });

    const bad = await request(app)
      .post('/api/ai/adapt')
      .send({ productId: '342976', level: 'invalid' });
    expect(bad.status).toBe(400);

    const res = await request(app).post('/api/ai/adapt').send({
      productId: '342976',
      level: 'beginner',
      intent: 'première rando gravel',
    });
    expect(res.status).toBe(200);
    expect(res.body.source).toBe('fallback');
    expect(res.body.summary).toContain('première rando gravel');
  });

  it('uses LLM provider when configured and falls back if upstream errors', async () => {
    const okFetch = (async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  headline: 'Gravel sur-mesure',
                  summary: 'Résumé généré par IA',
                  highlights: ['Cadre alu léger', 'Transmission 1x12'],
                }),
              },
            },
          ],
        }),
        { status: 200 },
      )) as unknown as typeof fetch;

    const appWithLlm = createApp({
      apiKey: 'test-secret',
      fetchImpl: okFetch,
    });

    const health = await request(appWithLlm).get('/api/health');
    expect(health.body.aiEnabled).toBe(true);

    const adapted = await request(appWithLlm)
      .post('/api/ai/adapt')
      .send({ productId: '342976', level: 'expert' });
    expect(adapted.status).toBe(200);
    expect(adapted.body.source).toBe('llm');
    expect(adapted.body.headline).toBe('Gravel sur-mesure');

    const failingFetch = (async () =>
      new Response('upstream error', {
        status: 502,
      })) as unknown as typeof fetch;

    const appFallback = createApp({
      apiKey: 'test-secret',
      fetchImpl: failingFetch,
    });
    const degraded = await request(appFallback)
      .post('/api/ai/adapt')
      .send({ productId: '300219', level: 'intermediate' });
    expect(degraded.status).toBe(200);
    expect(degraded.body.source).toBe('fallback');
  });
});
