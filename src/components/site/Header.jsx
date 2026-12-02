import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { isAdmin } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/", ar: "الرئيسية", en: "Home" },
  { to: "/gaming", ar: "شحن الألعاب", en: "Gaming" },
  { to: "/discord", ar: "خدمات Discord", en: "Discord" },
  { to: "/websites", ar: "تصميم المواقع", en: "Websites" },
  { to: "/contact", ar: "تواصل معنا", en: "Contact" },
];

const LOGO_URL =
  "https://base44.app/api/apps/6b10387ae9dc60537743179f/files/mp/public/6b10387ae9dc60537743179f/e69fc59ef26db7872dca14fe627f9d77_nova-logo.png";

export function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-primary/40 bg-black">
        <span className="absolute inset-0 rounded-xl bg-primary/25 blur-md" aria-hidden="true" />
        <Image src={LOGO_URL} alt="NOVA STORE" className="relative h-10 w-10 rounded-xl object-cover" />
      </span>
      <span className="font-heading text-lg font-semibold tracking-[0.14em] text-white">
        NOVA
        {!compact && <span className="ms-1.5 font-mono text-[11px] font-medium tracking-[0.3em] text-primary">STORE</span>}
      </span>
    </span>
  );
}

export default function Header() {
  const { t, lang, setLang } = useLang();
  const { user, isLoadingAuth, logout, navigateToLogin } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 ${
        scrolled ? "border-b border-white/[0.06] bg-[#050505]/85 backdrop-blur-2xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="NOVA STORE">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  active
                    ? "bg-white/[0.06] text-white"
                    : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {t(item.ar, item.en)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label={t("تغيير اللغة", "Change language")}
            className="hidden h-10 min-w-10 items-center justify-center rounded-full border border-white/10 px-3 font-mono text-[11px] text-white/60 transition-colors hover:border-primary/50 hover:text-white sm:flex"
          >
            {lang === "ar" ? "EN" : "ع"}
          </button>
          <Link
            to="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white/70 transition-colors hover:border-primary/50 hover:text-white"
            aria-label={t("سلة المشتريات", "Cart")}
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute -top-1 -end-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-white shadow-[0_0_12px_rgba(0,140,255,0.8)]">
                {count}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            {isLoadingAuth ? (
              <span className="h-10 w-24 animate-pulse rounded-full bg-white/5" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 rounded-full border border-white/10 text-white/80 hover:bg-white/[0.06] hover:text-white">
                    <User className="h-4 w-4" />
                    <span className="max-w-[120px] truncate text-sm">{user.full_name || user.email}</span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 border-white/10 bg-[#0a0f14]">
                  <DropdownMenuLabel className="text-xs font-normal text-white/50">{user.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem asChild>
                    <Link to="/account" className="gap-2">
                      <User className="h-4 w-4" /> {t("حسابي", "My account")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/orders" className="gap-2">
                      <Package className="h-4 w-4" /> {t("طلباتي", "My orders")}
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin(user) && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="gap-2 text-primary">
                        <LayoutDashboard className="h-4 w-4" /> {t("لوحة التحكم", "Dashboard")}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem onSelect={() => logout()} className="gap-2 text-white/70">
                    <LogOut className="h-4 w-4" /> {t("تسجيل الخروج", "Sign out")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={() => navigateToLogin()}
                className="rounded-full bg-primary px-5 text-white shadow-[0_0_24px_-6px_rgba(0,140,255,0.9)] hover:bg-primary/90"
              >
                {t("تسجيل الدخول", "Sign in")}
              </Button>
            )}
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full text-white lg:hidden" aria-label={t("القائمة", "Menu")}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-sm border-white/10 bg-[#07090c]">
              <SheetHeader>
                <SheetTitle className="text-start">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-8 flex flex-col gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-xl px-4 py-3 text-base text-white/75 transition-colors hover:bg-white/[0.05] hover:text-white"
                  >
                    {t(item.ar, item.en)}
                  </Link>
                ))}
              </nav>
              <button
                type="button"
                onClick={() => setLang(lang === "ar" ? "en" : "ar")}
                className="mb-4 w-full rounded-xl border border-white/10 px-4 py-3 text-start font-mono text-xs text-white/60 hover:bg-white/5"
              >
                {lang === "ar" ? "English (EN)" : "العربية (AR)"}
              </button>
              <div className="mt-6 space-y-2 border-t border-white/10 pt-6">
                {user ? (
                  <>
                    <Link to="/account" className="block rounded-xl px-4 py-3 text-white/80 hover:bg-white/5">
                      {t("حسابي", "My account")}
                    </Link>
                    <Link to="/orders" className="block rounded-xl px-4 py-3 text-white/80 hover:bg-white/5">
                      {t("طلباتي", "My orders")}
                    </Link>
                    {isAdmin(user) && (
                      <Link to="/admin" className="block rounded-xl px-4 py-3 text-primary hover:bg-primary/10">
                        {t("لوحة التحكم", "Dashboard")}
                      </Link>
                    )}
                    <button onClick={() => logout()} className="w-full rounded-xl px-4 py-3 text-start text-white/60 hover:bg-white/5">
                      {t("تسجيل الخروج", "Sign out")}
                    </button>
                  </>
                ) : (
                  <Button onClick={() => navigateToLogin()} className="w-full rounded-xl bg-primary">
                    {t("تسجيل الدخول", "Sign in")}
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}