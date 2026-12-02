import { useLang } from "@/lib/i18n";
import { COLOR_PALETTES } from "@/lib/websiteRequest";

export default function PalettePicker({ value, colors, onSelect, onColorsChange }) {
  const { t, lang } = useLang();

  return (
    <div>
      <p className="text-xs text-white/60">{t("ألوان الموقع", "Website colors")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {COLOR_PALETTES.map((palette) => {
          const active = value === palette.id;
          return (
            <button
              key={palette.id}
              type="button"
              onClick={() => onSelect(palette.id, palette.colors)}
              className={`flex items-center gap-2 rounded-xl border p-2 text-start text-[11px] transition-colors ${
                active ? "border-primary bg-primary/10 text-white" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white"
              }`}
            >
              <span className="flex gap-1">
                {palette.colors.map((color) => (
                  <span
                    key={color}
                    className="h-4 w-4 rounded-full border border-white/20"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              {lang === "en" ? palette.en : palette.ar}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-white/40">{t("أو حدد ألوانك", "Or pick your own")}</span>
        {colors.map((color, index) => (
          <input
            key={index}
            type="color"
            value={color}
            onChange={(event) =>
              onColorsChange(colors.map((item, i) => (i === index ? event.target.value : item)))
            }
            aria-label={t(`لون ${index + 1}`, `Color ${index + 1}`)}
            className="h-8 w-10 cursor-pointer rounded-md border border-white/15 bg-transparent"
          />
        ))}
      </div>
    </div>
  );
}