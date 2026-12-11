import { lazy, Suspense, useMemo, useState, useSyncExternalStore } from "react";
import ToggleGroup from "@/components/ui/ToggleGroup";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { CATEGORY_LABEL, PLACES, type Category, type Place } from "@/data/places";
import { css } from "@/lib/palette";
import { WA_VISIT } from "@/lib/whatsapp";
import { CATEGORY_COLOR } from "./categoryColors";

// MapLibre needs the browser: load it only on the client, in its own chunk.
const LocationMap = lazy(() => import("./LocationMap"));
const MapLoading = () => <div className="h-full w-full animate-pulse bg-sand-2" aria-label="Cargando mapa" />;
const noop = () => () => {};

const FILTERS = [
  { value: "all" as const, label: "Todos" },
  ...Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value: value as Category, label })),
];

function Dot({ place }: { place: Place }) {
  return <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: css(CATEGORY_COLOR[place.category]) }} />;
}

const distance = (p: Place) => `${p.km} km · ≈${p.min} min en auto`;

export default function LocationExplorer() {
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const [filter, setFilter] = useState<Category | "all">("all");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // A pin tapped on the map brings its card into view, since phones show the place there.
  const selectFromMap = (id: string | null) => {
    setSelectedId(id);
    if (id) document.querySelector(`[data-place="${id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  // Memoized so the map only refits when the filter changes.
  const visible = useMemo(() => (filter === "all" ? PLACES : PLACES.filter((p) => p.category === filter)), [filter]);
  const active = visible.find((p) => p.id === (hoverId ?? selectedId)) ?? null;

  return (
    <>
      <ToggleGroup label="Filtrar por categoría" hideLabel variant="chips" className="mt-8" value={filter} options={FILTERS} onChange={setFilter} />

      <div className="mt-6 flex flex-col gap-4 lg:h-[70vh] lg:flex-row">
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:w-80 lg:shrink-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pr-1 lg:pb-0">
          {visible.map((p) => (
            <li key={p.id} data-place={p.id} className="shrink-0 max-lg:w-64">
              <button
                type="button"
                aria-pressed={p.id === selectedId}
                // Preview on mouse hover and keyboard focus only: on touch, enter/focus fire on tap and never
                // clear, which made a tapped card impossible to deselect.
                onPointerEnter={(e) => e.pointerType === "mouse" && setHoverId(p.id)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setHoverId(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHoverId(p.id)}
                onBlur={() => setHoverId(null)}
                onClick={() => setSelectedId(p.id === selectedId ? null : p.id)}
                className={`pressable flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left ${
                  p === active ? "border-espresso-2 bg-sand-2" : "border-line hover:bg-sand-2"
                }`}
              >
                <span className="mt-1.5">
                  <Dot place={p} />
                </span>
                <span className="min-w-0 text-xs text-ink-soft">
                  <span className="block text-sm leading-snug font-medium text-ink">{p.name}</span>
                  {CATEGORY_LABEL[p.category]}
                  <span className="mt-1 block text-ink">{distance(p)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* Fixed height on mobile; fills the row on desktop. */}
        <div className="relative h-[60vh] min-h-[360px] overflow-hidden rounded-2xl border border-line bg-sand-2 lg:h-auto lg:flex-1">
          {isClient ? (
            <Suspense fallback={<MapLoading />}>
              <LocationMap places={visible} active={active} onHover={setHoverId} onSelect={selectFromMap} />
            </Suspense>
          ) : (
            <MapLoading />
          )}
          {active && (
            // Phones already show the active place in its card above the map, so this is desktop only.
            <div className="pointer-events-none absolute bottom-8 left-3 z-10 max-w-[16rem] max-lg:hidden rounded-xl bg-sand/95 px-4 py-3 text-xs text-ink-soft shadow-lg ring-1 ring-line backdrop-blur">
              <div className="flex items-center gap-2">
                <Dot place={active} />
                {CATEGORY_LABEL[active.category]}
              </div>
              <div className="mt-0.5 text-sm leading-snug font-medium text-ink">{active.name}</div>
              <div className="mt-1">{distance(active)}</div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-soft">Distancias y tiempos aproximados en auto. Ubicación del predio aproximada.</p>

      <div className="mt-10 flex justify-center">
        <WhatsAppButton message={WA_VISIT} source="ubicacion">
          ¿Quieres conocer la zona? Escríbenos
        </WhatsAppButton>
      </div>
    </>
  );
}
