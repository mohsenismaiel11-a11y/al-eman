// ===== المنتجات (بيانات تجريبية: عدّلها بمنتجاتك) =====
// image: اسم الصورة داخل images/products/ (سيبها '' لو مفيش صورة، هيظهر الإيموجي)
const PRODUCTS = [
  { id: 1,  name: 'ميدالية كروشيه',          price: 60,  oldPrice: 80,  category: 'handmade',    emoji: '🧶', image: '', featured: true,  bestseller: true,  desc: 'ميدالية كروشيه مصنوعة يدويًا بخيوط ناعمة وألوان ثابتة.' },
  { id: 2,  name: 'شنطة كروشيه صغيرة',        price: 350, oldPrice: 0,   category: 'handmade',    emoji: '👜', image: '', featured: true,  bestseller: false, desc: 'شنطة كروشيه عملية بتفصيل يدوي ومقاس مناسب للخروج.' },
  { id: 3,  name: 'مفرش تطريز يدوي',          price: 220, oldPrice: 260, category: 'handmade',    emoji: '🪡', image: '', featured: false, bestseller: true,  desc: 'مفرش بتطريز يدوي دقيق يناسب الصالون والسفرة.' },
  { id: 4,  name: 'دمية أميجورومي',           price: 180, oldPrice: 0,   category: 'handmade',    emoji: '🧸', image: '', featured: true,  bestseller: false, desc: 'دمية صغيرة مصنوعة يدويًا، هدية لطيفة للأطفال.' },
  { id: 5,  name: 'بوكس هدية ملكي',           price: 450, oldPrice: 520, category: 'gifts',       emoji: '🎁', image: '', featured: true,  bestseller: true,  desc: 'بوكس هدايا متكامل بتغليف أنيق وكارت إهداء.' },
  { id: 6,  name: 'بوكس هدية مصغّر',          price: 250, oldPrice: 0,   category: 'gifts',       emoji: '🎀', image: '', featured: false, bestseller: true,  desc: 'بوكس صغير مناسب للمناسبات السريعة.' },
  { id: 7,  name: 'شمعة معطرة هاند ميد',      price: 120, oldPrice: 0,   category: 'gifts',       emoji: '🕯️', image: '', featured: false, bestseller: false, desc: 'شمعة بخلاصة عطرية هادئة، مدة احتراق طويلة.' },
  { id: 8,  name: 'سبحة خرز يدوية',           price: 150, oldPrice: 0,   category: 'accessories', emoji: '📿', image: '', featured: true,  bestseller: false, desc: 'سبحة خرز بألوان هادية تتناسب مع كل الأذواق.' },
  { id: 9,  name: 'سوار خرز',                 price: 90,  oldPrice: 110, category: 'accessories', emoji: '💍', image: '', featured: false, bestseller: true,  desc: 'سوار خرز مرن بتصميم ناعم.' },
  { id: 10, name: 'أقراط ستانلس',             price: 130, oldPrice: 0,   category: 'accessories', emoji: '✨', image: '', featured: false, bestseller: false, desc: 'أقراط ستانلس مقاوم للصدأ ولا يتغير لونه.' },
  { id: 11, name: 'طقم إكسسوار كامل',         price: 480, oldPrice: 560, category: 'accessories', emoji: '💎', image: '', featured: true,  bestseller: true,  desc: 'طقم (سلسلة + أقراط + سوار) هدية مميزة.' },
  { id: 12, name: 'هيربند كروشيه',            price: 70,  oldPrice: 0,   category: 'handmade',    emoji: '🎀', image: '', featured: false, bestseller: false, desc: 'هيربند كروشيه مريح وخفيف.' }
];