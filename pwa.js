// ===== تحويل الموقع لتطبيق (PWA): بيتحمّل تلقائي من layout.js ومن admin.html =====
(function () {
  const isAdmin = /^\/admin(\/|\.html|$)/i.test(location.pathname);
  const head = document.head;
  const add = (tag, attrs) => { const el = document.createElement(tag); Object.assign(el, attrs); head.appendChild(el); };
  const meta = (name, content) => { const m = document.createElement('meta'); m.name = name; m.content = content; head.appendChild(m); };

  add('link', { rel: 'manifest', href: isAdmin ? '/admin/manifest.json' : '/manifest.json' });
  add('link', { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' });
  meta('theme-color', isAdmin ? '#880e4f' : '#d81b60');
  meta('mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-title', isAdmin ? 'إدارة الإيمان' : 'الإيمان');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));
  }

  // زر التثبيت
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  let deferred = null;
  const btn = document.createElement('button');
  btn.id = 'install-btn';
  btn.textContent = '📲 ثبّت التطبيق';
  btn.style.cssText = 'display:none;position:fixed;bottom:16px;left:16px;z-index:9999;background:#d81b60;color:#fff;border:0;border-radius:999px;padding:.7rem 1.2rem;font:inherit;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';
  const mount = () => document.body.appendChild(btn);
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; btn.style.display = 'block'; });
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt(); await deferred.userChoice; deferred = null; btn.style.display = 'none';
  });
  window.addEventListener('appinstalled', () => { btn.style.display = 'none'; });

  // آيفون: مفيش زر تلقائي، نوضّح الخطوات
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios) {
    btn.textContent = '📲 ثبّت التطبيق';
    btn.style.display = 'block';
    btn.addEventListener('click', () => alert('على الآيفون: اضغط زر المشاركة ⬆️ في سفاري، وبعدين "إضافة إلى الشاشة الرئيسية".'));
  }
})();
