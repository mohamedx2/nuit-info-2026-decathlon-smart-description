/**
 * Vercel serverless function for POST /api/ai/adapt (bundled by tools/vercel/build.mjs).
 * Shares its logic with apps/api through @smart/ai-server.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAdaptRequest } from '@smart/ai-server';

type VercelRequest = IncomingMessage & { body?: unknown };
type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const result = await handleAdaptRequest(req.body, { log: console.warn });
  return res.status(result.status).json(result.body);
}
