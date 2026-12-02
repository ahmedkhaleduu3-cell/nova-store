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