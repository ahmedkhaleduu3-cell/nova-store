import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatPrice, formatDate, ORDER_STATUS, ORDER_STATUS_ORDER } from "@/lib/format";
import { siteTypeLabel, featureLabel, styleLabel, paletteLabel } from "@/lib/websiteRequest";
import { adminDeleteWebsiteRequest, updateWebsiteRequest } from "@/lib/server-fns";
import ConfirmDelete from "@/components/site/ConfirmDelete";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import StatusBadge from "@/components/site/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/website-requests")({
  component: AdminWebsiteRequests,
});

function AdminWebsiteRequests() {
  const queryClient = useQueryClient();
  const updateFn = useServerFn(updateWebsiteRequest);
  const deleteFn = useServerFn(adminDeleteWebsiteRequest);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState("reviewing");
  const [quotePrice, setQuotePrice] = useState("");
  const [note, setNote] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  const openFile = async (uri) => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("تعذر فتح الملف");
    }
  };

  const requestsQuery = useQuery({
    queryKey: ["admin-website-requests", statusFilter],
    queryFn: async () => {
      const query = statusFilter === "all" ? {} : { status: statusFilter };
      const page = await base44.entities.WebsiteRequest.filter(query, { sort: "-created_date", limit: 100 });
      return page.items || [];
    },
  });

  const requests = requestsQuery.data || [];

  const openRequest = (request) => {
    setSelected(request);
    setNextStatus(request.status);
    setQuotePrice(request.quote_price ? String(request.quote_price) : "");
    setNote("");
    setAdminNote(request.admin_note || "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateFn({
        data: {
          request_id: selected.id,
          status: nextStatus,
          quote_price: Number(quotePrice || 0),
          note,
          admin_note: adminNote,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-website-requests"] });
      toast.success("تم تحديث طلب الموقع وإشعار العميل");
      setSelected(null);
    } catch (error) {
      toast.error(error?.message || "تعذر تحديث طلب الموقع");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    try {
      await deleteFn({ data: { request_id: selected.id } });
      await queryClient.invalidateQueries({ queryKey: ["admin-website-requests"] });
      toast.success("تم حذف طلب الموقع نهائياً");
      setSelected(null);
    } catch (error) {
      toast.error(error?.message || "تعذر حذف طلب الموقع");
    }
  };

  return (
    <div>
      <AdminHeader
        title="طلبات المواقع"
        subtitle="لوحة مستقلة لطلبات تصميم المواقع — منفصلة تماماً عن طلبات المنتجات."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter("all")}
          className={`rounded-full border px-3.5 py-1.5 text-xs ${statusFilter === "all" ? "border-primary bg-primary/15 text-white" : "border-white/10 text-white/50 hover:text-white"}`}
        >
          الكل
        </button>
        {ORDER_STATUS_ORDER.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-3.5 py-1.5 text-xs ${statusFilter === status ? "border-primary bg-primary/15 text-white" : "border-white/10 text-white/50 hover:text-white"}`}
          >
            {ORDER_STATUS[status].ar}
          </button>
        ))}
      </div>

      <AdminCard className="overflow-hidden">
        {requestsQuery.isLoading ? (
          <div className="h-56 animate-pulse" />
        ) : requests.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد طلبات مواقع في هذه الحالة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-start text-sm">
              <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-[0.14em] text-white/35">
                <tr>
                  <th className="px-5 py-3 text-start font-medium">رقم الطلب</th>
                  <th className="px-5 py-3 text-start font-medium">العميل</th>
                  <th className="px-5 py-3 text-start font-medium">نوع الموقع</th>
                  <th className="px-5 py-3 text-start font-medium">الميزانية</th>
                  <th className="px-5 py-3 text-start font-medium">الحالة</th>
                  <th className="px-5 py-3 text-start font-medium">التاريخ</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-white">{request.request_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-white/80">{request.customer_name}</p>
                      <p className="text-[11px] text-white/35">{request.customer_email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-white/60">{siteTypeLabel(request.site_type, "ar")}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-white/80">
                      {Number(request.budget) > 0 ? formatPrice(request.budget, request.currency) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="px-5 py-3.5 text-[11px] text-white/40">{formatDate(request.created_date, true)}</td>
                    <td className="px-5 py-3.5 text-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openRequest(request)}
                        className="h-8 rounded-lg border-white/15 text-xs text-white/75"
                      >
                        إدارة
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-white/10 bg-[#080a0d]">
          <DialogHeader>
            <DialogTitle className="font-mono text-base text-white">{selected?.request_number}</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.07] p-3 text-xs text-white/60">
                  <p className="text-white/85">{selected.customer_name}</p>
                  <p className="mt-1 font-mono">{selected.customer_email}</p>
                  {selected.customer_phone && <p className="font-mono">{selected.customer_phone}</p>}
                  {selected.customer_discord && <p className="font-mono">{selected.customer_discord}</p>}
                </div>
                <div className="rounded-xl border border-white/[0.07] p-3 text-xs text-white/60">
                  <p className="text-white/80">{siteTypeLabel(selected.site_type, "ar")}</p>
                  <p className="mt-1">الصفحات: {selected.pages_count || 1}</p>
                  <p>الميزانية: {Number(selected.budget) > 0 ? formatPrice(selected.budget, selected.currency) : "غير محددة"}</p>
                  {selected.deadline && <p>الموعد: {selected.deadline}</p>}
                  {selected.template_name && <p className="mt-1 text-primary">نموذج: {selected.template_name}</p>}
                  <p className="mt-2 text-white/35">{formatDate(selected.created_date, true)}</p>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] p-3 text-xs text-white/60">
                <p className="text-white/40">هوية الموقع</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span>
                    النمط: <span className="text-white/80">{styleLabel(selected.style, "ar")}</span>
                  </span>
                  <span className="text-white/40">{paletteLabel(selected.palette_name, "ar")}</span>
                  {selected.colors_text && <span className="text-white/80">الألوان: {selected.colors_text}</span>}
                  <span className="flex gap-1.5">
                    {(selected.palette || []).map((color) => (
                      <span
                        key={color}
                        title={color}
                        className="h-5 w-5 rounded-md border border-white/20"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </div>
                {selected.site_email && (
                  <p className="mt-2">
                    بريد الموقع: <span className="font-mono text-white/80">{selected.site_email}</span>
                  </p>
                )}
                {selected.site_phone && <p>هاتف الموقع: {selected.site_phone}</p>}
                {selected.domain && <p>الدومين: {selected.domain}</p>}
                {selected.payment_method_name && <p>طريقة الدفع: {selected.payment_method_name}</p>}
                {selected.transfer_reference && (
                  <p>
                    رقم عملية التحويل: <span className="font-mono text-white/80">{selected.transfer_reference}</span>
                  </p>
                )}
                {(selected.logo_uri || selected.payment_proof || (selected.reference_images || []).length > 0) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.logo_uri && (
                      <button
                        type="button"
                        onClick={() => openFile(selected.logo_uri)}
                        className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:border-primary/50"
                      >
                        فتح الشعار
                      </button>
                    )}
                    {selected.payment_proof && (
                      <button
                        type="button"
                        onClick={() => openFile(selected.payment_proof)}
                        className="rounded-lg border border-primary/40 px-2.5 py-1 text-[11px] text-primary hover:border-primary/70"
                      >
                        إثبات التحويل
                      </button>
                    )}
                    {(selected.reference_images || []).map((uri, index) => (
                      <button
                        key={uri}
                        type="button"
                        onClick={() => openFile(uri)}
                        className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:border-primary/50"
                      >
                        صورة {index + 1}
                      </button>
                    ))}
                  </div>
                )}
                {Number(selected.rating) > 0 && (
                  <p className="mt-2 text-amber-300">
                    تقييم العميل: {selected.rating}/5
                    {selected.rating_comment ? ` — ${selected.rating_comment}` : ""}
                  </p>
                )}
              </div>

              {Array.isArray(selected.features) && selected.features.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/60"
                    >
                      {featureLabel(feature, "ar")}
                    </span>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-white/60">
                <p className="mb-1 text-white/40">تفاصيل المطلوب</p>
                <p className="whitespace-pre-line">{selected.description}</p>
                {selected.reference_urls && (
                  <p className="mt-2 break-all font-mono text-[11px] text-primary/80">{selected.reference_urls}</p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="الحالة">
                  <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} className={inputClass}>
                    {ORDER_STATUS_ORDER.map((status) => (
                      <option key={status} value={status}>{ORDER_STATUS[status].ar}</option>
                    ))}
                  </select>
                </Field>
                <Field label="عرض السعر (اختياري)">
                  <input
                    type="number"
                    min="0"
                    value={quotePrice}
                    onChange={(event) => setQuotePrice(event.target.value)}
                    placeholder="0"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="ملاحظة للعميل (اختياري)">
                <input value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} />
              </Field>

              <Field label="ملاحظة إدارية داخلية">
                <textarea rows={2} value={adminNote} onChange={(event) => setAdminNote(event.target.value)} className={textareaClass} />
              </Field>

              <Button onClick={save} disabled={saving} className="h-11 w-full rounded-xl bg-primary text-white">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ وإشعار العميل"}
              </Button>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                <p className="text-[11px] text-white/35">حذف الطلب يزيله نهائياً من سجل العملاء.</p>
                <ConfirmDelete
                  label="حذف الطلب"
                  title={`حذف الطلب ${selected.request_number}؟`}
                  description="سيتم حذف طلب الموقع نهائياً ولا يمكن استعادته أو الرجوع فيه."
                  onConfirm={remove}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}