import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Tag } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { createOrder, validateDiscountCode } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/checkout")({
  head: () => ({ meta: [{ title: "إتمام الطلب — NOVA STORE" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { t } = useLang();
  const { user } = useAuth();
  const { items, subtotal, currency, clear } = useCart();
  const navigate = useNavigate();
  const createOrderFn = useServerFn(createOrder);
  const validateFn = useServerFn(validateDiscountCode);

  const [form, setForm] = useState({
    customer_name: user?.full_name || "",
    customer_phone: "",
    customer_discord: "",
    note: "",
  });
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [fieldValues, setFieldValues] = useState({});
  const [discountInput, setDiscountInput] = useState("");
  const [discount, setDiscount] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const ids = items.map((item) => item.product_id);
  const productsQuery = useQuery({
    queryKey: ["checkout-products", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: () => base44.entities.Product.filter({ id: { $in: ids } }),
  });

  const methodsQuery = useQuery({
    queryKey: ["payment-methods-active"],
    queryFn: async () => {
      const page = await base44.entities.PaymentMethod.filter(
        { is_active: true },
        { sort: "sort_order", limit: 20 },
      );
      return page.items || [];
    },
  });

  const methods = methodsQuery.data || [];
  const products = productsQuery.data || [];

  const discountAmount = discount?.amount || 0;
  const total = Math.max(subtotal - discountAmount, 0);

  const fieldsByProduct = useMemo(() => {
    const map = {};
    products.forEach((product) => {
      map[product.id] = Array.isArray(product.customer_fields) ? product.customer_fields : [];
    });
    return map;
  }, [products]);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const applyDiscount = async () => {
    if (!discountInput.trim()) return;
    setChecking(true);
    try {
      const result = await validateFn({ data: { code: discountInput.trim(), subtotal } });
      if (result.valid) {
        setDiscount(result);
        toast.success(t("تم تطبيق كود الخصم", "Discount applied"));
      } else {
        setDiscount(null);
        toast.error(result.message);
      }
    } catch {
      toast.error(t("تعذر التحقق من الكود", "Could not verify the code"));
    } finally {
      setChecking(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!paymentMethodId) {
      setError(t("اختر طريقة الدفع أولاً", "Choose a payment method first"));
      return;
    }
    setSubmitting(true);
    try {
      const payloadItems = items.map((item) => {
        const fields = {};
        (fieldsByProduct[item.product_id] || []).forEach((field) => {
          const value = fieldValues[`${item.product_id}::${field.label_ar || field.label_en}`];
          if (value) fields[field.label_ar || field.label_en] = value;
        });
        return { product_id: item.product_id, qty: item.qty, fields };
      });

      const result = await createOrderFn({
        data: {
          items: payloadItems,
          payment_method_id: paymentMethodId,
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          customer_discord: form.customer_discord,
          note: form.note,
          discount_code: discount?.code || "",
        },
      });
      clear();
      toast.success(t("تم إنشاء طلبك بنجاح", "Order created"));
      navigate({ to: "/orders/$orderId", params: { orderId: result.id } });
    } catch (err) {
      setError(err?.message || t("تعذر إنشاء الطلب، حاول مرة أخرى", "Could not create the order"));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-white">{t("سلتك فارغة", "Your cart is empty")}</h1>
        <Link to="/gaming" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm text-white">
          {t("تصفح الخدمات", "Browse services")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-white sm:text-4xl">{t("إتمام الطلب", "Checkout")}</h1>
      <p className="mt-2 text-sm text-white/50">
        {t("أكمل بياناتك واختر طريقة الدفع، ثم ارفع إثبات الدفع من صفحة الطلب.", "Fill your details, choose a payment method, then upload the proof from the order page.")}
      </p>

      <form onSubmit={submit} className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
              {t("بيانات العميل", "Customer details")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-white/70">
                {t("الاسم الكامل", "Full name")}
                <input
                  required
                  name="customer_name"
                  value={form.customer_name}
                  onChange={update("customer_name")}
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
                />
              </label>
              <label className="block text-sm text-white/70">
                {t("رقم الهاتف / واتساب", "Phone / WhatsApp")}
                <input
                  name="customer_phone"
                  value={form.customer_phone}
                  onChange={update("customer_phone")}
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
                />
              </label>
              <label className="block text-sm text-white/70">
                Discord
                <input
                  name="customer_discord"
                  value={form.customer_discord}
                  onChange={update("customer_discord")}
                  placeholder="username#0000"
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none"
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
                value={form.note}
                onChange={update("note")}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#080a0d] px-4 py-3 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
          </section>

          {products.some((product) => (product.customer_fields || []).length > 0) && (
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
                                required={!!field.required}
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

          <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
              {t("طريقة الدفع", "Payment method")}
            </h2>
            {methodsQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
            ) : methods.length === 0 ? (
              <p className="text-sm text-white/50">
                {t("لا توجد طرق دفع متاحة حالياً. تواصل معنا.", "No payment methods available yet. Contact us.")}
              </p>
            ) : (
              <div className="space-y-3">
                {methods.map((method) => (
                  <button
                    type="button"
                    key={method.id}
                    onClick={() => setPaymentMethodId(method.id)}
                    className={`w-full rounded-2xl border p-4 text-start transition-colors ${
                      paymentMethodId === method.id
                        ? "border-primary/60 bg-primary/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{method.name}</span>
                      {paymentMethodId === method.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                    </div>
                    {method.account_details && (
                      <p className="mt-1 font-mono text-xs text-primary/90">{method.account_details}</p>
                    )}
                    {method.instructions && <p className="mt-1 text-xs leading-relaxed text-white/45">{method.instructions}</p>}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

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
                onChange={(event) => setDiscountInput(event.target.value)}
                placeholder={t("كود الخصم", "Discount code")}
                className="h-10 w-full rounded-lg border border-white/10 bg-[#080a0d] ps-9 pe-3 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
              />
            </div>
            <Button type="button" variant="outline" onClick={applyDiscount} disabled={checking} className="h-10 rounded-lg border-white/15 px-4 text-xs text-white">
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

          {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

          <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-primary text-white">
            {submitting ? t("جارٍ إنشاء الطلب...", "Creating order...") : t("تأكيد الطلب", "Place order")}
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-white/35">
            {t("بعد التأكيد ستُفتح صفحة الطلب لرفع إثبات الدفع.", "After confirming, the order page opens so you can upload the payment proof.")}
          </p>
        </aside>
      </form>
    </div>
  );
}