import { Link } from "@tanstack/react-router";
import { Mail, ShieldCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Logo } from "@/components/site/Header";

const SECTIONS = [
  { to: "/gaming", ar: "شحن الألعاب", en: "Gaming top-ups" },
  { to: "/discord", ar: "خدمات Discord", en: "Discord services" },
  { to: "/websites", ar: "تصميم المواقع", en: "Website design" },
];

const ACCOUNT = [
  { to: "/orders", ar: "طلباتي", en: "My orders" },
  { to: "/account", ar: "حسابي", en: "My account" },
  { to: "/cart", ar: "سلة المشتريات", en: "Cart" },
  { to: "/contact", ar: "تواصل معنا", en: "Contact" },
];

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="relative mt-24 border-t border-white/[0.07] bg-[#040506]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-white/55">
              {t(
                "متجر رقمي عالمي لشحن الألعاب، خدمات Discord، وتصميم المواقع. جودة، سرعة، وأمان في مكان واحد.",
                "A global digital store for game top-ups, Discord services and website design. Quality, speed and security in one place.",
              )}
            </p>
            <div className="flex items-center gap-2 text-xs text-white/45">
              <ShieldCheck className="h-4 w-4 text-primary" />
              {t("طلبات موثّقة ومتابعة مباشرة", "Verified orders with live tracking")}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">
              {t("الأقسام", "Sections")}
            </h3>
            <ul className="space-y-3">
              {SECTIONS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-white/65 transition-colors hover:text-primary">
                    {t(item.ar, item.en)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">
              {t("الحساب", "Account")}
            </h3>
            <ul className="space-y-3">
              {ACCOUNT.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-white/65 transition-colors hover:text-primary">
                    {t(item.ar, item.en)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">
              {t("طرق الدفع", "Payment methods")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {["Vodafone Cash", "InstaPay", "USDT"].map((method) => (
                <span
                  key={method}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-white/60"
                >
                  {method}
                </span>
              ))}
            </div>
            <a
              href="mailto:ahmedkhaleduu3@gmail.com"
              className="mt-5 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-primary"
            >
              <Mail className="h-4 w-4" />
              ahmedkhaleduu3@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="font-mono text-[11px] text-white/35">
            © {new Date().getFullYear()} NOVA STORE — {t("جميع الحقوق محفوظة", "All rights reserved")}
          </p>
          <p className="font-mono text-[11px] text-white/30">
            {t("صُنع بعناية للعملاء حول العالم", "Crafted for customers worldwide")}
          </p>
        </div>
      </div>
    </footer>
  );
}