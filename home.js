document.getElementById('cats').innerHTML = Object.values(CATEGORIES).map(c => `
  <a class="cat-card" href="${c.page}">
    <div class="ci">${c.image ? `<img src="${c.image}" alt="${c.name}" loading="lazy" onerror="this.parentNode.innerHTML='${c.icon}'">` : c.icon}</div>
    <h3>${c.name}</h3></a>`).join('');

whenProducts(() => {
  document.getElementById('featured').innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(productCard).join('');
  document.getElementById('best').innerHTML = PRODUCTS.filter(p => p.bestseller).slice(0, 4).map(productCard).join('');
});

// آراء العملاء (من REVIEWS في config.js)
(function () {
  const box = document.getElementById('reviews');
  const sec = document.getElementById('reviews-section');
  if (!box || !sec) return;
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  if (!REVIEWS.length) { sec.style.display = 'none'; return; }
  box.innerHTML = REVIEWS.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(Math.max(1, Math.min(5, r.stars || 5)))}</div>
      <p>${esc(r.text)}</p>
      <strong>— ${esc(r.name)}</strong>
    </div>`).join('');
})();
