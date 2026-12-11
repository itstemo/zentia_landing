import Image from "next/image";
import { asset } from "@/lib/asset";

export interface Visual {
  /** The shot planned for this slot (id + description, see docs/PLAN.md). */
  visual: string;
  /** Drive render(s) the shot is made from. */
  source: string;
  /** Render in /public/media standing in until the shot exists. */
  src?: string;
  alt?: string;
}

/** A section visual: the render when there is one, else a placeholder naming the planned shot. */
export default function VisualSlot({ visual, source, src, alt = "", preload = false }: Visual & { preload?: boolean }) {
  if (!src) {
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
      <Image
        src={asset(src)}
        alt={alt}
        fill
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        sizes="(min-width: 1200px) 660px, (min-width: 768px) 55vw, 100vw"
        className="object-cover"
      />
      <span className="absolute top-4 left-4 rounded-full bg-black/35 px-3 py-1 text-[10px] tracking-[0.18em] text-sand/85 uppercase backdrop-blur-sm">
        Imagen ilustrativa
      </span>
    </div>
  );
}
