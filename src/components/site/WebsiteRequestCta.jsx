import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function WebsiteRequestCta() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[linear-gradient(120deg,rgba(0,140,255,0.18),rgba(5,5,5,0.45))] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
              {t("لوحة طلب الموقع", "Website request panel")}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
              {t("محتاج موقع مخصص؟ اطلبه لوحده", "Need a custom site? Request it on its own")}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">
              {t(
                "طلب الموقع منفصل تماماً عن طلبات المنتجات: تختار النوع والمميزات والميزانية، ونرد عليك بعرض سعر.",
                "Website requests are fully separate from product orders: pick the type, features and budget, and we send you a quote.",
              )}
            </p>
          </div>
          <Link
            to="/request-website"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            {t("اطلب موقعك الآن", "Request your website")}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}