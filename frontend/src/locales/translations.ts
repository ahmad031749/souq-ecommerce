export type Lang = "en" | "ur" | "ar";

export const translations: Record<Lang, Record<string, string>> = {
  en: {
    home: "Home", products: "Products", cart: "Cart", login: "Login", logout: "Logout",
    register: "Register", admin: "Admin", featured: "Featured Products", shopNow: "Shop Now",
    addToCart: "Add to Cart", search: "Search products...", voiceSearch: "Voice search",
    askAI: "Ask our AI assistant", checkout: "Checkout", total: "Total", empty: "Your cart is empty",
    price: "Price", stock: "In stock", categories: "Categories", quantity: "Qty",
    placeOrder: "Place Order", orderPlaced: "Order placed successfully!", listening: "Listening...",
    voiceOrderHint: "Say e.g. 'order two coffee maker'", darkMode: "Dark mode", remove: "Remove"
  },
  ur: {
    home: "ہوم", products: "مصنوعات", cart: "ٹوکری", login: "لاگ ان", logout: "لاگ آؤٹ",
    register: "رجسٹر", admin: "ایڈمن", featured: "نمایاں مصنوعات", shopNow: "ابھی خریدیں",
    addToCart: "ٹوکری میں ڈالیں", search: "مصنوعات تلاش کریں...", voiceSearch: "آواز سے تلاش",
    askAI: "AI اسسٹنٹ سے پوچھیں", checkout: "چیک آؤٹ", total: "کل رقم", empty: "آپ کی ٹوکری خالی ہے",
    price: "قیمت", stock: "اسٹاک میں", categories: "اقسام", quantity: "تعداد",
    placeOrder: "آرڈر کریں", orderPlaced: "آرڈر کامیابی سے ہو گیا!", listening: "سن رہا ہے...",
    voiceOrderHint: "مثلاً کہیں 'دو کافی میکر آرڈر کرو'", darkMode: "ڈارک موڈ", remove: "ہٹائیں"
  },
  ar: {
    home: "الرئيسية", products: "المنتجات", cart: "السلة", login: "تسجيل الدخول", logout: "تسجيل الخروج",
    register: "إنشاء حساب", admin: "المشرف", featured: "منتجات مميزة", shopNow: "تسوق الآن",
    addToCart: "أضف إلى السلة", search: "ابحث عن المنتجات...", voiceSearch: "بحث صوتي",
    askAI: "اسأل مساعد الذكاء الاصطناعي", checkout: "الدفع", total: "المجموع", empty: "سلتك فارغة",
    price: "السعر", stock: "متوفر", categories: "الفئات", quantity: "الكمية",
    placeOrder: "إتمام الطلب", orderPlaced: "تم الطلب بنجاح!", listening: "يستمع...",
    voiceOrderHint: "قل مثلاً 'اطلب اثنين صانع القهوة'", darkMode: "الوضع الداكن", remove: "إزالة"
  }
};
