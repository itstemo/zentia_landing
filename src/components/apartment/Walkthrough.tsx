import { useReducedMotion } from "@/lib/useReducedMotion";
import type { Framing, mount } from "./panorama";
import type { Interior } from "./atmosphere";
import { useCallback, useEffect, useRef, useState } from "react";
import { MODELS, type ModelId } from "@/data/units";
import type { Img } from "@/lib/media";
import type { TourImages } from "./ApartmentTour";

type Stop = {
  interior?: Interior;
  high?: string;
  name: string;
  photo: Img;
  src: string;
  x: number;
  y: number;
  links: [number, number, number?][];
};
function route(images: TourImages, model: ModelId): Stop[] {
  const m = images.models[model],
    one = model === "ceiba";
  const stops: Stop[] = [
    {
      name: "Sala",
      interior: model,
      photo: m.sala,
      ...m.panos.living,
      x: one ? 60 : 68,
      y: one ? 70 : 76,
      links: one
        ? [
            [1, 0],
            [2, 39],
          ]
        : [
            [1, 0],
            [2, -25, -0.1],
            [4, -40, 0.12],
          ],
    },
    {
      name: "Cocina",
      interior: one ? undefined : "chakaKitchen",
      photo: m.kitchen,
      ...m.panos.kitchen,
      x: one ? 31 : 71,
      y: one ? 85 : 15,
      links: one
        ? [
            [0, -119],
            [2, 165],
          ]
        : [
            [0, -120],
            [2, 133],
          ],
    },
    {
      name: one ? "Recámara" : "Recámara 1",
      photo: images.bedroom,
      interior: "bed",
      ...m.panos.bed,
      x: one ? 62 : 26,
      y: one ? 22 : 23,
      links: [[3, 20]],
    },
    {
      name: one ? "Baño" : "Baño 1",
      photo: images.bath,
      ...m.panos.bath,
      x: one ? 30 : 51,
      y: one ? 18 : 20,
      links: [[2, -75]],
    },
  ];
  if (!one)
    stops.push(
      {
        name: "Recámara 2",
        photo: images.bedroom,
        interior: "bed",
        ...images.models.chaka.panos.bed2,
        x: 26,
        y: 77,
        links: [[5, 20]],
      },
      { name: "Baño 2", photo: images.bath2, ...images.models.chaka.panos.bath2, x: 51, y: 78, links: [[4, 180]] },
    );
  return stops;
}

const pill = "rounded-full bg-black/55 px-4 py-3 text-sm text-white backdrop-blur-md hover:bg-black/75";
const circle =
  "grid size-11 shrink-0 place-items-center rounded-full border border-white/45 bg-black/30 text-2xl text-white hover:bg-white/20";

function Panorama({
  preview,
  framing,
  shown,
  setShown,
  stops,
  index,
  go,
  fallback,
  paused,
  toggle,
}: {
  preview?: React.RefObject<HTMLCanvasElement | null> | null;
  framing: React.RefObject<Framing>;
  shown: number | undefined;
  setShown: (index: number) => void;
  stops: Stop[];
  index: number;
  go: (i: number) => void;
  fallback: () => void;
  paused: boolean;
  toggle: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const [viewer, setViewer] = useState<ReturnType<typeof mount>>();
  const [poster] = useState(stops[index].photo.src);
  const stop = stops[index];
  const reduced = useReducedMotion();
  useEffect(() => {
    let cancelled = false;
    let instance: ReturnType<typeof mount> | undefined;
    import("./panorama")
      .then(({ mount }) => {
        if (cancelled) return;
        instance = mount(ref.current!, cover.current!, framing.current, fallback);
        setViewer(instance);
      })
      .catch(() => {
        if (!cancelled) fallback();
      });
    return () => {
      cancelled = true;
      instance?.dispose();
    };
  }, [fallback, framing]);
  useEffect(() => viewer?.pause(paused), [viewer, paused]);
  useEffect(() => {
    if (!viewer) return;
    return viewer.show({ src: stop.src, high: stop.high, interior: stop.interior }, () => setShown(index));
  }, [viewer, index, stop.src, stop.high, stop.interior, setShown]);
  const ready = shown === index;
  return (
    <div aria-busy={!ready} className="absolute inset-0">
      <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
      {preview && (shown === undefined || shown === 0) && (
        <canvas
          className="absolute inset-0 size-full"
          aria-hidden="true"
          ref={(node) => {
            const source = preview.current;
            if (node && source?.style.visibility === "visible") {
              node.width = source.width;
              node.height = source.height;
              node.getContext("2d")?.drawImage(source, 0, 0);
            }
          }}
        />
      )}
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label={stop.name + " · Usa las flechas para girar y + o − para acercar o alejar"}
        className="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing motion-safe:transition-opacity motion-safe:duration-500"
        style={{ opacity: shown === undefined ? 0 : 1 }}
      />
      <canvas ref={cover} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full opacity-0" />
      {stop.links.map(([id, bearing, elevation]) => (
        <button
          key={index + "-" + id}
          disabled={!ready}
          style={{ opacity: ready ? 1 : 0 }}
          aria-label={"Ir a " + stops[id].name}
          data-bearing={bearing}
          data-elevation={elevation}
          hidden
          onClick={() => go(id)}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-black/50 px-3 py-2 text-sm whitespace-nowrap text-white shadow-md backdrop-blur-sm hover:bg-espresso motion-safe:transition-opacity motion-safe:duration-300 motion-safe:delay-300"
        >
          <span aria-hidden>↑　</span>
          {stops[id].name}
        </button>
      ))}
      {shown !== undefined && (
        <div className="absolute right-4 top-1/3 flex -translate-y-1/2 flex-col gap-2 md:top-1/2">
          {stops[shown].interior && !reduced && (
            <button
              className={circle}
              aria-label={paused ? "Reanudar movimiento" : "Pausar movimiento"}
              onClick={toggle}
            >
              <span className="text-sm">{paused ? "▶" : "Ⅱ"}</span>
            </button>
          )}
          {[
            ["+", "Acercar"],
            ["Home", "Centrar"],
          ].map(([key, name]) => (
            <button className={circle} key={key} aria-label={name} onClick={() => viewer?.control(key)}>
              {key === "Home" ? "◎" : key}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Walkthrough({
  images,
  model,
  preview,
  start,
  onExit,
}: {
  images: TourImages;
  model: ModelId;
  preview?: React.RefObject<HTMLCanvasElement | null> | null;
  start: "plan" | "room";
  onExit: () => void;
}) {
  const framing = useRef<Framing>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(false);
  const [plan, setPlan] = useState(start === "plan");
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState<number>();
  const [failed, setFailed] = useState(false);
  const showFallback = useCallback(() => setFailed(true), []);
  const stops = route(images, model),
    stop = stops[index],
    m = images.models[model];
  const caption = failed ? index : (shown ?? index);
  const go = (i: number) => {
    setIndex((i + stops.length) % stops.length);
    setPlan(false);
  };
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const crop = model === "ceiba" ? 1.57 : 1.2;
  return (
    <dialog
      ref={dialog}
      onClose={onExit}
      aria-label={"Recorrido de " + MODELS[model].name}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          go(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-espresso text-white backdrop:bg-ink"
    >
      {plan ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-[#e2e6ee] text-ink">
          <div
            className="relative mt-9 shrink-0"
            style={{ width: "min(98vw," + (66 / crop) * 1.778 + "dvh, 900px)", aspectRatio: 1.778 / crop }}
          >
            <img
              alt={"Planta de " + MODELS[model].name}
              src={m.plan.src}
              srcSet={m.plan.srcSet}
              sizes="150vw"
              className="absolute top-0 left-1/2 h-full max-w-none -translate-x-1/2"
              style={{ width: crop * 100 + "%" }}
            />
            {stops.map((s, i) => (
              <button
                key={s.name}
                aria-label={"Ir a " + s.name}
                onClick={() => go(i)}
                style={{ left: 50 + (s.x - 50) * crop + "%", top: s.y + "%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-espresso px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg hover:bg-ink md:text-base"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      ) : failed ? (
        <div className="absolute inset-0 overflow-auto bg-ink">
          <img
            key={stop.name}
            src={stop.photo.src}
            srcSet={stop.photo.srcSet}
            sizes="100vw"
            alt={stop.name}
            className="size-full object-contain"
          />
        </div>
      ) : (
        <Panorama
          preview={index === 0 ? preview : null}
          framing={framing}
          shown={shown}
          setShown={setShown}
          stops={stops}
          index={index}
          go={go}
          fallback={showFallback}
          paused={paused}
          toggle={() => setPaused(!paused)}
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/80 to-transparent p-5 pb-12 md:p-9 md:pb-16">
        <div aria-live="polite">
          <p className="text-xs uppercase tracking-[.18em]">
            {MODELS[model].name} · {plan ? "Distribución" : failed ? "Vista fija" : "360° · IA"}
          </p>
          <h3 className="font-display mt-1 text-4xl md:text-6xl">{plan ? "Elige un espacio" : stops[caption].name}</h3>
          <p className="mt-1 text-xs">
            {plan
              ? "Planta ilustrativa"
              : (caption >= 2 && caption <= 4 ? "Referencia compartida" : "Imagen ilustrativa") +
                (failed ? "" : " · Arrastra para girar")}
          </p>
        </div>
        <button className={pill + " pointer-events-auto shrink-0"} onClick={() => dialog.current?.close()}>
          Cerrar ×
        </button>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-black/80 to-transparent px-4 pt-12 pb-6 md:pb-9">
        {failed && !plan && (
          <p role="status" className="text-sm">
            Vista interactiva no disponible
          </p>
        )}
        <div className="pointer-events-auto flex gap-2">
          <button
            className={pill}
            onClick={() => {
              setShown(undefined);
              setPlan(!plan);
            }}
          >
            {plan ? "Volver a " + stop.name : "Ver plano"}
          </button>
        </div>
        {!plan && (
          <div className="pointer-events-auto flex items-center gap-3">
            <button className={circle} aria-label="Espacio anterior" onClick={() => go(index - 1)}>
              ←
            </button>
            <div className="flex items-center">
              {stops.map((s, i) => (
                <button
                  key={s.name}
                  title={s.name}
                  aria-label={s.name}
                  aria-pressed={index === i}
                  onClick={() => go(i)}
                  className="grid h-11 w-7 place-items-center"
                >
                  <span className={"h-2 rounded-full " + (i === index ? "w-6 bg-white" : "w-2 bg-white/55")} />
                </button>
              ))}
            </div>
            <button className={circle} aria-label="Siguiente espacio" onClick={() => go(index + 1)}>
              →
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
