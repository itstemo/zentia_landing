import { useEffect, useRef, useState } from "react";
import type { Framing, mount } from "./panorama";
import type { ModelId } from "@/data/units";
import type { TourImages } from "./ApartmentTour";
import Walkthrough from "./Walkthrough";
import { scrub } from "@/components/media/scrub";
import chakaFlight from "@/assets/flights/chaka.mp4";
import ceibaFlight from "@/assets/flights/ceiba.mp4";

const ease = (p: number, start: number, end: number) => {
  const x = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return x * x * (3 - 2 * x);
};

export default function Flight({ images, model, reduced }: { images: TourImages; model: ModelId; reduced: boolean }) {
  const clip = model === "ceiba" ? ceibaFlight : chakaFlight;
  const preview = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<ReturnType<typeof mount> | null>(null);
  const [entry, setEntry] = useState<Framing>({});
  const landing = useRef(false);
  const touring = useRef(false);
  const [start, setStart] = useState<"plan" | "room" | null>(null);
  const living = images.models[model].panos.living;
  // Use the tour camera for the last part of the flight at any screen ratio.
  useEffect(() => {
    const canvas = preview.current;
    if (!canvas || reduced) return;
    let disposed = false;
    let dispose: (() => void) | undefined;
    const hide = () => {
      canvas.style.visibility = "hidden";
      host.current?.removeAttribute("data-interactive");
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./panorama")
          .then(({ mount }) => {
            if (disposed) return;
            const viewer = mount(canvas, document.createElement("canvas"), {}, hide, true);
            viewerRef.current = viewer;
            viewer.setActive(landing.current && !touring.current);
            dispose = viewer.dispose;
            viewer.show({ src: living.src, interior: model }, () => {
              canvas.style.visibility = "visible";
              host.current?.toggleAttribute("data-interactive", landing.current);
            });
          })
          .catch(hide);
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      viewerRef.current = null;
      dispose?.();
    };
  }, [living.src, reduced, model]);
  const host = useRef<HTMLDivElement>(null);
  const { iso, sala } = images.models[model];
  useEffect(() => {
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = host.current!;
    const track = stage.closest<HTMLElement>("[data-flight]")!;
    const video = stage.querySelector("video");
    const player = video
      ? scrub(video, clip, (visible) => stage.style.setProperty("--ready", visible ? "1" : "0"))
      : undefined;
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
      const push = ease(p, 0.03, 0.76);
      const room = ease(p, 0.46, 0.74);
      const width = stage.clientWidth,
        height = stage.clientHeight;
      const fit = Math.min((width * 1.42) / 1.778, height * 0.95);
      const isoHeight = Math.min(width / 1.778, height);
      if (video) {
        const target = Math.max(0, Math.min(1, (p - 0.025) / 0.935));
        // Fit the full apartment, then fill portrait screens as the camera
        // enters the living room. The movie itself supplies the dolly motion.
        const cover = Math.max(width / 1.778, height);
        const fill = model === "chaka" ? ease(target, 0.16, 0.6) : ease(target, 0.08, 0.43);
        const scale = (fit + (cover - fit) * fill) / isoHeight;
        stage.style.setProperty("--video-scale", String(scale));
        if (model === "chaka") {
          // Follow the right-hand dining area as the portrait crop narrows.
          const videoWidth = scale * isoHeight * 1.778;
          const track = ease(target, 0.04, 0.25) * (1 - ease(target, 0.26, 0.48));
          const offset = Math.min(0.21 * videoWidth * track, Math.max(0, (videoWidth - width) / 2));
          stage.style.setProperty("--video-x", -offset + "px");
          stage.style.setProperty("--entry", String(ease(target, 0, 0.025)));
        }
        player?.set(target);
      }
      const scale = model === "chaka" ? 3.7 : 2.38;
      const zoom = (fit / isoHeight) * (1 + push * (scale - 1));
      // In the original cutaway the sofa and dining chairs flank the entry at (64%, 62%).
      const dx = (model === "ceiba" ? 0.024 : -0.14) * fit * 1.778 * push * scale;
      const dy = -(model === "ceiba" ? 0.16 : 0.12) * fit * push * scale;
      stage.style.setProperty("--iso", `translate3d(${dx}px,${dy}px,0) scale(${zoom})`);
      stage.style.setProperty("--room", String(room));
      stage.style.setProperty("--inside", String(1 + 0.16 * (1 - ease(p, 0.48, 0.96))));
      stage.style.setProperty("--landing", String(model === "chaka" ? ease(p, 0.85, 0.96) : ease(p, 0.69, 0.96)));
      stage.style.setProperty("--progress", String(p));
      const interactive = p >= 0.96 && rect.bottom > 0;
      landing.current = interactive;
      stage.toggleAttribute("data-interactive", interactive && preview.current?.style.visibility === "visible");
      viewerRef.current?.setActive(interactive && !touring.current);
      if (p < 0.85 && stage.hasAttribute("data-turned")) {
        viewerRef.current?.control("Home");
        stage.removeAttribute("data-turned");
      }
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
    setEntry(landing.current ? (viewerRef.current?.snapshot() ?? {}) : {});
    touring.current = true;
    viewerRef.current?.setActive(false);
    setStart(!reduced && p < 0.5 ? "plan" : "room");
  }
  return (
    <>
      {!reduced && (
        <div ref={host} className="group absolute inset-0 overflow-hidden bg-[#e3e9f5]" aria-hidden="true">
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
          <div className="absolute inset-0 bg-[#e3e9f5]" style={{ opacity: "calc(var(--ready,0) * var(--entry,1))" }}>
            <video
              muted
              playsInline
              preload="none"
              className="size-full object-contain"
              style={{ transform: "translateX(var(--video-x,0px)) scale(var(--video-scale,1))" }}
            />
          </div>
          <canvas
            ref={preview}
            onPointerDown={() => host.current?.setAttribute("data-turned", "")}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-dvh w-full cursor-grab touch-pan-y active:cursor-grabbing group-data-[interactive]:pointer-events-auto"
            style={{ visibility: "hidden", opacity: "var(--landing,0)", transform: "scale(var(--inside,1))" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.83),transparent_40%,transparent_78%,rgba(235,230,223,.86))]" />
          <span className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit rounded-full bg-black/45 px-4 py-2 text-sm text-white opacity-0 transition-opacity duration-200 group-data-[interactive]:animate-[tour-hint_3s_ease-out] group-data-[turned]:hidden">
            Arrastra para girar
          </span>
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
      {start && (
        <Walkthrough
          initial={entry}
          preview={preview}
          images={images}
          model={model}
          start={start}
          onExit={() => {
            touring.current = false;
            setStart(null);
            viewerRef.current?.setActive(landing.current);
          }}
        />
      )}
    </>
  );
}
