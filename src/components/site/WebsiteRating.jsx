import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { rateWebsiteRequest } from "@/lib/server-fns";

export function Stars({ value = 0, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          className={`h-3.5 w-3.5 ${step <= Math.round(Number(value) || 0) ? "fill-amber-400 text-amber-400" : "text-white/25"}`}
        />
      ))}
    </span>
  );
}

export default function WebsiteRatingForm({ request, onRated }) {
  const { t } = useLang();
  const rateFn = useServerFn(rateWebsiteRequest);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  if (Number(request.rating) > 0) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
        <Stars value={request.rating} />
        <span>
          {t("تقييمك للخدمة", "Your rating")}: {request.rating}/5
        </span>
        {request.rating_comment && <span className="text-white/40">— {request.rating_comment}</span>}
      </div>
    );
  }

  const submit = async () => {
    if (!rating) {
      toast.error(t("اختر عدد النجوم أولاً", "Pick a star rating first"));
      return;
    }
    setSaving(true);
    try {
      await rateFn({ data: { request_id: request.id, rating, comment: comment.trim() } });
      toast.success(t("تم تسجيل تقييمك، شكراً لك", "Thanks, your rating is saved"));
      onRated?.();
    } catch (error) {
      toast.error(error?.message || t("تعذر حفظ التقييم", "Could not save the rating"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className="text-xs text-white/60">{t("قيّم خدمة تنفيذ الموقع", "Rate the website service")}</p>
      <div className="mt-2 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <button key={step} type="button" onClick={() => setRating(step)} aria-label={`${step} / 5`} className="p-0.5">
            <Star
              className={`h-5 w-5 transition-colors ${step <= rating ? "fill-amber-400 text-amber-400" : "text-white/25 hover:text-white/50"}`}
            />
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={t("اكتب رأيك في الخدمة (اختياري)", "Tell us about the service (optional)")}
          className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs text-white disabled:opacity-50"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {t("إرسال التقييم", "Send rating")}
        </button>
      </div>
    </div>
  );
}