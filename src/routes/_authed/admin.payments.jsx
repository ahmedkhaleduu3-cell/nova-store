import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/payments")({
  component: AdminPayments,
});

const TYPES = [
  { value: "vodafone_cash", label: "Vodafone Cash" },
  { value: "instapay", label: "InstaPay" },
  { value: "usdt", label: "USDT" },
  { value: "bank", label: "تحويل بنكي" },
  { value: "custom", label: "أخرى" },
];

const EMPTY = {
  name: "",
  name_en: "",
  type: "vodafone_cash",
  account_details: "",
  instructions: "",
  instructions_en: "",
  is_active: true,
  sort_order: 0,
};

export default function AdminPayments() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const methodsQuery = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const page = await base44.entities.PaymentMethod.list({ sort: "sort_order", limit: 100 });
      return page.items || [];
    },
  });

  const methods = methodsQuery.data || [];
  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (method) => {
    setEditing(method);
    setForm({ ...EMPTY, ...method, sort_order: method.sort_order ?? 0 });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name) {
      toast.error("اسم طريقة الدفع مطلوب");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      name_en: form.name_en,
      type: form.type,
      account_details: form.account_details,
      instructions: form.instructions,
      instructions_en: form.instructions_en,
      is_active: !!form.is_active,
      sort_order: Number(form.sort_order) || 0,
    };
    try {
      if (editing) await base44.entities.PaymentMethod.update(editing.id, payload);
      else await base44.entities.PaymentMethod.create(payload);
      await queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
      await queryClient.invalidateQueries({ queryKey: ["payment-methods-active"] });
      toast.success("تم الحفظ");
      setOpen(false);
    } catch (error) {
      toast.error(error?.message || "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (method) => {
    if (!window.confirm(`حذف طريقة الدفع «${method.name}»؟`)) return;
    await base44.entities.PaymentMethod.delete(method.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
    toast.success("تم الحذف");
  };

  return (
    <div>
      <AdminHeader title="طرق الدفع" subtitle="أضف حسابات Vodafone Cash وInstaPay وUSDT وكل ما تحتاجه.">
        <Button onClick={openNew} className="h-10 rounded-full bg-primary px-4 text-xs text-white">
          <Plus className="me-1.5 h-4 w-4" /> طريقة دفع
        </Button>
      </AdminHeader>

      <AdminCard className="overflow-hidden">
        {methodsQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : methods.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد طرق دفع. أضف واحدة ليستطيع العملاء الطلب.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {methods.map((method) => (
              <div key={method.id} className="flex items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white">
                    {method.name}
                    {method.is_active === false && <span className="ms-2 text-[10px] text-white/35">مخفية</span>}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-primary/80">{method.account_details}</p>
                </div>
                <button onClick={() => openEdit(method)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:border-primary/40 hover:text-white" aria-label="تعديل">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(method)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg border-white/10 bg-[#080a0d]">
          <DialogHeader>
            <DialogTitle className="text-base text-white">{editing ? "تعديل طريقة الدفع" : "طريقة دفع جديدة"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="الاسم">
                <input value={form.name} onChange={update("name")} placeholder="Vodafone Cash" className={inputClass} />
              </Field>
              <Field label="الاسم بالإنجليزية">
                <input value={form.name_en} onChange={update("name_en")} className={inputClass} />
              </Field>
              <Field label="النوع">
                <select value={form.type} onChange={update("type")} className={inputClass}>
                  {TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="الترتيب">
                <input type="number" value={form.sort_order} onChange={update("sort_order")} className={inputClass} />
              </Field>
            </div>
            <Field label="بيانات الحساب (رقم المحفظة / عنوان USDT)">
              <input value={form.account_details} onChange={update("account_details")} className={`${inputClass} font-mono`} />
            </Field>
            <Field label="تعليمات الدفع بالعربية">
              <textarea rows={3} value={form.instructions} onChange={update("instructions")} className={textareaClass} />
            </Field>
            <Field label="تعليمات الدفع بالإنجليزية">
              <textarea rows={2} value={form.instructions_en} onChange={update("instructions_en")} className={textareaClass} />
            </Field>
            <label className="inline-flex items-center gap-2 text-xs text-white/70">
              <input type="checkbox" checked={form.is_active} onChange={update("is_active")} className="accent-[#008cff]" /> متاحة للعملاء
            </label>
            <Button onClick={save} disabled={saving} className="h-11 w-full rounded-xl bg-primary text-white">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}