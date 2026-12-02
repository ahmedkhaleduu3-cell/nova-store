import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/format";
import { notifyCustomer } from "@/lib/server-fns";
import { AdminCard, AdminHeader, Field, inputClass, textareaClass } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/notifications")({
  component: AdminNotifications,
});

export default function AdminNotifications() {
  const queryClient = useQueryClient();
  const notifyFn = useServerFn(notifyCustomer);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const usersQuery = useQuery({ queryKey: ["admin-customers"], queryFn: () => base44.entities.User.list() });
  const notificationsQuery = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => {
      const page = await base44.entities.Notification.list({ sort: "-created_date", limit: 40 });
      return page.items || [];
    },
  });

  const users = usersQuery.data || [];
  const notifications = notificationsQuery.data || [];

  const send = async () => {
    if (!userId || !title.trim() || !message.trim()) {
      toast.error("اختر العميل واكتب العنوان والنص");
      return;
    }
    setSending(true);
    try {
      await notifyFn({ data: { user_id: userId, title: title.trim(), message: message.trim() } });
      await queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      toast.success("تم إرسال الإشعار");
      setTitle("");
      setMessage("");
    } catch (error) {
      toast.error(error?.message || "تعذر الإرسال");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <AdminHeader title="الإشعارات" subtitle="أرسل رسالة تظهر في حساب العميل مباشرة." />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <AdminCard className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <Bell className="h-4 w-4 text-primary" /> إشعار جديد
          </h2>
          <div className="space-y-3">
            <Field label="العميل">
              <select value={userId} onChange={(event) => setUserId(event.target.value)} className={inputClass}>
                <option value="">اختر عميلاً</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name || user.email}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="العنوان">
              <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputClass} />
            </Field>
            <Field label="النص">
              <textarea rows={4} value={message} onChange={(event) => setMessage(event.target.value)} className={textareaClass} />
            </Field>
            <Button onClick={send} disabled={sending} className="h-11 w-full rounded-xl bg-primary text-white">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : "إرسال الإشعار"}
            </Button>
          </div>
        </AdminCard>

        <AdminCard className="overflow-hidden">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-sm font-semibold text-white">آخر الإشعارات</h2>
          </div>
          {notificationsQuery.isLoading ? (
            <div className="h-40 animate-pulse" />
          ) : notifications.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-white/40">لا إشعارات بعد.</p>
          ) : (
            <div className="max-h-[520px] divide-y divide-white/[0.05] overflow-y-auto">
              {notifications.map((item) => (
                <div key={item.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-white/85">{item.title}</p>
                    <span className="font-mono text-[10px] text-white/25">{formatDate(item.created_date, true)}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/45">{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}