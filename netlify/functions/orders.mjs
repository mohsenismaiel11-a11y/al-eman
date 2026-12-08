// POST   /api/orders            : العميل بيبعت طلب جديد
// GET    /api/orders?ids=a,b    : العميل بيعرف حالة طلباته (حالة بس)
// GET    /api/orders            : (بباسورد) كل الطلبات
// PATCH  /api/orders            : (بباسورد) تغيير حالة طلب {id, status}
// DELETE /api/orders?id=AE123   : (بباسورد) حذف طلب
import { json, store, requireAdmin, cleanOrder, STATUSES } from '../lib/shop.mjs';

const keyOf = id => 'order-' + String(id).replace(/[^A-Za-z0-9]/g, '');

export default async (req) => {
  const url = new URL(req.url);
  const s = await store('orders');

  if (req.method === 'POST') {
    try {
      let products = null;
      try { products = await (await store()).get('products', { type: 'json' }); } catch (e) {}
      const order = cleanOrder(await req.json(), products);
      const exists = await s.get(keyOf(order.id), { type: 'json' });
      if (!exists) await s.setJSON(keyOf(order.id), order);
      return json({ ok: true, id: order.id });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }

  if (req.method === 'GET' && url.searchParams.get('ids')) {
    const ids = url.searchParams.get('ids').split(',').slice(0, 50);
    const statuses = {};
    for (const id of ids) {
      const o = await s.get(keyOf(id), { type: 'json' });
      if (o) statuses[id] = o.status;
    }
    return json({ ok: true, statuses });
  }

  const bad = requireAdmin(req); if (bad) return bad;

  if (req.method === 'GET') {
    const { blobs } = await s.list({ prefix: 'order-' });
    const all = (await Promise.all(blobs.slice(0, 500).map(b => s.get(b.key, { type: 'json' })))).filter(Boolean);
    all.sort((a, b) => b.date.localeCompare(a.date));
    return json({ ok: true, orders: all });
  }

  if (req.method === 'PATCH') {
    try {
      const { id, status } = await req.json();
      if (!STATUSES.includes(status)) throw new Error('حالة غير صالحة');
      const o = await s.get(keyOf(id), { type: 'json' });
      if (!o) return json({ ok: false, error: 'الطلب مش موجود' }, 404);
      o.status = status;
      await s.setJSON(keyOf(id), o);
      return json({ ok: true, order: o });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }

  if (req.method === 'DELETE') {
    await s.delete(keyOf(url.searchParams.get('id') || ''));
    return json({ ok: true });
  }

  return json({ ok: false, error: 'method' }, 405);
};

export const config = { path: '/api/orders' };