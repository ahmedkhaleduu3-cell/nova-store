import { Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

export default function AnnouncementBar() {
  const { lang } = useLang();
  const { data } = useSiteContent();
  if (!data?.announcement_active) return null;
  const text = lang === "en" ? data.announcement_en : data.announcement_ar;
  if (!text) return null;

  return (
    <div className="relative z-40 border-b border-primary/20 bg-primary/[0.08] px-4 py-2 text-center backdrop-blur-md">
      <p className="inline-flex items-center gap-2 text-xs text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        {text}
      </p>
    </div>
  );
}