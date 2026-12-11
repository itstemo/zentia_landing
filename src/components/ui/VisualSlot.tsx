import MediaView from "@/components/media/MediaView";
import type { Media } from "@/lib/media";

export interface Visual {
  /** The shot planned for this slot (id + description, see docs/PLAN.md). */
  visual: string;
  /** Drive render(s) the shot is made from. */
  source: string;
  /** What fills the slot today; until then, a placeholder names the planned shot. */
  media?: Media;
}

/** A scroll-tour panel visual: its media when there is one, else a placeholder naming the planned shot. */
export default function VisualSlot({ visual, source, media }: Visual) {
  if (!media) {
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
      <MediaView media={media} sizes="(min-width: 1200px) 660px, (min-width: 768px) 55vw, 100vw" />
    </div>
  );
}
