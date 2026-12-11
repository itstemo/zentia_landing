/**
 * Placeholder for a visual (AI video, image sequence, 360° or render) that hasn't been produced.
 * Shows what goes here and which Drive render it comes from, over a slow animated sheen.
 * Pass `src` once the asset exists in /public/media.
 */
export default function VisualSlot({ visual, source, src }: { visual: string; source: string; src?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-full w-full object-cover" />;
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
