// ===== لوحة التحكم: الطلبات + المنتجات =====
const app = document.getElementById('app');
const STATUSES = ['جديد', 'جاري التجهيز', 'تم الشحن', 'تم التسليم', 'ملغي'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const state = { pw: '', tab: 'dash', orders: [], products: [], reviews: [], shots: [], editing: null, msg: null, openOrder: '', statusFilter: '' };
try { state.pw = sessionStorage.getItem('adminPw') || ''; } catch (e) {}

async function api(method, path, body, raw) {
  const headers = { 'x-admin-password': state.pw };
  if (body && !raw) headers['Content-Type'] = 'application/json';
  if (raw) headers['Content-Type'] = raw;
  const r = await fetch(path, { method, headers, body: raw ? body : body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  let d; try { d = await r.json(); } catch (e) { throw new Error('السيرفر مش شغال (الصفحة لازم تتفتح من الموقع المرفوع)'); }
  if (r.status === 401) { logout(true); throw new Error('الباسورد غلط'); }
  if (!d.ok) throw new Error(d.error || 'حصل خطأ');
  return d;
}
function logout(silent) { state.pw = ''; try { sessionStorage.removeItem('adminPw'); } catch (e) {} if (!silent) render(); }
function flash(text, err) { state.msg = { text, err }; render(); setTimeout(() => { state.msg = null; render(); }, 3500); }

async function loadAll() {
  const [o, p] = await Promise.all([api('GET', '/api/orders'), fetch('/api/products', { cache: 'no-store' }).then(r => r.json())]);
  state.orders = o.orders;
  try { state.shots = (await fetch('/api/shots', { cache: 'no-store' }).then(r => r.json())).shots || []; } catch (e) { state.shots = []; }
  try { state.reviews = (await api('GET', '/api/reviews?all=1')).reviews; } catch (e) { state.reviews = []; }
  state.products = Array.isArray(p.products) ? p.products : PRODUCTS.map(x => ({ ...x }));   // أول مرة: منتجات products.js
}

// ---------- الشاشات ----------
function loginView(err) {
  app.innerHTML = `
    <div class="login-box">
      <h2>لوحة التحكم</h2>
      <p style="color:var(--muted)">${BRAND.name}</p>
      <form id="login">
        <div class="field"><label for="pw">الباسورد</label><input type="password" id="pw" autocomplete="current-password"></div>
        <div class="error-text">${esc(err || '')}</div>
        <button class="btn btn-block" type="submit">دخول</button>
      </form>
    </div>`;
  document.getElementById('login').onsubmit = async e => {
    e.preventDefault();
    state.pw = document.getElementById('pw').value;
    try {
      await loadAll();
      try { sessionStorage.setItem('adminPw', state.pw); } catch (x) {}
      render();
    } catch (x) { state.pw = ''; loginView(x.message); }
  };
}

const waLink = phone => 'https://wa.me/2' + phone;
const money = n => fmtPrice(n);

function dashView() {
  const live = state.orders.filter(o => o.status !== 'ملغي');
  const revenue = live.reduce((s, o) => s + o.total, 0);
  const news = state.orders.filter(o => o.status === 'جديد').length;
  return `
    <div class="stat-cards">
      <div class="stat"><b>${state.orders.length}</b><span>كل الطلبات</span></div>
      <div class="stat"><b>${news}</b><span>طلبات جديدة</span></div>
      <div class="stat"><b>${money(revenue)}</b><span>إجمالي المبيعات (بدون الملغي)</span></div>
      <div class="stat"><b>${state.products.length}</b><span>المنتجات</span></div>
    </div>
    <h3 style="color:var(--main)">آخر الطلبات</h3>
    ${ordersTable(state.orders.slice(0, 5), false)}`;
}

function ordersTable(list, full) {
  if (!list.length) return `<div class="empty">لسه مفيش طلبات.</div>`;
  return `<div class="table-scroll"><table class="tbl">
    <thead><tr><th>الطلب</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th>${full ? '<th></th>' : ''}</tr></thead>
    <tbody>${list.map(o => `
      <tr>
        <td><b>${esc(o.id)}</b></td>
        <td>${new Date(o.date).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}</td>
        <td>${esc(o.customer.name)}<br><small>${esc(o.customer.phone)}</small></td>
        <td>${money(o.total)}<br><span class="pill ${o.payment && o.payment !== 'cod' ? 'warn' : ''}">${esc(paymentOf(o.payment).name)}</span></td>
        <td><select data-status="${esc(o.id)}">${STATUSES.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
        ${full ? `<td><button class="btn btn-outline" data-toggle="${esc(o.id)}">تفاصيل</button></td>` : ''}
      </tr>
      ${full && state.openOrder === o.id ? `<tr class="detail-row"><td colspan="6">
        <b>العنوان:</b> ${esc(o.customer.governorate)} - ${esc(o.customer.address)}<br>
        ${o.customer.notes ? `<b>ملاحظات:</b> ${esc(o.customer.notes)}<br>` : ''}
        <b>المنتجات:</b> ${o.items.map(i => `${esc(i.name)} × ${i.qty} (${money(i.price * i.qty)})`).join(' ، ')}<br>
        <b>طريقة الدفع:</b> ${esc(paymentOf(o.payment).name)}${o.payment && o.payment !== 'cod' ? ' — <b>تأكد إن التحويل وصل قبل التجهيز</b>' : ''}<br>
        <b>الشحن:</b> ${o.shipping ? money(o.shipping) : 'مجاني'} &nbsp; <b>الإجمالي:</b> ${money(o.total)}<br>
        <a class="btn btn-wa" style="padding:6px 16px;margin-top:6px" href="${waLink(esc(o.customer.phone))}" target="_blank" rel="noopener">كلّم العميل على واتساب</a>
        <button class="btn btn-danger" style="padding:6px 16px;margin-top:6px" data-del-order="${esc(o.id)}">حذف الطلب</button>
      </td></tr>` : ''}`).join('')}
    </tbody></table></div>`;
}

function ordersView() {
  const list = state.statusFilter ? state.orders.filter(o => o.status === state.statusFilter) : state.orders;
  return `
    <div class="toolbar">
      <span class="count-text">${list.length} طلب</span>
      <select id="status-filter"><option value="">كل الحالات</option>${STATUSES.map(s => `<option ${s === state.statusFilter ? 'selected' : ''}>${s}</option>`).join('')}</select>
    </div>
    ${ordersTable(list, true)}`;
}

function reviewsView() {
  if (!state.reviews.length) return `<div class="empty">لسه مفيش آراء من العملاء.</div>`;
  return `<div class="table-scroll"><table class="tbl">
    <thead><tr><th>العميل</th><th>التقييم</th><th>الرأي</th><th>الحالة</th><th></th></tr></thead>
    <tbody>${state.reviews.map(r => `<tr>
      <td>${esc(r.name)}<br><small>${new Date(r.date).toLocaleDateString('ar-EG')}</small></td>
      <td style="color:#f5a623">${'★'.repeat(r.stars)}</td>
      <td style="max-width:320px;white-space:normal">${esc(r.text)}</td>
      <td><span class="pill ${r.approved ? '' : 'warn'}">${r.approved ? 'ظاهر في الموقع' : 'مستني موافقتك'}</span></td>
      <td><button class="btn ${r.approved ? 'btn-outline' : ''}" style="padding:6px 14px" data-rev-ok="${esc(r.id)}" data-val="${r.approved ? 0 : 1}">${r.approved ? 'إخفاء' : 'قبول ونشر'}</button>
          <button class="btn btn-danger" style="padding:6px 14px" data-rev-del="${esc(r.id)}">حذف</button></td>
    </tr>`).join('')}</tbody></table></div>`;
}

function shotsView() {
  return `
    <div class="toolbar">
      <span class="count-text">${state.shots.length} سكرين (الحد 60)</span>
    </div>
    <p style="color:var(--muted)">ارفع سكرينات آراء العملاء من الواتساب. بتظهر في صفحة "آراء العملاء" بنفس الترتيب. <b>امسح الاسم أو الرقم من السكرين قبل ما ترفعه لو العميل مش عايز يظهر.</b></p>
    <div style="margin:10px 0 16px"><input type="file" id="shot-file" accept="image/*" multiple><br><small id="shot-msg" style="color:var(--muted)">اختار صورة أو أكتر</small></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      ${state.shots.map((u, i) => `
        <div style="width:120px;text-align:center">
          <img src="${esc(u)}" alt="" style="width:120px;height:160px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">
          <div style="margin-top:4px">
            <button type="button" class="btn btn-outline" style="padding:2px 8px;font-size:12px" data-shot-up="${i}" ${i ? '' : 'disabled'}>▶</button>
            <button type="button" class="btn btn-outline" style="padding:2px 8px;font-size:12px" data-shot-dn="${i}" ${i < state.shots.length - 1 ? '' : 'disabled'}>◀</button>
            <button type="button" class="btn btn-danger" style="padding:2px 8px;font-size:12px" data-shot-del="${i}">حذف</button>
          </div>
        </div>`).join('') || '<div class="empty">لسه مفيش سكرينات.</div>'}
    </div>`;
}
async function saveShots() { const d = await api('PUT', '/api/shots', { shots: state.shots }); state.shots = d.shots; }

function productsView() {
  if (state.editing) return productForm(state.editing);
  return `
    <div class="toolbar">
      <span class="count-text">${state.products.length} منتج</span>
      <button class="btn" id="new-product">+ منتج جديد</button>
    </div>
    ${state.products.length ? `<div class="table-scroll"><table class="tbl">
      <thead><tr><th></th><th>الاسم</th><th>القسم</th><th>السعر</th><th>علامات</th><th></th></tr></thead>
      <tbody>${state.products.map(p => `
        <tr>
          <td>${p.image ? `<img class="thumb-sm" src="${esc(imgUrl(p.image))}" alt="">` : `<div class="thumb-sm">${esc(p.emoji || '🎁')}</div>`}</td>
          <td>${esc(p.name)}</td>
          <td>${esc((CATEGORIES[p.category] || {}).name || p.category)}</td>
          <td>${money(p.price)}${p.oldPrice > p.price ? `<br><s style="color:var(--muted)">${money(p.oldPrice)}</s>` : ''}</td>
          <td>${p.featured ? '<span class="pill">مميز</span>' : ''}${p.bestseller ? '<span class="pill">الأكثر مبيعًا</span>' : ''}</td>
          <td><button class="btn btn-outline" data-edit="${p.id}">تعديل</button> <button class="btn btn-danger" data-del="${p.id}">حذف</button></td>
        </tr>`).join('')}</tbody></table></div>` : `<div class="empty">مفيش منتجات. اضغط "منتج جديد".</div>`}`;
}

// كل صور المنتج (الرئيسية أولاً من غير تكرار)
function gallery(p) { return [...new Set([p.image, ...(p.images || [])].filter(Boolean))]; }

function productForm(p) {
  return `
    <form class="form-card" id="pform">
      <h3>${p.isNew ? 'منتج جديد' : 'تعديل المنتج'}</h3>
      <div class="form-grid">
        <div class="field full"><label>اسم المنتج</label><input type="text" id="f-name" value="${esc(p.name)}"></div>
        <div class="field"><label>القسم</label><select id="f-cat">${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${k === p.category ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
        <div class="field"><label>إيموجي (لو مفيش صورة)</label><input type="text" id="f-emoji" value="${esc(p.emoji)}" maxlength="4"></div>
        <div class="field"><label>السعر (${BRAND.currency})</label><input type="number" id="f-price" min="0" value="${p.price}"></div>
        <div class="field"><label>السعر قبل الخصم (اختياري)</label><input type="number" id="f-old" min="0" value="${p.oldPrice || ''}"></div>
        <div class="field full"><label>الوصف</label><textarea id="f-desc">${esc(p.desc)}</textarea></div>
        <div class="field full"><label>صور المنتج (لحد 6 صور، الأولى هي الرئيسية)</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            ${gallery(p).length ? gallery(p).map((im, i) => `
              <div style="width:96px;text-align:center">
                <img class="img-preview" style="width:96px;height:96px;object-fit:cover" src="${esc(imgUrl(im))}" alt="">
                <div style="font-size:12px;margin:2px 0;color:var(--muted)">${i === 0 ? '⭐ الرئيسية' : ''}</div>
                ${i ? `<button type="button" class="btn btn-outline" style="padding:2px 8px;font-size:12px" data-main="${i}">اجعلها رئيسية</button>` : ''}
                <button type="button" class="btn btn-outline" style="padding:2px 8px;font-size:12px;margin-top:3px" data-rmimg="${i}">حذف</button>
              </div>`).join('') : `<div class="img-preview thumb-sm" style="width:110px;height:110px;font-size:40px">${esc(p.emoji || '🎁')}</div>`}
          </div>
          <input type="file" id="f-file" accept="image/*" multiple ${gallery(p).length >= 6 ? 'disabled' : ''}><br><small id="f-upmsg" style="color:var(--muted)">اختار صورة أو أكتر من جهازك (بتتصغّر تلقائي)</small>
        </div>
      </div>
      <div class="check-row">
        <label><input type="checkbox" id="f-feat" ${p.featured ? 'checked' : ''}> منتج مميز (يظهر في الرئيسية)</label>
        <label><input type="checkbox" id="f-best" ${p.bestseller ? 'checked' : ''}> الأكثر مبيعًا</label>
      </div>
      <div class="error-text" id="f-err"></div>
      <button class="btn" type="submit">حفظ المنتج</button>
      <button class="btn btn-outline" type="button" id="f-cancel">إلغاء</button>
    </form>`;
}

function render() {
  if (!state.pw) return loginView();
  const tabs = [['dash', 'الملخص'], ['orders', 'الطلبات'], ['products', 'المنتجات'], ['reviews', 'الآراء المكتوبة'], ['shots', 'سكرينات الآراء']];
  app.innerHTML = `
    <div class="admin-top"><div class="in">
      <img class="brand-logo" src="${BRAND.logo}" alt="" onerror="this.style.display='none'">
      <h1>لوحة التحكم</h1>
      <a class="btn btn-outline" style="padding:6px 16px" href="index.html" target="_blank">الموقع</a>
      <button class="btn btn-outline" style="padding:6px 16px" id="logout">خروج</button>
    </div></div>
    <div class="admin-wrap">
      ${state.msg ? `<div class="admin-msg ${state.msg.err ? 'err' : ''}">${esc(state.msg.text)}</div>` : ''}
      <div class="admin-tabs">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${state.tab === k ? 'on' : ''}">${t}${k === 'orders' && state.orders.some(o => o.status === 'جديد') ? ' •' : ''}${k === 'reviews' && state.reviews.some(r => !r.approved) ? ' •' : ''}</button>`).join('')}
        <button id="refresh">تحديث ↻</button></div>
      ${state.tab === 'dash' ? dashView() : state.tab === 'orders' ? ordersView() : state.tab === 'reviews' ? reviewsView() : state.tab === 'shots' ? shotsView() : productsView()}
    </div>`;
  bind();
}

// ---------- الأحداث ----------
async function saveProducts() {
  const d = await api('PUT', '/api/products', { products: state.products });
  state.products = d.products;
}

function bind() {
  const $ = id => document.getElementById(id);
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; state.editing = null; render(); });
  $('logout').onclick = () => logout();
  $('refresh').onclick = async () => { try { await loadAll(); render(); flash('تم التحديث'); } catch (e) { flash(e.message, true); } };

  document.querySelectorAll('[data-status]').forEach(sel => sel.onchange = async () => {
    try {
      await api('PATCH', '/api/orders', { id: sel.dataset.status, status: sel.value });
      state.orders.find(o => o.id === sel.dataset.status).status = sel.value;
      flash('تم تغيير حالة الطلب');
    } catch (e) { flash(e.message, true); }
  });
  if ($('shot-file')) $('shot-file').onchange = async e => {
    const files = [...e.target.files]; let n = 0;
    for (const f of files) {
      if (state.shots.length >= 60) { $('shot-msg').textContent = 'الحد الأقصى 60 صورة'; break; }
      $('shot-msg').textContent = 'جاري رفع ' + (n + 1) + ' من ' + files.length + '...';
      try { const d = await api('POST', '/api/upload', await shrink(f, 1600), 'image/jpeg'); state.shots.push(d.url); n++; }
      catch (x) { $('shot-msg').textContent = x.message; break; }
    }
    try { await saveShots(); flash('تم رفع ' + n + ' سكرين'); } catch (x) { flash(x.message, true); }
  };
  const moveShot = async (i, d) => { const j = i + d; if (j < 0 || j >= state.shots.length) return; [state.shots[i], state.shots[j]] = [state.shots[j], state.shots[i]]; try { await saveShots(); render(); } catch (x) { flash(x.message, true); } };
  document.querySelectorAll('[data-shot-up]').forEach(b => b.onclick = () => moveShot(Number(b.dataset.shotUp), -1));
  document.querySelectorAll('[data-shot-dn]').forEach(b => b.onclick = () => moveShot(Number(b.dataset.shotDn), 1));
  document.querySelectorAll('[data-shot-del]').forEach(b => b.onclick = async () => {
    if (!confirm('حذف السكرين من الصفحة؟')) return;
    state.shots.splice(Number(b.dataset.shotDel), 1);
    try { await saveShots(); flash('تم الحذف'); } catch (x) { flash(x.message, true); }
  });
  document.querySelectorAll('[data-rev-ok]').forEach(b => b.onclick = async () => {
    try { await api('PATCH', '/api/reviews', { id: b.dataset.revOk, approved: b.dataset.val === '1' }); state.reviews.find(r => r.id === b.dataset.revOk).approved = b.dataset.val === '1'; flash(b.dataset.val === '1' ? 'تم نشر الرأي' : 'تم إخفاء الرأي'); } catch (e) { flash(e.message, true); }
  });
  document.querySelectorAll('[data-rev-del]').forEach(b => b.onclick = async () => {
    if (!confirm('حذف الرأي نهائيًا؟')) return;
    try { await api('DELETE', '/api/reviews?id=' + encodeURIComponent(b.dataset.revDel)); state.reviews = state.reviews.filter(r => r.id !== b.dataset.revDel); flash('تم حذف الرأي'); } catch (e) { flash(e.message, true); }
  });
  document.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => { state.openOrder = state.openOrder === b.dataset.toggle ? '' : b.dataset.toggle; render(); });
  document.querySelectorAll('[data-del-order]').forEach(b => b.onclick = async () => {
    if (!confirm('حذف الطلب نهائيًا؟')) return;
    try { await api('DELETE', '/api/orders?id=' + encodeURIComponent(b.dataset.delOrder)); state.orders = state.orders.filter(o => o.id !== b.dataset.delOrder); render(); flash('تم حذف الطلب'); }
    catch (e) { flash(e.message, true); }
  });
  const sf = $('status-filter'); if (sf) sf.onchange = () => { state.statusFilter = sf.value; render(); };

  const np = $('new-product');
  if (np) np.onclick = () => {
    state.editing = { isNew: true, id: Math.max(0, ...state.products.map(p => p.id)) + 1, name: '', price: '', oldPrice: 0, category: Object.keys(CATEGORIES)[0], emoji: '', image: '', images: [], desc: '', featured: false, bestseller: false };
    render();
  };
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { state.editing = { ...state.products.find(p => p.id === Number(b.dataset.edit)) }; render(); });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const p = state.products.find(x => x.id === Number(b.dataset.del));
    if (!confirm('حذف "' + p.name + '"؟')) return;
    const before = state.products;
    state.products = state.products.filter(x => x.id !== p.id);
    try { await saveProducts(); render(); flash('تم حذف المنتج'); } catch (e) { state.products = before; flash(e.message, true); }
  });

  const form = $('pform');
  if (form) {
    const p = state.editing;
    $('f-cancel').onclick = () => { state.editing = null; render(); };
    const setGallery = list => { p.images = list.slice(0, 6); p.image = p.images[0] || ''; };
    document.querySelectorAll('[data-rmimg]').forEach(b => b.onclick = () => { collect(); const g = gallery(p); g.splice(Number(b.dataset.rmimg), 1); setGallery(g); render(); });
    document.querySelectorAll('[data-main]').forEach(b => b.onclick = () => { collect(); const g = gallery(p); const [x] = g.splice(Number(b.dataset.main), 1); g.unshift(x); setGallery(g); render(); });
    $('f-file').onchange = async e => {
      const files = [...e.target.files]; if (!files.length) return;
      collect();
      const g = gallery(p);
      let done = 0;
      for (const file of files) {
        if (g.length >= 6) { $('f-upmsg').textContent = 'الحد الأقصى 6 صور'; break; }
        $('f-upmsg').textContent = 'جاري رفع الصورة ' + (done + 1) + ' من ' + files.length + '...';
        try {
          const blob = await shrink(file);
          const d = await api('POST', '/api/upload', blob, 'image/jpeg');
          g.push(d.url); done++;
        } catch (x) { $('f-upmsg').textContent = x.message; break; }
      }
      setGallery(g); render();
    };
    function collect() {
      p.name = $('f-name').value; p.category = $('f-cat').value; p.emoji = $('f-emoji').value;
      p.price = $('f-price').value; p.oldPrice = $('f-old').value; p.desc = $('f-desc').value;
      p.featured = $('f-feat').checked; p.bestseller = $('f-best').checked;
    }
    form.onsubmit = async e => {
      e.preventDefault(); collect();
      const err = $('f-err');
      if (p.name.trim().length < 2) return err.textContent = 'اكتب اسم المنتج';
      if (!(Number(p.price) >= 0) || p.price === '') return err.textContent = 'اكتب السعر';
      const item = { id: p.id, name: p.name.trim(), price: Number(p.price), oldPrice: Number(p.oldPrice) || 0, category: p.category, emoji: p.emoji.trim(), image: p.image, images: gallery(p), desc: p.desc.trim(), featured: p.featured, bestseller: p.bestseller };
      const before = state.products;
      state.products = p.isNew ? [...before, item] : before.map(x => x.id === item.id ? item : x);
      try { await saveProducts(); state.editing = null; render(); flash('تم حفظ المنتج'); }
      catch (x) { state.products = before; err.textContent = x.message; }
    };
  }
}

// بيصغّر الصورة (أقصى 900px) وبيحوّلها JPEG علشان تبقى خفيفة
function shrink(file, max = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => b ? resolve(b) : reject(new Error('تعذر معالجة الصورة')), 'image/jpeg', max > 900 ? 0.88 : 0.82);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => reject(new Error('الملف مش صورة صالحة'));
    img.src = URL.createObjectURL(file);
  });
}

// ---------- التشغيل ----------
(async () => {
  if (!state.pw) return loginView();
  try { await loadAll(); render(); } catch (e) { loginView(e.message); }
})();
