import { PackageOpen } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function EmptyState({ titleAr, titleEn, bodyAr, bodyEn, action }) {
  const { t } = useLang();
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
      <div className="pointer-events-none absolute inset-0 nova-grid opacity-30" aria-hidden="true" />
      <div className="relative mx-auto max-w-md">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
          <PackageOpen className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-white">{t(titleAr, titleEn)}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/50">{t(bodyAr, bodyEn)}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}