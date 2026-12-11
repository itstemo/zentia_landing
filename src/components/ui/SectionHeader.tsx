export default function SectionHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="title-caps mt-3 max-w-2xl text-4xl md:text-6xl">{title}</h2>
      {children && <div className="mt-4 max-w-2xl text-lg text-ink-soft">{children}</div>}
    </div>
  );
}
