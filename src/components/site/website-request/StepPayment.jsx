import { FileText } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function StepPayment({ options, value, onChange }) {
  const { t } = useLang();

  return (
    <div>
      <p className="text-sm text-white/70">{t("طريقة الدفع", "Payment method")}</p>
      <div className="mt-3 space-y-3">
        {options.map((entry) => (
          <button
            key={entry.value}
            type="button"
            onClick={() => onChange(entry.value)}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-start transition-colors ${
              value === entry.value
                ? "border-primary/60 bg-primary/10"
                : "border-white/10 bg-white/[0.02] hover:border-white/25"
            }`}
          >
            <span className="text-sm text-white">{entry.label}</span>
            <span className="flex items-center gap-2">
              {entry.value !== "contact" && <FileText className="h-4 w-4 text-white/35" />}
              {value === entry.value && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-white/35">
        {t("نبدأ التنفيذ بعد تأكيد الدفع من فريقنا.", "Work starts after our team confirms the payment.")}
      </p>
    </div>
  );
}