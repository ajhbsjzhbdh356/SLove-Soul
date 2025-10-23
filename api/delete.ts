import { del } from '@vercel/blob';

export const config = {
  runtime: 'edge',
};

export default async function (request: Request) {
  const { url } = (await request.json()) as { url: string };

  try {
    await del(url);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 400,
    });
  }
}