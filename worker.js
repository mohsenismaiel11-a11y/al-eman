// ===== سيرفر المتجر على Cloudflare (طلبات + منتجات + صور + لوحة التحكم) =====
// الملفات الثابتة (الصفحات) بتتخدم لوحدها. الكود ده بيشتغل بس على الروابط اللي بتبدأ بـ /api/

const CATS = ['handmade', 'gifts', 'accessories', 'home', 'appliances', 'cosmetics'];            // لازم تطابق الأقسام في config.js
const PAYMENTS = ['cod', 'instapay', 'wallet'];
const STATUSES = ['جديد', 'جاري التجهيز', 'تم الشحن', 'تم التسليم', 'ملغي'];

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
});

// ----- الباسورد (بيتقارن بطريقة آمنة) -----
async function sha(s) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
}
async function ipKey(req, prefix) {
  const ip = req.headers.get('cf-connecting-ip') || 'x';
  return prefix + Array.from(await sha(ip)).slice(0, 8).map(n => n.toString(16).padStart(2, '0')).join('');
}
// حماية من تخمين الباسورد: 8 محاولات غلط => قفل 15 دقيقة لنفس الجهاز
async function requireAdmin(req, env) {
  const expected = env.ADMIN_PASSWORD;
  if (!expected) return json({ ok: false, error: 'ADMIN_PASSWORD مش متظبط في Cloudflare' }, 503);
  const bk = await ipKey(req, 'bf:');
  const fails = Number(await env.SHOP.get(bk)) || 0;
  if (fails >= 8) return json({ ok: false, error: 'محاولات كتير غلط. جرّب بعد 15 دقيقة' }, 429);
  const [a, b] = await Promise.all([sha(req.headers.get('x-admin-password') || ''), sha(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff) {
    await env.SHOP.put(bk, String(fails + 1), { expirationTtl: 900 });
    return json({ ok: false, error: 'الباسورد غلط' }, 401);
  }
  return null;
}

// ----- تنضيف البيانات -----
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };

function cleanProduct(p) {
  const id = Math.floor(Number(p.id));
  if (!(id > 0)) throw new Error('رقم المنتج غير صالح');
  const name = str(p.name, 100);
  if (!name) throw new Error('اسم المنتج مطلوب');
  if (!CATS.includes(p.category)) throw new Error('قسم غير صالح: ' + name);
  return {
    id, name, price: num(p.price, 0, 1000000),
    oldPrice: num(p.oldPrice, 0, 1000000),
    category: p.category,
    emoji: str(p.emoji, 8),
    image: str(p.image, 300),
    images: (Array.isArray(p.images) ? p.images : []).map(x => str(x, 300)).filter(Boolean).slice(0, 6),
    desc: str(p.desc, 800),
    featured: !!p.featured,
    bestseller: !!p.bestseller
  };
}

function cleanOrder(o, serverProducts) {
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
      price: sp ? sp.price : num(i.price, 0, 1000000),      // السعر من السيرفر لو متاح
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

const orderKey = id => 'order:' + String(id).replace(/[^A-Za-z0-9]/g, '');

// ----- /api/products -----
async function productsApi(req, env) {
  if (req.method === 'GET') {
    let products = null;                       // null = لسه محدش حفظ منتجات (الموقع بيستخدم products.js)
    try { products = await env.SHOP.get('products', 'json'); } catch (e) {}
    return json({ ok: true, products: products || null }, 200, { 'Cache-Control': 'public, max-age=10' });
  }
  if (req.method === 'PUT') {
    const bad = await requireAdmin(req, env); if (bad) return bad;
    try {
      const body = await req.json();
      if (!Array.isArray(body.products) || body.products.length > 500) throw new Error('قائمة المنتجات غير صالحة');
      const products = body.products.map(cleanProduct);
      if (new Set(products.map(p => p.id)).size !== products.length) throw new Error('رقم منتج متكرر');
      await env.SHOP.put('products', JSON.stringify(products));
      return json({ ok: true, products });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }
  return json({ ok: false, error: 'method' }, 405);
}

// ----- /api/orders -----
async function ordersApi(req, env, url) {
  if (req.method === 'POST') {
    try {
      let products = null;
      try { products = await env.SHOP.get('products', 'json'); } catch (e) {}
      const ok = await ipKey(req, 'ol:');
      const cnt = Number(await env.SHOP.get(ok)) || 0;
      if (cnt >= 10) return json({ ok: false, error: 'طلبات كتير في وقت قصير. جرّب بعد ساعة أو كلّمنا على واتساب' }, 429);
      const order = cleanOrder(await req.json(), products);
      const exists = await env.SHOP.get(orderKey(order.id));
      if (!exists) {
        await env.SHOP.put(orderKey(order.id), JSON.stringify(order));
        await env.SHOP.put(ok, String(cnt + 1), { expirationTtl: 3600 });
      }
      return json({ ok: true, id: order.id });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }

  if (req.method === 'GET' && url.searchParams.get('ids')) {          // العميل: حالة طلباته بس
    const ids = url.searchParams.get('ids').split(',').slice(0, 50);
    const statuses = {};
    for (const id of ids) {
      const o = await env.SHOP.get(orderKey(id), 'json');
      if (o) statuses[id] = o.status;
    }
    return json({ ok: true, statuses });
  }

  const bad = await requireAdmin(req, env); if (bad) return bad;

  if (req.method === 'GET') {
    const { keys } = await env.SHOP.list({ prefix: 'order:', limit: 500 });
    const all = (await Promise.all(keys.map(k => env.SHOP.get(k.name, 'json')))).filter(Boolean);
    all.sort((a, b) => b.date.localeCompare(a.date));
    return json({ ok: true, orders: all });
  }

  if (req.method === 'PATCH') {
    try {
      const { id, status } = await req.json();
      if (!STATUSES.includes(status)) throw new Error('حالة غير صالحة');
      const o = await env.SHOP.get(orderKey(id), 'json');
      if (!o) return json({ ok: false, error: 'الطلب مش موجود' }, 404);
      o.status = status;
      await env.SHOP.put(orderKey(id), JSON.stringify(o));
      return json({ ok: true, order: o });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }

  if (req.method === 'DELETE') {
    await env.SHOP.delete(orderKey(url.searchParams.get('id') || ''));
    return json({ ok: true });
  }
  return json({ ok: false, error: 'method' }, 405);
}

// ----- /api/upload و /api/image/<key> -----
async function uploadApi(req, env) {
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const bad = await requireAdmin(req, env); if (bad) return bad;
  const type = (req.headers.get('content-type') || '').split(';')[0];
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return json({ ok: false, error: 'نوع الصورة غير مدعوم' }, 400);
  const data = await req.arrayBuffer();
  if (data.byteLength > 1500000) return json({ ok: false, error: 'الصورة كبيرة (الحد 1.5 ميجا)' }, 400);
  const key = 'img-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await env.SHOP.put('img:' + key, data, { metadata: { contentType: type } });
  return json({ ok: true, url: '/api/image/' + key });
}

async function imageApi(url, env) {
  const key = url.pathname.split('/').pop();
  if (!/^img-[a-z0-9]+$/.test(key)) return new Response('not found', { status: 404 });
  const r = await env.SHOP.getWithMetadata('img:' + key, 'arrayBuffer');
  if (!r || !r.value) return new Response('not found', { status: 404 });
  return new Response(r.value, {
    headers: { 'Content-Type': (r.metadata && r.metadata.contentType) || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' }
  });
}

// ----- /api/reviews: آراء العملاء (الرأي الجديد بيستنى موافقتك) -----
const reviewKey = id => 'review:' + id;
async function reviewsApi(req, env, url) {
  if (req.method === 'POST') {
    try {
      const b = await req.json();
      if (b.website) return json({ ok: true });                                   // فخ للروبوتات
      const name = str(b.name, 40), text = str(b.text, 400), stars = Math.round(num(b.stars, 1, 5));
      if (name.length < 2) throw new Error('اكتب اسمك');
      if (text.length < 5) throw new Error('اكتب رأيك (5 حروف على الأقل)');
      const rl = await ipKey(req, 'rl:');
      if (await env.SHOP.get(rl)) return json({ ok: false, error: 'تقدر تبعت رأي واحد كل ساعة، شكرًا لك' }, 429);
      const { keys } = await env.SHOP.list({ prefix: 'review:', limit: 300 });
      if (keys.length >= 300) return json({ ok: false, error: 'الآراء كتير دلوقتي، جرّب بعدين' }, 429);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await env.SHOP.put(reviewKey(id), JSON.stringify({ id, name, text, stars, date: new Date().toISOString(), approved: false }));
      await env.SHOP.put(rl, '1', { expirationTtl: 3600 });
      return json({ ok: true });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }

  const all = async () => {
    const { keys } = await env.SHOP.list({ prefix: 'review:', limit: 300 });
    const list = (await Promise.all(keys.map(k => env.SHOP.get(k.name, 'json')))).filter(Boolean);
    return list.sort((a, b) => b.date.localeCompare(a.date));
  };

  if (req.method === 'GET' && !url.searchParams.get('all')) {                       // الزوار: المقبول بس
    const list = (await all()).filter(r => r.approved).slice(0, 30).map(({ name, text, stars, date }) => ({ name, text, stars, date }));
    return json({ ok: true, reviews: list });
  }

  const bad = await requireAdmin(req, env); if (bad) return bad;

  if (req.method === 'GET') return json({ ok: true, reviews: await all() });

  if (req.method === 'PATCH') {
    const { id, approved } = await req.json();
    const r = await env.SHOP.get(reviewKey(String(id)), 'json');
    if (!r) return json({ ok: false, error: 'الرأي مش موجود' }, 404);
    r.approved = !!approved;
    await env.SHOP.put(reviewKey(r.id), JSON.stringify(r));
    return json({ ok: true, review: r });
  }
  if (req.method === 'DELETE') {
    await env.SHOP.delete(reviewKey(url.searchParams.get('id') || ''));
    return json({ ok: true });
  }
  return json({ ok: false, error: 'method' }, 405);
}

// ----- /api/shots: سكرينات آراء العملاء (صور من الواتساب بترفعها إنت) -----
async function shotsApi(req, env) {
  if (req.method === 'GET') {
    const shots = (await env.SHOP.get('shots', 'json')) || [];
    return json({ ok: true, shots });
  }
  const bad = await requireAdmin(req, env); if (bad) return bad;
  if (req.method === 'PUT') {
    try {
      const b = await req.json();
      const shots = (Array.isArray(b.shots) ? b.shots : [])
        .map(x => str(x, 120)).filter(x => /^\/api\/image\/img-[a-z0-9]+$/.test(x)).slice(0, 60);
      await env.SHOP.put('shots', JSON.stringify(shots));
      return json({ ok: true, shots });
    } catch (e) {
      return json({ ok: false, error: e.message }, 400);
    }
  }
  return json({ ok: false, error: 'method' }, 405);
}

// ----- هيدرز الأمان للصفحات -----
function secure(res, url) {
  const r = new Response(res.body, res);
  r.headers.set('X-Content-Type-Options', 'nosniff');
  r.headers.set('X-Frame-Options', 'SAMEORIGIN');
  r.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  r.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  r.headers.set('Strict-Transport-Security', 'max-age=31536000');
  if (/^\/admin(\/|\.html|$)/i.test(url.pathname)) { r.headers.set('X-Robots-Tag', 'noindex, nofollow'); r.headers.set('Cache-Control', 'no-store'); }
  return r;
}

// ----- نقطة الدخول -----
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname === '/api/products') return await productsApi(req, env);
      if (url.pathname === '/api/orders') return await ordersApi(req, env, url);
      if (url.pathname === '/api/shots') return await shotsApi(req, env);
      if (url.pathname === '/api/reviews') return await reviewsApi(req, env, url);
      if (url.pathname === '/api/upload') return await uploadApi(req, env);
      if (url.pathname.startsWith('/api/image/')) return await imageApi(url, env);
      if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'not found' }, 404);
    } catch (e) {
      return json({ ok: false, error: 'خطأ في السيرفر' }, 500);
    }
    return secure(await env.ASSETS.fetch(req), url);          // أي حاجة تانية: صفحات الموقع
  }
};
