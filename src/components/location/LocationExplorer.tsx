"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CATEGORY_LABEL, PLACES, displayKm, type Category } from "@/data/places";
import { trackWhatsApp, waLink } from "@/lib/whatsapp";
import { CATEGORY_COLOR, hex } from "./categoryColors";

const LocationMap = dynamic(() => import("./LocationMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-sand-2" aria-label="Cargando mapa" />,
});

const SORTED = [...PLACES].sort((a, b) => displayKm(a) - displayKm(b));
const CATS = Object.keys(CATEGORY_LABEL) as Category[];

export default function LocationExplorer() {
  const [filter, setFilter] = useState<Category | "all">("all");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const visible = useMemo(() => (filter === "all" ? SORTED : SORTED.filter((p) => p.category === filter)), [filter]);
  const requested = hoverId ?? selectedId;
  const active = visible.find((p) => p.id === requested) ?? null;
  const activeId = active?.id ?? null;

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors ${
      on ? "border-green bg-green text-sand" : "border-line text-ink-soft hover:border-green-2 hover:text-ink"
    }`;

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        <button type="button" className={chip(filter === "all")} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          Todos
        </button>
        {CATS.map((c) => (
          <button key={c} type="button" className={chip(filter === c)} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:h-[70vh] lg:flex-row">
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:w-80 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1">
          {visible.map((p) => {
            const on = p.id === activeId;
            return (
              <li key={p.id} className="shrink-0 max-lg:w-64">
                <button
                  type="button"
                  onMouseEnter={() => setHoverId(p.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onFocus={() => setHoverId(p.id)}
                  onBlur={() => setHoverId(null)}
                  onClick={() => setSelectedId(p.id === selectedId ? null : p.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    on ? "border-green-2 bg-sand-2" : "border-line bg-sand hover:bg-sand-2"
                  }`}
                >
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hex(CATEGORY_COLOR[p.category]) }} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium leading-snug text-ink">{p.name}</span>
                    <span className="block text-xs text-ink-soft">{CATEGORY_LABEL[p.category]}</span>
                    <span className="mt-1 block text-xs text-ink">
                      {displayKm(p)} km · ≈{p.driveMin} min en auto
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="relative h-[60vh] min-h-[360px] flex-1 overflow-hidden rounded-2xl border border-line bg-sand-2 lg:h-auto">
          <LocationMap
            places={visible}
            allPlaces={PLACES}
            activeId={activeId}
            onHover={setHoverId}
            onSelect={setSelectedId}
            reducedMotion={reduced}
          />
          {active && (
            <div
              className="pointer-events-none absolute bottom-8 left-3 max-w-[16rem] rounded-xl bg-sand/95 px-4 py-3 shadow-lg ring-1 ring-line backdrop-blur"
              aria-live="polite"
            >
              <div className="flex items-center gap-2 text-xs text-ink-soft">
                <span className="h-2 w-2 rounded-full" style={{ background: hex(CATEGORY_COLOR[active.category]) }} />
                {CATEGORY_LABEL[active.category]}
              </div>
              <div className="mt-0.5 text-sm font-medium leading-snug text-ink">{active.name}</div>
              <div className="mt-1 text-xs text-ink-soft">
                {displayKm(active)} km · ≈{active.driveMin} min en auto
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-soft">
        Distancias según brochure o en línea recta; tiempos aproximados en auto. Ubicación del predio aproximada.
      </p>

      <div className="mt-10 flex justify-center">
        <a
          href={waLink("Hola, me gustaría agendar una visita a Zentia Temozón Norte.")}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsApp("ubicacion")}
          className="rounded-full bg-green px-8 py-3.5 text-sand transition-colors hover:bg-green-2"
        >
          ¿Quieres conocer la zona? Escríbenos
        </a>
      </div>
    </>
  );
}
