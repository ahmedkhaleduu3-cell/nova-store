import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { SITE_TYPES, REQUEST_FEATURES, SITE_STYLES, COLOR_PALETTES } from "@/lib/websiteRequest";
import { createWebsiteRequest } from "@/lib/server-fns";
import PalettePicker from "@/components/site/PalettePicker";

const fieldClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none";

export default function WebsiteRequestForm({ user, template, signedIn, onCreated }) {
  const { t, lang } = useLang();
  const createFn = useServerFn(createWebsiteRequest);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    site_type: "store",
    pages_count: 5,
    style: "modern",
    budget: template ? String(template.price || "") : "",
    deadline: "",
    reference_urls: "",
    description: "",
    site_email: "",
    site_phone: "",
    domain: "",
    customer_name: user?.full_name || "",
    customer_phone: "",
    customer_discord: "",
  });
  const [features, setFeatures] = useState([]);
  const [paletteId, setPaletteId] = useState(COLOR_PALETTES[0].id);
  const [colors, setColors] = useState(COLOR_PALETTES[0].colors);

  // The chosen template may load after the form mounts: use its price as the starting budget.
  useEffect(() => {
    if (!template) return;
    setForm((prev) => (prev.budget ? prev : { ...prev, budget: String(template.price || "") }));
  }, [template]);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const toggleFeature = (value) =>
    setFeatures((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));

  const submit = async (event) => {
    event.preventDefault();
    if (form.description.trim().length < 10) {
      toast.error(t("اكتب تفاصيل المشروع المطلوب", "Describe the project you need"));
      return;
    }
    setSaving(true);
    try {
      const result = await createFn({
        data: {
          site_type: form.site_type,
          template_id: template?.id || "",
          template_name: template?.name || "",
          pages_count: Number(form.pages_count || 1),
          features,
          style: form.style,
          palette: colors,
          palette_name: paletteId,
          site_email: form.site_email.trim(),
          site_phone: form.site_phone.trim(),
          domain: form.domain.trim(),
          budget: Number(form.budget || 0),
          currency: template?.currency || "EGP",
          deadline: form.deadline,
          reference_urls: form.reference_urls,
          description: form.description.trim(),
          customer_name: form.customer_name.trim(),
          customer_phone: form.customer_phone,
          customer_discord: form.customer_discord,
        },
      });
      toast.success(t("تم إرسال طلب الموقع", "Website request sent"));
      setForm((prev) => ({
        ...prev,
        description: "",
        reference_urls: "",
        deadline: "",
        site_email: "",
        site_phone: "",
        domain: "",
      }));
      setFeatures([]);
      onCreated?.(result);
    } catch (error) {
      toast.error(error?.message || t("تعذر إرسال الطلب", "Could not send the request"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {template && (
        <div className="rounded-2xl border border-primary/25 bg-primary/[0.07] p-4 text-xs text-white/70">
          {t("الطلب مبني على نموذج:", "Requesting the template:")}{" "}
          <span className="font-medium text-white">
            {lang === "en" ? template.name_en || template.name : template.name}
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-white/60">
          {t("نوع الموقع", "Website type")}
          <select name="site_type" value={form.site_type} onChange={update("site_type")} className={`mt-1.5 ${fieldClass}`}>
            {SITE_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {lang === "en" ? option.en : option.ar}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-white/60">
          {t("عدد الصفحات", "Number of pages")}
          <input
            name="pages_count"
            type="number"
            min="1"
            max="200"
            value={form.pages_count}
            onChange={update("pages_count")}
            className={`mt-1.5 ${fieldClass}`}
          />
        </label>
      </div>

      <div>
        <p className="text-xs text-white/60">{t("المميزات المطلوبة", "Requested features")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {REQUEST_FEATURES.map((option) => {
            const active = features.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleFeature(option.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  active ? "border-primary bg-primary/15 text-white" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white"
                }`}
              >
                {lang === "en" ? option.en : option.ar}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs text-white/60">
            {t("نمط التصميم", "Design style")}
            <select name="style" value={form.style} onChange={update("style")} className={`mt-1.5 ${fieldClass}`}>
              {SITE_STYLES.map((option) => (
                <option key={option.value} value={option.value}>
                  {lang === "en" ? option.en : option.ar}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-white/60">
            {t("البريد الإلكتروني للموقع", "Website email")}
            <input
              name="site_email"
              type="email"
              value={form.site_email}
              onChange={update("site_email")}
              placeholder="name@example.com"
              className={`mt-1.5 ${fieldClass}`}
            />
          </label>
        </div>

        <PalettePicker
          value={paletteId}
          colors={colors}
          onSelect={(id, nextColors) => {
            setPaletteId(id);
            setColors(nextColors);
          }}
          onColorsChange={(nextColors) => {
            setPaletteId("custom");
            setColors(nextColors);
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs text-white/60">
            {t("هاتف يظهر في الموقع (اختياري)", "Phone shown on the site (optional)")}
            <input name="site_phone" value={form.site_phone} onChange={update("site_phone")} className={`mt-1.5 ${fieldClass}`} />
          </label>
          <label className="block text-xs text-white/60">
            {t("الدومين الحالي أو المطلوب (اختياري)", "Current or wanted domain (optional)")}
            <input
              name="domain"
              value={form.domain}
              onChange={update("domain")}
              placeholder="mystore.com"
              className={`mt-1.5 ${fieldClass}`}
            />
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-white/60">
          {t("الميزانية التقديرية (اختياري)", "Estimated budget (optional)")}
          <input
            name="budget"
            type="number"
            min="0"
            step="50"
            value={form.budget}
            onChange={update("budget")}
            placeholder="0"
            className={`mt-1.5 ${fieldClass}`}
          />
        </label>
        <label className="block text-xs text-white/60">
          {t("الموعد المطلوب (اختياري)", "Preferred deadline (optional)")}
          <input name="deadline" type="date" value={form.deadline} onChange={update("deadline")} className={`mt-1.5 ${fieldClass}`} />
        </label>
      </div>

      <label className="block text-xs text-white/60">
        {t("مواقع تعجبك (روابط)", "Sites you like (links)")}
        <input
          name="reference_urls"
          value={form.reference_urls}
          onChange={update("reference_urls")}
          placeholder="https://..."
          className={`mt-1.5 ${fieldClass}`}
        />
      </label>

      <label className="block text-xs text-white/60">
        {t("تفاصيل المشروع المطلوب", "Project details")}
        <textarea
          name="description"
          rows={5}
          value={form.description}
          onChange={update("description")}
          placeholder={t(
            "اكتب فكرة المشروع، الصفحات، والوظائف البرمجية التي تحتاجها...",
            "Describe your project idea, the pages and the functionality you need...",
          )}
          className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs text-white/60">
          {t("الاسم", "Name")}
          <input name="customer_name" value={form.customer_name} onChange={update("customer_name")} className={`mt-1.5 ${fieldClass}`} />
        </label>
        <label className="block text-xs text-white/60">
          {t("الهاتف / واتساب", "Phone / WhatsApp")}
          <input name="customer_phone" value={form.customer_phone} onChange={update("customer_phone")} className={`mt-1.5 ${fieldClass}`} />
        </label>
        <label className="block text-xs text-white/60">
          {t("ديسكورد (اختياري)", "Discord (optional)")}
          <input name="customer_discord" value={form.customer_discord} onChange={update("customer_discord")} className={`mt-1.5 ${fieldClass}`} />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving || !signedIn}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {signedIn ? t("إرسال طلب الموقع", "Send website request") : t("سجّل الدخول لإرسال الطلب", "Sign in to send the request")}
      </button>
    </form>
  );
}