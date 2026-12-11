// ===== صفحة تواصل معنا (البيانات من config.js) =====
// أيقونات خطية (بتاخد لون الكارت) بدل الدواير الملونة
const ICONS = {
  whatsapp: '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4.500a11.5 11.5 0 0 0-9.9 17.300L4.5 27.500l5.9-1.500A11.5 11.5 0 1 0 16 4.500z"/><path d="M11.7 10.800c.4-.7.8-.7 1.2-.5l1 2.200c.1.4-.5 1.1-.9 1.5.8 1.9 2.4 3.3 4.4 4.1.5-.5 1-1.2 1.5-1.100l2.1 1c.4.3.4.7 0 1.4-.7 1.2-2.2 1.8-3.6 1.4-3.6-1-6.2-3.8-6.9-6.4-.3-1 0-2.2.5-3.100z" fill="currentColor" stroke="none"/></svg>',
  phone: '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.500l3.6 6-2.5 2.500c1.7 3.5 4.1 5.9 7.5 7.600l2.5-2.5 6 3.600c.4 2.1-1.7 4.8-4.2 4.800C14 27.5 4.5 18 4.5 9.700c0-2.5 2.7-4.6 5-4.200z"/></svg>',
  facebook: '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12"/><path d="M17.3 28V17.500h3.200l.5-3.600h-3.700v-2.300c0-1 .4-1.8 1.9-1.800H21V6.700a24 24 0 0 0-2.7-.2c-2.7 0-4.5 1.6-4.5 4.600v2.800h-3.100v3.600h3.100V28"/></svg>',
  instagram: '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="22" height="22" rx="6.5"/><circle cx="16" cy="16" r="5.2"/><circle cx="22.6" cy="9.4" r="1.3" fill="currentColor" stroke="none"/></svg>'
};
const cards = [
  [ICONS.whatsapp, 'واتساب', '', `https://wa.me/${BRAND.whatsapp}`],
  [ICONS.phone, 'اتصل بنا', '', `tel:${BRAND.phone}`],
  [ICONS.facebook, 'فيسبوك', 'تابعنا', BRAND.facebook],
  [ICONS.instagram, 'إنستجرام', 'تابعنا', BRAND.instagram]
];
document.getElementById('contacts').innerHTML = cards.map(([i, t, s, h]) =>
  `<a class="contact-card" href="${h}" target="_blank" rel="noopener"><i>${i}</i><h4>${t}</h4>${s ? `<span>${s}</span>` : ''}</a>`).join('');
