import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Loader2, LogOut, Package, ShoppingCart, UserRound } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/account")({
  head: () => ({ meta: [{ title: "حسابي — NOVA STORE" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { t } = useLang();
  const { user, refresh, logout } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ phone: "", discord: "", country: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        phone: user.phone || "",
        discord: user.discord || "",
        country: user.country || "",
      });
    }
  }, [user]);

  const notificationsQuery = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const page = await base44.entities.Notification.list({ sort: "-created_date", limit: 20 });
      return page.items || [];
    },
  });

  const notifications = notificationsQuery.data || [];
  const unread = notifications.filter((item) => !item.is_read).length;

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.auth.updateMe({ phone: form.phone, discord: form.discord, country: form.country });
      await refresh();
      toast.success(t("تم حفظ بياناتك", "Profile saved"));
    } catch {
      toast.error(t("تعذر حفظ البيانات", "Could not save"));
    } finally {
      setSaving(false);
    }
  };

  const markAllRead = async () => {
    await base44.entities.Notification.updateMany(
      { user_id: user.id, is_read: false },
      { $set: { is_read: true } },
    );
    queryClient.invalidateQueries({ queryKey: ["notifications", user.id] });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-white">{t("حسابي", "My account")}</h1>
          <p className="mt-1 text-sm text-white/45">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={() => logout()} className="h-10 rounded-full border-white/15 text-white/70">
          <LogOut className="me-2 h-4 w-4" /> {t("تسجيل الخروج", "Sign out")}
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link to="/orders" className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30">
          <Package className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm text-white">{t("طلباتي", "My orders")}</p>
          <p className="mt-1 text-xs text-white/40">{t("تابع حالة الطلبات", "Track your orders")}</p>
        </Link>
        <Link to="/cart" className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-primary/30">
          <ShoppingCart className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm text-white">{t("السلة", "Cart")}</p>
          <p className="mt-1 text-xs text-white/40">{t("أكمل طلبك", "Finish your order")}</p>
        </Link>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <UserRound className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm text-white">{user?.full_name || t("عميل NOVA", "NOVA customer")}</p>
          <p className="mt-1 text-xs text-white/40">{t("عضوية نشطة", "Active member")}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/45">{t("البيانات الشخصية", "Personal details")}</h2>
          <div className="mt-5 space-y-4">
            <label className="block text-sm text-white/70">
              {t("رقم الهاتف", "Phone")}
              <input
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
            <label className="block text-sm text-white/70">
              Discord
              <input
                value={form.discord}
                onChange={(event) => setForm((prev) => ({ ...prev, discord: event.target.value }))}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
            <label className="block text-sm text-white/70">
              {t("الدولة", "Country")}
              <input
                value={form.country}
                onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#080a0d] px-4 text-sm text-white focus:border-primary/60 focus:outline-none"
              />
            </label>
          </div>
          <Button type="submit" disabled={saving} className="mt-5 h-11 rounded-xl bg-primary text-white">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t("حفظ التغييرات", "Save changes")}
          </Button>
        </form>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-white/45">
              <Bell className="h-4 w-4" /> {t("الإشعارات", "Notifications")}
              {unread > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] text-white">{unread}</span>
              )}
            </h2>
            {unread > 0 && (
              <button onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] text-white/45 hover:text-white">
                <CheckCheck className="h-3.5 w-3.5" /> {t("قراءة الكل", "Mark all read")}
              </button>
            )}
          </div>
          <div className="mt-4 space-y-2">
            {notifications.length === 0 ? (
              <p className="text-xs text-white/35">{t("لا إشعارات بعد", "No notifications yet")}</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 ${
                    item.is_read ? "border-white/[0.06] bg-transparent" : "border-primary/20 bg-primary/[0.05]"
                  }`}
                >
                  <p className="text-xs font-medium text-white/85">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/50">{item.message}</p>
                  <p className="mt-1 font-mono text-[10px] text-white/25">{formatDate(item.created_date, true)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}