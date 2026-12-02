import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AdminCard, AdminHeader, Field, inputClass } from "@/components/admin/AdminUI";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/categories")({
  component: AdminCategories,
});

const EMPTY = { name: "", name_en: "", section: "gaming", sort_order: 0, is_active: true, image_url: "" };

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const page = await base44.entities.Category.list({ sort: "sort_order", limit: 200 });
      return page.items || [];
    },
  });

  const categories = categoriesQuery.data || [];
  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({ ...EMPTY, ...category, sort_order: category.sort_order ?? 0 });
    setOpen(true);
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((prev) => ({ ...prev, image_url: file_url }));
    } catch {
      toast.error("تعذر رفع الصورة");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const save = async () => {
    if (!form.name) {
      toast.error("اسم القسم مطلوب");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      name_en: form.name_en,
      section: form.section,
      sort_order: Number(form.sort_order) || 0,
      is_active: !!form.is_active,
      image_url: form.image_url,
    };
    try {
      if (editing) await base44.entities.Category.update(editing.id, payload);
      else await base44.entities.Category.create(payload);
      await queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(editing ? "تم تحديث القسم" : "تمت إضافة القسم");
      setOpen(false);
    } catch (error) {
      toast.error(error?.message || "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`حذف قسم «${category.name}»؟`)) return;
    await base44.entities.Category.delete(category.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    toast.success("تم الحذف");
  };

  return (
    <div>
      <AdminHeader title="الأقسام الفرعية" subtitle="نظّم خدماتك داخل كل قسم رئيسي.">
        <Button onClick={openNew} className="h-10 rounded-full bg-primary px-4 text-xs text-white">
          <Plus className="me-1.5 h-4 w-4" /> قسم جديد
        </Button>
      </AdminHeader>

      <AdminCard className="overflow-hidden">
        {categoriesQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : categories.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد أقسام فرعية بعد.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white">{category.name}</p>
                  <p className="mt-0.5 text-[11px] text-white/35">
                    {category.section} · ترتيب {category.sort_order ?? 0}
                    {category.is_active === false ? " · مخفي" : ""}
                  </p>
                </div>
                <button onClick={() => openEdit(category)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:border-primary/40 hover:text-white" aria-label="تعديل">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(category)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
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
            <DialogTitle className="text-base text-white">{editing ? "تعديل القسم" : "قسم جديد"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Field label="الاسم بالعربية">
              <input value={form.name} onChange={update("name")} className={inputClass} />
            </Field>
            <Field label="الاسم بالإنجليزية">
              <input value={form.name_en} onChange={update("name_en")} className={inputClass} />
            </Field>
            <Field label="القسم الرئيسي">
              <select value={form.section} onChange={update("section")} className={inputClass}>
                <option value="gaming">شحن الألعاب</option>
                <option value="discord">Discord</option>
                <option value="websites">المواقع</option>
              </select>
            </Field>
            <Field label="صورة القسم">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-lg border border-white/10 bg-[#080b0f]">
                  {form.image_url && <Image src={form.image_url} alt="" className="h-full w-full" fittingType="fill" />}
                </div>
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3 text-xs text-white/75">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  رفع
                  <input type="file" accept="image/*" onChange={uploadImage} disabled={uploading} className="hidden" />
                </label>
              </div>
            </Field>
            <div className="flex items-center gap-5 text-xs text-white/70">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.is_active} onChange={update("is_active")} className="accent-[#008cff]" /> ظاهر
              </label>
              <label className="inline-flex items-center gap-2">
                الترتيب
                <input type="number" value={form.sort_order} onChange={update("sort_order")} className={`${inputClass} h-8 w-20`} />
              </label>
            </div>
            <Button onClick={save} disabled={saving} className="h-11 w-full rounded-xl bg-primary text-white">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}