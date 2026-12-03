import { Check } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function StepIndicator({ step }) {
  const { t } = useLang();
  const steps = [
    { id: 1, ar: "بياناتك", en: "Your details" },
    { id: 2, ar: "تأكيد الطلب", en: "Confirm order" },
    { id: 3, ar: "الدفع", en: "Payment" },
  ];

  return (
    <ol className="mt-8 flex flex-wrap items-center gap-3">
      {steps.map((entry, index) => {
        const done = step > entry.id;
        const active = step === entry.id;
        return (
          <li key={entry.id} className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border font-mono text-xs transition-colors ${
                  done
                    ? "border-primary/50 bg-primary/20 text-primary"
                    : active
                      ? "border-primary bg-primary text-white"
                      : "border-white/10 bg-white/[0.03] text-white/40"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : entry.id}
              </span>
              <span className={`text-xs font-medium ${active || done ? "text-white" : "text-white/40"}`}>
                {t(entry.ar, entry.en)}
              </span>
            </div>
            {index < steps.length - 1 && <span className="hidden h-px w-10 bg-white/10 sm:block" />}
          </li>
        );
      })}
    </ol>
  );
}