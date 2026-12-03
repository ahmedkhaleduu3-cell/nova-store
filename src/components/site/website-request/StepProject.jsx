import { useLang } from "@/lib/i18n";
import { SITE_TYPES, BUDGET_OPTIONS, REQUEST_FEATURES } from "@/lib/websiteRequest";
import { fieldClass } from "@/components/site/website-request/StepDetails";

export default function StepProject({ form, update, toggleFeature }) {
  const { t, lang } = useLang();

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-white/70">
          {t("نوع الموقع المطلوب", "Website type")} *
          <select name="site_type" value={form.site_type} onChange={update("site_type")} className={fieldClass}>
            {SITE_TYPES.map((entry) => (
              <option key={entry.value} value={entry.value} className="bg-[#080a0d]">
                {lang === "en" ? entry.en : entry.ar}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-white/70">
          {t("الميزانية المتوقعة", "Expected budget")}
          <select name="budget" value={form.budget} onChange={update("budget")} className={fieldClass}>
            {BUDGET_OPTIONS.map((entry) => (
              <option key={entry.value} value={entry.value} className="bg-[#080a0d]">
                {lang === "en" ? entry.en : entry.ar}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-white/70">
          {t("الألوان المطلوبة", "Requested colors")}
          <input
            name="colors_text"
            value={form.colors_text}
            onChange={update("colors_text")}
            placeholder={t("مثال: أسود وأزرق نيون", "e.g. black and neon blue")}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm text-white/70">
          {t("موعد التسليم المطلوب", "Requested delivery date")}
          <input type="date" name="deadline" value={form.deadline} onChange={update("deadline")} className={fieldClass} />
        </label>
      </div>

      <label className="block text-sm text-white/70">
        {t("وصف فكرة الموقع", "Describe your website idea")} *
        <textarea
          rows={5}
          name="description"
          value={form.description}
          onChange={update("description")}
          placeholder={t("اشرح نشاطك، الجمهور المستهدف، والصفحات التي تحتاجها.", "Explain your business, target audience and the pages you need.")}
          className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#080a0d] px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none"
        />
      </label>

      <label className="block text-sm text-white/70">
        {t("رابط موقع أو تصميم يعجبك", "Link to a site or design you like")}
        <input
          name="reference_urls"
          value={form.reference_urls}
          onChange={update("reference_urls")}
          placeholder="https://"
          className={fieldClass}
        />
      </label>

      <div>
        <p className="text-sm text-white/70">{t("المميزات التي تريد إضافتها", "Features you want to add")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {REQUEST_FEATURES.map((entry) => {
            const active = form.features.includes(entry.value);
            return (
              <button
                key={entry.value}
                type="button"
                onClick={() => toggleFeature(entry.value)}
                className={`rounded-full border px-3.5 py-2 text-xs transition-colors ${
                  active
                    ? "border-primary/60 bg-primary/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-white/55 hover:border-white/25"
                }`}
              >
                {lang === "en" ? entry.en : entry.ar}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}