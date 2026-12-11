"use client";

import { useState } from "react";
import SplitScroll, { type Step } from "@/components/ui/SplitScroll";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { MODELS, UNITS, type ModelId } from "@/data/units";
import { money } from "@/lib/format";

// TODO: confirm which renders belong to which model (the Drive folders look swapped).
// ISO 1.jpg is over the Drive connector's 10 MB download limit; add /media/ceiba-iso.jpg by hand.
const RENDERS: Record<ModelId, { iso: string; sala: string; isoSrc?: string; salaSrc: string }> = {
  ceiba: { iso: "ISO 1.jpg", sala: "DEPA TIPO 1 -SALA.jpg", salaSrc: "/media/ceiba-sala.jpg" },
  chaka: { iso: "ISO 2.jpg", sala: "DEPA TIPO 2 -SALA.jpg", isoSrc: "/media/chaka-iso.jpg", salaSrc: "/media/chaka-sala.jpg" },
};

function Spec({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-4xl text-ink tabular-nums md:text-5xl">{value}</p>
      <p className="mt-1 text-[11px] tracking-[0.2em] text-ink-soft uppercase">{label}</p>
    </div>
  );
}

export default function Apartment() {
  const [modelId, setModelId] = useState<ModelId>("ceiba");
  const m = MODELS[modelId];
  const r = RENDERS[modelId];
  const units = UNITS.filter((u) => u.model === modelId);
  const free = units.filter((u) => u.status === "libre");
  const count = units.length;

  // Camera path: aerial → façade → cutaway of the unit → inside the living room.
  // Each visual becomes an AI first/last-frame clip (shots F2–F4), later drone + 3D renders.
  const steps: Step[] = [
    {
      key: `${modelId}-edificio`,
      visual: "F1–F2 · Vuelo desde Mérida hasta la vista aérea del edificio",
      source: "Mapa 3D + Vista Aerea.png",
      src: "/media/vista-aerea.jpg",
      alt: "Vista aérea del edificio",
      content: (
        <>
          <h3 className="font-display title-caps mt-3 text-4xl text-ink md:text-5xl">Modelo {m.name}</h3>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-soft">
            {count} departamentos de este modelo, del nivel 1 al {Math.max(...units.map((u) => u.floor))}.
          </p>
        </>
      ),
    },
    {
      key: `${modelId}-fachada`,
      visual: "F2 · De la vista aérea a la fachada",
      source: "Vista Aerea.png → Fachada 2.png",
      src: "/media/fachada-2.jpg",
      alt: "Fachada de Zentia sobre la avenida",
      content: (
        <div className="mt-4 flex flex-wrap gap-10">
          <Spec value={String(m.bedrooms)} label={m.bedrooms === 1 ? "recámara" : "recámaras"} />
          <Spec value={String(m.baths)} label="baños" />
          <Spec value={String(m.parkingSpaces)} label="estacionamiento" />
        </div>
      ),
    },
    {
      key: `${modelId}-iso`,
      visual: `F3 · De la fachada al corte isométrico del modelo ${m.name}`,
      source: `Fachada → ${r.iso}`,
      src: r.isoSrc,
      alt: `Isométrico del modelo ${m.name}`,
      content: (
        <div className="mt-4 flex flex-wrap gap-10">
          <Spec value={`${m.interiorM2} m²`} label="interiores" />
          {m.terraceM2 > 0 && <Spec value={`${m.terraceM2} m²`} label="terraza" />}
          {m.terraceM2 > 0 && <Spec value={`${m.interiorM2 + m.terraceM2} m²`} label="totales" />}
        </div>
      ),
    },
    {
      key: `${modelId}-sala`,
      visual: "F4 · Del isométrico a la sala, luego vista 360°",
      source: `${r.iso} → ${r.sala}`,
      src: r.salaSrc,
      alt: `Sala y comedor del modelo ${m.name}`,
      content: (
        <>
          <h3 className="font-display title-caps mt-3 text-3xl text-ink md:text-4xl">Distribución</h3>
          <ul className="mt-4 grid max-w-sm grid-cols-2 gap-x-6 gap-y-2 text-ink-soft">
            {m.rooms.map((room, i) => (
              <li key={`${room}-${i}`} className="border-b border-line pb-2 text-sm">
                {room}
              </li>
            ))}
          </ul>
        </>
      ),
    },
  ];

  return (
    <section id="departamentos" aria-label="Departamentos" className="bg-sand">
      <div className="mx-auto max-w-[1200px] px-5 pt-24 pb-10 md:px-8">
        <p className="eyebrow">Departamentos</p>
        <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display title-caps max-w-2xl text-4xl text-ink md:text-6xl">Dos modelos, un mismo estilo de vida</h2>
          <div role="tablist" aria-label="Modelo" className="inline-flex rounded-full border border-line bg-sand-2 p-1">
            {(Object.keys(MODELS) as ModelId[]).map((id) => (
              <button
                key={id}
                role="tab"
                aria-selected={id === modelId}
                onClick={() => setModelId(id)}
                className={`rounded-full px-5 py-2 text-sm transition-colors ${
                  id === modelId ? "bg-green text-sand" : "text-ink-soft hover:text-ink"
                }`}
              >
                {MODELS[id].name} · {MODELS[id].bedrooms} rec.
              </button>
            ))}
          </div>
        </div>
      </div>

      <SplitScroll steps={steps} />

      {/* TODO: 360° view of the living room (shot P1) or Higgsfield tour goes here. */}

      <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <h3 className="font-display title-caps text-3xl text-ink md:text-4xl">Disponibles modelo {m.name}</h3>
          <p className="text-sm text-ink-soft">
            {free.length} de {count} disponibles
          </p>
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {free.map((u) => (
            <li key={u.number} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <span className="font-display w-20 text-2xl tabular-nums">{u.number}</span>
              <span className="w-20 text-sm text-ink-soft">Nivel {u.floor}</span>
              <span className="w-24 text-sm text-ink-soft">{m.interiorM2 + m.terraceM2} m²</span>
              <span className="text-sm tabular-nums">{money(u.price)}</span>
              <span className="ml-auto flex flex-wrap gap-2">
                <button
                  disabled
                  title="Plano disponible próximamente"
                  className="rounded-full border border-line px-4 py-2 text-xs text-ink-soft opacity-60"
                >
                  Plano (pronto)
                </button>
                <WhatsAppButton
                  message={`Hola, me interesa el depto ${u.number} (${m.name}, ${m.interiorM2} m²) con precio ${money(u.price)}. ¿Sigue disponible?`}
                  source="departamentos"
                  unit={u.number}
                  className="!px-4 !py-2 text-xs"
                >
                  Preguntar por el {u.number}
                </WhatsAppButton>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
