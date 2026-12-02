import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Banknote, Package, ShoppingBag, Timer, Users } from "lucide-react";
import { adminStats } from "@/lib/server-fns";
import { formatPrice, formatDate } from "@/lib/format";
import { AdminCard, AdminHeader, StatCard } from "@/components/admin/AdminUI";
import StatusBadge from "@/components/site/StatusBadge";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const statsFn = useServerFn(adminStats);
  const statsQuery = useQuery({ queryKey: ["admin-stats"], queryFn: () => statsFn() });
  const stats = statsQuery.data;

  return (
    <div>
      <AdminHeader title="نظرة عامة" subtitle="مؤشرات المتجر الحيّة وآخر الطلبات.">
        <Link to="/admin/orders" className="inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-xs text-white/75 hover:border-primary/50 hover:text-white">
          إدارة الطلبات
        </Link>
        <Link to="/admin/products" className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-xs text-white">
          إضافة منتج
        </Link>
      </AdminHeader>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="إجمالي الأرباح (مكتمل)" value={formatPrice(stats?.revenue || 0, "EGP")} icon={Banknote} hint="من الطلبات المكتملة" />
        <StatCard label="الطلبات" value={stats?.counts?.orders ?? "—"} icon={ShoppingBag} hint={`${stats?.counts?.inProgress ?? 0} قيد التنفيذ`} />
        <StatCard label="بانتظار المراجعة" value={stats?.counts?.pending ?? "—"} icon={Timer} hint="جديد + قيد المراجعة" />
        <StatCard label="المنتجات" value={stats?.counts?.products ?? "—"} icon={Package} hint={`${stats?.counts?.customers ?? 0} عميل`} />
      </div>

      <AdminCard className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-semibold text-white">آخر الطلبات</h2>
          <Link to="/admin/orders" className="text-xs text-primary hover:underline">عرض الكل</Link>
        </div>
        {statsQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : (stats?.recent || []).length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-white/40">لا توجد طلبات بعد. ستظهر هنا فور وصول أول طلب.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {stats.recent.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="font-mono text-sm text-white">{order.order_number}</p>
                  <p className="mt-0.5 text-[11px] text-white/35">
                    {order.customer_name} · {formatDate(order.created_date, true)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="font-mono text-sm text-white/80">{formatPrice(order.total, order.currency)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Link to="/admin/customers" className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30">
          <Users className="h-4 w-4 text-primary" />
          <p className="mt-3 text-sm text-white">العملاء</p>
          <p className="mt-1 text-[11px] text-white/40">عرض الحسابات وإرسال إشعار</p>
        </Link>
        <Link to="/admin/payments" className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30">
          <Banknote className="h-4 w-4 text-primary" />
          <p className="mt-3 text-sm text-white">طرق الدفع</p>
          <p className="mt-1 text-[11px] text-white/40">Vodafone Cash · InstaPay · USDT</p>
        </Link>
        <Link to="/admin/content" className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30">
          <Package className="h-4 w-4 text-primary" />
          <p className="mt-3 text-sm text-white">محتوى الرئيسية</p>
          <p className="mt-1 text-[11px] text-white/40">الإعلان، النصوص، وروابط التواصل</p>
        </Link>
      </div>
    </div>
  );
}