import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/content")({
  component: AdminContent,
});

const EMPTY = {
  announcement_ar: "",
  announcement_en: "",
  announcement_active: false,
  hero_title_ar: "",
  hero_title_en: "",
  hero_subtitle_ar: "",
  hero_subtitle_en: "",
  discord_url: "",
  instagram_url: "",
  tiktok_url: "",
  whatsapp_url: "",
  telegram_url: "",
  contact_email: "",
};

export default function AdminContent() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const contentQuery = useQuery({
    queryKey: ["admin-content"],
    queryFn: async () => {
      const rows = await base44.entities.SiteContent.filter({ key: "main" });
      return rows[0] || null;
    },
  });

  useEffect(() => {
    const data = contentQuery.data;
    if (!data || loaded) return;
    setForm({ ...EMPTY, ...data });
    setFaqs(Array.isArray(data.faqs) ? data.faqs : []);
    setTestimonials(Array.isArray(data.testimonials) ? data.testimonials : []);
    setLoaded(true);
  }, [contentQuery.data, loaded]);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const save = async () => {
    setSaving(true);
    const payload = { ...form, key: "main", faqs, testimonials };
    try {
      if (contentQuery.data?.id) await base44.entities.SiteContent.update(contentQuery.data.id, payload);
      else await base44.entities.SiteContent.create(payload);
      await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      toast.success("تم حفظ محتوى الصفحة الرئيسية");
    } catch (error) {
      toast.error(error?.message || "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminHeader title="محتوى الصفحة الرئيسية" subtitle="النصوص الظاهرة للزوار، الإعلان، وروابط التواصل.">
        <Button onClick={save} disabled={saving} className="h-10 rounded-full bg-primary px-5 text-xs text-white">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ التغييرات"}
        </Button>
      </AdminHeader>

      <div className="space-y-4">
        <AdminCard className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">شريط الإعلان</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="الإعلان بالعربية">
              <input value={form.announcement_ar} onChange={update("announcement_ar")} className={inputClass} />
            </Field>
            <Field label="الإعلان بالإنجليزية">
              <input value={form.announcement_en} onChange={update("announcement_en")} className={inputClass} />
            </Field>
          </div>
          <label className="mt-3 inline-flex items-center gap-2 text-xs text-white/70">
            <input type="checkbox" checked={!!form.announcement_active} onChange={update("announcement_active")} className="accent-[#008cff]" />
            إظهار الشريط
          </label>
        </AdminCard>

        <AdminCard className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">نص الواجهة الرئيسية</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="العنوان بالعربية">
              <input value={form.hero_title_ar} onChange={update("hero_title_ar")} className={inputClass} />
            </Field>
            <Field label="العنوان بالإنجليزية">
              <input value={form.hero_title_en} onChange={update("hero_title_en")} className={inputClass} />
            </Field>
            <Field label="الوصف بالعربية">
              <textarea rows={3} value={form.hero_subtitle_ar} onChange={update("hero_subtitle_ar")} className={textareaClass} />
            </Field>
            <Field label="الوصف بالإنجليزية">
              <textarea rows={3} value={form.hero_subtitle_en} onChange={update("hero_subtitle_en")} className={textareaClass} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">روابط التواصل</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Discord">
              <input value={form.discord_url} onChange={update("discord_url")} placeholder="https://discord.gg/..." className={inputClass} />
            </Field>
            <Field label="Instagram">
              <input value={form.instagram_url} onChange={update("instagram_url")} className={inputClass} />
            </Field>
            <Field label="TikTok">
              <input value={form.tiktok_url} onChange={update("tiktok_url")} className={inputClass} />
            </Field>
            <Field label="WhatsApp">
              <input value={form.whatsapp_url} onChange={update("whatsapp_url")} className={inputClass} />
            </Field>
            <Field label="Telegram">
              <input value={form.telegram_url} onChange={update("telegram_url")} className={inputClass} />
            </Field>
            <Field label="بريد التواصل">
              <input value={form.contact_email} onChange={update("contact_email")} className={inputClass} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">الأسئلة الشائعة</h2>
            <button
              onClick={() => setFaqs((prev) => [...prev, { q_ar: "", a_ar: "", q_en: "", a_en: "" }])}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-3 text-[11px] text-white/70 hover:border-primary/40"
            >
              <Plus className="h-3.5 w-3.5" /> سؤال
            </button>
          </div>
          <div className="space-y-3">
            {faqs.length === 0 && <p className="text-xs text-white/35">لا أسئلة مضافة. تُعرض الأسئلة الافتراضية في الموقع.</p>}
            {faqs.map((faq, index) => (
              <div key={index} className="rounded-xl border border-white/[0.07] p-3">
                <div className="flex items-center gap-2">
                  <input
                    value={faq.q_ar || ""}
                    onChange={(event) =>
                      setFaqs((prev) => prev.map((row, i) => (i === index ? { ...row, q_ar: event.target.value } : row)))
                    }
                    placeholder="السؤال"
                    className={inputClass}
                  />
                  <button
                    onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== index))}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-white/50 hover:text-red-400"
                    aria-label="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.a_ar || ""}
                  onChange={(event) =>
                    setFaqs((prev) => prev.map((row, i) => (i === index ? { ...row, a_ar: event.target.value } : row)))
                  }
                  placeholder="الجواب"
                  className={`${textareaClass} mt-2`}
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">آراء العملاء</h2>
            <button
              onClick={() => setTestimonials((prev) => [...prev, { name: "", text_ar: "", text_en: "" }])}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-3 text-[11px] text-white/70 hover:border-primary/40"
            >
              <Plus className="h-3.5 w-3.5" /> رأي
            </button>
          </div>
          <div className="space-y-3">
            {testimonials.length === 0 && <p className="text-xs text-white/35">لا آراء مضافة بعد.</p>}
            {testimonials.map((item, index) => (
              <div key={index} className="rounded-xl border border-white/[0.07] p-3">
                <div className="flex items-center gap-2">
                  <input
                    value={item.name || ""}
                    onChange={(event) =>
                      setTestimonials((prev) => prev.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))
                    }
                    placeholder="اسم العميل"
                    className={inputClass}
                  />
                  <button
                    onClick={() => setTestimonials((prev) => prev.filter((_, i) => i !== index))}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-white/50 hover:text-red-400"
                    aria-label="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.text_ar || ""}
                  onChange={(event) =>
                    setTestimonials((prev) => prev.map((row, i) => (i === index ? { ...row, text_ar: event.target.value } : row)))
                  }
                  placeholder="نص الرأي"
                  className={`${textareaClass} mt-2`}
                />
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}