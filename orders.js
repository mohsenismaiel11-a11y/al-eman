// ===== صفحة طلباتي (الحالة بتتحدث من السيرفر لما يكون شغال) =====
const root = document.getElementById('orders');
const cls = s => (s === 'تم التسليم' ? 'done' : s === 'ملغي' ? 'cancel' : '');

function draw(orders) {
  if (!orders.length) {
    root.innerHTML = `<div class="empty"><span class="big">📦</span>مفيش طلبات لسه.<br><a class="btn" href="shop.html">ابدأ التسوق</a></div>`;
    return;
  }
  root.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-head">
        <span>طلب رقم <b>${o.id}</b></span>
        <span>${new Date(o.date).toLocaleDateString('ar-EG')}</span>
        <span class="status ${cls(o.status)}">${o.status}</span>
      </div>
      ${o.items.map(i => `<div class="order-line"><span>${i.name} × ${i.qty}</span><b>${fmtPrice(i.price * i.qty)}</b></div>`).join('')}
      <div class="summary-row"><span>الشحن</span><span>${o.shipping ? fmtPrice(o.shipping) : 'مجاني'}</span></div>
      <div class="summary-total"><span>الإجمالي</span><span>${fmtPrice(o.total)}</span></div>
      <small class="note" style="color:var(--muted)">${o.customer.governorate} - ${o.customer.address}</small>
    </div>`).join('');
}

async function syncStatuses() {
  const orders = getOrders();
  if (!orders.length) return;
  try {
    const r = await fetch('/api/orders?ids=' + orders.map(o => o.id).join(','), { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (!d.ok) return;
    let changed = false;
    orders.forEach(o => { const s = d.statuses[o.id]; if (s && s !== o.status) { o.status = s; changed = true; } });
    if (changed) { saveJSON('orders', orders); draw(orders); }
  } catch (e) { /* مفيش سيرفر */ }
}

draw(getOrders());
syncStatuses();