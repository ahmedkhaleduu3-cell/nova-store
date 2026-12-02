import { useQuery } from "@tanstack/react-query";
import { useLang } from "@/lib/i18n";
import { siteTypeLabel } from "@/lib/websiteRequest";
import { listWebsiteRatings } from "@/lib/server-fns";
import { Stars } from "@/components/site/WebsiteRating";

export default function WebsiteRatings() {
  const { t, lang } = useLang();
  const { data } = useQuery({ queryKey: ["website-ratings"], queryFn: () => listWebsiteRatings() });

  if (!data || !data.count) return null;

  return (
    <section className="border-t border-white/[0.06] bg-[#050505]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
              {t("تقييمات العملاء", "Client reviews")}
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              {t("تقييم خدمة تنفيذ المواقع", "Website service rating")}
            </h2>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-2.5">
            <span className="font-mono text-2xl text-white">{data.average}</span>
            <div>
              <Stars value={data.average} />
              <p className="mt-1 text-[11px] text-white/40">
                {data.count} {t("تقييم", "reviews")}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.rows.map((row) => (
            <div key={row.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-white/85">{row.name}</p>
                <Stars value={row.rating} />
              </div>
              {row.comment && <p className="mt-2 text-xs leading-relaxed text-white/55">{row.comment}</p>}
              <p className="mt-3 text-[11px] text-white/30">
                {row.template_name || siteTypeLabel(row.site_type, lang)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}