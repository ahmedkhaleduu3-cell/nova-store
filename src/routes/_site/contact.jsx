import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "تواصل معنا — NOVA STORE" },
      { name: "description", content: "تواصل مع فريق NOVA STORE لأي استفسار عن الطلبات أو الخدمات المخصصة." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const contentQuery = useQuery({
    queryKey: ["site-content"],
    queryFn: async () => {
      const rows = await base44.entities.SiteContent.filter({ key: "main" });
      return rows[0] || null;
    },
  });

  const content = contentQuery.data;
  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      await base44.entities.ContactMessage.create({
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
      });
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success(t("وصلتنا رسالتك، سنرد قريباً", "Your message arrived, we'll reply soon"));
    } catch {
      toast.error(t("تعذر إرسال الرسالة، حاول مرة أخرى", "Could not send, please try again"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mb-12 max-w-xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">{t("تواصل", "Contact")}</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">{t("تحدث مع فريق NOVA", "Talk to the NOVA team")}</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/55">
          {t(
            "استفسار عن طلب، خدمة مخصصة، أو شراكة؟ اكتب لنا وسنعود إليك في أقرب وقت.",
            "A question about an order, a custom service or a partnership? Write to us and we'll get back shortly.",
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-white/70">
              {t("الاسم", "Name")}
              <input
                required
                value={form.name}
                onChange={update("name")}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
            <label className="block text-sm text-white/70">
              {t("البريد الإلكتروني", "Email")}
              <input
                required
                type="email"
                value={form.email}
                onChange={update("email")}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
          </div>
          <label className="mt-4 block text-sm text-white/70">
            {t("الموضوع", "Subject")}
            <input
              value={form.subject}
              onChange={update("subject")}
              className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
            />
          </label>
          <label className="mt-4 block text-sm text-white/70">
            {t("الرسالة", "Message")}
            <textarea
              required
              rows={6}
              value={form.message}
              onChange={update("message")}
              className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#080a0d] px-4 py-3 text-sm text-white focus:border-primary/60 focus:outline-none"
            />
          </label>
          <Button type="submit" disabled={sending} className="mt-6 h-12 w-full rounded-xl bg-primary text-white sm:w-auto sm:px-8">
            <Send className="me-2 h-4 w-4 rtl:-scale-x-100" />
            {sending ? t("جارٍ الإرسال...", "Sending...") : t("إرسال الرسالة", "Send message")}
          </Button>
          {sent && (
            <p className="mt-4 text-sm text-emerald-400">
              {t("تم إرسال رسالتك بنجاح. شكراً لتواصلك!", "Your message was sent. Thanks for reaching out!")}
            </p>
          )}
        </form>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-white">{t("البريد الإلكتروني", "Email")}</h3>
            <a
              href={`mailto:${content?.contact_email || "ahmedkhaleduu3@gmail.com"}`}
              className="mt-1 block break-all text-sm text-white/60 transition-colors hover:text-primary"
            >
              {content?.contact_email || "ahmedkhaleduu3@gmail.com"}
            </a>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-white">Discord</h3>
            {content?.discord_url ? (
              <a
                href={content.discord_url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block text-sm text-white/60 transition-colors hover:text-primary"
              >
                {t("انضم إلى سيرفرنا", "Join our server")}
              </a>
            ) : (
              <p className="mt-1 text-sm text-white/50">
                {t("راسلنا بالبريد وسنرسل لك رابط السيرفر.", "Email us and we'll send the server link.")}
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-primary/20 bg-primary/[0.06] p-6">
            <h3 className="text-sm font-semibold text-white">{t("وقت الرد", "Response time")}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/60">
              {t("عادةً خلال ساعات قليلة، وطلبات الدفع تُراجع يومياً.", "Usually within a few hours; payments are reviewed daily.")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}