// ===== المتجر + صفحات الأقسام (shop.html?cat=handmade ...) =====
whenProducts(function () {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const fixedCat = CATEGORIES[params.get('cat')] ? params.get('cat') : '';

  // تطبيع النص العربي علشان البحث يلاقي حتى لو اختلفت الهمزة أو التاء المربوطة
  const norm = s => String(s).toLowerCase()
    .replace(/[ً-ْ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

  const state = { q: params.get('q') || '', cats: fixedCat ? [fixedCat] : Object.keys(CATEGORIES), min: '', max: '', sort: 'new' };

  if (fixedCat) {
    $('title').textContent = CATEGORIES[fixedCat].name;
    $('subtitle').textContent = 'منتجات قسم ' + CATEGORIES[fixedCat].name;
    $('cat-group').style.display = 'none';
    document.title = CATEGORIES[fixedCat].name + ' | ' + BRAND.name;
  }
  $('q').value = state.q;

  $('cat-checks').innerHTML = Object.entries(CATEGORIES).map(([k, c]) =>
    `<label class="check"><input type="checkbox" value="${k}" checked> <span class="cat-ic">${c.image ? `<img src="${c.image}" alt="" onerror="this.parentNode.textContent='${c.icon}'">` : c.icon}</span> ${c.name}</label>`).join('');

  function render() {
    let list = PRODUCTS.filter(p => state.cats.includes(p.category));
    if (state.q) { const q = norm(state.q); list = list.filter(p => norm(p.name + ' ' + p.desc).includes(q)); }
    if (state.min !== '') list = list.filter(p => p.price >= Number(state.min));
    if (state.max !== '') list = list.filter(p => p.price <= Number(state.max));
    const off = p => p.oldPrice > p.price ? 1 - p.price / p.oldPrice : 0;
    const sorters = {
      'new': (a, b) => b.id - a.id,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      'discount': (a, b) => off(b) - off(a)
    };
    list.sort(sorters[state.sort]);
    $('list').innerHTML = list.map(productCard).join('');
    $('count').textContent = list.length + ' منتج';
    $('empty').hidden = list.length > 0;
  }

  $('q').addEventListener('input', e => { state.q = e.target.value; render(); });
  $('min').addEventListener('input', e => { state.min = e.target.value; render(); });
  $('max').addEventListener('input', e => { state.max = e.target.value; render(); });
  $('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('cat-checks').addEventListener('change', () => {
    state.cats = [...document.querySelectorAll('#cat-checks input:checked')].map(i => i.value);
    render();
  });
  $('reset').addEventListener('click', () => {
    state.q = ''; state.min = ''; state.max = ''; state.sort = 'new';
    state.cats = fixedCat ? [fixedCat] : Object.keys(CATEGORIES);
    $('q').value = ''; $('min').value = ''; $('max').value = ''; $('sort').value = 'new';
    document.querySelectorAll('#cat-checks input').forEach(i => { i.checked = true; });
    render();
  });
  $('filter-toggle').addEventListener('click', () => $('filters').classList.toggle('open'));
  render();
});
