// ===== المخزن: السلة + المفضلة + الطلبات (في localStorage) =====
function loadJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
  catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* التخزين مش متاح */ }
  document.dispatchEvent(new Event('store-changed'));
}

// ----- تحميل المنتجات من السيرفر (لو مفيش سيرفر بنكمّل بالمنتجات اللي في products.js) -----
const PRODUCTS_SERVER = { loaded: false };
const productsReady = (async () => {
  try {
    const r = await fetch('/api/products', { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    const d = await r.json();
    if (d.ok && Array.isArray(d.products)) { PRODUCTS.splice(0, PRODUCTS.length, ...d.products); PRODUCTS_SERVER.loaded = true; }
  } catch (e) { /* مفيش سيرفر */ }
})();
function whenProducts(fn) { productsReady.then(fn); }

// رابط الصورة: اسم ملف من images/products أو رابط كامل (صور لوحة التحكم)
function imgUrl(n) { return /^(https?:)?\/\/|^\//.test(n) ? n : 'images/products/' + n; }

function fmtPrice(n) { return Number(n).toLocaleString('en-US') + ' ' + BRAND.currency; }
function findProduct(id) { return PRODUCTS.find(p => p.id === Number(id)); }

// ----- السلة: [{id, qty}] -----
function getCart() { return loadJSON('cart', []); }
function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find(i => i.id === Number(id));
  if (item) item.qty += qty; else cart.push({ id: Number(id), qty });
  saveJSON('cart', cart);
}
function setQty(id, qty) {
  let cart = getCart();
  cart = qty < 1 ? cart.filter(i => i.id !== Number(id)) : cart.map(i => i.id === Number(id) ? { ...i, qty } : i);
  saveJSON('cart', cart);
}
function removeFromCart(id) { saveJSON('cart', getCart().filter(i => i.id !== Number(id))); }
function clearCart() { saveJSON('cart', []); }
function cartCount() { return getCart().reduce((s, i) => s + i.qty, 0); }
function cartLines() {   // سطور السلة مع بيانات المنتج (بيتجاهل منتج اتحذف من products.js)
  return getCart().map(i => ({ ...i, product: findProduct(i.id) })).filter(l => l.product);
}
function cartTotal() { return cartLines().reduce((s, l) => s + l.product.price * l.qty, 0); }

function shippingCost(subtotal) {
  if (!(subtotal > 0)) return 0;
  return BRAND.freeShippingFrom > 0 && subtotal >= BRAND.freeShippingFrom ? 0 : BRAND.shipping;
}

// ----- المفضلة: [id] -----
function getWish() { return loadJSON('wishlist', []); }
function isWished(id) { return getWish().includes(Number(id)); }
function toggleWish(id) {
  const w = getWish(); const n = Number(id);
  saveJSON('wishlist', w.includes(n) ? w.filter(x => x !== n) : [...w, n]);
}

// ----- الطلبات -----
function getOrders() { return loadJSON('orders', []); }
function addOrder(order) { saveJSON('orders', [order, ...getOrders()]); }
function sendOrder(order) {   // بيبعت الطلب للسيرفر (لو مفيش سيرفر مفيش مشكلة، الطلب محفوظ عند العميل وبيروح واتساب)
  try {
    fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order), keepalive: true }).catch(() => {});
  } catch (e) {}
}

// ----- شكل كارت المنتج (بيتستخدم في كل الصفحات) -----
function productImage(p, cls = '') {
  return p.image
    ? `<img class="${cls}" src="${imgUrl(p.image)}" alt="${p.name}" loading="lazy">`
    : `<div class="ph ${cls}" aria-hidden="true">${p.emoji || '🎁'}</div>`;
}
function productCard(p) {
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return `
    <article class="product">
      ${off ? `<span class="badge">خصم ${off}%</span>` : ''}
      <button class="wish ${isWished(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="المفضلة">${isWished(p.id) ? '♥' : '♡'}</button>
      <a href="product.html?id=${p.id}" class="p-img">${productImage(p)}</a>
      <div class="p-body">
        <small class="p-cat">${CATEGORIES[p.category] ? CATEGORIES[p.category].name : ''}</small>
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="p-price"><b>${fmtPrice(p.price)}</b>${p.oldPrice > p.price ? `<s>${fmtPrice(p.oldPrice)}</s>` : ''}</div>
        <button class="btn btn-block" data-add="${p.id}">أضف للسلة</button>
      </div>
    </article>`;
}