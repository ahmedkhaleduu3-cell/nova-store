import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import Reveal from "@/components/site/Reveal";

export default function CtaBand() {
  const { t } = useLang();

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[linear-gradient(120deg,rgba(0,140,255,0.18),rgba(0,140,255,0.02)_55%,transparent)] px-6 py-14 text-center sm:px-12">
        <div className="pointer-events-none absolute inset-0 nova-grid opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="animate-aurora absolute -top-24 start-[10%] h-64 w-64 rounded-full bg-primary/25 blur-[100px]" />
          <div className="animate-aurora absolute -bottom-24 end-[8%] h-64 w-64 rounded-full bg-[#7ad4ff]/20 blur-[110px] [animation-delay:-9s]" />
        </div>
        <Reveal className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold text-white sm:text-4xl">
            {t("جاهز تبدأ؟ اختر خدمتك وأتمّ الطلب في دقائق", "Ready to start? Pick a service and order in minutes")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/60">
            {t(
              "أنشئ حسابك، أضف الخدمة للسلة، وارفع إثبات الدفع. سنتولى الباقي.",
              "Create your account, add the service to your cart and upload your payment proof. We handle the rest.",
            )}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/gaming"
              className="sheen inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white shadow-[0_0_30px_-8px_rgba(0,140,255,0.9)] transition-transform hover:-translate-y-0.5"
            >
              {t("ابدأ الآن", "Start now")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full border border-white/15 px-6 text-sm text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              {t("تحدث معنا", "Talk to us")}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}