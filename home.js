document.getElementById('cats').innerHTML = Object.values(CATEGORIES).map(c => `
  <a class="cat-card" href="${c.page}">
    <div class="ci">${c.image ? `<img src="${c.image}" alt="${c.name}" loading="lazy" onerror="this.parentNode.innerHTML='${c.icon}'">` : c.icon}</div>
    <h3>${c.name}</h3></a>`).join('');

whenProducts(() => {
  document.getElementById('featured').innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(productCard).join('');
  document.getElementById('best').innerHTML = PRODUCTS.filter(p => p.bestseller).slice(0, 4).map(productCard).join('');
});
