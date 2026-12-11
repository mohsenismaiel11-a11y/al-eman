// ===== الهيدر والفوتر (بيتحطوا تلقائي في كل الصفحات) + أزرار "أضف للسلة" و"المفضلة" =====
(function () {
  const NAV = [
    ['index.html', 'الرئيسية'], ['shop.html', 'المتجر'], ['shop.html?cat=handmade', 'هاند ميد'],
    ['shop.html?cat=gifts', 'الهدايا'], ['shop.html?cat=accessories', 'إكسسوارات'],
    ['shop.html?cat=home', 'أدوات منزلية'], ['shop.html?cat=appliances', 'أجهزة كهربائية'], ['shop.html?cat=cosmetics', 'مستحضرات تجميل'],
    ['about.html', 'من نحن'], ['index.html#reviews-section', 'آراء العملاء'], ['contact.html', 'تواصل معنا']
  ];
  // تحويل الموقع لتطبيق
  (function () { const s = document.createElement('script'); s.src = '/pwa.js'; document.head.appendChild(s); })();
  // أيقونة التبويب = اللوجو
  (function () { const i = document.createElement('link'); i.rel = 'icon'; i.href = BRAND.logo; document.head.appendChild(i); })();

  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase() + location.search.split('&')[0];

  const header = document.getElementById('site-header');
  if (header) header.innerHTML = `
    <div class="topbar">${BRAND.tagline} · شحن لكل المحافظات</div>
    <div class="nav-wrap">
      <button class="burger" id="burger" aria-label="القائمة">☰</button>
      <a href="index.html" class="brand">
        <img class="brand-logo" src="${BRAND.logo}" alt="${BRAND.name}" onerror="this.style.display='none'">
        <span class="brand-text"><span class="brand-ar">${BRAND.nameAr}</span><span class="brand-en">${BRAND.name}</span></span>
      </a>
      <nav class="main-nav" id="main-nav">
        ${NAV.map(([h, t]) => `<a href="${h}" class="${h === page ? 'active' : ''}">${t}</a>`).join('')}
      </nav>
      <div class="icons">
        <a href="wishlist.html" aria-label="المفضلة" class="icon-btn">♡<span class="count" id="wish-count">0</span></a>
        <a href="cart.html" aria-label="السلة" class="icon-btn">🛒<span class="count" id="cart-count">0</span></a>
      </div>
    </div>`;

  const footer = document.getElementById('site-footer');
  if (footer) footer.innerHTML = `
    <div class="foot-grid">
      <div><img class="foot-logo" src="${BRAND.logo}" alt="" onerror="this.style.display='none'"><h4>${BRAND.name}</h4><p>${BRAND.tagline}</p></div>
      <div><h4>روابط</h4>
        <a href="shop.html">المتجر</a><a href="orders.html">طلباتي</a><a href="faq.html">الأسئلة الشائعة</a><a href="about.html">من نحن</a>
      </div>
      <div><h4>تواصل معنا</h4>
        <a href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">واتساب</a>
        <a href="${BRAND.facebook}" target="_blank" rel="noopener">فيسبوك</a>
        <a href="${BRAND.instagram}" target="_blank" rel="noopener">إنستجرام</a>
      </div>
    </div>
    <div class="copy">© ${new Date().getFullYear()} ${BRAND.name}. جميع الحقوق محفوظة</div>`;

  const burger = document.getElementById('burger');
  const nav = document.getElementById('main-nav');
  if (burger && nav) burger.addEventListener('click', () => nav.classList.toggle('open'));

  function refreshCounts() {
    const c = document.getElementById('cart-count'), w = document.getElementById('wish-count');
    if (c) { c.textContent = cartCount(); c.classList.toggle('show', cartCount() > 0); }
    if (w) { w.textContent = getWish().length; w.classList.toggle('show', getWish().length > 0); }
  }
  document.addEventListener('store-changed', refreshCounts);
  refreshCounts();

  // رسالة صغيرة تظهر لحظة
  window.toast = function (msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 1800);
  };

  // أزرار أي كارت منتج في أي صفحة
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { addToCart(add.dataset.add, 1); toast('تمت الإضافة للسلة ✔'); return; }
    const wish = e.target.closest('[data-wish]');
    if (wish) {
      toggleWish(wish.dataset.wish);
      const on = isWished(wish.dataset.wish);
      wish.classList.toggle('on', on); wish.textContent = on ? '♥' : '♡';
    }
  });
})();
