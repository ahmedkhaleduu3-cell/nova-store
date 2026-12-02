import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";

const SECTIONS = [
  {
    to: "/gaming",
    image: "https://media.base44.com/images/public/6b10387ae9dc60537743179f/60060586aa589fb1f8cee50913134aea_generated_f56ad73d.png",
    kicker: "01 — GAMING",
    ar: { title: "شحن الألعاب", body: "شحن فوري وتعبئات داخل الألعاب، تضيفها الإدارة حسب ما تريده أنت." },
    en: { title: "Game top-ups", body: "Instant top-ups and in-game currency, added by the store admin." },
  },
  {
    to: "/discord",
    image: "https://media.base44.com/images/public/6b10387ae9dc60537743179f/d42a05ce5b40d2063a27e717ff714f5e_generated_d39f4c65.png",
    kicker: "02 — DISCORD",
    ar: { title: "خدمات Discord", body: "Nitro، Boosts، Decorations، وإدارة سيرفرات كاملة." },
    en: { title: "Discord services", body: "Nitro, Boosts, Decorations and full server services." },
  },
  {
    to: "/websites",
    image: "https://media.base44.com/images/public/6b10387ae9dc60537743179f/3764be0b4dc43d6b5893971aa7d3103b_generated_5b1fc4af.png",
    kicker: "03 — WEB",
    ar: { title: "إنشاء المواقع", body: "مواقع شركات، متاجر إلكترونية، وLanding Pages بتصميم مخصص." },
    en: { title: "Website design", body: "Corporate sites, online stores and landing pages, custom built." },
  },
];

export default function SectionShowcase() {
  const { lang, t } = useLang();

  return (
    <section id="sections" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            {t("الأقسام", "Sections")}
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
            {t("ثلاثة أقسام، تخصص واحد: التنفيذ المثالي", "Three sections, one standard: flawless delivery")}
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-white/50">
          {t(
            "كل قسم يُدار بالكامل من لوحة التحكم، والخدمات التي تُضاف تظهر هنا مباشرة.",
            "Every section is fully managed from the dashboard, and new services appear here instantly.",
          )}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {SECTIONS.map((section) => {
          const copy = section[lang] || section.ar;
          return (
            <Link
              key={section.to}
              to={section.to}
              className="group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#080a0d] hover-lift hover:border-primary/35"
            >
              <div className="relative h-52 overflow-hidden">
                <Image
                  src={section.image}
                  alt={copy.title}
                  className="h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-105"
                  fittingType="fill"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080a0d] via-[#080a0d]/30 to-transparent" />
                <span className="absolute top-4 start-4 font-mono text-[10px] tracking-[0.25em] text-primary/90">
                  {section.kicker}
                </span>
              </div>
              <div className="relative p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold text-white">{copy.title}</h3>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-white/60 transition-all duration-300 group-hover:border-primary/50 group-hover:bg-primary group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{copy.body}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
                  {t("استكشف القسم", "Explore section")}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}