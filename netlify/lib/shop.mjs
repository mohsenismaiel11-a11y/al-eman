// ===== أدوات مشتركة للسيرفر =====
import { createHash, timingSafeEqual } from 'node:crypto';

export const CATS = ['handmade', 'gifts', 'accessories'];           // لازم تطابق الأقسام في config.js
export const PAYMENTS = ['cod', 'instapay', 'wallet'];
export const STATUSES = ['جديد', 'جاري التجهيز', 'تم الشحن', 'تم التسليم', 'ملغي'];

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
  });
}

export function envVar(name) {
  try { if (typeof Netlify !== 'undefined') return Netlify.env.get(name) || ''; } catch (e) {}
  return (typeof process !== 'undefined' && process.env[name]) || '';
}

// بيرجّع رد خطأ لو الباسورد غلط، وإلا null
export function requireAdmin(req) {
  const expected = envVar('ADMIN_PASSWORD');
  if (!expected) return json({ ok: false, error: 'ADMIN_PASSWORD مش متظبط في Netlify' }, 503);
  const h = s => createHash('sha256').update(String(s)).digest();
  if (!timingSafeEqual(h(req.headers.get('x-admin-password') || ''), h(expected))) {
    return json({ ok: false, error: 'الباسورد غلط' }, 401);
  }
  return null;
}

export async function store(name = 'shop') {
  const { getStore } = await import('@netlify/blobs');
  return getStore(name);
}

const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };

export function cleanProduct(p) {
  const id = Math.floor(Number(p.id));
  if (!(id > 0)) throw new Error('رقم المنتج غير صالح');
  const name = str(p.name, 100);
  if (!name) throw new Error('اسم المنتج مطلوب');
  if (!CATS.includes(p.category)) throw new Error('قسم غير صالح: ' + name);
  const price = num(p.price, 0, 1000000);
  return {
    id, name, price,
    oldPrice: num(p.oldPrice, 0, 1000000),
    category: p.category,
    emoji: str(p.emoji, 8),
    image: str(p.image, 300),
    desc: str(p.desc, 800),
    featured: !!p.featured,
    bestseller: !!p.bestseller
  };
}

export function cleanOrder(o, serverProducts) {
  const c = o.customer || {};
  const phone = String(c.phone || '').replace(/\s|-/g, '');
  if (str(c.name, 80).length < 3) throw new Error('الاسم مطلوب');
  if (!/^01[0125]\d{8}$/.test(phone)) throw new Error('رقم الموبايل غير صالح');
  if (str(c.address, 300).length < 8) throw new Error('العنوان مطلوب');
  if (!Array.isArray(o.items) || !o.items.length || o.items.length > 30) throw new Error('الطلب فاضي');

  const items = o.items.map(i => {
    const id = Math.floor(Number(i.id));
    const sp = serverProducts && serverProducts.find(p => p.id === id);
    return {
      id,
      name: sp ? sp.name : str(i.name, 100),
      price: sp ? sp.price : num(i.price, 0, 1000000),     // السعر من السيرفر لو متاح
      qty: Math.floor(num(i.qty, 1, 99))
    };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = num(o.shipping, 0, 500);
  const id = /^AE\d{7}$/.test(String(o.id)) ? String(o.id) : 'AE' + Date.now().toString().slice(-7);
  return {
    id, date: new Date().toISOString(), status: 'جديد',
    customer: { name: str(c.name, 80), phone, governorate: str(c.governorate, 40), address: str(c.address, 300), notes: str(c.notes, 300) },
    payment: PAYMENTS.includes(o.payment) ? o.payment : 'cod',
    items, subtotal, shipping, total: subtotal + shipping
  };
}