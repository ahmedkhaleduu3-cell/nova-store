import { ORDER_STATUS } from "@/lib/format";
import { useLang } from "@/lib/i18n";

export default function StatusBadge({ status }) {
  const { lang } = useLang();
  const entry = ORDER_STATUS[status] || ORDER_STATUS.new;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${entry.tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {lang === "en" ? entry.en : entry.ar}
    </span>
  );
}