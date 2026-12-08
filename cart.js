// ===== صفحة السلة =====
const root = document.getElementById('cart');

function renderCart() {
  const lines = cartLines();
  if (!lines.length) {
    root.innerHTML = `<div class="empty" style="margin-top:30px"><span class="big">🛒</span>السلة فاضية.<br><a class="btn" href="shop.html">ابدأ التسوق</a></div>`;
    return;
  }
  const sub = cartTotal(), ship = shippingCost(sub), total = sub + ship;
  const left = BRAND.freeShippingFrom - sub;

  root.innerHTML = `
    <div class="cart-layout">
      <div>
        ${lines.map(l => `
          <div class="cart-item">
            <a class="ci-img" href="product.html?id=${l.product.id}">${productImage(l.product)}</a>
            <div class="ci-info">
              <h4><a href="product.html?id=${l.product.id}">${l.product.name}</a></h4>
              <small>${fmtPrice(l.product.price)} للقطعة</small><br>
              <button class="remove" data-remove="${l.id}">🗑 حذف</button>
            </div>
            <div class="qty">
              <button data-dec="${l.id}">−</button>
              <input type="number" min="1" value="${l.qty}" data-qty="${l.id}">
              <button data-inc="${l.id}">+</button>
            </div>
            <div class="ci-total">${fmtPrice(l.product.price * l.qty)}</div>
          </div>`).join('')}
        <button class="btn btn-outline" id="clear">تفريغ السلة</button>
      </div>
      <aside class="summary">
        <h3>ملخص الطلب</h3>
        <div class="summary-row"><span>المنتجات</span><span>${fmtPrice(sub)}</span></div>
        <div class="summary-row"><span>الشحن</span><span>${ship ? fmtPrice(ship) : 'مجاني'}</span></div>
        ${ship && BRAND.freeShippingFrom > 0 && left > 0 ? `<div class="free-note">أضف ${fmtPrice(left)} وخد شحن مجاني</div>` : ''}
        <div class="summary-total"><span>الإجمالي</span><span>${fmtPrice(total)}</span></div>
        <a href="checkout.html" class="btn btn-block">إتمام الطلب</a>
        <a href="shop.html" class="btn btn-outline btn-block" style="margin-top:8px">كمّل تسوق</a>
      </aside>
    </div>`;
}

root.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const cur = id => (getCart().find(i => i.id === Number(id)) || { qty: 1 }).qty;
  if (t.dataset.inc) setQty(t.dataset.inc, cur(t.dataset.inc) + 1);
  else if (t.dataset.dec) setQty(t.dataset.dec, cur(t.dataset.dec) - 1);
  else if (t.dataset.remove) removeFromCart(t.dataset.remove);
  else if (t.id === 'clear' && confirm('تفريغ السلة؟')) clearCart();
});
root.addEventListener('change', e => {
  if (e.target.dataset.qty) setQty(e.target.dataset.qty, Math.max(1, parseInt(e.target.value, 10) || 1));
});
document.addEventListener('store-changed', renderCart);
whenProducts(renderCart);