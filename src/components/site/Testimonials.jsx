import { Quote, Star } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";
import Reveal from "@/components/site/Reveal";

export default function Testimonials() {
  const { lang, t } = useLang();
  const { data } = useSiteContent();
  const items = (data?.testimonials || []).filter((item) => item && (item.text_ar || item.text_en));
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal className="mb-12 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
          {t("آراء العملاء", "Testimonials")}
        </p>
        <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
          {t("ثقة عملاء من مختلف الدول", "Trusted by customers worldwide")}
        </h2>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-3">
        {items.slice(0, 6).map((item, index) => (
          <Reveal key={index} delay={index * 0.07} className="h-full">
            <div className="relative h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 transition-colors duration-500 hover:border-primary/30">
              <Quote className="h-5 w-5 text-primary/60" />
              <p className="mt-4 text-sm leading-relaxed text-white/65">
                {lang === "en" ? item.text_en || item.text_ar : item.text_ar || item.text_en}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-medium text-white/80">{item.name || t("عميل", "Customer")}</span>
                <span className="inline-flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star key={value} className="h-3 w-3 fill-primary text-primary" />
                  ))}
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}