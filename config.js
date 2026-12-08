// ===== إعدادات البراند (غيّر الأرقام واللينكات هنا بس) =====
const BRAND = {
  name: 'Al Eman Brand',
  nameAr: 'الإيمان',
  tagline: 'منتجات هاند ميد وهدايا بلمسة خاصة',
  whatsapp: '201080970235',            // رقم الواتساب بصيغة دولية بدون + (مثال: 201012345678)
  phone: '01080970235',
  facebook: 'https://www.facebook.com/share/19jNST1Vwu/',
  instagram: 'https://instagram.com/',
  logo: 'images/emy.png',            // ضع اللوجو هنا (png)
  currency: 'ج.م',
  shipping: 50,                        // مصاريف الشحن
  freeShippingFrom: 1000               // الشحن مجاني لو الطلب وصل للمبلغ ده (0 = مفيش شحن مجاني)
};

// الأقسام
const CATEGORIES = {
  handmade:    { name: 'هاند ميد',   icon: '🧶', page: 'shop.html?cat=handmade' },
  gifts:       { name: 'الهدايا',    icon: '🎁', page: 'shop.html?cat=gifts' },
  accessories: { name: 'إكسسوارات',  icon: '💍', page: 'shop.html?cat=accessories' }
};

// طرق الدفع (غيّر الأرقام والأسماء هنا بس). id لازم يفضل cod / instapay / wallet
const PAYMENTS = [
  { id: 'cod',      name: 'الدفع عند الاستلام', icon: '💵', note: 'بتدفع للمندوب لما الطلب يوصلك.' },
  { id: 'instapay', name: 'InstaPay (تحويل فوري)', icon: '🏦', number: '01080970235', holder: 'اسم صاحب الحساب', note: 'حوّل المبلغ على رقم أو عنوان InstaPay ده.' },
  { id: 'wallet',   name: 'محفظة إلكترونية (فودافون كاش وغيره)', icon: '📱', number: '01080970235', holder: 'اسم صاحب المحفظة', note: 'حوّل المبلغ على رقم المحفظة ده.' }
];
function paymentOf(id) { return PAYMENTS.find(p => p.id === id) || PAYMENTS[0]; }