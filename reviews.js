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
    const BASE = typeof REVIEWS !== "undefined" ? REVIEWS : [];
  const title = document.getElementById('written-title');
  const draw2 = list => { title.style.display = list.length ? '' : 'none'; box.innerHTML = list.map(card).join(''); };
  draw2(BASE);
  fetch('/api/reviews', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.ok) draw2([...d.reviews, ...BASE]); }).catch(() => {});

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

  // سكرينات الآراء + عرض مكبّر
  const shotsBox = document.getElementById('shots'), lb = document.getElementById('lightbox');
  fetch('/api/shots', { cache: 'no-store' }).then(r => r.json()).then(d => {
    const list = (d && d.shots) || [];
    shotsBox.innerHTML = list.map(u => `<button type="button" class="shot" data-src="${esc(u)}"><img src="${esc(u)}" alt="رأي عميل" loading="lazy"></button>`).join('');
  }).catch(() => {});
  shotsBox.addEventListener('click', e => { const b = e.target.closest('.shot'); if (!b) return; lb.querySelector('img').src = b.dataset.src; lb.classList.add('on'); });
  lb.addEventListener('click', () => lb.classList.remove('on'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });
})();
