import { useLang } from "@/lib/i18n";

export const fieldClass =
  "mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none";

export default function StepDetails({ form, update, user }) {
  const { t } = useLang();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm text-white/70">
        {t("الاسم الكامل", "Full name")} *
        <input name="customer_name" value={form.customer_name} onChange={update("customer_name")} className={fieldClass} />
      </label>
      <label className="block text-sm text-white/70">
        {t("رقم الهاتف / واتساب", "Phone / WhatsApp")}
        <input
          name="customer_phone"
          value={form.customer_phone}
          onChange={update("customer_phone")}
          placeholder="01000000000"
          className={fieldClass}
        />
      </label>
      <label className="block text-sm text-white/70">
        {t("البريد الإلكتروني", "Email")}
        <input
          disabled
          value={user?.email || ""}
          className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.02] px-4 text-sm text-white/50"
        />
      </label>
      <label className="block text-sm text-white/70">
        Discord
        <input
          name="customer_discord"
          value={form.customer_discord}
          onChange={update("customer_discord")}
          placeholder="username"
          className={fieldClass}
        />
      </label>
    </div>
  );
}