#!/usr/bin/env node
// @nx-target-name: serve
import express from 'express';
import { PRODUCTS, getProductById } from '@smart/product-data';
import type {
  AdaptContentRequest,
  AdaptContentResponse,
} from '@smart/ai-content';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/products', (_req, res) => {
  res.json(PRODUCTS.map(({ id, name, profile }) => ({ id, name, profile })));
});

app.get('/api/products/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  return res.json(product);
});

/**
 * Level 4 entry point. Today: deterministic fallback.
 * TODO: call the LLM provider here (key from process.env, never sent to the browser).
 */
app.post('/api/ai/adapt', (req, res) => {
  const body = req.body as AdaptContentRequest;
  const product = getProductById(body.productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const response: AdaptContentResponse = {
    productId: product.id,
    level: body.level,
    headline: product.name,
    summary: body.level === 'expert' ? product.designedFor : product.catchline,
    highlights: (body.level === 'expert' ? product.specs : product.benefits)
      .slice(0, 5)
      .map((s) => `${s.label} : ${s.value}`),
    source: 'fallback',
  };
  return res.json(response);
});

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
