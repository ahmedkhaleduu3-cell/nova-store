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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/customers")({
  component: AdminCustomers,
});

export default function AdminCustomers() {
  const queryClient = useQueryClient();
  const notifyFn = useServerFn(notifyCustomer);
  const [target, setTarget] = useState(null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const usersQuery = useQuery({
    queryKey: ["admin-customers"],
    queryFn: () => base44.entities.User.list(),
  });

  const users = usersQuery.data || [];

  const send = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error("اكتب عنوان الرسالة ونصها");
      return;
    }
    setSending(true);
    try {
      await notifyFn({ data: { user_id: target.id, title: title.trim(), message: message.trim() } });
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("تم إرسال الإشعار");
      setTarget(null);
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
      <AdminHeader title="العملاء" subtitle={`${users.length} حساب مسجّل. أرسل إشعاراً مباشراً لأي عميل.`} />

      <AdminCard className="overflow-hidden">
        {usersQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : users.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا يوجد عملاء بعد.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {users.map((user) => (
              <div key={user.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <div className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] font-mono text-xs text-primary">
                  {(user.full_name || user.email || "?").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{user.full_name || "عميل"}</p>
                  <p className="truncate text-[11px] text-white/35">{user.email}</p>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
                  {user.role === "admin" ? "admin" : "customer"}
                </span>
                <span className="text-[11px] text-white/30">{formatDate(user.created_date)}</span>
                <button
                  onClick={() => setTarget(user)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-[11px] text-white/65 hover:border-primary/40 hover:text-white"
                >
                  <Bell className="h-3.5 w-3.5" /> إشعار
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <Dialog open={!!target} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent className="max-w-md border-white/10 bg-[#080a0d]">
          <DialogHeader>
            <DialogTitle className="text-base text-white">إشعار إلى {target?.full_name || target?.email}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Field label="العنوان">
              <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputClass} />
            </Field>
            <Field label="النص">
              <textarea rows={4} value={message} onChange={(event) => setMessage(event.target.value)} className={textareaClass} />
            </Field>
            <Button onClick={send} disabled={sending} className="h-11 w-full rounded-xl bg-primary text-white">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : "إرسال"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}