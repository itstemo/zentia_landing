import lot from "./lot.json";
import placeList from "./places.json";
import routes from "./routes.json";

// TODO: lot.json is approximate (~0.5 km north of Plaza La Isla). Set the real pin, then run
// `node scripts/build-routes.mjs` to regenerate routes.json.
export type LngLat = [number, number];

export const ZENTIA = lot as LngLat;

export type Category = "compras" | "salud" | "educacion" | "vialidades" | "recreacion";

export const CATEGORY_LABEL: Record<Category, string> = {
  compras: "Compras",
  salud: "Salud",
  educacion: "Educación",
  vialidades: "Vialidades",
  recreacion: "Recreación",
};

export interface Place {
  id: string;
  name: string;
  category: Category;
  /** [lng, lat], geocoded with OpenStreetMap Nominatim. */
  coords: LngLat;
  /** Driving distance, time and route from the lot (OSRM). */
  km: number;
  min: number;
  route: LngLat[];
}

type Route = { km: number; min: number; path: number[][] };
const ROUTES = routes as Record<string, Route>;

export const PLACES: Place[] = placeList
  .map((p) => {
    const r = ROUTES[p.id];
    return { ...p, category: p.category as Category, coords: p.coords as LngLat, km: r.km, min: r.min, route: r.path as LngLat[] };
  })
  .sort((a, b) => a.km - b.km);
