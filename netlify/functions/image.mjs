// GET /api/image/<key> : عرض الصورة المرفوعة
import { store } from '../lib/shop.mjs';

export default async (req) => {
  const key = new URL(req.url).pathname.split('/').pop();
  if (!/^img-[a-z0-9]+$/.test(key)) return new Response('not found', { status: 404 });
  const r = await (await store('images')).getWithMetadata(key, { type: 'arrayBuffer' });
  if (!r) return new Response('not found', { status: 404 });
  return new Response(r.data, {
    headers: { 'Content-Type': (r.metadata && r.metadata.contentType) || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' }
  });
};

export const config = { path: '/api/image/*' };