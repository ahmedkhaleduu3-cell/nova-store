import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

export default function PaymentStep({
  methods,
  loading,
  selectedId,
  onSelect,
  method,
  order,
  uploading,
  onUpload,
}) {
  const { t } = useLang();

  if (order) {
    return (
      <div className="space-y-6">
        <section className="rounded-3xl border border-primary/40 bg-primary/[0.08] p-6">
          <p className="text-xs text-white/60">{t("رقم طلبك", "Your order number")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="font-mono text-2xl font-semibold text-white">{order.order_number}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(order.order_number);
                toast.success(t("تم نسخ الرقم", "Number copied"));
              }}
              className="h-8 rounded-lg border-white/20 px-3 text-xs text-white"
            >
              {t("نسخ", "Copy")}
            </Button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/50">
            {t("حوّل المبلغ واكتب الرقم في ملاحظات التحويل، ثم ارفع صورة الإثبات بالأسفل.", "Send the amount, add the number in the transfer note, then upload the proof below.")}
          </p>
        </section>

        <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
            {t("بيانات الدفع", "Payment details")}
          </h2>
          <p className="mt-3 text-sm text-white">{method?.name}</p>
          {method?.account_details && (
            <p className="mt-1 font-mono text-sm text-primary">{method.account_details}</p>
          )}
          {method?.instructions && (
            <p className="mt-2 text-xs leading-relaxed text-white/45">{method.instructions}</p>
          )}

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/[0.05] px-4 py-7 text-center transition-colors hover:border-primary/60">
            <span className="text-xs text-white/70">
              {uploading ? t("جارٍ رفع الصورة...", "Uploading...") : t("ارفع صورة إثبات الدفع", "Upload payment proof")}
            </span>
            <span className="text-[10px] text-white/35">{t("صورة أو PDF", "Image or PDF")}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={onUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <p className="mt-3 text-[11px] text-white/35">
            {t("يمكنك أيضاً رفع الإثبات لاحقاً من صفحة الطلب.", "You can also upload it later from the order page.")}
          </p>
        </section>
      </div>
    );
  }

  return (
    <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
      <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
        {t("اختر طريقة الدفع", "Choose a payment method")}
      </h2>
      {loading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
      ) : methods.length === 0 ? (
        <p className="text-sm text-white/50">
          {t("لا توجد طرق دفع متاحة حالياً. تواصل معنا.", "No payment methods available yet. Contact us.")}
        </p>
      ) : (
        <div className="space-y-3">
          {methods.map((entry) => (
            <button
              type="button"
              key={entry.id}
              onClick={() => onSelect(entry.id)}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-start transition-colors ${
                selectedId === entry.id
                  ? "border-primary/60 bg-primary/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <span className="text-sm font-medium text-white">{entry.name}</span>
              {selectedId === entry.id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>
      )}
      <p className="mt-4 text-[11px] leading-relaxed text-white/35">
        {t("اختر الطريقة، ثم اضغط «إصدار رقم الطلب».", "Pick a method, then press “Issue order number”.")}
      </p>
    </section>
  );
}