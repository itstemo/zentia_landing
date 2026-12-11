/** A figure and its label, for use inside a <dl>. */
export default function Stat({ value, label, large = false }: { value: React.ReactNode; label: string; large?: boolean }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="label mt-1">{label}</dt>
      <dd className={`font-display tabular-nums ${large ? "text-3xl md:text-5xl" : "text-3xl"}`}>{value}</dd>
    </div>
  );
}
