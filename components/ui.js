'use client';

// Small controls I reuse, like fields, toggles, and spinners.
export function Field({ label, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline justify-between text-[13px] font-semibold text-zinc-700">{label}{hint && <span className="font-normal text-zinc-400">{hint}</span>}</span>
      {children}
    </label>
  );
}

export const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[15px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-leaf-500 focus:ring-4 focus:ring-leaf-100';

export function Segmented({ value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid rounded-xl bg-zinc-100 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={`rounded-lg px-2 py-1.5 text-[13px] font-semibold transition ${value === o.id ? 'bg-white text-leaf-700 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-left">
      <span>
        <span className="block text-[14px] font-semibold text-zinc-800">{label}</span>
        {hint && <span className="block text-[12px] text-zinc-500">{hint}</span>}
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-leaf-600' : 'bg-zinc-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

export function SectionLabel({ children }) {
  return <h3 className="mb-2 mt-5 text-[12px] font-bold text-zinc-500 first:mt-0">{children}</h3>;
}

export function Spinner({ className = 'h-5 w-5' }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden="true" />;
}
