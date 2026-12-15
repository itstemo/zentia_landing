import { useState } from "react";
import Flight from "./Flight";
import { useReducedMotion } from "@/lib/useReducedMotion";
import SplitScroll, { type Step } from "@/components/ui/SplitScroll";
import { image, type Img } from "@/lib/media";

import ToggleGroup from "@/components/ui/ToggleGroup";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { MODELS, UNITS, totalM2, type ModelId } from "@/data/units";
import { money } from "@/lib/format";
import { unitMessage } from "@/lib/whatsapp";

type Pano = { src: string; high: string };

export interface TourImages {
  bedroom: Img;
  bath: Img;
  bath2: Img;
  models: {
    [M in ModelId]: {
      panos: Record<"living" | "kitchen" | "bed" | "bath" | (M extends "chaka" ? "bed2" | "bath2" : never), Pano>;
      plan: Img;
      iso: Img;
      sala: Img;
      kitchen: Img;
    };
  };
}

const MODEL_OPTIONS = Object.values(MODELS).map((m) => ({ value: m.id, label: `${m.name} · ${m.bedrooms} rec.` }));

/** Model switch, the building-to-living-room scroll steps, and the availability list for that model. */
export default function ApartmentTour({ images }: { images: TourImages }) {
  const [modelId, setModelId] = useState<ModelId>("ceiba");
  const reduced = useReducedMotion();
  const m = MODELS[modelId];

  const img = images.models[modelId];
  const units = UNITS.filter((u) => u.model === modelId);
  const free = units.filter((u) => u.status === "libre");

  const steps: Step[] = [
    {
      key: "iso",
      title: m.name,
      visual: "Distribución",
      source: m.name,
      media: image(img.iso, "Distribución de " + m.name),
      text:
        totalM2(m) +
        " m² · " +
        m.bedrooms +
        (m.bedrooms === 1 ? " recámara" : " recámaras") +
        " · " +
        m.baths +
        " baños",
    },
    {
      key: "sala",
      title: "Sala y comedor",
      visual: "Sala",
      source: m.name,
      media: image(img.sala, "Sala de " + m.name),
    },
  ];

  return (
    <>
      <div data-flight className={reduced ? "container-page" : "h-[255svh] md:h-[295svh]"}>
        <div className={reduced ? "py-6" : "scroll-scene-stage isolate"}>
          <Flight key={modelId} images={images} model={modelId} reduced={reduced} />
          <div className="container-page pointer-events-none relative z-10 flex h-full flex-col items-start justify-between py-6 md:py-10">
            <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-3">
              <h2 className="title-caps text-3xl md:text-5xl">Dos modelos</h2>
              <ToggleGroup
                className="rounded-full bg-sand"
                label="Modelo"
                hideLabel
                value={modelId}
                options={MODEL_OPTIONS}
                onChange={setModelId}
              />
            </div>
            {!reduced && (
              <div className="w-full text-white">
                <div className="flex flex-wrap items-end justify-between gap-4 max-md:pr-12">
                  <div>
                    <h3 className="font-display text-5xl md:text-7xl">{m.name}</h3>
                    <p className="mt-2 text-sm md:text-lg">
                      {m.interiorM2} m²{m.terraceM2 > 0 && ` + ${m.terraceM2} m² de terraza`} · {m.bedrooms}{" "}
                      {m.bedrooms === 1 ? "recámara" : "recámaras"} · {m.baths} baños
                    </p>
                  </div>
                  <a
                    href="#disponibles"
                    className="pointer-events-auto pressable rounded-full border border-white/70 px-5 py-2 text-sm hover:bg-white/10"
                  >
                    Ver disponibilidad ↓
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {reduced && <SplitScroll steps={steps} />}

      <div id="disponibles" className="container-page pt-8 md:pt-12">
        <p className="mb-4 max-w-3xl text-ink-soft">
          {m.rooms.join(" · ")} · {m.parkingSpaces} cajón de estacionamiento
        </p>
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <h3 className="title-caps text-3xl md:text-5xl">Disponibles modelo {m.name}</h3>
          <p className="text-sm text-ink-soft">
            {free.length} de {units.length} disponibles
          </p>
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {free.map((u) => (
            <li
              key={u.number}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-0.5 py-3 sm:flex sm:gap-x-6"
            >
              <span className="font-display row-span-2 text-3xl tabular-nums sm:w-20">{u.number}</span>
              <span className="flex gap-2 text-xs text-ink-soft sm:gap-6 sm:text-sm">
                <span>Nivel {u.floor}</span>
                <span>{totalM2(m)} m²</span>
              </span>
              <span className="col-start-2 text-sm tabular-nums">{money(u.price)}</span>
              <span className="col-start-3 row-span-2 row-start-1 sm:ml-auto">
                <WhatsAppButton
                  className="min-h-11"
                  message={unitMessage(u)}
                  source="departamentos"
                  unit={u.number}
                  size="sm"
                >
                  <span className="sm:hidden">
                    Consultar<span className="sr-only"> el {u.number}</span>
                  </span>
                  <span className="hidden sm:inline">Preguntar por el {u.number}</span>
                </WhatsAppButton>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
