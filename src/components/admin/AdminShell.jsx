import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Bell,
  CreditCard,
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShieldAlert,
  ShoppingBag,
  Star,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin, OWNER_EMAIL } from "@/lib/roles";
import { claimOwnerRole } from "@/lib/server-fns";

const NAV = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
  { to: "/admin/website-requests", label: "طلبات المواقع", icon: Globe },
  { to: "/admin/products", label: "المنتجات", icon: Package },
  { to: "/admin/categories", label: "الأقسام الفرعية", icon: FolderTree },
  { to: "/admin/payments", label: "طرق الدفع", icon: CreditCard },
  { to: "/admin/discounts", label: "أكواد الخصم", icon: Ticket },
  { to: "/admin/reviews", label: "التقييمات", icon: Star },
  { to: "/admin/customers", label: "العملاء", icon: Users },
  { to: "/admin/content", label: "محتوى الرئيسية", icon: FileText },
  { to: "/admin/notifications", label: "الإشعارات", icon: Bell },
  { to: "/admin/messages", label: "الرسائل", icon: MessageSquare },
];

export default function AdminShell() {
  const { user, isLoadingAuth, refresh } = useAuth();
  const location = useLocation();
  const claimFn = useServerFn(claimOwnerRole);
  const [claiming, setClaiming] = useState(false);

  const ownerEmailMatch =
    String(user?.email || "").toLowerCase() === OWNER_EMAIL && user?.role !== "admin";

  useEffect(() => {
    if (!ownerEmailMatch || claiming) return;
    setClaiming(true);
    claimFn()
      .then((result) => {
        if (result?.promoted) refresh();
      })
      .catch(() => {})
      .finally(() => setClaiming(false));
  }, [ownerEmailMatch, claiming, claimFn, refresh]);

  if (isLoadingAuth) {
    return <div className="mx-auto h-[60vh] max-w-7xl animate-pulse px-4 py-16" />;
  }

  if (!isAdmin(user)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold text-white">هذه الصفحة للمشرفين فقط</h1>
        <p className="mt-2 text-sm text-white/50">سجّل الدخول بحساب المدير للوصول إلى لوحة التحكم.</p>
        <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm text-white">
          العودة إلى المتجر
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="mb-4 hidden items-center gap-2 px-2 lg:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">Command center</span>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.02] p-2 lg:flex-col lg:overflow-visible">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    active ? "bg-primary/15 text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}