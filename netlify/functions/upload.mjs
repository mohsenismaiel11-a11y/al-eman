// POST /api/upload : (بباسورد) رفع صورة منتج، بيرجّع رابطها
import { json, store, requireAdmin } from '../lib/shop.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const bad = requireAdmin(req); if (bad) return bad;

  const type = (req.headers.get('content-type') || '').split(';')[0];
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return json({ ok: false, error: 'نوع الصورة غير مدعوم' }, 400);
  const data = await req.arrayBuffer();
  if (data.byteLength > 1500000) return json({ ok: false, error: 'الصورة كبيرة (الحد 1.5 ميجا)' }, 400);

  const key = 'img-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await (await store('images')).set(key, data, { metadata: { contentType: type } });
  return json({ ok: true, url: '/api/image/' + key });
};

export const config = { path: '/api/upload' };