export const CURRENCY_LABELS = { EGP: "ج.م", USD: "$", EUR: "€", SAR: "ر.س", AED: "د.إ" };

export function formatPrice(value, currency = "EGP") {
  const amount = Number(value || 0);
  const label = CURRENCY_LABELS[currency] || currency;
  return `${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${label}`;
}

export function formatDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const text = date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "UTC",
  });
  // Left-to-right isolate: keeps Latin dates readable inside an RTL layout.
  return `\u2066${text}\u2069`;
}

export const ORDER_STATUS = {
  new: { ar: "جديد", en: "New", tone: "border-white/15 bg-white/[0.06] text-white/70" },
  reviewing: { ar: "قيد المراجعة", en: "Reviewing", tone: "border-amber-400/30 bg-amber-400/10 text-amber-300" },
  accepted: { ar: "مقبول", en: "Accepted", tone: "border-primary/35 bg-primary/10 text-primary" },
  in_progress: { ar: "قيد التنفيذ", en: "In progress", tone: "border-violet-400/30 bg-violet-400/10 text-violet-300" },
  completed: { ar: "مكتمل", en: "Completed", tone: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  rejected: { ar: "مرفوض", en: "Rejected", tone: "border-red-400/30 bg-red-400/10 text-red-300" },
};

export const ORDER_STATUS_ORDER = ["new", "reviewing", "accepted", "in_progress", "completed", "rejected"];