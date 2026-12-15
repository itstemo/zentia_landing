import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import VisualSlot, { type Visual } from "@/components/ui/VisualSlot";

export interface Step extends Visual {
  key: string;
  title?: string;
  text?: string;
  children?: React.ReactNode;
}

/**
 * Copy steps scroll on the left; a sticky panel on the right crossfades to the active step's visual.
 * On mobile each step shows its visual inline instead.
 */
export default function SplitScroll({ steps, amenities = false }: { steps: Step[]; amenities?: boolean }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  const desktop = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const animate = amenities && !reduced && !paused;
  useEffect(() => {
    const column = list.current!;
    const items = Array.from(column.children);
    const inline = column.querySelectorAll<HTMLElement>("[data-step]");
    const panels = desktop.current!.querySelectorAll<HTMLElement>("[data-step]");
    let player: ReturnType<typeof import("../media/amenity").createAmenityPlayer> | undefined;
    let loading = false,
      disposed = false,
      frame = 0;
    function update() {
      frame = 0;
      const bounds = column.getBoundingClientRect();
      if (document.hidden || bounds.bottom <= 0 || bounds.top >= innerHeight) {
        player?.stop();
        return;
      }
      const mobile = !desktop.current!.clientWidth;
      const center = innerHeight / 2;
      let nearest = Infinity,
        current = 0;
      const slots = mobile ? inline : panels;
      // Measure first so changing the zoom does not force layout between slides.
      const positions = items.map((item, i) => {
        const rect = (mobile ? slots[i] : item).getBoundingClientRect();
        const delta = center - rect.top - rect.height / 2;
        if (Math.abs(delta) < nearest) {
          nearest = Math.abs(delta);
          current = i;
        }
        return Math.max(0, Math.min(1, 0.5 + delta / (mobile ? innerHeight + rect.height : rect.height)));
      });
      setActive(current);
      const target = slots[current];
      const rect = target.getBoundingClientRect();
      if (amenities)
        slots.forEach((panel, i) => {
          const scale = String(animate ? 1 + positions[i] * 0.095 : 1);
          if (panel.style.getPropertyValue("--push") !== scale) panel.style.setProperty("--push", scale);
        });
      if (!animate || rect.bottom <= 0 || rect.top >= innerHeight) {
        player?.stop();
        return;
      }
      if (player) player.show(target);
      else if (!loading) {
        loading = true;
        import("../media/amenity")
          .then(({ createAmenityPlayer }) => {
            if (disposed) return;
            player = createAmenityPlayer();
            queue();
          })
          .catch(() => {
            /* Keep the original render on unsupported devices. */
          });
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(queue);
    resize.observe(column);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("visibilitychange", queue);
    queue();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("visibilitychange", queue);
      player?.dispose();
    };
  }, [steps.length, amenities, animate]);

  const control = amenities && !reduced && (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border border-white/40 bg-black/40 text-sm text-white backdrop-blur-sm hover:bg-black/60"
      aria-label={paused ? "Reanudar animación de amenidades" : "Pausar animación de amenidades"}
    >
      <span aria-hidden>{paused ? "▶" : "Ⅱ"}</span>
    </button>
  );

  return (
    <div className="container-page grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <ol ref={list} className="@container min-w-0">
        {steps.map((s) => (
          <li key={s.key} className="flex flex-col justify-center py-8 md:min-h-[85vh] md:py-10">
            <div data-step={s.key} className="relative mb-6 aspect-[4/3] overflow-hidden rounded-2xl md:hidden">
              <VisualSlot visual={s.visual} source={s.source} media={s.media} />
              {control}
            </div>
            <div className="reveal">
              {s.title && <h3 className="title-caps text-[min(3rem,9cqw)]">{s.title}</h3>}
              {s.text && <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-soft">{s.text}</p>}
              {s.children}
            </div>
          </li>
        ))}
      </ol>
      <div ref={desktop} className="@container hidden md:block">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-8">
          <div className="relative h-full max-h-[min(760px,110cqw)] w-full overflow-hidden rounded-2xl bg-espresso">
            {steps.map((s, i) => (
              <div
                key={s.key}
                data-step={s.key}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-[opacity,scale] duration-500 ease-out motion-reduce:transition-none ${i === active ? "" : "scale-[1.04] opacity-0 motion-reduce:scale-100"}`}
              >
                <VisualSlot visual={s.visual} source={s.source} media={s.media} />
              </div>
            ))}
            {control}
            <div className="absolute right-4 bottom-4 flex gap-1.5" aria-hidden>
              {steps.map((s, i) => (
                <span
                  key={s.key}
                  className={`h-1.5 rounded-full bg-sand transition-[width,opacity] duration-200 ease-out ${i === active ? "w-6" : "w-1.5 opacity-40"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
