import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { createOrder, validateDiscountCode, attachPaymentProof } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import StepIndicator from "@/components/checkout/StepIndicator";
import OrderSummaryCard from "@/components/checkout/OrderSummaryCard";
import DetailsStep from "@/components/checkout/DetailsStep";
import ReviewStep from "@/components/checkout/ReviewStep";
import PaymentStep from "@/components/checkout/PaymentStep";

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
  const attachFn = useServerFn(attachPaymentProof);

  const [step, setStep] = useState(1);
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
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [order, setOrder] = useState(null);
  const [placed, setPlaced] = useState(null);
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
  const selectedMethod = methods.find((method) => method.id === paymentMethodId) || null;

  const fieldsByProduct = useMemo(() => {
    const map = {};
    products.forEach((product) => {
      map[product.id] = Array.isArray(product.customer_fields) ? product.customer_fields : [];
    });
    return map;
  }, [products]);

  const viewItems = placed ? placed.items : items;
  const viewSubtotal = placed ? placed.subtotal : subtotal;
  const viewCurrency = placed ? placed.currency : currency;
  const discountAmount = discount?.amount || 0;
  const viewTotal = placed ? placed.total : Math.max(viewSubtotal - discountAmount, 0);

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

  const goNext = () => {
    setError("");
    if (step === 1) {
      if (!form.customer_name.trim()) {
        setError(t("اكتب اسمك الكامل أولاً", "Enter your full name first"));
        return;
      }
      const missing = items.some((item) =>
        (fieldsByProduct[item.product_id] || []).some(
          (field) =>
            field.required && !fieldValues[`${item.product_id}::${field.label_ar || field.label_en}`],
        ),
      );
      if (missing) {
        setError(t("أكمل بيانات الخدمة المطلوبة", "Complete the required service details"));
        return;
      }
    }
    setStep((current) => Math.min(current + 1, 3));
  };

  const issueOrder = async () => {
    setError("");
    if (!paymentMethodId) {
      setError(t("اختر طريقة الدفع أولاً", "Choose a payment method first"));
      return;
    }
    setCreating(true);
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

      setPlaced({ items, subtotal, currency, total: Math.max(subtotal - discountAmount, 0) });
      setOrder(result);
      clear();
      toast.success(t("تم إصدار رقم طلبك", "Your order number is ready"));
    } catch (err) {
      setError(err?.message || t("تعذر إنشاء الطلب، حاول مرة أخرى", "Could not create the order"));
    } finally {
      setCreating(false);
    }
  };

  const uploadProof = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !order) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await attachFn({ data: { order_id: order.id, file_uri } });
      toast.success(t("تم استلام إثبات الدفع", "Payment proof received"));
      navigate({ to: "/orders/$orderId", params: { orderId: order.id } });
    } catch (err) {
      toast.error(err?.message || t("تعذر رفع الملف", "Could not upload the file"));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  if (items.length === 0 && !order) {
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
        {t("بياناتك، ثم تأكيد الطلب، ثم طريقة الدفع وإصدار الرقم ورفع صورة الإثبات.", "Your details, order confirmation, then payment: pick a method, issue your number and upload the proof.")}
      </p>
      <StepIndicator step={step} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {step === 1 && (
            <DetailsStep
              form={form}
              update={update}
              user={user}
              items={items}
              fieldsByProduct={fieldsByProduct}
              fieldValues={fieldValues}
              setFieldValues={setFieldValues}
            />
          )}
          {step === 2 && (
            <ReviewStep
              items={items}
              form={form}
              user={user}
              fieldsByProduct={fieldsByProduct}
              fieldValues={fieldValues}
              subtotal={subtotal}
              discountAmount={discountAmount}
              total={viewTotal}
              currency={currency}
            />
          )}
          {step === 3 && (
            <PaymentStep
              methods={methods}
              loading={methodsQuery.isLoading}
              selectedId={paymentMethodId}
              onSelect={setPaymentMethodId}
              method={selectedMethod}
              order={order}
              uploading={uploading}
              onUpload={uploadProof}
            />
          )}
        </div>

        <OrderSummaryCard
          items={viewItems}
          subtotal={viewSubtotal}
          discountAmount={discountAmount}
          total={viewTotal}
          currency={viewCurrency}
          discountInput={discountInput}
          onDiscountInput={setDiscountInput}
          onApplyDiscount={applyDiscount}
          checking={checking}
          error={error}
        >
          {step === 1 && (
            <Button type="button" onClick={goNext} className="h-12 w-full rounded-xl bg-primary text-white">
              {t("متابعة لتأكيد الطلب", "Continue to confirm")}
            </Button>
          )}
          {step === 2 && (
            <div className="space-y-2">
              <Button type="button" onClick={goNext} className="h-12 w-full rounded-xl bg-primary text-white">
                {t("تأكيد ومتابعة للدفع", "Confirm and continue")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(1)}
                className="h-10 w-full rounded-xl text-xs text-white/60"
              >
                {t("رجوع للبيانات", "Back to details")}
              </Button>
            </div>
          )}
          {step === 3 && !order && (
            <div className="space-y-2">
              <Button
                type="button"
                onClick={issueOrder}
                disabled={creating}
                className="h-12 w-full rounded-xl bg-primary text-white"
              >
                {creating ? t("جارٍ إصدار الرقم...", "Issuing...") : t("إصدار رقم الطلب", "Issue order number")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(2)}
                className="h-10 w-full rounded-xl text-xs text-white/60"
              >
                {t("رجوع للتأكيد", "Back to confirmation")}
              </Button>
            </div>
          )}
          {step === 3 && order && (
            <Link
              to="/orders/$orderId"
              params={{ orderId: order.id }}
              className="flex h-11 items-center justify-center rounded-xl border border-white/15 text-xs text-white/70 transition-colors hover:border-white/30 hover:text-white"
            >
              {t("متابعة الطلب من صفحة الطلب", "Open the order page")}
            </Link>
          )}
        </OrderSummaryCard>
      </div>
    </div>
  );
}