import { Headphones, ShieldCheck, Tag, Zap } from "lucide-react";
import { useLang } from "@/lib/i18n";
import Reveal from "@/components/site/Reveal";

const FEATURES = [
  {
    icon: Zap,
    ar: { title: "تسليم سريع", body: "نبدأ التنفيذ فور تأكيد الدفع، مع متابعة حالة الطلب لحظة بلحظة." },
    en: { title: "Fast delivery", body: "Work starts as soon as payment is confirmed, with live order tracking." },
  },
  {
    icon: ShieldCheck,
    ar: { title: "دفع آمن وموثّق", body: "كل عملية دفع تُراجع يدوياً قبل القبول، ولا نحفظ أي بيانات دفع حساسة." },
    en: { title: "Verified payments", body: "Every payment is reviewed before approval. No sensitive payment data is stored." },
  },
  {
    icon: Tag,
    ar: { title: "أسعار تنافسية", body: "أسعار مدروسة تنافس السوق، مع عروض وأكواد خصم تُدار من لوحة التحكم." },
    en: { title: "Competitive pricing", body: "Sharp, market-beating prices, with offers and discount codes managed from the dashboard." },
  },
  {
    icon: Headphones,
    ar: { title: "دعم متواصل", body: "فريق يدعمك قبل الطلب وبعده، عبر البريد أو Discord." },
    en: { title: "Always-on support", body: "A team behind you before and after the order, by email or Discord." },
  },
];

export default function Features() {
  const { lang, t } = useLang();

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <Reveal className="mb-14 max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
          {t("لماذا NOVA", "Why NOVA")}
        </p>
        <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
          {t("معايير متجر عالمي، لا مجرد متجر", "Global store standards, not just a shop")}
        </h2>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          const copy = feature[lang] || feature.ar;
          return (
            <Reveal key={copy.title} delay={index * 0.08} className="h-full">
            <div
              className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 hover-lift hover:border-primary/30"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-all duration-500 group-hover:scale-110 group-hover:border-primary/50 group-hover:bg-primary/20">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-base font-semibold text-white">{copy.title}</h3>
              <p className="text-sm leading-relaxed text-white/55">{copy.body}</p>
              <div className="pointer-events-none absolute -end-10 -top-10 h-24 w-24 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
            </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}