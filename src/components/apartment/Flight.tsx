import { useEffect, useRef, useState } from "react";
import type { ModelId } from "@/data/units";
import type { TourImages } from "./ApartmentTour";
import Walkthrough from "./Walkthrough";
import { scrub } from "@/components/media/scrub";
import chakaFlight from "@/assets/flights/chaka.mp4";
import ceibaFlight from "@/assets/flights/ceiba.mp4";

const flights: Record<ModelId, string> = { ceiba: ceibaFlight, chaka: chakaFlight };

const ease = (p: number, start: number, end: number) => {
  const x = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return x * x * (3 - 2 * x);
};

export default function Flight({ images, model, reduced }: { images: TourImages; model: ModelId; reduced: boolean }) {
  const clip = flights[model];
  const host = useRef<HTMLDivElement>(null);
  const { iso, sala } = images.models[model];
  const [start, setStart] = useState<"plan" | "room" | null>(null);
  useEffect(() => {
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = host.current!;
    const track = stage.closest<HTMLElement>("[data-flight]")!;
    const video = stage.querySelector("video");
    const player = video && scrub(video, clip, (visible) => stage.style.setProperty("--ready", visible ? "1" : "0"));
    let frame = 0;
    function draw() {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, (stage.getBoundingClientRect().top - rect.top) / Math.max(1, rect.height - stage.clientHeight)),
      );
      // The cutaways face different directions. Aim toward each living room,
      // then resolve to the original interior render without generating geometry.
      const push = ease(p, 0.03, 0.64);
      const room = ease(p, 0.45, 0.6);
      const width = stage.clientWidth,
        height = stage.clientHeight;
      const fit = Math.min((width * 1.42) / 1.778, height * 0.95);
      const isoHeight = Math.min(width / 1.778, height);
      if (video) {
        const target = Math.max(0, Math.min(1, (p - 0.025) / 0.935));
        // Fit the full apartment, then fill portrait screens as the camera
        // approaches the terrace. The movie itself supplies the dolly motion.
        const cover = Math.max(width / 1.778, height);
        const fill = ease(target, 0.08, 0.43);
        const scale = (fit + (cover - fit) * fill) / isoHeight;
        stage.style.setProperty("--video-scale", String(scale));
        player?.set(target);
      }
      const zoom = (fit / isoHeight) * (1 + push * 1.38);
      const dx = (model === "ceiba" ? 0.024 : -0.184) * fit * 1.778 * push * 2.38;
      const dy = -(model === "ceiba" ? 0.16 : 0.1) * fit * push * 2.38;
      stage.style.setProperty("--iso", `translate3d(${dx}px,${dy}px,0) scale(${zoom})`);
      stage.style.setProperty("--room", String(room));
      stage.style.setProperty("--inside", String(1 + 0.13 * ease(p, 0.45, 1)));
      stage.style.setProperty("--progress", String(p));
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(queue);
    observer.observe(stage);
    observer.observe(track);
    window.addEventListener("scroll", queue, { passive: true });
    draw();
    return () => {
      player?.dispose();
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
    };
  }, [model, reduced, clip]);
  function launch() {
    const p = Number(host.current?.style.getPropertyValue("--progress"));
    setStart(!reduced && p < 0.5 ? "plan" : "room");
  }
  return (
    <>
      {!reduced && (
        <div ref={host} className="absolute inset-0 overflow-hidden bg-[#e3e9f5]" aria-hidden="true">
          <img
            src={iso.src}
            srcSet={iso.srcSet}
            sizes="(max-width: 768px) 160vw, 125vw"
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-contain"
            style={{ transform: "var(--iso)" }}
          />
          <img
            src={sala.src}
            srcSet={sala.srcSet}
            sizes="(max-width: 768px) 165svh, 120vw"
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
            style={{ opacity: "var(--room,0)", transform: "scale(var(--inside,1))" }}
          />
          {clip && (
            <div className="absolute inset-0 bg-[#e3e9f5]" style={{ opacity: "var(--ready,0)" }}>
              <video
                muted
                playsInline
                preload="none"
                className="size-full object-contain"
                style={{ transform: "scale(var(--video-scale,1))" }}
              />
            </div>
          )}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.83),transparent_40%,transparent_78%,rgba(235,230,223,.86))]" />
          <div
            className="absolute inset-x-0 bottom-0 h-1 origin-left bg-sand"
            style={{ transform: "scaleX(var(--progress,0))" }}
          />
        </div>
      )}
      <button
        type="button"
        data-tour
        onClick={launch}
        className={
          reduced
            ? "pressable rounded-full bg-espresso px-5 py-3 text-sand"
            : "pressable absolute right-5 top-32 z-20 rounded-full bg-espresso px-5 py-3 text-sm text-sand shadow-lg md:top-28 md:right-[max(2rem,calc(50%-568px))]"
        }
      >
        Recorrer departamento ↗
      </button>
      {start && <Walkthrough images={images} model={model} start={start} onExit={() => setStart(null)} />}
    </>
  );
}
