export function AdminHeader({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-white/45">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function AdminCard({ children, className = "" }) {
  return <div className={`rounded-2xl border border-white/[0.07] bg-white/[0.02] ${className}`}>{children}</div>;
}

export function Field({ label, children }) {
  return (
    <label className="block text-xs text-white/60">
      {label}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/45">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-primary" />}
      </div>
      <p className="mt-3 font-mono text-2xl font-semibold text-white">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-white/35">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-lg border border-white/10 bg-[#080a0d] px-3 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none";

export const textareaClass =
  "w-full resize-none rounded-lg border border-white/10 bg-[#080a0d] px-3 py-2 text-sm text-white placeholder:text-white/25 focus:border-primary/60 focus:outline-none";