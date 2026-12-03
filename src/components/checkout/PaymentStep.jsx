import { useRef, useState } from "react";
import { Coins, Copy, CreditCard, HandCoins, Landmark, Loader2, Send, Upload, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

const METHOD_ICONS = {
  vodafone_cash: Wallet,
  instapay: CreditCard,
  usdt: Coins,
  bank: Landmark,
  custom: HandCoins,
};

export default function PaymentStep({ methods, loading, selectedId, onSelect, method, submitting, onSubmit, onPrev }) {
  const { t } = useLang();
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState(null);
  const fileRef = useRef(null);

  const copyAccount = () => {
    if (!method?.account_details) return;
    navigator.clipboard?.writeText(method.account_details);
    toast.success(t("تم نسخ الرقم", "Number copied"));
  };

  return (
    <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
      <h2 className="text-sm font-semibold text-white/70">{t("طريقة الدفع", "Payment method")}</h2>

      {loading ? (
        <div className="mt-4 h-12 animate-pulse rounded-xl bg-white/5" />
      ) : methods.length === 0 ? (
        <p className="mt-3 text-sm text-white/50">
          {t("لا توجد طرق دفع متاحة حالياً. تواصل معنا.", "No payment methods available yet. Contact us.")}
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {methods.map((entry) => {
            const Icon = METHOD_ICONS[entry.type] || HandCoins;
            const active = selectedId === entry.id;
            return (
              <button
                type="button"
                key={entry.id}
                onClick={() => onSelect(entry.id)}
                className={`flex min-w-[120px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary/10 text-white"
                    : "border-white/10 bg-white/[0.02] text-white/60 hover:border-white/25 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-primary" : "text-white/40"}`} />
                {entry.name}
              </button>
            );
          })}
        </div>
      )}

      {method && (
        <div className="mt-6 space-y-5">
          <div>
            <p className="text-xs text-white/60">{t("حول المبلغ على:", "Transfer the amount to:")}</p>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <span className="font-mono text-base tracking-wide text-primary" dir="ltr">
                {method.account_details || "—"}
              </span>
              <button
                type="button"
                onClick={copyAccount}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-white/70 transition-colors hover:border-white/35 hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" />
                {t("نسخ", "Copy")}
              </button>
            </div>
            {method.instructions && (
              <p className="mt-2 text-[11px] leading-relaxed text-white/35">{method.instructions}</p>
            )}
          </div>

          <div>
            <label htmlFor="transfer-reference" className="text-xs text-white/60">
              {t("رقم عملية التحويل", "Transfer reference")}
            </label>
            <input
              id="transfer-reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="1234567890"
              dir="ltr"
              className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 font-mono text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs text-white/60">{t("صورة إثبات التحويل", "Transfer proof image")}</p>
            <p className="mt-1 text-[11px] text-white/35">
              {t("اختياري - مخزنة بشكل خاص.", "Optional — stored privately.")}
            </p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 px-4 py-6 transition-colors hover:border-primary/50"
            >
              <Upload className="h-5 w-5 text-white/50" />
              <span className="max-w-full truncate text-xs text-white/60">
                {proof ? proof.name : t("ارفع الصورة", "Upload image")}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={(event) => setProof(event.target.files?.[0] || null)}
              className="hidden"
            />
          </div>

          <p className="text-[11px] text-white/40">
            {t("نبدأ التنفيذ بعد تأكيد الدفع من فريقنا.", "We start execution after payment confirmation from our team.")}
          </p>

          <div className="flex items-center justify-between gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onPrev}
              className="h-11 rounded-xl border-white/15 px-6 text-white/70"
            >
              {t("السابق", "Previous")}
            </Button>
            <Button
              type="button"
              onClick={() => onSubmit({ reference: reference.trim(), proof })}
              disabled={submitting || !selectedId}
              className="h-11 rounded-xl bg-primary px-6 text-white"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {submitting ? t("جارٍ الإرسال...", "Sending...") : t("إرسال الطلب", "Submit order")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}