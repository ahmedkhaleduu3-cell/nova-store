import { Check } from "lucide-react";

export default function WizardSteps({ steps, step }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
      {steps.map((entry, index) => {
        const done = step > index + 1;
        const active = step === index + 1;
        return (
          <li key={entry} className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border font-mono text-xs transition-colors ${
                  done
                    ? "border-primary/50 bg-primary/20 text-primary"
                    : active
                      ? "border-primary bg-primary text-white shadow-[0_0_18px_rgba(0,140,255,0.55)]"
                      : "border-white/10 bg-white/[0.03] text-white/40"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span className={`text-xs font-medium ${active || done ? "text-white" : "text-white/40"}`}>
                {entry}
              </span>
            </div>
            {index < steps.length - 1 && <span className="hidden h-px w-8 bg-white/10 sm:block" />}
          </li>
        );
      })}
    </ol>
  );
}