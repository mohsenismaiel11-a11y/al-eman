// خدمة التطبيق: الشبكة أولاً (عشان الأسعار والمنتجات تفضل جديدة)، وصفحة "أوفلاين" لو مفيش نت
const CACHE = 'aleman-v1';
const OFFLINE = `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>أوفلاين</title><body style="font-family:sans-serif;background:#fff7fa;color:#880e4f;text-align:center;padding:4rem 1rem"><h1>📡 مفيش اتصال بالإنترنت</h1><p>اتأكد من النت وجرّب تاني.</p><button onclick="location.reload()" style="background:#d81b60;color:#fff;border:0;padding:.8rem 1.6rem;border-radius:2rem;font-size:1rem">حاول تاني</button></body></html>`;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;           // الـ API عمره ما يتخزن
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && !res.redirected && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') return new Response(OFFLINE, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return Response.error();
    }
  })());
});
