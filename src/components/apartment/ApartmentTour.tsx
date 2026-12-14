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
          <div className="container-page relative z-10 flex h-full flex-col items-start justify-between py-6 md:py-10">
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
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
                    className="pressable rounded-full border border-white/70 px-5 py-2 text-sm hover:bg-white/10"
                  >
                    Ver disponibilidad ↓
                  </a>
                </div>
                <p className="mt-3 text-xs text-white/85">Imágenes ilustrativas</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {reduced && <SplitScroll steps={steps} />}

      <div id="disponibles" className="container-page pt-14 md:pt-20">
        <p className="mb-6 max-w-3xl text-ink-soft">
          {m.rooms.join(" · ")} · {m.parkingSpaces} estacionamiento
        </p>
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <h3 className="title-caps text-3xl md:text-5xl">Disponibles modelo {m.name}</h3>
          <p className="text-sm text-ink-soft">
            {free.length} de {units.length} disponibles
          </p>
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {free.map((u) => (
            <li key={u.number} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <span className="font-display w-20 text-3xl tabular-nums">{u.number}</span>
              <span className="w-20 text-sm text-ink-soft">Nivel {u.floor}</span>
              <span className="w-24 text-sm text-ink-soft">{totalM2(m)} m²</span>
              <span className="text-sm tabular-nums">{money(u.price)}</span>
              <span className="ml-auto flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled
                  title="Plano disponible próximamente"
                  className="rounded-full border border-line px-4 py-2 text-xs text-ink-soft opacity-60"
                >
                  Plano (pronto)
                </button>
                <WhatsAppButton message={unitMessage(u)} source="departamentos" unit={u.number} size="sm">
                  Preguntar por el {u.number}
                </WhatsAppButton>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
