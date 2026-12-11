import { useState } from "react";
import SectionHeader from "@/components/ui/SectionHeader";
import SplitScroll, { type Step } from "@/components/ui/SplitScroll";
import { image, type Img } from "@/lib/media";
import Stat from "@/components/ui/Stat";
import ToggleGroup from "@/components/ui/ToggleGroup";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { MODELS, UNITS, totalM2, type ModelId } from "@/data/units";
import { money } from "@/lib/format";
import { unitMessage } from "@/lib/whatsapp";

// Drive file names, shown on placeholders. TODO: confirm which renders belong to which model (the folders look swapped).
const SOURCES: Record<ModelId, { iso: string; sala: string }> = {
  ceiba: { iso: "ISO 1.jpg", sala: "DEPA TIPO 1 -SALA.jpg" },
  chaka: { iso: "ISO 2.jpg", sala: "DEPA TIPO 2 -SALA.jpg" },
};

export interface TourImages {
  aerial: Img;
  facade: Img;
  models: Record<ModelId, { iso?: Img; sala?: Img }>;
}

const MODEL_OPTIONS = Object.values(MODELS).map((m) => ({ value: m.id, label: `${m.name} · ${m.bedrooms} rec.` }));

/** Model switch, the building-to-living-room scroll steps, and the availability list for that model. */
export default function ApartmentTour({ images }: { images: TourImages }) {
  const [modelId, setModelId] = useState<ModelId>("ceiba");
  const m = MODELS[modelId];
  const r = SOURCES[modelId];
  const img = images.models[modelId];
  const units = UNITS.filter((u) => u.model === modelId);
  const free = units.filter((u) => u.status === "libre");

  // Camera path: aerial → façade → cutaway of the unit → living room (shots F1–F4 in docs/PLAN.md).
  const steps: Step[] = [
    {
      key: "edificio",
      title: `Modelo ${m.name}`,
      text: `${units.length} departamentos de este modelo, del nivel 1 al ${Math.max(...units.map((u) => u.floor))}.`,
      visual: "F1–F2 · Vuelo desde Mérida hasta la vista aérea del edificio",
      source: "Mapa 3D + Vista Aerea.png",
      media: image(images.aerial, "Vista aérea del edificio"),
    },
    {
      key: "fachada",
      visual: "F2 · De la vista aérea a la fachada",
      source: "Vista Aerea.png → Fachada 2.png",
      media: image(images.facade, "Fachada de Zentia sobre la avenida"),
      children: (
        <dl className="mt-4 flex flex-wrap gap-10">
          <Stat large value={m.bedrooms} label={m.bedrooms === 1 ? "recámara" : "recámaras"} />
          <Stat large value={m.baths} label="baños" />
          <Stat large value={m.parkingSpaces} label="estacionamiento" />
        </dl>
      ),
    },
    {
      key: "iso",
      visual: `F3 · De la fachada al corte isométrico del modelo ${m.name}`,
      source: `Fachada → ${r.iso}`,
      media: img.iso && image(img.iso, `Isométrico del modelo ${m.name}`),
      children: (
        <dl className="mt-4 flex flex-wrap gap-10">
          <Stat large value={`${m.interiorM2} m²`} label="interiores" />
          {m.terraceM2 > 0 && <Stat large value={`${m.terraceM2} m²`} label="terraza" />}
          {m.terraceM2 > 0 && <Stat large value={`${totalM2(m)} m²`} label="totales" />}
        </dl>
      ),
    },
    {
      key: "sala",
      title: "Distribución",
      visual: "F4 · Del isométrico a la sala, luego vista 360°",
      source: `${r.iso} → ${r.sala}`,
      media: img.sala && image(img.sala, `Sala y comedor del modelo ${m.name}`),
      children: (
        <ul className="mt-4 grid max-w-sm grid-cols-2 gap-x-6 gap-y-2 text-ink-soft">
          {m.rooms.map((room, i) => (
            <li key={i} className="border-b border-line pb-2 text-sm">
              {room}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <>
      <div className="container-page flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeader eyebrow="Departamentos" title="Dos modelos" accent="un mismo estilo de vida" />
        <ToggleGroup label="Modelo" hideLabel value={modelId} options={MODEL_OPTIONS} onChange={setModelId} />
      </div>

      <SplitScroll steps={steps} />

      {/* TODO: 360° view of the living room (shot P1) or Higgsfield tour goes here. */}

      <div className="container-page pt-14 md:pt-20">
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <h3 className="title-caps text-3xl md:text-4xl">Disponibles modelo {m.name}</h3>
          <p className="text-sm text-ink-soft">
            {free.length} de {units.length} disponibles
          </p>
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {free.map((u) => (
            <li key={u.number} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <span className="font-display w-20 text-2xl tabular-nums">{u.number}</span>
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
