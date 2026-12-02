import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Package } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { formatPrice, formatDate } from "@/lib/format";
import StatusBadge from "@/components/site/StatusBadge";
import EmptyState from "@/components/site/EmptyState";

export const Route = createFileRoute("/_authed/orders/")({
  head: () => ({ meta: [{ title: "طلباتي — NOVA STORE" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { t, lang } = useLang();
  const ordersQuery = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const page = await base44.entities.Order.list({ sort: "-created_date", limit: 60 });
      return page.items || [];
    },
  });

  const orders = ordersQuery.data || [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-white">{t("طلباتي", "My orders")}</h1>
      <p className="mt-2 text-sm text-white/50">{t("تابع حالة كل طلب وارفع إثبات الدفع.", "Track every order and upload payment proof.")}</p>

      <div className="mt-8 space-y-3">
        {ordersQuery.isLoading && (
          <>
            <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
          </>
        )}

        {!ordersQuery.isLoading && orders.length === 0 && (
          <EmptyState
            titleAr="لا توجد طلبات بعد"
            titleEn="No orders yet"
            bodyAr="أضف خدمة من أحد الأقسام وسيظهر طلبك هنا."
            bodyEn="Add a service from one of the sections and your order will appear here."
            action={
              <Link to="/gaming" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm text-white">
                <Package className="h-4 w-4" /> {t("تصفح الخدمات", "Browse services")}
              </Link>
            }
          />
        )}

        {orders.map((order) => (
          <Link
            key={order.id}
            to="/orders/$orderId"
            params={{ orderId: order.id }}
            className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03]">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-white">{order.order_number}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-1 text-xs text-white/40">
                  {formatDate(order.created_date, true)} · {(order.items || []).length} {t("خدمة", "services")}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="font-mono text-sm text-white">{formatPrice(order.total, order.currency)}</span>
              <ChevronRight className="h-4 w-4 text-white/30 rtl:rotate-180" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}