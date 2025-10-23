import type { VercelRequest, VercelResponse } from '@vercel/node';
import * as geminiFunctions from '../services/geminiService.server';

type GeminiFunctionName = keyof typeof geminiFunctions;

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  const { functionName, args } = request.body as { functionName: GeminiFunctionName, args: any[] };

  if (!functionName || !geminiFunctions[functionName]) {
    return response.status(400).json({ error: 'Invalid function name' });
  }

  try {
    // @ts-ignore
    const result = await geminiFunctions[functionName](...args);
    return response.status(200).json(result);
  } catch (error) {
    console.error(`Error executing ${functionName}:`, error);
    // @ts-ignore
    return response.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}
