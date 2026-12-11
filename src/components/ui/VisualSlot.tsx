import Image from "next/image";

/**
 * A section visual. With `src` it shows the render (next/image, responsive); without it, a
 * placeholder naming the shot that goes here and the Drive render it comes from.
 * When the AI clip / image sequence for `visual` exists, it replaces the still.
 */
export default function VisualSlot({
  visual,
  source,
  src,
  alt = "",
  priority = false,
}: {
  visual: string;
  source: string;
  src?: string;
  alt?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className="relative h-full w-full">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 768px) 55vw, 100vw"
          className="object-cover"
        />
        <span className="absolute top-4 left-4 rounded-full bg-black/35 px-3 py-1 text-[10px] tracking-[0.18em] text-sand/85 uppercase backdrop-blur-sm">
          Imagen ilustrativa
        </span>
      </div>
    );
  }
  return (
    <div className="render-placeholder visual-sheen relative h-full w-full">
      <div className="absolute inset-x-5 bottom-5 rounded-xl bg-black/30 p-4 text-sand backdrop-blur-sm">
        <p className="text-[10px] tracking-[0.22em] text-beige uppercase">Visual pendiente</p>
        <p className="mt-1 text-sm">{visual}</p>
        <p className="mt-1 text-xs text-sand/60">Fuente: {source}</p>
      </div>
    </div>
  );
}
