import { useLang } from "@/lib/i18n";

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none";

export default function DetailsStep({ form, update, user, items, fieldsByProduct, fieldValues, setFieldValues }) {
  const { t } = useLang();
  const hasServiceFields = items.some((item) => (fieldsByProduct[item.product_id] || []).length > 0);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
        <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
          {t("بيانات العميل", "Customer details")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-white/70">
            {t("الاسم الكامل", "Full name")}
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={update("customer_name")}
              className={inputClass}
            />
          </label>
          <label className="block text-sm text-white/70">
            {t("رقم الهاتف / واتساب", "Phone / WhatsApp")}
            <input
              name="customer_phone"
              value={form.customer_phone}
              onChange={update("customer_phone")}
              className={inputClass}
            />
          </label>
          <label className="block text-sm text-white/70">
            Discord
            <input
              name="customer_discord"
              value={form.customer_discord}
              onChange={update("customer_discord")}
              placeholder="username#0000"
              className={inputClass}
            />
          </label>
          <label className="block text-sm text-white/70">
            {t("البريد الإلكتروني", "Email")}
            <input
              disabled
              value={user?.email || ""}
              className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.02] px-4 text-sm text-white/50"
            />
          </label>
        </div>
        <label className="mt-4 block text-sm text-white/70">
          {t("ملاحظات إضافية", "Order notes")}
          <textarea
            rows={3}
            name="note"
            value={form.note}
            onChange={update("note")}
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#080a0d] px-4 py-3 text-sm text-white focus:border-primary/60 focus:outline-none"
          />
        </label>
      </section>

      {hasServiceFields && (
        <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
            {t("بيانات مطلوبة للخدمة", "Required service details")}
          </h2>
          <div className="space-y-4">
            {items.map((item) => {
              const fields = fieldsByProduct[item.product_id] || [];
              if (!fields.length) return null;
              return (
                <div key={item.product_id} className="rounded-2xl border border-white/[0.06] p-4">
                  <p className="mb-3 text-xs font-medium text-white/70">{item.name}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {fields.map((field, index) => {
                      const key = `${item.product_id}::${field.label_ar || field.label_en}`;
                      return (
                        <label key={index} className="block text-xs text-white/50">
                          {field.label_ar || field.label_en}
                          {field.required ? " *" : ""}
                          <input
                            value={fieldValues[key] || ""}
                            onChange={(event) =>
                              setFieldValues((prev) => ({ ...prev, [key]: event.target.value }))
                            }
                            className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#080a0d] px-3 text-sm text-white focus:border-primary/60 focus:outline-none"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}