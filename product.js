// ===== صفحة تفاصيل المنتج (product.html?id=1) =====
whenProducts(function () {
  const root = document.getElementById('product');
  const p = findProduct(new URLSearchParams(location.search).get('id'));

  if (!p) {
    root.innerHTML = `<div class="empty"><span class="big">😕</span>المنتج ده مش موجود.<br><a class="btn" href="shop.html">ارجع للمتجر</a></div>`;
    return;
  }
  document.title = p.name + ' | ' + BRAND.name;
  const cat = CATEGORIES[p.category];
  document.getElementById('crumb').innerHTML =
    `<a href="index.html">الرئيسية</a> / <a href="${cat.page}">${cat.name}</a> / ${p.name}`;

  const images = [p.image, ...(p.images || [])].filter(Boolean);
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  let qty = 1;

  root.innerHTML = `
    <div class="pd">
      <div>
        <div class="pd-main" id="main-img">${images.length ? `<img src="${imgUrl(images[0])}" alt="${p.name}">` : `<div class="ph">${p.emoji || '🎁'}</div>`}</div>
        ${images.length > 1 ? `<div class="pd-thumbs">${images.map((im, i) => `<button class="${i ? '' : 'on'}" data-img="${im}"><img src="${imgUrl(im)}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="pd-info">
        <span class="pd-cat">${cat.name}</span>
        <h1>${p.name}</h1>
        <div class="pd-price"><b>${fmtPrice(p.price)}</b>${off ? `<s>${fmtPrice(p.oldPrice)}</s><span class="badge" style="position:static">خصم ${off}%</span>` : ''}</div>
        <p class="pd-desc">${p.desc}</p>
        <ul class="pd-meta">
          <li>🤲 صناعة يدوية</li>
          <li>🚚 شحن لكل المحافظات${BRAND.freeShippingFrom > 0 ? ` (مجاني فوق ${fmtPrice(BRAND.freeShippingFrom)})` : ''}</li>
        </ul>
        <div class="pd-actions">
          <div class="qty"><button id="dec">−</button><input type="number" id="qty" value="1" min="1"><button id="inc">+</button></div>
          <button class="btn" id="add">أضف للسلة</button>
          <button class="btn btn-outline" id="buy">اشتري الآن</button>
          <button class="wish-lg ${isWished(p.id) ? 'on' : ''}" id="wish" aria-label="المفضلة">${isWished(p.id) ? '♥' : '♡'}</button>
        </div>
      </div>
    </div>`;

  const qtyInput = document.getElementById('qty');
  const setQ = v => { qty = Math.max(1, Math.min(99, parseInt(v, 10) || 1)); qtyInput.value = qty; };
  document.getElementById('dec').onclick = () => setQ(qty - 1);
  document.getElementById('inc').onclick = () => setQ(qty + 1);
  qtyInput.onchange = () => setQ(qtyInput.value);
  document.getElementById('add').onclick = () => { setQ(qtyInput.value); addToCart(p.id, qty); toast('تمت الإضافة للسلة ✔'); };
  document.getElementById('buy').onclick = () => { setQ(qtyInput.value); addToCart(p.id, qty); location.href = 'cart.html'; };
  document.getElementById('wish').onclick = e => {
    toggleWish(p.id); const on = isWished(p.id);
    e.currentTarget.classList.toggle('on', on); e.currentTarget.textContent = on ? '♥' : '♡';
  };
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-img]'); if (!t) return;
    document.getElementById('main-img').innerHTML = `<img src="${imgUrl(t.dataset.img)}" alt="${p.name}">`;
    root.querySelectorAll('.pd-thumbs button').forEach(b => b.classList.toggle('on', b === t));
  });

  const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  if (related.length) {
    document.getElementById('related').innerHTML = related.map(productCard).join('');
    document.getElementById('related-wrap').hidden = false;
  }
});