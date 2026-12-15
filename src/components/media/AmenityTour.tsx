import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { Media } from "@/lib/media";
import MediaView from "./MediaView";

export interface Amenity {
  key: string;
  title: string;
  text: string;
  media: Media;
}

export default function AmenityTour({ steps }: { steps: Amenity[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const animate = !reduced && !paused;
  const last = steps.length - 1;

  useEffect(() => {
    const viewport = stage.current!;
    const track = viewport.parentElement!;
    const panels = viewport.querySelectorAll<HTMLElement>("[data-step]");
    let player: ReturnType<typeof import("./amenity").createAmenityPlayer> | undefined;
    let loading = false,
      disposed = false,
      frame = 0;
    function update() {
      frame = 0;
      const bounds = viewport.getBoundingClientRect();
      if (document.hidden || bounds.bottom <= 0 || bounds.top >= innerHeight) {
        player?.stop();
        return;
      }
      const distance = Math.max(1, track.clientHeight - viewport.clientHeight);
      const offset = bounds.top - track.getBoundingClientRect().top;
      const position = Math.max(0, Math.min(last, (offset / distance) * last));
      const index = Math.round(position);
      const panel = panels[index];
      setActive(index);
      // Keep the outgoing panel at its last scale throughout the dissolve.
      const progress = (position - Math.max(0, index - 0.5)) / (index === 0 || index === last ? 0.5 : 1);
      panel.style.setProperty("--push", String(animate ? 1 + 0.07 * progress : 1));
      if (!animate) return;
      if (player) player.show(panel);
      else if (!loading) {
        loading = true;
        import("./amenity")
          .then(({ createAmenityPlayer }) => {
            if (disposed) return;
            player = createAmenityPlayer();
            queue();
          })
          .catch(() => {
            /* Retain the responsive images when WebGL is unavailable. */
          });
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(queue);
    observer.observe(viewport);
    window.addEventListener("scroll", queue, { passive: true });
    document.addEventListener("visibilitychange", queue);
    queue();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      document.removeEventListener("visibilitychange", queue);
      player?.dispose();
    };
  }, [animate, last]);

  function go(index: number) {
    const viewport = stage.current!;
    const track = viewport.parentElement!;
    const start = window.scrollY + track.getBoundingClientRect().top - parseFloat(getComputedStyle(viewport).top);
    window.scrollTo({
      top: start + ((track.clientHeight - viewport.clientHeight) * index) / last,
      behavior: "instant",
    });
  }

  return (
    <div style={{ height: `calc(100svh - var(--nav-h) + ${last} * clamp(16rem, 43svh, 27rem))` }}>
      <div ref={stage} className="scroll-scene-stage isolate bg-espresso text-white">
        {steps.map((step, i) => (
          <div
            key={step.key}
            data-step={step.key}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity ease-out motion-reduce:transition-none ${active === i ? "duration-250" : "opacity-0 duration-200"}`}
          >
            <MediaView media={step.media} sizes="(max-aspect-ratio: 16/9) 178svh, 108vw" tag={false} />
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,10,6,.88),rgba(16,10,6,.52)_26%,transparent_63%)]" />
        <span className="image-tag left-5 md:left-8">Imagen ilustrativa</span>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            className="pressable absolute right-5 top-4 grid size-11 place-items-center rounded-full border border-white/40 bg-black/40 text-sm backdrop-blur-sm hover:bg-black/60 md:right-8"
            aria-label={paused ? "Reanudar animación de amenidades" : "Pausar animación de amenidades"}
          >
            <span aria-hidden>{paused ? "▶" : "Ⅱ"}</span>
          </button>
        )}
        <div className="container-page absolute inset-x-0 bottom-0 pb-4 md:pb-8">
          <div className="grid">
            {steps.map((step, i) => (
              <div
                key={step.key}
                aria-hidden={i !== active}
                className={`col-start-1 row-start-1 self-end transition-opacity ease-out motion-reduce:transition-none ${active === i ? "delay-75 duration-150" : "pointer-events-none opacity-0 duration-75"}`}
              >
                <h3 className="title-caps text-[clamp(1.5rem,8.5vw,4rem)]">{step.title}</h3>
                <p className="mt-3 max-w-xl text-pretty leading-relaxed md:text-lg">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex" role="group" aria-label="Elegir amenidad">
            {steps.map((step, i) => (
              <button
                key={step.key}
                type="button"
                aria-label={step.title}
                aria-pressed={active === i}
                onClick={() => go(i)}
                className="pressable group grid size-11 place-items-center md:w-16"
              >
                <span
                  className={`h-1 w-[88%] rounded-full bg-white transition-opacity duration-200 motion-reduce:transition-none ${active === i ? "" : "opacity-40 group-hover:opacity-60"}`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
