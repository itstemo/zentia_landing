/** A render emitted at several widths (see src/lib/images.ts). */
export interface Img {
  src: string;
  srcSet: string;
}

export interface Visual {
  /** The shot planned for this slot (id + description, see docs/PLAN.md). */
  visual: string;
  /** Drive render(s) the shot is made from. */
  source: string;
  /** Render standing in until the shot exists. */
  image?: Img;
  alt?: string;
}

/** A section visual: the render when there is one, else a placeholder naming the planned shot. */
export default function VisualSlot({ visual, source, image, alt = "", eager = false }: Visual & { eager?: boolean }) {
  if (!image) {
    return (
      <div className="render-placeholder relative h-full w-full">
        <div className="absolute inset-x-5 bottom-5 rounded-xl bg-black/30 p-4 text-sand backdrop-blur-sm">
          <p className="text-[10px] tracking-[0.22em] text-beige uppercase">Visual pendiente</p>
          <p className="mt-1 text-sm">{visual}</p>
          <p className="mt-1 text-xs text-sand/60">Fuente: {source}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="relative h-full w-full">
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes="(min-width: 1200px) 660px, (min-width: 768px) 55vw, 100vw"
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span className="absolute top-4 left-4 rounded-full bg-black/35 px-3 py-1 text-[10px] tracking-[0.18em] text-sand/85 uppercase backdrop-blur-sm">
        Imagen ilustrativa
      </span>
    </div>
  );
}
