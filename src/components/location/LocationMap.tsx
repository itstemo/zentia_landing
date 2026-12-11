"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Map, { NavigationControl, useControl, type MapRef } from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import { MapboxOverlay } from "@deck.gl/mapbox";
import { PathLayer, ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import type { Layer } from "@deck.gl/core";
import { ZENTIA, type Place } from "@/data/places";
import { CATEGORY_COLOR } from "./categoryColors";

const STYLE = "https://tiles.openfreemap.org/styles/positron";
// Worker is copied to /public by scripts/copy-maplibre-worker.mjs (postinstall).
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const CLAY: [number, number, number] = [42, 169, 149]; // brochure teal
const ROUTE_MS = 700;

type Props = {
  places: Place[];
  allPlaces: Place[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
  reducedMotion: boolean;
};

function DeckOverlay({ layers, onPick }: { layers: Layer[]; onPick: (id: string | null, click: boolean) => void }) {
  const overlay = useControl<MapboxOverlay>(() => new MapboxOverlay({ interleaved: false, layers }));
  overlay.setProps({
    layers,
    getCursor: ({ isHovering }: { isHovering: boolean }) => (isHovering ? "pointer" : ""),
    onHover: (info: { object?: unknown; layer?: { id: string } | null }) =>
      onPick(info.layer?.id === "pins" && info.object ? (info.object as Place).id : null, false),
    onClick: (info: { object?: unknown; layer?: { id: string } | null }) =>
      onPick(info.layer?.id === "pins" && info.object ? (info.object as Place).id : null, true),
  });
  return null;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** Return the first `p` (0..1) fraction of the polyline by length, with an interpolated end point. */
function slicePath(path: [number, number][], p: number): [number, number][] {
  if (p >= 1 || path.length < 2) return path;
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    seg.push(d);
    total += d;
  }
  let target = total * p;
  const out: [number, number][] = [path[0]];
  for (let i = 0; i < seg.length; i++) {
    if (target >= seg[i]) {
      out.push(path[i + 1]);
      target -= seg[i];
    } else {
      const f = seg[i] ? target / seg[i] : 0;
      out.push([path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f]);
      break;
    }
  }
  return out;
}

function Layers({ places, activeId, onPick, reducedMotion }: Pick<Props, "places" | "activeId" | "reducedMotion"> & { onPick: (id: string | null, click: boolean) => void }) {
  const [anim, setAnim] = useState({ phase: 0.4, progress: 1 });
  const routeStart = useRef(0);

  // restart the route animation whenever the active place changes
  useEffect(() => {
    routeStart.current = performance.now();
  }, [activeId]);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const tick = (t: number) => {
      setAnim({
        phase: (t % 2200) / 2200,
        progress: Math.min(1, Math.max(0, (t - routeStart.current) / ROUTE_MS)),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const active = places.find((p) => p.id === activeId) ?? null;
  const progress = reducedMotion ? 1 : anim.progress;
  const phase = reducedMotion ? 0.4 : anim.phase;

  const layers = useMemo<Layer[]>(() => {
    const out: Layer[] = [];
    if (active) {
      const path = slicePath(active.route, easeOutCubic(progress));
      out.push(
        new PathLayer<{ path: [number, number][] }>({
          id: "route-casing",
          data: [{ path }],
          getPath: (d) => d.path,
          getColor: [255, 255, 255, 220],
          getWidth: 7,
          widthUnits: "pixels",
          capRounded: true,
          jointRounded: true,
        }),
        new PathLayer<{ path: [number, number][] }>({
          id: "route",
          data: [{ path }],
          getPath: (d) => d.path,
          getColor: [...CLAY, 255],
          getWidth: 4,
          widthUnits: "pixels",
          capRounded: true,
          jointRounded: true,
        }),
      );
    }
    out.push(
      new ScatterplotLayer<Place>({
        id: "pins-halo",
        data: places,
        getPosition: (d) => d.coords,
        getRadius: (d) => (d.id === activeId ? 17 : 11),
        radiusUnits: "pixels",
        getFillColor: [255, 255, 255, 235],
        transitions: { getRadius: 160 },
        updateTriggers: { getRadius: activeId },
      }),
      new ScatterplotLayer<Place>({
        id: "pins",
        data: places,
        pickable: true,
        getPosition: (d) => d.coords,
        getRadius: (d) => (d.id === activeId ? 13 : 8),
        radiusUnits: "pixels",
        getFillColor: (d) => [...CATEGORY_COLOR[d.category], 255],
        transitions: { getRadius: 160 },
        updateTriggers: { getRadius: activeId },
      }),
      new ScatterplotLayer<{ p: [number, number] }>({
        id: "zentia-pulse",
        data: [{ p: ZENTIA }],
        getPosition: (d) => d.p,
        stroked: true,
        filled: false,
        radiusUnits: "pixels",
        lineWidthUnits: "pixels",
        getRadius: 14 + 30 * phase,
        getLineWidth: 2.5,
        getLineColor: [...CLAY, Math.round(200 * (1 - phase))],
        updateTriggers: { getRadius: phase, getLineColor: phase },
      }),
      new ScatterplotLayer<{ p: [number, number] }>({
        id: "zentia-ring",
        data: [{ p: ZENTIA }],
        getPosition: (d) => d.p,
        radiusUnits: "pixels",
        getRadius: 13,
        getFillColor: [255, 255, 255, 255],
      }),
      new ScatterplotLayer<{ p: [number, number] }>({
        id: "zentia-dot",
        data: [{ p: ZENTIA }],
        getPosition: (d) => d.p,
        radiusUnits: "pixels",
        getRadius: 9,
        getFillColor: [...CLAY, 255],
      }),
      new TextLayer<{ p: [number, number] }>({
        id: "zentia-label",
        data: [{ p: ZENTIA }],
        getPosition: (d) => d.p,
        getText: () => "Zentia",
        getSize: 15,
        getColor: [58, 42, 31, 255],
        getPixelOffset: [0, -28],
        fontWeight: 700,
        fontFamily: "system-ui, sans-serif",
        outlineWidth: 3,
        outlineColor: [235, 230, 223, 255],
        fontSettings: { sdf: true },
      }),
    );
    return out;
  }, [active, activeId, places, progress, phase]);

  return <DeckOverlay layers={layers} onPick={onPick} />;
}

export default function LocationMap({ places, allPlaces, activeId, onHover, onSelect, reducedMotion }: Props) {
  const mapRef = useRef<MapRef>(null);

  const bounds = useMemo(() => {
    const pts = [ZENTIA, ...allPlaces.map((p) => p.coords)];
    const lngs = pts.map((p) => p[0]);
    const lats = pts.map((p) => p[1]);
    return [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ] as [[number, number], [number, number]];
  }, [allPlaces]);

  const onPick = (id: string | null, click: boolean) => {
    if (click) onSelect(id);
    else onHover(id);
  };

  const warmStyle = () => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    try {
      for (const l of map.getStyle().layers) {
        const id = l.id.toLowerCase();
        try {
          if (l.type === "background") map.setPaintProperty(l.id, "background-color", "#efe9df");
          else if (l.type === "fill" && id.includes("water")) map.setPaintProperty(l.id, "fill-color", "#cfd8d2");
          else if (l.type === "fill" && (id.includes("park") || id.includes("landcover") || id.includes("grass") || id.includes("wood")))
            map.setPaintProperty(l.id, "fill-color", "#dde2cf");
          else if (l.type === "fill" && id.includes("landuse")) map.setPaintProperty(l.id, "fill-color", "#e7dfd0");
          else if (l.type === "symbol") map.setPaintProperty(l.id, "text-color", "#4b544f");
        } catch {
          /* skip layer */
        }
      }
    } catch {
      /* style tweak is cosmetic */
    }
  };

  return (
    <Map
      ref={mapRef}
      mapStyle={STYLE}
      initialViewState={{ bounds, fitBoundsOptions: { padding: { top: 60, bottom: 60, left: 50, right: 50 } } }}
      cooperativeGestures
      locale={{
        "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + scroll para hacer zoom en el mapa",
        "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + scroll para hacer zoom en el mapa",
        "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
      }}
      attributionControl={{ compact: true }}
      onLoad={warmStyle}
      onClick={() => onSelect(null)}
      style={{ width: "100%", height: "100%" }}
    >
      <NavigationControl position="top-right" showCompass={false} />
      <Layers places={places} activeId={activeId} onPick={onPick} reducedMotion={reducedMotion} />
    </Map>
  );
}
