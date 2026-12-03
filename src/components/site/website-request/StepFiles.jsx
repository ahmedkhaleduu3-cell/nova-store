import { Upload, X } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function StepFiles({ logo, onLogo, images, onImages, onRemoveImage }) {
  const { t } = useLang();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-white/70">{t("شعار البراند", "Brand logo")}</p>
        <p className="mt-1 text-[11px] text-white/35">
          {t("PNG أو JPG أو SVG — مخزن بشكل خاص", "PNG, JPG or SVG — stored privately")}
        </p>
        <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.04] px-4 py-8 text-center transition-colors hover:border-primary/60">
          <Upload className="h-5 w-5 text-primary" />
          <span className="text-xs text-white/70">{logo ? logo.name : t("اختر ملف الشعار", "Choose logo file")}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/svg+xml"
            onChange={(event) => {
              onLogo(event.target.files?.[0] || null);
              event.target.value = "";
            }}
            className="hidden"
          />
        </label>
        {logo && (
          <button type="button" onClick={() => onLogo(null)} className="mt-2 text-[11px] text-white/40 hover:text-white">
            {t("إزالة الملف", "Remove file")}
          </button>
        )}
      </div>

      <div>
        <p className="text-sm text-white/70">{t("صور المنتجات أو الصور المرجعية", "Product or reference images")}</p>
        <p className="mt-1 text-[11px] text-white/35">
          {t("يمكنك رفع عدة صور – مخزنة بشكل خاص", "Upload several images — stored privately")}
        </p>
        <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-8 text-center transition-colors hover:border-primary/50">
          <Upload className="h-5 w-5 text-white/50" />
          <span className="text-xs text-white/70">{t("أضف صوراً", "Add images")}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              onImages(Array.from(event.target.files || []));
              event.target.value = "";
            }}
            className="hidden"
          />
        </label>
        {images.length > 0 && (
          <ul className="mt-3 space-y-2">
            {images.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs text-white/60"
              >
                <span className="truncate">{file.name}</span>
                <button type="button" onClick={() => onRemoveImage(index)} className="text-white/40 hover:text-white">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}