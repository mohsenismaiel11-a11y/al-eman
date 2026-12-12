document.getElementById('cats').innerHTML = Object.values(CATEGORIES).map(c => `
  <a class="cat-card" href="${c.page}">
    <div class="ci">${c.image ? `<img src="${c.image}" alt="${c.name}" loading="lazy" onerror="this.parentNode.innerHTML='${c.icon}'">` : c.icon}</div>
    <h3>${c.name}</h3></a>`).join('') + `
  <a class="cat-card cat-wide" href="reviews.html">
    <div class="ci"><img src="images/categories/reviews.jpg" alt="آراء العملاء" loading="lazy" onerror="this.parentNode.innerHTML='⭐'"></div>
    <h3>آراء العملاء</h3></a>`;

whenProducts(() => {
  document.getElementById('featured').innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(productCard).join('');
  document.getElementById('best').innerHTML = PRODUCTS.filter(p => p.bestseller).slice(0, 4).map(productCard).join('');
});
