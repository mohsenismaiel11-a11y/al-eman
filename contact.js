// ===== صفحة تواصل معنا (البيانات من config.js) =====
const cards = [
  ['💬', 'واتساب', 'كلّمنا مباشرة', `https://wa.me/${BRAND.whatsapp}`],
  ['📞', 'اتصل بنا', BRAND.phone, `tel:${BRAND.phone}`],
  ['📘', 'فيسبوك', 'تابعنا', BRAND.facebook],
  ['📸', 'إنستجرام', 'تابعنا', BRAND.instagram]
];
document.getElementById('contacts').innerHTML = cards.map(([i, t, s, h]) =>
  `<a class="contact-card" href="${h}" target="_blank" rel="noopener"><i>${i}</i><h4>${t}</h4><span>${s}</span></a>`).join('');