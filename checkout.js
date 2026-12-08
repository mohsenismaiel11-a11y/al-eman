// ===== إتمام الطلب: بيحفظ الطلب ويجهّز رسالة واتساب =====
const root = document.getElementById('checkout');
const GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','البحيرة','الغربية','المنوفية','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];

// بيحوّل الأرقام العربية لإنجليزي
const digits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

// بيانات التحويل (رقم + اسم + زرار نسخ)
function transferBox(pay, total) {
  if (!pay.number) return `<div class="pay-info">${pay.note}</div>`;
  return `<div class="pay-info">
      ${pay.note}<br>
      المبلغ المطلوب: <b>${fmtPrice(total)}</b><br>
      الرقم: <span class="num">${pay.number}</span>
      <button type="button" class="btn btn-outline" data-copy="${pay.number}">نسخ</button><br>
      الاسم: <b>${pay.holder || ''}</b><br>
      <small>بعد التحويل ابعت صورة التحويل على واتساب مع الطلب.</small>
    </div>`;
}

function showForm() {
  const lines = cartLines();
  if (!lines.length) {
    root.innerHTML = `<div class="empty" style="margin-top:30px"><span class="big">🛒</span>السلة فاضية.<br><a class="btn" href="shop.html">ابدأ التسوق</a></div>`;
    return;
  }
  const sub = cartTotal(), ship = shippingCost(sub), total = sub + ship;
  root.innerHTML = `
    <div class="checkout-layout">
      <form class="form-card" id="form" novalidate>
        <h3>بيانات التوصيل</h3>
        <div class="form-row">
          <div class="field"><label for="c-name">الاسم بالكامل</label><input type="text" id="c-name" autocomplete="name"></div>
          <div class="field"><label for="c-phone">رقم الموبايل</label><input type="tel" id="c-phone" placeholder="01XXXXXXXXX" autocomplete="tel"></div>
        </div>
        <div class="field"><label for="c-gov">المحافظة</label>
          <select id="c-gov"><option value="">اختر المحافظة</option>${GOVS.map(g => `<option>${g}</option>`).join('')}</select></div>
        <div class="field"><label for="c-address">العنوان بالتفصيل</label><textarea id="c-address" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"></textarea></div>
        <div class="field"><label for="c-notes">ملاحظات (اختياري)</label><textarea id="c-notes"></textarea></div>

        <h3 style="margin-top:22px">طريقة الدفع</h3>
        <div id="pay-list">
          ${PAYMENTS.map((p, i) => `<label class="pay-opt ${i ? '' : 'on'}"><input type="radio" name="pay" value="${p.id}" ${i ? '' : 'checked'}><span>${p.icon} ${p.name}</span></label>`).join('')}
        </div>
        <div id="pay-box"></div>

        <div class="error-text" id="err"></div>
        <button type="submit" class="btn btn-wa btn-block">تأكيد الطلب عبر واتساب</button>
      </form>
      <aside class="summary">
        <h3>طلبك</h3>
        ${lines.map(l => `<div class="order-line"><span>${l.product.name} × ${l.qty}</span><b>${fmtPrice(l.product.price * l.qty)}</b></div>`).join('')}
        <div class="summary-row"><span>المنتجات</span><span>${fmtPrice(sub)}</span></div>
        <div class="summary-row"><span>الشحن</span><span>${ship ? fmtPrice(ship) : 'مجاني'}</span></div>
        <div class="summary-total"><span>الإجمالي</span><span>${fmtPrice(total)}</span></div>
        <a href="cart.html" class="btn btn-outline btn-block">تعديل السلة</a>
      </aside>
    </div>`;

  const box = document.getElementById('pay-box');
  const chosen = () => paymentOf(document.querySelector('input[name="pay"]:checked').value);
  const drawPay = () => {
    const p = chosen();
    document.querySelectorAll('.pay-opt').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
    box.innerHTML = p.id === 'cod' ? `<div class="pay-info">${p.note}</div>` : transferBox(p, total);
  };
  document.getElementById('pay-list').addEventListener('change', drawPay);
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    try { navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'تم النسخ ✔'; } catch (x) {}
  });
  drawPay();
  document.getElementById('form').addEventListener('submit', submit);
}

function submit(e) {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const phone = digits(v('c-phone')).replace(/\s|-/g, '');
  const err = document.getElementById('err');
  if (v('c-name').length < 3) return err.textContent = 'اكتب اسمك بالكامل';
  if (!/^01[0125]\d{8}$/.test(phone)) return err.textContent = 'رقم الموبايل لازم يبقى 11 رقم ويبدأ بـ 01';
  if (!v('c-gov')) return err.textContent = 'اختار المحافظة';
  if (v('c-address').length < 8) return err.textContent = 'اكتب العنوان بالتفصيل';
  err.textContent = '';

  const pay = paymentOf(document.querySelector('input[name="pay"]:checked').value);
  const lines = cartLines(), sub = cartTotal(), ship = shippingCost(sub);
  const order = {
    id: 'AE' + Date.now().toString().slice(-7),
    date: new Date().toISOString(),
    status: 'جديد',
    payment: pay.id,
    customer: { name: v('c-name'), phone, governorate: v('c-gov'), address: v('c-address'), notes: v('c-notes') },
    items: lines.map(l => ({ id: l.id, name: l.product.name, price: l.product.price, qty: l.qty })),
    subtotal: sub, shipping: ship, total: sub + ship
  };

  const msg = [
    `طلب جديد من ${BRAND.name}`, `رقم الطلب: ${order.id}`, '',
    `الاسم: ${order.customer.name}`, `الموبايل: ${phone}`,
    `العنوان: ${order.customer.governorate} - ${order.customer.address}`, '', 'المنتجات:',
    ...order.items.map(i => `- ${i.name} × ${i.qty} = ${fmtPrice(i.price * i.qty)}`), '',
    `الشحن: ${ship ? fmtPrice(ship) : 'مجاني'}`, `الإجمالي: ${fmtPrice(order.total)}`,
    `طريقة الدفع: ${pay.name}${pay.id !== 'cod' ? ' (هبعت صورة التحويل)' : ''}`,
    order.customer.notes ? `ملاحظات: ${order.customer.notes}` : ''
  ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
  const waUrl = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(msg)}`;

  addOrder(order);
  sendOrder(order);
  clearCart();
  root.innerHTML = `
    <div class="success">
      <div class="big">✅</div>
      <h2>تم تسجيل طلبك</h2>
      <p>رقم طلبك: <b>${order.id}</b><br>الإجمالي: <b>${fmtPrice(order.total)}</b><br>طريقة الدفع: <b>${pay.name}</b></p>
      ${pay.id !== 'cod' ? transferBox(pay, order.total) : ''}
      <p>اضغط الزرار تحت علشان نكمّل تأكيد الطلب على واتساب${pay.id !== 'cod' ? '، وابعت صورة التحويل هناك' : ''}.</p>
      <a class="btn btn-wa" href="${waUrl}" target="_blank" rel="noopener">فتح واتساب وإرسال الطلب</a>
      <a class="btn btn-outline" href="shop.html">كمّل تسوق</a>
    </div>`;
  root.addEventListener('click', ev => {
    const b = ev.target.closest('[data-copy]'); if (!b) return;
    try { navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'تم النسخ ✔'; } catch (x) {}
  });
  window.open(waUrl, '_blank');
}

whenProducts(showForm);