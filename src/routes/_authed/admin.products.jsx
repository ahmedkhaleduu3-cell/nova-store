import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatPrice } from "@/lib/format";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/products")({
  component: AdminProducts,
});

const EMPTY = {
  name: "",
  name_en: "",
  section: "gaming",
  category_id: "",
  description: "",
  description_en: "",
  price: "",
  compare_price: "",
  currency: "EGP",
  image_url: "",
  delivery_time: "",
  featuresText: "",
  fieldsText: "",
  is_active: true,
  is_featured: false,
  sort_order: 0,
};

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sectionFilter, setSectionFilter] = useState("all");

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const page = await base44.entities.Product.list({ sort: "-created_date", limit: 200 });
      return page.items || [];
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const page = await base44.entities.Category.list({ sort: "sort_order", limit: 200 });
      return page.items || [];
    },
  });

  const categories = categoriesQuery.data || [];
  const products = useMemo(() => {
    const list = productsQuery.data || [];
    return sectionFilter === "all" ? list : list.filter((product) => product.section === sectionFilter);
  }, [productsQuery.data, sectionFilter]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      ...EMPTY,
      ...product,
      price: String(product.price ?? ""),
      compare_price: String(product.compare_price ?? ""),
      featuresText: (product.features || []).join("\n"),
      fieldsText: (product.customer_fields || [])
        .map((field) => `${field.label_ar || ""}|${field.required ? "1" : "0"}`)
        .join("\n"),
    });
    setOpen(true);
  };

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((prev) => ({ ...prev, image_url: file_url }));
      toast.success("تم رفع الصورة");
    } catch {
      toast.error("تعذر رفع الصورة");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const save = async () => {
    if (!form.name || form.price === "") {
      toast.error("الاسم والسعر مطلوبان");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      name_en: form.name_en,
      section: form.section,
      category_id: form.category_id,
      description: form.description,
      description_en: form.description_en,
      price: Number(form.price) || 0,
      compare_price: Number(form.compare_price) || 0,
      currency: form.currency,
      image_url: form.image_url,
      delivery_time: form.delivery_time,
      features: form.featuresText.split("\n").map((line) => line.trim()).filter(Boolean),
      customer_fields: form.fieldsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, required] = line.split("|");
          return { label_ar: label.trim(), label_en: label.trim(), required: required?.trim() === "1" };
        }),
      is_active: !!form.is_active,
      is_featured: !!form.is_featured,
      sort_order: Number(form.sort_order) || 0,
    };
    try {
      if (editing) await base44.entities.Product.update(editing.id, payload);
      else await base44.entities.Product.create(payload);
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(editing ? "تم تحديث المنتج" : "تمت إضافة المنتج");
      setOpen(false);
    } catch (error) {
      toast.error(error?.message || "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`حذف «${product.name}» نهائياً؟`)) return;
    await base44.entities.Product.delete(product.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    toast.success("تم حذف المنتج");
  };

  return (
    <div>
      <AdminHeader title="المنتجات" subtitle="كل ما تضيفه هنا يظهر فوراً في واجهة المتجر.">
        <select value={sectionFilter} onChange={(event) => setSectionFilter(event.target.value)} className={`${inputClass} h-10 w-auto`}>
          <option value="all">كل الأقسام</option>
          <option value="gaming">شحن الألعاب</option>
          <option value="discord">Discord</option>
          <option value="websites">المواقع</option>
        </select>
        <Button onClick={openNew} className="h-10 rounded-full bg-primary px-4 text-xs text-white">
          <Plus className="me-1.5 h-4 w-4" /> منتج جديد
        </Button>
      </AdminHeader>

      <AdminCard className="overflow-hidden">
        {productsQuery.isLoading ? (
          <div className="h-56 animate-pulse" />
        ) : products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-white/50">لا توجد منتجات بعد. أضف أول خدمة ليظهر القسم للعملاء.</p>
            <Button onClick={openNew} className="mt-4 h-10 rounded-full bg-primary px-5 text-xs text-white">إضافة منتج</Button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {products.map((product) => (
              <div key={product.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#080b0f]">
                  {product.image_url ? (
                    <Image src={product.image_url} alt={product.name} className="h-full w-full" fittingType="fill" />
                  ) : (
                    <div className="grid h-full w-full place-items-center font-mono text-[8px] text-primary/50">NOVA</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{product.name}</p>
                  <p className="mt-0.5 text-[11px] text-white/35">
                    {product.section} · {formatPrice(product.price, product.currency)}
                    {product.is_active === false ? " · مخفي" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(product)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:border-primary/40 hover:text-white" aria-label="تعديل">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(product)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-white/10 bg-[#080a0d]">
          <DialogHeader>
            <DialogTitle className="text-base text-white">{editing ? "تعديل المنتج" : "منتج جديد"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="الاسم بالعربية">
              <input name="product_name" value={form.name} onChange={update("name")} className={inputClass} />
            </Field>
            <Field label="الاسم بالإنجليزية">
              <input value={form.name_en} onChange={update("name_en")} className={inputClass} />
            </Field>
            <Field label="القسم">
              <select value={form.section} onChange={update("section")} className={inputClass}>
                <option value="gaming">شحن الألعاب</option>
                <option value="discord">Discord</option>
                <option value="websites">المواقع</option>
              </select>
            </Field>
            <Field label="القسم الفرعي">
              <select value={form.category_id} onChange={update("category_id")} className={inputClass}>
                <option value="">بدون تصنيف</option>
                {categories.filter((category) => category.section === form.section).map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </Field>
            <Field label="السعر">
              <input name="product_price" type="number" min="0" step="0.01" value={form.price} onChange={update("price")} className={inputClass} />
            </Field>
            <Field label="السعر قبل الخصم">
              <input type="number" min="0" step="0.01" value={form.compare_price} onChange={update("compare_price")} className={inputClass} />
            </Field>
            <Field label="العملة">
              <select value={form.currency} onChange={update("currency")} className={inputClass}>
                {["EGP", "USD", "EUR", "SAR", "AED"].map((currency) => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </Field>
            <Field label="مدة التسليم">
              <input value={form.delivery_time} onChange={update("delivery_time")} placeholder="خلال 30 دقيقة" className={inputClass} />
            </Field>
          </div>

          <Field label="الوصف بالعربية">
            <textarea rows={3} value={form.description} onChange={update("description")} className={textareaClass} />
          </Field>
          <Field label="الوصف بالإنجليزية">
            <textarea rows={2} value={form.description_en} onChange={update("description_en")} className={textareaClass} />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="مميزات الخدمة (سطر لكل ميزة)">
              <textarea rows={4} value={form.featuresText} onChange={update("featuresText")} className={textareaClass} />
            </Field>
            <Field label="حقول مطلوبة من العميل (اسم الحقل | 1 إن كان إلزامياً)">
              <textarea rows={4} value={form.fieldsText} onChange={update("fieldsText")} placeholder="معرّف اللاعب|1" className={textareaClass} />
            </Field>
          </div>

          <Field label="صورة المنتج">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 overflow-hidden rounded-lg border border-white/10 bg-[#080b0f]">
                {form.image_url && <Image src={form.image_url} alt="" className="h-full w-full" fittingType="fill" />}
              </div>
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-4 text-xs text-white/75 hover:border-primary/50">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                رفع صورة
                <input type="file" accept="image/*" onChange={uploadImage} disabled={uploading} className="hidden" />
              </label>
            </div>
          </Field>

          <div className="flex flex-wrap items-center gap-5 text-xs text-white/70">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={form.is_active} onChange={update("is_active")} className="accent-[#008cff]" />
              ظاهر في المتجر
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={form.is_featured} onChange={update("is_featured")} className="accent-[#008cff]" />
              مميز
            </label>
            <label className="inline-flex items-center gap-2">
              الترتيب
              <input type="number" value={form.sort_order} onChange={update("sort_order")} className={`${inputClass} h-8 w-20`} />
            </label>
          </div>

          <Button onClick={save} disabled={saving} className="h-11 w-full rounded-xl bg-primary text-white">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ المنتج"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}