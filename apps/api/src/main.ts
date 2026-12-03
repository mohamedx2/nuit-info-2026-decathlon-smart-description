#!/usr/bin/env node
// @nx-target-name: serve
import express from 'express';
import { PRODUCTS, getProductById } from '@smart/product-data';
import { handleAdaptRequest } from '@smart/ai-server';

// Load the repo-root .env (OPENROUTER_API_KEY, …) when present; real env vars win.
try {
  process.loadEnvFile(new URL('../../../.env', import.meta.url));
} catch {
  /* no .env file: rely on the environment */
}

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

/** Level 4: personalised content (Claude when ANTHROPIC_API_KEY is set, rules engine otherwise). */
app.post('/api/ai/adapt', async (req, res) => {
  const result = await handleAdaptRequest(req.body, { log: console.warn });
  res.status(result.status).json(result.body);
});

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
