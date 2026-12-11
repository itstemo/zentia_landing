"use client";

import { useId, useMemo, useState } from "react";
import { MODELS, totalM2, type ModelId, type Status, type Unit } from "@/data/units";
import { money } from "@/lib/format";
import PaymentPlan from "./PaymentPlan";

const STATUS: Record<Status, { label: string; cls: string }> = {
  libre: { label: "Disponible", cls: "bg-green/12 text-green" },
  apartado: { label: "Apartado", cls: "bg-clay/15 text-clay" },
  vendido: { label: "Vendido", cls: "bg-ink/8 text-ink-soft" },
};

const COLS = "md:grid-cols-[0.8fr_0.6fr_0.9fr_0.9fr_0.7fr_1fr_1fr_1fr_1.3fr_1.1fr_1.5rem]";

function Pill({ status }: { status: Status }) {
  const s = STATUS[status];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`h-3 w-3 text-ink-soft transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2 4.5l4 4 4-4" />
    </svg>
  );
}

function FilterGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <span className="eyebrow">{label}</span>
      <div className="flex overflow-hidden rounded-full border border-line">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`px-3 py-1.5 text-sm transition-colors ${
              value === o.value ? "bg-green text-sand" : "text-ink-soft hover:bg-sand-2"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PriceTable({ units }: { units: Unit[] }) {
  const uid = useId();
  const [model, setModel] = useState<ModelId | "todos">("todos");
  const [floor, setFloor] = useState<string>("todos");
  const [showSold, setShowSold] = useState(true);
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      units.filter(
        (u) =>
          (model === "todos" || u.model === model) &&
          (floor === "todos" || u.floor === Number(floor)) &&
          (showSold || u.status !== "vendido"),
      ),
    [units, model, floor, showSold],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <FilterGroup
          label="Modelo"
          value={model}
          onChange={setModel}
          options={[
            { value: "todos", label: "Todos" },
            { value: "ceiba", label: "Ceiba" },
            { value: "chaka", label: "Chaká" },
          ]}
        />
        <FilterGroup
          label="Nivel"
          value={floor}
          onChange={setFloor}
          options={["todos", "1", "2", "3", "4", "5"].map((v) => ({ value: v, label: v === "todos" ? "Todos" : v }))}
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={showSold}
            onChange={(e) => setShowSold(e.target.checked)}
            className="h-4 w-4 accent-green"
          />
          Mostrar vendidos
        </label>
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft" aria-label="Leyenda de estatus">
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <li key={s} className="flex items-center gap-2">
            <Pill status={s} />
          </li>
        ))}
      </ul>

      <div className="mt-6 border-t border-line">
        <div className={`hidden gap-3 border-b border-line px-6 py-3 md:grid ${COLS}`}>
          {["Depto", "Nivel", "Modelo", "Recámaras", "Baños", "m² interiores", "m² terraza", "m² totales", "Precio", "Estatus", ""].map(
            (h, i) => (
              <span key={i} className={`eyebrow !tracking-[0.12em] ${i === 8 ? "text-right" : ""}`}>
                {h}
              </span>
            ),
          )}
        </div>

        {rows.length === 0 && <p className="py-10 text-center text-ink-soft">No hay departamentos con estos filtros.</p>}

        {rows.map((u) => {
          const m = MODELS[u.model];
          const sold = u.status === "vendido";
          const isOpen = open === u.number && !sold;
          const panelId = `${uid}-panel-${u.number}`;
          const btnId = `${uid}-btn-${u.number}`;
          const total = totalM2(m);
          const fmt = (n: number) => n.toLocaleString("es-MX");
          return (
            <div key={u.number} className={`border-b border-line ${sold ? "opacity-55" : ""} ${isOpen ? "bg-sand-2/50" : ""}`}>
              <button
                type="button"
                id={btnId}
                disabled={sold}
                aria-expanded={sold ? undefined : isOpen}
                aria-controls={sold ? undefined : panelId}
                onClick={() => setOpen(isOpen ? null : u.number)}
                className={`block w-full text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green ${
                  sold ? "cursor-default" : "cursor-pointer hover:bg-sand-2"
                }`}
              >
                {/* Desktop */}
                <span className={`hidden items-center gap-3 px-6 py-4 text-sm md:grid ${COLS}`}>
                  <span className="font-display text-lg">{u.number}</span>
                  <span>{u.floor}</span>
                  <span>{m.name}</span>
                  <span>{m.bedrooms}</span>
                  <span>{m.baths}</span>
                  <span className="tabular-nums">{fmt(m.interiorM2)}</span>
                  <span className="tabular-nums">{m.terraceM2 ? fmt(m.terraceM2) : "—"}</span>
                  <span className="tabular-nums">{fmt(total)}</span>
                  <span className="text-right tabular-nums">{money(u.price)}</span>
                  <span>
                    <Pill status={u.status} />
                  </span>
                  <span>{!sold && <Chevron open={isOpen} />}</span>
                </span>
                {/* Mobile */}
                <span className="flex items-center gap-3 px-4 py-4 md:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg leading-tight">
                      {u.number} <span className="font-sans text-sm text-ink-soft">· {m.name}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-soft tabular-nums">
                      {fmt(m.interiorM2)} m² int. · {fmt(total)} m² totales
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-sm tabular-nums">{money(u.price)}</span>
                    <Pill status={u.status} />
                  </span>
                  <span className="w-3">{!sold && <Chevron open={isOpen} />}</span>
                </span>
              </button>

              {!sold && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <PaymentPlan unit={u} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
