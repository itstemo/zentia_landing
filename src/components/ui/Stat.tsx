/** A figure and its label, for use inside a <dl>. */
export default function Stat({ value, label, large = false }: { value: React.ReactNode; label: string; large?: boolean }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-[11px] tracking-[0.2em] text-ink-soft uppercase">{label}</dt>
      <dd className={`font-display tabular-nums ${large ? "text-4xl md:text-5xl" : "text-3xl"}`}>{value}</dd>
    </div>
  );
}
