document.getElementById('cats').innerHTML = Object.values(CATEGORIES).map(c => `
  <a class="cat-card" href="${c.page}">
    <div class="ci">${c.image ? `<img src="${c.image}" alt="${c.name}" loading="lazy" onerror="this.parentNode.innerHTML='${c.icon}'">` : c.icon}</div>
    <h3>${c.name}</h3></a>`).join('');

whenProducts(() => {
  document.getElementById('featured').innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(productCard).join('');
  document.getElementById('best').innerHTML = PRODUCTS.filter(p => p.bestseller).slice(0, 4).map(productCard).join('');
});

// آراء العملاء: المقبولة من لوحة التحكم + اللي في REVIEWS (config.js)
(function () {
  const box = document.getElementById('reviews');
  const form = document.getElementById('review-form');
  if (!box || !form) return;
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const card = r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(Math.max(1, Math.min(5, r.stars || 5)))}</div>
      <p>${esc(r.text)}</p>
      <strong>— ${esc(r.name)}</strong>
    </div>`;
  const draw = list => { box.innerHTML = list.length ? list.map(card).join('') : '<p class="review-empty">كن أول من يشاركنا رأيه 💗</p>'; };
  const BASE = typeof REVIEWS !== "undefined" ? REVIEWS : [];
  draw(BASE);
  fetch('/api/reviews', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.ok) draw([...d.reviews, ...BASE]); }).catch(() => {});

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('review-msg'), btn = form.querySelector('button');
    const f = new FormData(form);
    btn.disabled = true; msg.textContent = 'جاري الإرسال...'; msg.className = 'review-msg';
    try {
      const r = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.get('name'), stars: f.get('stars'), text: f.get('text'), website: f.get('website') }) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || 'حصل خطأ');
      form.reset(); msg.textContent = 'شكرًا لك! رأيك هيظهر بعد المراجعة 💗'; msg.className = 'review-msg ok';
    } catch (x) { msg.textContent = x.message; msg.className = 'review-msg err'; }
    btn.disabled = false;
  });
})();
