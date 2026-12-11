type Props = {
  eyebrow: string;
  title: string;
  /** Optional second line in italic, sentence case (the editorial accent under the caps title). */
  accent?: string;
  children?: React.ReactNode;
};

export default function SectionHeader({ eyebrow, title, accent, children }: Props) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="title-caps mt-3 max-w-2xl text-4xl md:text-6xl">
        {title}
        {accent && <span className="font-display mt-2 block text-[0.62em] leading-tight tracking-normal text-ink-soft normal-case italic">{accent}</span>}
      </h2>
      {children && <div className="mt-4 max-w-2xl text-lg text-ink-soft">{children}</div>}
    </div>
  );
}
