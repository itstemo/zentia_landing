import routes from "./routes.json";

// TODO: replace with the exact lot coordinates. Approximation: ~0.5 km north of Plaza La Isla on Av. Temozón.
export const ZENTIA: [number, number] = [-89.5975, 21.0605]; // [lng, lat]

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
  coords: [number, number]; // [lng, lat], geocoded with OpenStreetMap Nominatim
  /** Distance as printed in the brochure, when it lists one. */
  brochureKm?: number;
  /** Driving time and route from OSRM, computed once from the approximate lot. */
  driveMin: number;
  route: [number, number][];
}

const R = routes as unknown as { table: Record<string, { km: number; min: number }>; routes: Record<string, [number, number][]> };

const base: Omit<Place, "driveMin" | "route">[] = [
  { id: "la-isla", name: "Plaza La Isla", category: "compras", coords: [-89.5960007, 21.0568273], brochureKm: 0.5 },
  { id: "christus", name: "Hospital Christus Muguerza Faro del Mayab", category: "salud", coords: [-89.6018638, 21.0438425], brochureKm: 2.5 },
  { id: "marista", name: "Universidad Marista", category: "educacion", coords: [-89.6244877, 21.0512425], brochureKm: 2.5 },
  { id: "periferico", name: "Anillo Periférico", category: "vialidades", coords: [-89.5843666, 21.0330248], brochureKm: 2.5 },
  { id: "progreso", name: "Carretera Mérida–Progreso", category: "vialidades", coords: [-89.6323516, 21.0599804], brochureKm: 3.0 },
  { id: "city-center", name: "City Center", category: "compras", coords: [-89.6043378, 21.0378119], brochureKm: 3.0 },
  { id: "harbor", name: "The Harbor", category: "compras", coords: [-89.6302359, 21.0457212], brochureKm: 3.5 },
  { id: "anahuac", name: "Universidad Anáhuac Mayab", category: "educacion", coords: [-89.6123783, 21.1111984], brochureKm: 5.0 },
  { id: "country", name: "Yucatán Country Club", category: "recreacion", coords: [-89.6002346, 21.1197375] },
  { id: "costco", name: "Costco", category: "compras", coords: [-89.6301452, 21.0375961] },
  { id: "galerias", name: "Galerías Mérida", category: "compras", coords: [-89.6317796, 21.0394517] },
  { id: "uvm", name: "UVM Campus Mérida", category: "educacion", coords: [-89.6328203, 21.0530762] },
];

export const PLACES: Place[] = base.map((p) => ({
  ...p,
  driveMin: R.table[p.id].min,
  route: R.routes[p.id],
}));

/** Straight-line distance in km (the brochure's distances read as straight-line). */
export function straightKm(a: [number, number], b: [number, number]) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function displayKm(p: Place) {
  return p.brochureKm ?? Math.round(straightKm(ZENTIA, p.coords) * 10) / 10;
}
