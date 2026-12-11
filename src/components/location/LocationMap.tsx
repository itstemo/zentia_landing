import { useEffect, useMemo, useState } from "react";
import Map, { Marker, NavigationControl, useControl } from "react-map-gl/maplibre";
import { setWorkerUrl, type Map as MapLibre } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { MapboxOverlay, type MapboxOverlayProps } from "@deck.gl/mapbox";
import { PathLayer, ScatterplotLayer } from "@deck.gl/layers";
import type { Color } from "@deck.gl/core";
import { PLACES, ZENTIA, type LngLat, type Place } from "@/data/places";
import { asset } from "@/lib/asset";
import { TEAL } from "@/lib/palette";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CATEGORY_COLOR } from "./categoryColors";

// Builds emit the worker as its own file; dev serves it raw (see maplibreWorkerInDev in astro.config.mjs).
setWorkerUrl(import.meta.env.DEV ? "/maplibre-gl-worker.mjs" : workerUrl);

const ROUTE_MS = 700;
// White casing under the teal line.
const ROUTE_STROKES: { id: string; color: Color; width: number }[] = [
  { id: "route-casing", color: [255, 255, 255, 220], width: 7 },
  { id: "route", color: TEAL, width: 4 },
];

type Bounds = [[number, number], [number, number]];

function boundsOf(points: LngLat[]): Bounds {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

// Desktop frames every place. Phones start on Zentia and its closest places, so near pins don't pile up,
// and frame each route as it is picked. A category filter frames that category's places on both.
const ALL_BOUNDS = boundsOf([ZENTIA, ...PLACES.map((p) => p.coords)]);
const NEAR_KM = 4.5;
const NEAR_BOUNDS = boundsOf([ZENTIA, ...PLACES.filter((p) => p.km <= NEAR_KM).map((p) => p.coords)]);
const PADDING = { top: 60, bottom: 60, left: 50, right: 50 };
const PHONE = "(max-width: 1023px)"; // matches Tailwind's lg breakpoint

function viewFor(places: Place[], phone: boolean): Bounds {
  if (places.length === PLACES.length) return phone ? NEAR_BOUNDS : ALL_BOUNDS;
  return boundsOf([ZENTIA, ...places.map((p) => p.coords)]);
}

/** Moves the camera when the filter changes, and on phones to the picked route (desktop hover never moves it). */
function useCamera(map: MapLibre | null, places: Place[], active: Place | null, phone: boolean) {
  const reduced = useReducedMotion();
  const route = phone ? active : null;
  useEffect(() => {
    if (!map) return;
    const bounds = route ? boundsOf([ZENTIA, ...route.route]) : viewFor(places, phone);
    map.fitBounds(bounds, { padding: PADDING, duration: reduced ? 0 : 600, maxZoom: 15 });
  }, [map, places, route, phone, reduced]);
}

type Props = {
  places: Place[];
  active: Place | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
};

function DeckOverlay(props: MapboxOverlayProps) {
  const overlay = useControl<MapboxOverlay>(() => new MapboxOverlay(props));
  overlay.setProps(props);
  return null;
}

/** Fraction 0→1 of the route drawn, animated for ROUTE_MS each time `id` changes. */
function useRouteProgress(id: string | null) {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ id, p: 1 });

  useEffect(() => {
    if (!id || reduced) return;
    const start = performance.now();
    let raf = requestAnimationFrame(function tick(t) {
      const p = Math.min(1, (t - start) / ROUTE_MS);
      setState({ id, p: 1 - (1 - p) ** 3 }); // ease-out cubic
      if (p < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [id, reduced]);

  if (reduced) return 1;
  return state.id === id ? state.p : 0;
}

/** Cumulative segment lengths, so slicing the route each frame is a lookup. */
function measure(path: LngLat[]) {
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  return cum;
}

function slice(path: LngLat[], cum: number[], p: number): LngLat[] {
  if (p >= 1) return path;
  const target = cum[cum.length - 1] * p;
  const i = cum.findIndex((d) => d > target);
  if (i < 1) return path; // float rounding can put target at the full length
  const f = (target - cum[i - 1]) / (cum[i] - cum[i - 1]);
  const [a, b] = [path[i - 1], path[i]];
  return [...path.slice(0, i), [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]];
}

export default function LocationMap({ places, active, onHover, onSelect }: Props) {
  const [map, setMap] = useState<MapLibre | null>(null);
  const [phone] = useState(() => matchMedia(PHONE).matches);
  useCamera(map, places, active, phone);
  const activeId = active?.id ?? null;
  const progress = useRouteProgress(activeId);
  const cum = useMemo(() => (active ? measure(active.route) : []), [active]);

  const pins = useMemo(
    () => [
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
        getFillColor: (d) => CATEGORY_COLOR[d.category],
        transitions: { getRadius: 160 },
        updateTriggers: { getRadius: activeId },
      }),
    ],
    [places, activeId],
  );

  const route = active
    ? ROUTE_STROKES.map(
        (s) =>
          new PathLayer<LngLat[]>({
            id: s.id,
            data: [slice(active.route, cum, progress)],
            getPath: (d) => d,
            getColor: s.color,
            getWidth: s.width,
            widthUnits: "pixels",
            capRounded: true,
            jointRounded: true,
          }),
      )
    : [];

  // Deck reports every click and hover; nothing picked means the background, which clears.
  const pick = (info: { object?: Place }) => info.object?.id ?? null;

  return (
    <Map
      mapStyle={asset("/map-style.json")}
      initialViewState={{ bounds: viewFor(places, phone), fitBoundsOptions: { padding: PADDING } }}
      onLoad={(e) => {
        // MapLibre opens the compact credits on narrow maps; start them closed, behind the ⓘ button.
        e.target.getContainer().querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show");
        setMap(e.target);
      }}
      cooperativeGestures
      locale={{
        "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + scroll para hacer zoom en el mapa",
        "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + scroll para hacer zoom en el mapa",
        "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
      }}
      attributionControl={{ compact: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <NavigationControl position="top-right" showCompass={false} />
      <DeckOverlay
        layers={[...route, ...pins]}
        getCursor={({ isHovering }) => (isHovering ? "pointer" : "")}
        onHover={(info) => onHover(pick(info))}
        onClick={(info) => onSelect(pick(info))}
      />
      {/* The marker element is the dot alone, so MapLibre centers the dot (not dot + label) on the lot. */}
      <Marker longitude={ZENTIA[0]} latitude={ZENTIA[1]}>
        <span className="zentia-pin relative block h-[18px] w-[18px] rounded-full border-[3px] border-white bg-teal shadow">
          <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded bg-sand/90 px-1.5 text-sm font-medium text-ink">
            Zentia
          </span>
        </span>
      </Marker>
    </Map>
  );
}
