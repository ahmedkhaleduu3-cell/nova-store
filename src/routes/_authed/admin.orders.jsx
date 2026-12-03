import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatPrice, formatDate, ORDER_STATUS_ORDER, ORDER_STATUS } from "@/lib/format";
import { adminDeleteOrder, updateOrderStatus } from "@/lib/server-fns";
import ConfirmDelete from "@/components/site/ConfirmDelete";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import StatusBadge from "@/components/site/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/orders")({
  component: AdminOrders,
});

function AdminOrders() {
  const queryClient = useQueryClient();
  const updateFn = useServerFn(updateOrderStatus);
  const deleteFn = useServerFn(adminDeleteOrder);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState("reviewing");
  const [note, setNote] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  const ordersQuery = useQuery({
    queryKey: ["admin-orders", statusFilter],
    queryFn: async () => {
      const query = statusFilter === "all" ? {} : { status: statusFilter };
      const page = await base44.entities.Order.filter(query, { sort: "-created_date", limit: 100 });
      return page.items || [];
    },
  });

  const orders = ordersQuery.data || [];

  const openOrder = (order) => {
    setSelected(order);
    setNextStatus(order.status);
    setNote("");
    setAdminNote(order.admin_note || "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateFn({
        data: { order_id: selected.id, status: nextStatus, note, admin_note: adminNote },
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("تم تحديث الطلب وإشعار العميل");
      setSelected(null);
    } catch (error) {
      toast.error(error?.message || "تعذر تحديث الطلب");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    try {
      await deleteFn({ data: { order_id: selected.id } });
      await queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("تم حذف الطلب نهائياً");
      setSelected(null);
    } catch (error) {
      toast.error(error?.message || "تعذر حذف الطلب");
    }
  };

  const openProof = async () => {
    if (!selected?.payment_proof) return;
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: selected.payment_proof,
      });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("تعذر فتح إثبات الدفع");
    }
  };

  return (
    <div>
      <AdminHeader title="الطلبات" subtitle="راجع الطلبات، اعتمد الدفع، وحدّث الحالة — يُشعر العميل تلقائياً." />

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
        {ordersQuery.isLoading ? (
          <div className="h-56 animate-pulse" />
        ) : orders.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد طلبات في هذه الحالة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-start text-sm">
              <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-[0.14em] text-white/35">
                <tr>
                  <th className="px-5 py-3 text-start font-medium">رقم الطلب</th>
                  <th className="px-5 py-3 text-start font-medium">العميل</th>
                  <th className="px-5 py-3 text-start font-medium">الإجمالي</th>
                  <th className="px-5 py-3 text-start font-medium">الحالة</th>
                  <th className="px-5 py-3 text-start font-medium">التاريخ</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-white">{order.order_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-white/80">{order.customer_name}</p>
                      <p className="text-[11px] text-white/35">{order.customer_email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-white/80">{formatPrice(order.total, order.currency)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={order.status} /></td>
                    <td className="px-5 py-3.5 text-[11px] text-white/40">{formatDate(order.created_date, true)}</td>
                    <td className="px-5 py-3.5 text-end">
                      <Button size="sm" variant="outline" onClick={() => openOrder(order)} className="h-8 rounded-lg border-white/15 text-xs text-white/75">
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
            <DialogTitle className="font-mono text-base text-white">{selected?.order_number}</DialogTitle>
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
                  <p>{selected.payment_method_name}</p>
                  <p className="mt-1 text-white/40">{formatDate(selected.created_date, true)}</p>
                  {selected.discount_code && (
                    <p className="mt-1 font-mono text-emerald-400">
                      {selected.discount_code} (-{formatPrice(selected.discount_amount, selected.currency)})
                    </p>
                  )}
                  <p className="mt-2 font-mono text-base text-white">{formatPrice(selected.total, selected.currency)}</p>
                </div>
              </div>

              <div className="space-y-2">
                {(selected.items || []).map((item, index) => (
                  <div key={index} className="rounded-xl border border-white/[0.06] p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/80">{item.name} × {item.qty}</span>
                      <span className="font-mono text-white/70">{formatPrice(item.price * item.qty, selected.currency)}</span>
                    </div>
                    {item.fields && Object.keys(item.fields).length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-white/40">
                        {Object.entries(item.fields).map(([label, value]) => (
                          <li key={label}>{label}: {value}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {selected.note && (
                <p className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-white/50">
                  ملاحظة العميل: {selected.note}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {selected.payment_proof ? (
                  <Button size="sm" variant="outline" onClick={openProof} className="rounded-lg border-white/15 text-xs text-white">
                    <ExternalLink className="me-1.5 h-3.5 w-3.5" /> عرض إثبات الدفع
                  </Button>
                ) : (
                  <span className="text-[11px] text-white/35">لم يُرفع إثبات الدفع بعد</span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="الحالة الجديدة">
                  <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} className={inputClass}>
                    {ORDER_STATUS_ORDER.map((status) => (
                      <option key={status} value={status}>{ORDER_STATUS[status].ar}</option>
                    ))}
                  </select>
                </Field>
                <Field label="ملاحظة للعميل (اختياري)">
                  <input value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} />
                </Field>
              </div>

              <Field label="ملاحظة إدارية داخلية">
                <textarea rows={2} value={adminNote} onChange={(event) => setAdminNote(event.target.value)} className={textareaClass} />
              </Field>

              <Button onClick={save} disabled={saving} className="h-11 w-full rounded-xl bg-primary text-white">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ وتحديث الحالة"}
              </Button>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                <p className="text-[11px] text-white/35">حذف الطلب يزيله نهائياً من سجل العملاء.</p>
                <ConfirmDelete
                  label="حذف الطلب"
                  title={`حذف الطلب ${selected.order_number}؟`}
                  description="سيتم حذف هذا الطلب نهائياً ولا يمكن استعادته أو الرجوع فيه."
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