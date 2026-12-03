export const SITE_TYPES = [
  { value: "fashion", ar: "مواقع محلات الملابس والأزياء", en: "Clothing & fashion stores" },
  { value: "restaurants", ar: "مواقع المطاعم والكافيهات", en: "Restaurants & cafés" },
  { value: "discord_stores", ar: "مواقع متاجر Discord", en: "Discord store sites" },
  { value: "discord_services", ar: "محلات بيع وشحن خدمات Discord", en: "Discord services & top-up shops" },
  { value: "discord_servers", ar: "مواقع سيرفرات Discord", en: "Discord server sites" },
  { value: "gaming", ar: "متاجر الألعاب والشحن", en: "Gaming & top-up stores" },
  { value: "corporate", ar: "مواقع الشركات والمؤسسات", en: "Corporate & organization sites" },
  { value: "personal_brand", ar: "مواقع البراندات الشخصية", en: "Personal brand sites" },
  { value: "electronics", ar: "متاجر المنتجات الإلكترونية", en: "Electronics stores" },
  { value: "design_services", ar: "خدمات التصميم والجرافيك", en: "Design & graphics services" },
  { value: "realestate", ar: "مواقع العقارات", en: "Real estate sites" },
  { value: "booking_services", ar: "مواقع الحجوزات والخدمات", en: "Booking & services sites" },
];

export const REQUEST_FEATURES = [
  { value: "cart", ar: "سلة شراء ودفع", en: "Cart & checkout" },
  { value: "booking", ar: "نظام حجز مواعيد", en: "Booking system" },
  { value: "dashboard", ar: "لوحة تحكم", en: "Admin dashboard" },
  { value: "payment", ar: "دفع إلكتروني", en: "Online payments" },
  { value: "multilang", ar: "تعدد اللغات", en: "Multi-language" },
  { value: "blog", ar: "مدونة / مقالات", en: "Blog / articles" },
  { value: "discord", ar: "ربط Discord", en: "Discord integration" },
  { value: "chat", ar: "شات مباشر", en: "Live chat" },
  { value: "seo", ar: "تحسين SEO", en: "SEO setup" },
  { value: "gallery", ar: "معرض أعمال", en: "Portfolio gallery" },
  { value: "login", ar: "تسجيل دخول العملاء", en: "Customer login" },
  { value: "notifications", ar: "إشعارات بريدية", en: "Email notifications" },
];

export const BUDGET_OPTIONS = [
  { value: 5000, ar: "أقل من 5,000 ج.م", en: "Under 5,000 EGP" },
  { value: 10000, ar: "5,000 – 10,000 ج.م", en: "5,000 – 10,000 EGP" },
  { value: 20000, ar: "10,000 – 20,000 ج.م", en: "10,000 – 20,000 EGP" },
  { value: 50000, ar: "20,000 – 50,000 ج.م", en: "20,000 – 50,000 EGP" },
  { value: 100000, ar: "أكثر من 50,000 ج.م", en: "Over 50,000 EGP" },
];

export const SITE_STYLES = [
  { value: "modern", ar: "عصري", en: "Modern" },
  { value: "minimal", ar: "بسيط ونظيف", en: "Minimal" },
  { value: "bold", ar: "جريء وقوي", en: "Bold" },
  { value: "classic", ar: "كلاسيكي", en: "Classic" },
  { value: "luxury", ar: "فخم", en: "Luxury" },
];

export const COLOR_PALETTES = [
  { id: "nova", ar: "أزرق نوفا", en: "Nova blue", colors: ["#050505", "#008CFF", "#E8F4FF"] },
  { id: "midnight", ar: "ليلي بنفسجي", en: "Midnight violet", colors: ["#0B0614", "#7C3AED", "#F3E8FF"] },
  { id: "emerald", ar: "أخضر زمردي", en: "Emerald", colors: ["#04120C", "#10B981", "#ECFDF5"] },
  { id: "crimson", ar: "أحمر ناري", en: "Crimson", colors: ["#120404", "#EF4444", "#FFF1F2"] },
  { id: "gold", ar: "ذهبي فاخر", en: "Luxury gold", colors: ["#0F0C05", "#D4AF37", "#FFF8E1"] },
  { id: "light", ar: "أبيض بسيط", en: "Clean light", colors: ["#FFFFFF", "#2563EB", "#0F172A"] },
];

export function siteTypeLabel(value, lang) {
  const entry = SITE_TYPES.find((item) => item.value === value);
  if (!entry) return value || "";
  return lang === "en" ? entry.en : entry.ar;
}

export function featureLabel(value, lang) {
  const entry = REQUEST_FEATURES.find((item) => item.value === value);
  if (!entry) return value;
  return lang === "en" ? entry.en : entry.ar;
}

export function styleLabel(value, lang) {
  const entry = SITE_STYLES.find((item) => item.value === value);
  if (!entry) return value || "";
  return lang === "en" ? entry.en : entry.ar;
}

export function paletteLabel(value, lang) {
  const entry = COLOR_PALETTES.find((item) => item.id === value);
  if (!entry) return lang === "en" ? "Custom colors" : "ألوان مخصصة";
  return lang === "en" ? entry.en : entry.ar;
}