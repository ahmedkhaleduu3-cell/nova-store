import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/format";
import { AdminCard, AdminHeader, inputClass } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/_authed/admin/messages")({
  component: AdminMessages,
});

const STATUS_LABELS = { new: "جديدة", read: "مقروءة", replied: "تم الرد" };

export default function AdminMessages() {
  const queryClient = useQueryClient();
  const messagesQuery = useQuery({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const page = await base44.entities.ContactMessage.list({ sort: "-created_date", limit: 100 });
      return page.items || [];
    },
  });

  const messages = messagesQuery.data || [];

  const setStatus = async (message, status) => {
    await base44.entities.ContactMessage.update(message.id, { status });
    await queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
  };

  const remove = async (message) => {
    if (!window.confirm("حذف هذه الرسالة؟")) return;
    await base44.entities.ContactMessage.delete(message.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
    toast.success("تم الحذف");
  };

  return (
    <div>
      <AdminHeader title="الرسائل" subtitle="رسائل نموذج التواصل الواردة من الزوار." />

      <AdminCard className="overflow-hidden">
        {messagesQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : messages.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا رسائل بعد.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {messages.map((message) => (
              <div key={message.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-white">
                      {message.subject || "بدون موضوع"}
                      <span className="ms-2 rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">
                        {STATUS_LABELS[message.status] || message.status}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-white/35">
                      {message.name} · {message.email} · {formatDate(message.created_date, true)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={message.status || "new"}
                      onChange={(event) => setStatus(message, event.target.value)}
                      className={`${inputClass} h-8 w-auto text-[11px]`}
                    >
                      <option value="new">جديدة</option>
                      <option value="read">مقروءة</option>
                      <option value="replied">تم الرد</option>
                    </select>
                    <a
                      href={`mailto:${message.email}`}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:border-primary/40 hover:text-white"
                      aria-label="رد بالبريد"
                    >
                      <Mail className="h-3.5 w-3.5" />
                    </a>
                    <button onClick={() => remove(message)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-white/55">{message.message}</p>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}