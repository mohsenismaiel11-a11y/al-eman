// GET  /api/products  : أي حد يقدر يقرأ المنتجات
// PUT  /api/products  : (بباسورد) حفظ قائمة المنتجات كاملة
import { json, store, requireAdmin, cleanProduct } from '../lib/shop.mjs';

export default async (req) => {
  const s = await store();

  if (req.method === 'GET') {
    let products = null;                       // null = لسه محدش حفظ منتجات (الموقع بيستخدم products.js)
    try { products = await s.get('products', { type: 'json' }); } catch (e) {}
    return json({ ok: true, products: products || null }, 200, { 'Cache-Control': 'public, max-age=10' });
  }

  if (req.method === 'PUT') {
    const bad = requireAdmin(req); if (bad) return bad;
    try {
      const body = await req.json();
      if (!Array.isArray(body.products) || body.products.length > 500) throw new Error('قائمة المنتجات غير صالحة');
      const products = body.products.map(cleanProduct);
      if (new Set(products.map(p => p.id)).size !== products.length) throw new Error('رقم منتج متكرر');
      await s.setJSON('products', products);
      return json({ ok: true, products });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }
  return json({ ok: false, error: 'method' }, 405);
};

export const config = { path: '/api/products' };