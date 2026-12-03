import { useLang } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";

export default function ReviewStep({ items, form, user, fieldsByProduct, fieldValues, subtotal, discountAmount, total, currency }) {
  const { t } = useLang();

  const rows = [
    { label: t("الاسم", "Name"), value: form.customer_name },
    { label: t("الهاتف", "Phone"), value: form.customer_phone },
    { label: "Discord", value: form.customer_discord },
    { label: t("البريد", "Email"), value: user?.email },
  ].filter((row) => row.value);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
        <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
          {t("راجع طلبك قبل الدفع", "Review your order before paying")}
        </h2>
        <div className="space-y-4">
          {items.map((item) => {
            const fields = fieldsByProduct[item.product_id] || [];
            return (
              <div key={item.product_id} className="rounded-2xl border border-white/[0.06] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-white">{item.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-white/35">
                      {formatPrice(item.price, item.currency)} × {item.qty}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-white">{formatPrice(item.price * item.qty, item.currency)}</span>
                </div>
                {fields.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[11px] text-white/45">
                    {fields.map((field, index) => {
                      const key = `${item.product_id}::${field.label_ar || field.label_en}`;
                      if (!fieldValues[key]) return null;
                      return (
                        <li key={index}>
                          <span className="text-white/30">{field.label_ar || field.label_en}:</span> {fieldValues[key]}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid gap-2 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
          {rows.map((row) => (
            <p key={row.label} className="text-white/55">
              <span className="text-white/30">{row.label}:</span> <span className="text-white/80">{row.value}</span>
            </p>
          ))}
          {form.note && (
            <p className="text-white/55 sm:col-span-2">
              <span className="text-white/30">{t("ملاحظات", "Notes")}:</span> <span className="text-white/80">{form.note}</span>
            </p>
          )}
        </div>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-white/55">
            <span>{t("المجموع الفرعي", "Subtotal")}</span>
            <span className="font-mono text-white/80">{formatPrice(subtotal, currency)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>{t("الخصم", "Discount")}</span>
              <span className="font-mono">-{formatPrice(discountAmount, currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-base">
            <span className="text-white">{t("الإجمالي", "Total")}</span>
            <span className="font-mono font-semibold text-white">{formatPrice(total, currency)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}