import express, { type Express } from 'express';
import { PRODUCTS, getProductById, type Product } from '@smart/product-data';
import {
  adaptProductDeterministically,
  buildSystemPrompt,
  buildUserPrompt,
  isExpertiseLevel,
  parseLlmAdaptation,
  type AdaptContentRequest,
  type AdaptContentResponse,
  type ExpertiseLevel,
} from '@smart/ai-content';

export interface LlmConfig {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

function readLlmConfig(override?: LlmConfig): Required<
  Pick<LlmConfig, 'model' | 'baseUrl' | 'fetchImpl'>
> & {
  apiKey?: string;
} {
  return {
    apiKey: (override?.apiKey ?? process.env.LLM_API_KEY)?.trim() || undefined,
    model: (override?.model ?? process.env.LLM_MODEL)?.trim() || 'gpt-4o-mini',
    baseUrl:
      (override?.baseUrl ?? process.env.LLM_API_BASE_URL)?.trim() ||
      'https://api.openai.com/v1/chat/completions',
    fetchImpl: override?.fetchImpl ?? fetch,
  };
}

async function requestLlmAdaptation(
  product: Product,
  level: ExpertiseLevel,
  intent: string | undefined,
  config: LlmConfig | undefined,
): Promise<AdaptContentResponse> {
  const { apiKey, model, baseUrl, fetchImpl } = readLlmConfig(config);
  if (!apiKey) {
    return adaptProductDeterministically(product, level, intent);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetchImpl(baseUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: buildSystemPrompt(level) },
          { role: 'user', content: buildUserPrompt(product, level, intent) },
        ],
      }),
    });

    if (!res.ok) {
      return adaptProductDeterministically(product, level, intent);
    }

    const payload = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return adaptProductDeterministically(product, level, intent);
    }

    return parseLlmAdaptation(content, product, level, intent);
  } catch {
    return adaptProductDeterministically(product, level, intent);
  } finally {
    clearTimeout(timer);
  }
}

export function createApp(llmConfig?: LlmConfig): Express {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (_req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    const { apiKey } = readLlmConfig(llmConfig);
    res.json({ status: 'ok', aiEnabled: Boolean(apiKey) });
  });

  app.get('/api/products', (_req, res) => {
    res.json(
      PRODUCTS.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        profile: p.profile,
        nature: p.nature,
        price: p.price,
        rating: p.rating,
        catchline: p.catchline,
        image: p.images[0],
      })),
    );
  });

  app.get('/api/products/:id', (req, res) => {
    const product = getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json(product);
  });

  app.post('/api/ai/adapt', async (req, res) => {
    const body = (req.body ?? {}) as Partial<AdaptContentRequest>;
    if (typeof body.productId !== 'string' || !body.productId.trim()) {
      return res.status(400).json({ error: 'productId is required' });
    }
    if (!isExpertiseLevel(body.level)) {
      return res.status(400).json({
        error: 'level must be one of: beginner, intermediate, expert',
      });
    }

    const product = getProductById(body.productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const intent =
      typeof body.intent === 'string' ? body.intent.slice(0, 160) : undefined;
    const response = await requestLlmAdaptation(
      product,
      body.level,
      intent,
      llmConfig,
    );
    return res.json(response);
  });

  return app;
}
