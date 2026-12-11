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
  handmade:    { name: 'هاند ميد',   icon: '🧶', image: 'images/categories/handmade.jpg', page: 'shop.html?cat=handmade' },
  gifts:       { name: 'الهدايا',    icon: '🎁', image: 'images/categories/gifts.jpg', page: 'shop.html?cat=gifts' },
  accessories: { name: 'إكسسوارات',  icon: '💍', image: 'images/categories/accessories.jpg', page: 'shop.html?cat=accessories' },
  home:        { name: 'أدوات منزلية', icon: '🏠', image: 'images/categories/home.jpg', page: 'shop.html?cat=home' },
  appliances:  { name: 'أجهزة كهربائية', icon: '🔌', image: 'images/categories/appliances.jpg', page: 'shop.html?cat=appliances' },
  cosmetics:   { name: 'مستحضرات تجميل', icon: '💄', image: 'images/categories/cosmetics.jpg', page: 'shop.html?cat=cosmetics' }
};

// آراء العملاء: ضيف رأي حقيقي من عميل بالشكل ده (القسم بيظهر في الصفحة الرئيسية لما تضيف رأي واحد على الأقل)
// مثال: { name: 'اسم العميل', text: 'نص الرأي', stars: 5 },
const REVIEWS = [
];

// طرق الدفع (غيّر الأرقام هنا بس). id لازم يفضل cod / instapay / wallet
const PAYMENTS = [
  { id: 'cod',      name: 'الدفع عند الاستلام', icon: '💵', note: 'بتدفع للمندوب لما الطلب يوصلك.' },
  { id: 'instapay', name: 'InstaPay (تحويل فوري)', icon: '🏦', number: '01080970235', holder: 'اسم صاحب الحساب', note: 'حوّل المبلغ على رقم أو عنوان InstaPay ده.' },
  { id: 'wallet',   name: 'محفظة إلكترونية (فودافون كاش وغيره)', icon: '📱', number: '01080970235', holder: 'اسم صاحب المحفظة', note: 'حوّل المبلغ على رقم المحفظة ده.' }
];
function paymentOf(id) { return PAYMENTS.find(p => p.id === id) || PAYMENTS[0]; }
