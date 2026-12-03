import { Suspense, lazy } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { ArrowRight, Gamepad2, MessagesSquare, MonitorSmartphone } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

const NovaScene = lazy(() => import("@/components/three/NovaScene"));

const HERO_IMAGE =
  "https://media.base44.com/images/public/6b10387ae9dc60537743179f/72f8a2253552ea76899c3b9b3923081c_generated_e4429893.png";

const PILLARS = [
  { to: "/gaming", icon: Gamepad2, ar: "شحن الألعاب", en: "Gaming" },
  { to: "/discord", icon: MessagesSquare, ar: "خدمات Discord", en: "Discord" },
  { to: "/websites", icon: MonitorSmartphone, ar: "تصميم المواقع", en: "Websites" },
];

export default function Hero() {
  const { t, lang } = useLang();
  const { data: content } = useSiteContent();
  const customSubtitle = lang === "en" ? content?.hero_subtitle_en : content?.hero_subtitle_ar;

  return (
    <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden">
      <Image
        src={HERO_IMAGE}
        alt=""
        className="hero-drift absolute inset-0 -z-30 h-full w-full"
        fittingType="fill"
      />
      <div
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,140,255,0.18),transparent_60%),linear-gradient(to_top,#050505_6%,rgba(5,5,5,0.72)_45%,rgba(5,5,5,0.45)_100%)]"
        aria-hidden="true"
      />

      <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
        <div className="animate-aurora absolute -top-32 start-[-12%] h-[560px] w-[560px] rounded-full bg-primary/25 blur-[140px]" />
        <div className="animate-aurora absolute bottom-[-18%] end-[-8%] h-[480px] w-[480px] rounded-full bg-[#7ad4ff]/20 blur-[150px] [animation-delay:-8s]" />
        <div className="nova-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_50%_65%,black,transparent_72%)]" />
      </div>

      <ClientOnly>
        <Suspense fallback={null}>
          <NovaScene className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-70" />
        </Suspense>
      </ClientOnly>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-32 text-center sm:px-6 lg:pb-20">
        <div className="fade-up inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.07] px-4 py-1.5 backdrop-blur-md">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-primary">
            {t("متجر رقمي عالمي", "Global digital store")}
          </span>
        </div>

        <h1 dir="ltr" className="fade-up fade-up-1 mt-6 font-heading text-[clamp(2.6rem,9.5vw,7.5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-white">
          <span className="text-glow">
            {"NOVA".split("").map((letter, index) => (
              <span key={`a-${index}`} className="nova-letter">
                {letter}
              </span>
            ))}
          </span>{" "}
          <span className="text-outline">
            {"STORE".split("").map((letter, index) => (
              <span key={`b-${index}`} className="nova-letter">
                {letter}
              </span>
            ))}
          </span>
        </h1>

        <p className="fade-up fade-up-2 mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-white/70 sm:text-lg">
          {customSubtitle ||
            t(
              "شحن الألعاب، خدمات Discord، وتصميم المواقع الإلكترونية. خدمات رقمية أصلية تُنفّذ بدقة، مع متابعة كاملة لكل طلب.",
              "Game top-ups, Discord services and website design. Authentic digital services delivered with precision and full order tracking.",
            )}
        </p>

        <div className="fade-up fade-up-3 mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#sections"
            className="sheen group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-white shadow-[0_0_34px_-8px_rgba(0,140,255,0.95)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            {t("استكشف الخدمات", "Explore services")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </a>
          <Link
            to="/websites"
            className="inline-flex h-12 items-center rounded-full border border-white/20 bg-white/[0.04] px-7 text-sm text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
          >
            {t("اطلب موقعك", "Build your website")}
          </Link>
        </div>

        <div className="fade-up fade-up-4 mx-auto mt-12 grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.to}
                to={pillar.to}
                className="group flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs text-white/65 backdrop-blur-md transition-colors hover:border-primary/35 hover:text-white"
              >
                <Icon className="h-4 w-4 text-primary" />
                {t(pillar.ar, pillar.en)}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 start-1/2 hidden -translate-x-1/2 lg:block rtl:translate-x-1/2">
        <span className="relative block h-14 w-px overflow-hidden bg-white/10">
          <span className="scroll-dot absolute inset-x-0 top-0 block h-7 bg-gradient-to-b from-transparent via-primary to-transparent" />
        </span>
      </div>
    </section>
  );
}