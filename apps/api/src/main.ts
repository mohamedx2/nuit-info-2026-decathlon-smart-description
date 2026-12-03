#!/usr/bin/env node
// @nx-target-name: serve
import { createApp } from './app.ts';

try {
  // Load local .env if present (Node >= 20.12 / 24 built-in)
  process.loadEnvFile?.();
} catch {
  // Optional in production / containerized environments
}

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

const app = createApp();

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
