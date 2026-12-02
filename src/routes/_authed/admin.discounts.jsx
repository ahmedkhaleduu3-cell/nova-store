import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/format";
import { AdminCard, AdminHeader, Field, inputClass } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/discounts")({
  component: AdminDiscounts,
});

const EMPTY = {
  code: "",
  type: "percent",
  value: "",
  min_total: "",
  max_uses: "",
  expires_at: "",
  is_active: true,
};

export default function AdminDiscounts() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const codesQuery = useQuery({
    queryKey: ["admin-discounts"],
    queryFn: async () => {
      const page = await base44.entities.DiscountCode.list({ sort: "-created_date", limit: 100 });
      return page.items || [];
    },
  });

  const codes = codesQuery.data || [];
  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (code) => {
    setEditing(code);
    setForm({
      ...EMPTY,
      ...code,
      value: String(code.value ?? ""),
      min_total: String(code.min_total ?? ""),
      max_uses: String(code.max_uses ?? ""),
      expires_at: code.expires_at ? String(code.expires_at).slice(0, 10) : "",
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.code || form.value === "") {
      toast.error("الكود والقيمة مطلوبان");
      return;
    }
    setSaving(true);
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      min_total: Number(form.min_total) || 0,
      max_uses: Number(form.max_uses) || 0,
      expires_at: form.expires_at || "",
      is_active: !!form.is_active,
    };
    try {
      if (editing) await base44.entities.DiscountCode.update(editing.id, payload);
      else await base44.entities.DiscountCode.create({ ...payload, used_count: 0 });
      await queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
      toast.success("تم الحفظ");
      setOpen(false);
    } catch (error) {
      toast.error(error?.message || "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (code) => {
    if (!window.confirm(`حذف الكود ${code.code}؟`)) return;
    await base44.entities.DiscountCode.delete(code.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
    toast.success("تم الحذف");
  };

  return (
    <div>
      <AdminHeader title="أكواد الخصم" subtitle="أنشئ عروضاً تُطبَّق تلقائياً في صفحة الدفع.">
        <Button onClick={openNew} className="h-10 rounded-full bg-primary px-4 text-xs text-white">
          <Plus className="me-1.5 h-4 w-4" /> كود جديد
        </Button>
      </AdminHeader>

      <AdminCard className="overflow-hidden">
        {codesQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : codes.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد أكواد خصم بعد.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {codes.map((code) => (
              <div key={code.id} className="flex items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-white">
                    {code.code}
                    {code.is_active === false && <span className="ms-2 font-sans text-[10px] text-white/35">متوقف</span>}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/35">
                    {code.type === "percent" ? `${code.value}%` : `${code.value} خصم ثابت`} · استُخدم {code.used_count || 0}
                    {Number(code.max_uses) > 0 ? ` / ${code.max_uses}` : ""}
                    {code.expires_at ? ` · ينتهي ${formatDate(code.expires_at)}` : ""}
                  </p>
                </div>
                <button onClick={() => openEdit(code)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:border-primary/40 hover:text-white" aria-label="تعديل">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(code)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-white/10 bg-[#080a0d]">
          <DialogHeader>
            <DialogTitle className="text-base text-white">{editing ? "تعديل الكود" : "كود خصم جديد"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Field label="الكود">
              <input value={form.code} onChange={update("code")} placeholder="NOVA10" className={`${inputClass} font-mono uppercase`} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="النوع">
                <select value={form.type} onChange={update("type")} className={inputClass}>
                  <option value="percent">نسبة %</option>
                  <option value="fixed">قيمة ثابتة</option>
                </select>
              </Field>
              <Field label="القيمة">
                <input type="number" min="0" step="0.01" value={form.value} onChange={update("value")} className={inputClass} />
              </Field>
              <Field label="أقل مبلغ للطلب">
                <input type="number" min="0" value={form.min_total} onChange={update("min_total")} className={inputClass} />
              </Field>
              <Field label="أقصى عدد استخدامات (0 = بلا حد)">
                <input type="number" min="0" value={form.max_uses} onChange={update("max_uses")} className={inputClass} />
              </Field>
            </div>
            <Field label="تاريخ الانتهاء">
              <input type="date" value={form.expires_at} onChange={update("expires_at")} className={inputClass} />
            </Field>
            <label className="inline-flex items-center gap-2 text-xs text-white/70">
              <input type="checkbox" checked={form.is_active} onChange={update("is_active")} className="accent-[#008cff]" /> نشط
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