"use client";

type Option<T> = { value: T; label: string };

const STYLES = {
  segmented: {
    group: "inline-flex rounded-full border border-line p-1",
    item: (on: boolean) => `rounded-full px-4 py-1.5 text-sm transition-colors ${on ? "bg-espresso text-sand" : "text-ink-soft hover:text-ink"}`,
  },
  chips: {
    group: "flex flex-wrap gap-2",
    item: (on: boolean) =>
      `rounded-full border px-4 py-1.5 text-sm transition-colors ${on ? "border-espresso bg-espresso text-sand" : "border-line text-ink-soft hover:border-espresso-2 hover:text-ink"}`,
  },
};

/** Single-choice button group (aria-pressed). `label` names the group; it is shown unless `hideLabel`. */
export default function ToggleGroup<T extends string | number>({
  label,
  hideLabel = false,
  value,
  options,
  onChange,
  variant = "segmented",
  className = "",
}: {
  label: string;
  hideLabel?: boolean;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  variant?: keyof typeof STYLES;
  className?: string;
}) {
  const s = STYLES[variant];
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {!hideLabel && <span className="eyebrow">{label}</span>}
      <div role="group" aria-label={label} className={s.group}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={s.item(o.value === value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
