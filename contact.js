// ===== صفحة تواصل معنا (البيانات من config.js) =====
const ICONS = {
  whatsapp: '<svg viewBox="0 0 32 32" width="68" height="68"><defs><linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eea8a"/><stop offset="1" stop-color="#128c3e"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="url(#gw)"/><path d="M16 6.5a9.5 9.5 0 0 0-8.1 14.4L6.5 25.5l4.7-1.2A9.5 9.5 0 1 0 16 6.5z" fill="none" stroke="#fff" stroke-width="1.8"/><path transform="translate(5.5 5.5) scale(.66)" d="M11 8.5l2.3 4-1.6 1.6c1.1 2.3 2.7 3.9 5 5l1.6-1.6 4 2.3c.3 1.4-1.1 3.2-2.8 3.2C14.8 23 9 17.2 9 11.3c0-1.7 1.2-3 2-2.800z" fill="#fff"/></svg>',
  phone: '<svg viewBox="0 0 32 32" width="68" height="68"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f06292"/><stop offset="1" stop-color="#ad1457"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="url(#gp)"/><path d="M11 8.5l2.3 4-1.6 1.600c1.1 2.3 2.7 3.9 5 5l1.6-1.6 4 2.300c.3 1.4-1.1 3.2-2.8 3.200C14.8 23 9 17.2 9 11.300c0-1.7 1.2-3 2-2.800z" fill="#fff"/></svg>',
  facebook: '<svg viewBox="0 0 32 32" width="68" height="68"><defs><linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#0b4fc4"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="url(#gf)"/><path d="M17.7 26v-8.500h2.800l.5-3.300h-3.300v-2.100c0-.9.4-1.7 1.8-1.700H21V7.500s-1.2-.2-2.4-.2c-2.5 0-4.1 1.5-4.1 4.200v2.700h-2.700v3.300h2.700V26z" fill="#fff"/></svg>',
  instagram: '<svg viewBox="0 0 32 32" width="68" height="68"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="url(#ig)"/><rect x="8.5" y="8.5" width="15" height="15" rx="4.5" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="16" cy="16" r="3.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="20.7" cy="11.3" r="1.1" fill="#fff"/></svg>'
};
const cards = [
  [ICONS.whatsapp, 'واتساب', '', `https://wa.me/${BRAND.whatsapp}`],
  [ICONS.phone, 'اتصل بنا', '', `tel:${BRAND.phone}`],
  [ICONS.facebook, 'فيسبوك', 'تابعنا', BRAND.facebook],
  [ICONS.instagram, 'إنستجرام', 'تابعنا', BRAND.instagram]
];
document.getElementById('contacts').innerHTML = cards.map(([i, t, s, h]) =>
  `<a class="contact-card" href="${h}" target="_blank" rel="noopener"><i>${i}</i><h4>${t}</h4>${s ? `<span>${s}</span>` : ''}</a>`).join('');
