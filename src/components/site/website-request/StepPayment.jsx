import { Copy, FileText } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";

export default function StepPayment({
  options,
  value,
  onChange,
  method,
  reference,
  onReference,
  proof,
  onProof,
}) {
  const { t } = useLang();

  const copyDetails = () => {
    navigator.clipboard?.writeText(method.account_details);
    toast.success(t("تم نسخ الرقم", "Number copied"));
  };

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

      {method?.account_details && (
        <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/[0.06] p-4">
          <p className="text-xs text-white/60">{t("حوّل المبلغ على:", "Transfer the amount to:")}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-base text-primary">{method.account_details}</p>
            <button
              type="button"
              onClick={copyDetails}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1 text-[11px] text-white/70 hover:border-primary/50"
            >
              <Copy className="h-3 w-3" /> {t("نسخ", "Copy")}
            </button>
          </div>
          {method.instructions && (
            <p className="mt-2 text-[11px] leading-relaxed text-white/45">{method.instructions}</p>
          )}
        </div>
      )}

      {method && method.value !== "contact" && (
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="transfer-reference" className="text-xs text-white/60">
              {t("رقم عملية التحويل", "Transfer reference")}
            </label>
            <input
              id="transfer-reference"
              value={reference}
              onChange={onReference}
              placeholder="1234567890"
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 font-mono text-sm text-white outline-none placeholder:text-white/25 focus:border-primary/50"
            />
          </div>

          <div>
            <p className="text-xs text-white/60">{t("صورة إثبات التحويل", "Transfer proof")}</p>
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/30 bg-primary/[0.04] px-4 py-6 text-center transition-colors hover:border-primary/60">
              <FileText className="h-5 w-5 text-primary/70" />
              <span className="text-xs text-white/70">
                {proof ? proof.name : t("ارفع الصورة", "Upload the image")}
              </span>
              <span className="text-[10px] text-white/35">{t("اختياري - مخزنة بشكل خاص.", "Optional - stored privately.")}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={onProof}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-white/35">
        {t("نبدأ التنفيذ بعد تأكيد الدفع من فريقنا.", "Work starts after our team confirms the payment.")}
      </p>
    </div>
  );
}