import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ConfirmDelete({ label, title, description, onConfirm }) {
  const { t } = useLang();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 text-xs font-medium text-red-300 transition-colors hover:border-red-500/60 hover:bg-red-500/15"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {label || t("حذف الطلب", "Delete request")}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="border-white/10 bg-[#0a0e14]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">{title || t("تأكيد الحذف", "Confirm deletion")}</AlertDialogTitle>
          <AlertDialogDescription className="text-white/50">
            {description ||
              t(
                "سيتم حذف الطلب نهائياً من الموقع ولا يمكن الرجوع فيه.",
                "This request will be permanently deleted from the site and cannot be restored.",
              )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="border-white/10 bg-transparent text-white/70 hover:bg-white/5">
            {t("رجوع", "Cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={confirm}
            disabled={busy}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t("نعم، احذف", "Yes, delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}