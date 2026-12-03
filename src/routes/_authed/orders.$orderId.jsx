import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, Clock, Loader2, Star, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { formatPrice, formatDate, ORDER_STATUS } from "@/lib/format";
import { attachPaymentProof, cancelOrder, submitReview } from "@/lib/server-fns";
import StatusBadge from "@/components/site/StatusBadge";
import ConfirmDelete from "@/components/site/ConfirmDelete";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/orders/$orderId")({
  head: () => ({ meta: [{ title: "تفاصيل الطلب — NOVA STORE" }] }),
  component: OrderDetailPage,
});

function ReviewForm({ orderId, item, onDone }) {
  const { t } = useLang();
  const submitFn = useServerFn(submitReview);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const send = async () => {
    setSaving(true);
    try {
      await submitFn({ data: { order_id: orderId, product_id: item.product_id, rating, comment } });
      toast.success(t("شكراً لتقييمك، سيظهر بعد المراجعة", "Thanks! Your review appears after approval"));
      onDone();
    } catch (error) {
      toast.error(error?.message || t("تعذر إرسال التقييم", "Could not submit the review"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
      <p className="text-xs text-white/60">{t("قيّم هذه الخدمة", "Rate this service")}</p>
      <div className="mt-2 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value}`}>
            <Star className={`h-5 w-5 ${value <= rating ? "fill-primary text-primary" : "text-white/25"}`} />
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder={t("اكتب تجربتك...", "Tell us about it...")}
        className="mt-3 w-full resize-none rounded-lg border border-white/10 bg-[#080a0d] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
      />
      <Button size="sm" onClick={send} disabled={saving} className="mt-2 rounded-lg bg-primary text-white">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t("إرسال التقييم", "Submit review")}
      </Button>
    </div>
  );
}

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { t } = useLang();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const attachFn = useServerFn(attachPaymentProof);
  const cancelFn = useServerFn(cancelOrder);
  const [uploading, setUploading] = useState(false);
  const [reviewed, setReviewed] = useState([]);

  const orderQuery = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => base44.entities.Order.get(orderId),
  });
  const order = orderQuery.data;

  const methodQuery = useQuery({
    queryKey: ["payment-method", order?.payment_method_id],
    enabled: !!order?.payment_method_id,
    queryFn: () => base44.entities.PaymentMethod.get(order.payment_method_id),
  });

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await attachFn({ data: { order_id: orderId, file_uri } });
      await queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success(t("تم رفع إثبات الدفع، سيُراجع قريباً", "Proof uploaded, it will be reviewed"));
    } catch (error) {
      toast.error(error?.message || t("تعذر رفع الملف", "Could not upload the file"));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const removeOrder = async () => {
    try {
      await cancelFn({ data: { order_id: orderId } });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(t("تم حذف الطلب", "Order deleted"));
      navigate({ to: "/orders" });
    } catch (error) {
      toast.error(error?.message || t("تعذر حذف الطلب", "Could not delete the order"));
    }
  };

  if (orderQuery.isLoading) {
    return <div className="mx-auto h-[50vh] max-w-4xl animate-pulse px-4 py-16" />;
  }
  if (orderQuery.isError || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-white">{t("الطلب غير موجود", "Order not found")}</h1>
        <Link to="/orders" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm text-white">
          {t("عودة إلى طلباتي", "Back to my orders")}
        </Link>
      </div>
    );
  }

  const canUpload = ["new", "reviewing", "rejected"].includes(order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs text-white/45 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> {t("كل الطلبات", "All orders")}
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-semibold text-white">{order.order_number}</h1>
          <p className="mt-1 text-xs text-white/40">{formatDate(order.created_date, true)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t("الخدمات", "Services")}</h2>
            <div className="mt-4 space-y-4">
              {(order.items || []).map((item, index) => (
                <div key={index} className="rounded-xl border border-white/[0.06] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-white">{item.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-white/35">
                        {formatPrice(item.price, order.currency)} × {item.qty}
                      </p>
                      {item.fields && Object.keys(item.fields).length > 0 && (
                        <ul className="mt-2 space-y-1 text-[11px] text-white/45">
                          {Object.entries(item.fields).map(([label, value]) => (
                            <li key={label}>
                              <span className="text-white/30">{label}:</span> {value}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="font-mono text-sm text-white">
                      {formatPrice(item.price * item.qty, order.currency)}
                    </span>
                  </div>
                  {order.status === "completed" && !reviewed.includes(item.product_id) && (
                    <ReviewForm
                      orderId={order.id}
                      item={item}
                      onDone={() => setReviewed((prev) => [...prev, item.product_id])}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between text-white/55">
                <span>{t("المجموع الفرعي", "Subtotal")}</span>
                <span className="font-mono text-white/80">{formatPrice(order.subtotal, order.currency)}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>{t("الخصم", "Discount")} ({order.discount_code})</span>
                  <span className="font-mono">-{formatPrice(order.discount_amount, order.currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base">
                <span className="text-white">{t("الإجمالي", "Total")}</span>
                <span className="font-mono font-semibold text-white">{formatPrice(order.total, order.currency)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t("سجل الحالة", "Status history")}</h2>
            <ol className="mt-4 space-y-4">
              {(order.history || []).map((entry, index) => (
                <li key={index} className="flex gap-3">
                  <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-white/80">
                      {ORDER_STATUS[entry.status]?.ar || entry.status}
                      {entry.note ? ` — ${entry.note}` : ""}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-white/30">
                      <Clock className="h-3 w-3" /> {formatDate(entry.date, true)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t("الدفع", "Payment")}</h2>
            <p className="mt-3 text-sm text-white">{order.payment_method_name}</p>
            {methodQuery.data?.account_details && (
              <p className="mt-1 font-mono text-xs text-primary/90">{methodQuery.data.account_details}</p>
            )}
            {methodQuery.data?.instructions && (
              <p className="mt-2 text-xs leading-relaxed text-white/45">{methodQuery.data.instructions}</p>
            )}
            {order.admin_note && (
              <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-white/60">
                {order.admin_note}
              </p>
            )}

            {canUpload && (
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/[0.05] px-4 py-6 text-center transition-colors hover:border-primary/60">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Upload className="h-5 w-5 text-primary" />}
                <span className="text-xs text-white/70">
                  {order.payment_proof ? t("تحديث إثبات الدفع", "Replace payment proof") : t("ارفع إثبات الدفع", "Upload payment proof")}
                </span>
                <span className="text-[10px] text-white/35">{t("صورة أو PDF", "Image or PDF")}</span>
                <input type="file" accept="image/*,application/pdf" onChange={upload} disabled={uploading} className="hidden" />
              </label>
            )}
            {order.payment_proof && (
              <p className="mt-3 text-[11px] text-emerald-400">{t("تم استلام إثبات الدفع", "Payment proof received")}</p>
            )}
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 text-xs leading-relaxed text-white/50">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t("بيانات التواصل", "Contact details")}</h2>
            <p>{order.customer_name}</p>
            <p className="font-mono">{order.customer_email}</p>
            {order.customer_phone && <p className="font-mono">{order.customer_phone}</p>}
            {order.customer_discord && <p className="font-mono">{order.customer_discord}</p>}
            {order.note && <p className="mt-3 text-white/40">{order.note}</p>}
          </section>
        </div>
      </div>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
        <div>
          <h2 className="text-sm font-semibold text-white">{t("إلغاء الطلب", "Cancel order")}</h2>
          <p className="mt-1 text-xs text-white/45">
            {t(
              "تقدر تلغي الطلب وتمسحه من حسابك ومن الموقع.",
              "You can cancel the order and remove it from your account and the site.",
            )}
          </p>
        </div>
        <ConfirmDelete
          label={t("إلغاء وحذف الطلب", "Cancel & delete order")}
          title={t("حذف الطلب نهائياً؟", "Delete this order?")}
          description={t(
            "هيتشال الطلب من حسابك ومن الموقع نهائياً ولا يمكن استرجاعه.",
            "This order will be permanently removed from your account and the site.",
          )}
          onConfirm={removeOrder}
        />
      </section>
    </div>
  );
}