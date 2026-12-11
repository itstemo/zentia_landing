import type { Media } from "@/lib/media";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Props = {
  media: Media;
  /** The `sizes` attribute for this slot's layout. */
  sizes: string;
  eager?: boolean;
  /** The brochure's "Imagen ilustrativa" disclaimer, shown on every render. */
  tag?: boolean;
  className?: string;
};

const FILL = "absolute inset-0 h-full w-full object-cover";

/** Renders any `Media` filling its (positioned) parent. Also used from Astro without hydration. */
export default function MediaView({ media, sizes, eager = false, tag = true, className = "" }: Props) {
  const reduced = useReducedMotion();
  const poster = media.kind === "image" ? media.img : media.poster;

  return (
    <>
      {media.kind === "video" && !reduced ? (
        <video src={media.src} poster={poster.src} autoPlay muted loop playsInline aria-label={media.alt} className={`${FILL} ${className}`} />
      ) : (
        <img
          src={poster.src}
          srcSet={poster.srcSet}
          sizes={sizes}
          alt={media.alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          className={`${FILL} ${className}`}
        />
      )}
      {tag && (
        <span className="absolute top-4 left-4 rounded-full bg-black/35 px-3 py-1 text-[10px] tracking-[0.18em] text-sand/85 uppercase backdrop-blur-sm">
          Imagen ilustrativa
        </span>
      )}
    </>
  );
}
