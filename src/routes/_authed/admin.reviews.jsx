import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/format";
import { AdminCard, AdminHeader } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/_authed/admin/reviews")({
  component: AdminReviews,
});

export default function AdminReviews() {
  const queryClient = useQueryClient();
  const reviewsQuery = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const page = await base44.entities.Review.list({ sort: "-created_date", limit: 100 });
      return page.items || [];
    },
  });

  const reviews = reviewsQuery.data || [];

  const approve = async (review) => {
    await base44.entities.Review.update(review.id, { is_approved: true });
    await queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    await queryClient.invalidateQueries({ queryKey: ["reviews"] });
    toast.success("تم اعتماد التقييم");
  };

  const remove = async (review) => {
    if (!window.confirm("حذف هذا التقييم؟")) return;
    await base44.entities.Review.delete(review.id);
    await queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    toast.success("تم الحذف");
  };

  return (
    <div>
      <AdminHeader title="التقييمات" subtitle="اعتمد تقييمات العملاء لتظهر في صفحات الخدمات." />

      <AdminCard className="overflow-hidden">
        {reviewsQuery.isLoading ? (
          <div className="h-40 animate-pulse" />
        ) : reviews.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-white/40">لا توجد تقييمات بعد.</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {reviews.map((review) => (
              <div key={review.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-white">{review.product_name || "خدمة"}</p>
                    <p className="mt-0.5 text-[11px] text-white/35">
                      {review.user_name || "عميل"} · {formatDate(review.created_date, true)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-primary">
                      <Star className="h-3.5 w-3.5 fill-primary" /> {review.rating}
                    </span>
                    {review.is_approved ? (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-300">
                        معتمد
                      </span>
                    ) : (
                      <button onClick={() => approve(review)} className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] text-primary hover:bg-primary/20">
                        <Check className="h-3 w-3" /> اعتماد
                      </button>
                    )}
                    <button onClick={() => remove(review)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400" aria-label="حذف">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {review.comment && <p className="mt-2 text-xs leading-relaxed text-white/55">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}