import { Loader2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";

export default function OrderSummaryCard({
  items,
  subtotal,
  discountAmount,
  total,
  currency,
  discountInput,
  onDiscountInput,
  onApplyDiscount,
  checking,
  error,
  children,
}) {
  const { t } = useLang();

  return (
    <aside className="h-fit space-y-4 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 lg:sticky lg:top-24">
      <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
        {t("ملخص الطلب", "Order summary")}
      </h2>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.product_id} className="flex items-start justify-between gap-3 text-sm">
            <span className="text-white/70">
              {item.name} <span className="font-mono text-white/35">× {item.qty}</span>
            </span>
            <span className="font-mono text-white/80">{formatPrice(item.price * item.qty, item.currency)}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            name="discount_code"
            value={discountInput}
            onChange={(event) => onDiscountInput(event.target.value)}
            placeholder={t("كود الخصم", "Discount code")}
            className="h-10 w-full rounded-lg border border-white/10 bg-[#080a0d] ps-9 pe-3 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onApplyDiscount}
          disabled={checking}
          className="h-10 rounded-lg border-white/15 px-4 text-xs text-white"
        >
          {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : t("تطبيق", "Apply")}
        </Button>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-3 text-sm">
        <div className="flex items-center justify-between text-white/60">
          <span>{t("المجموع الفرعي", "Subtotal")}</span>
          <span className="font-mono text-white">{formatPrice(subtotal, currency)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-emerald-400">
            <span>{t("الخصم", "Discount")}</span>
            <span className="font-mono">-{formatPrice(discountAmount, currency)}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-base">
          <span className="text-white">{t("الإجمالي", "Total")}</span>
          <span className="font-mono font-semibold text-white">{formatPrice(total, currency)}</span>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
      )}

      {children}
    </aside>
  );
}