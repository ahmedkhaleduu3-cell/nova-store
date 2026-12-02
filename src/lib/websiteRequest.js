export const SITE_TYPES = [
  { value: "store", ar: "متجر إلكتروني", en: "Online store" },
  { value: "company", ar: "موقع شركة", en: "Company site" },
  { value: "portfolio", ar: "بورتفوليو / أعمالي", en: "Portfolio" },
  { value: "landing", ar: "صفحة هبوط", en: "Landing page" },
  { value: "blog", ar: "مدونة / أخبار", en: "Blog" },
  { value: "custom", ar: "فكرة مخصصة", en: "Custom idea" },
];

export const REQUEST_FEATURES = [
  { value: "cart", ar: "سلة ودفع إلكتروني", en: "Cart & checkout" },
  { value: "dashboard", ar: "لوحة تحكم", en: "Admin dashboard" },
  { value: "auth", ar: "حسابات للعملاء", en: "Customer accounts" },
  { value: "multilang", ar: "أكثر من لغة", en: "Multi-language" },
  { value: "seo", ar: "تهيئة لمحركات البحث", en: "SEO setup" },
  { value: "design", ar: "تصميم مخصص بالكامل", en: "Fully custom design" },
  { value: "links", ar: "ربط ديسكورد / واتساب", en: "Discord / WhatsApp links" },
  { value: "hosting", ar: "استضافة ودومين", en: "Hosting & domain" },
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