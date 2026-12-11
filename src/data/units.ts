// Source: ZENTIA_LISTA 0.pdf (price list 0). Prices change; confirm before publishing.

export type ModelId = "ceiba" | "chaka";
export type Status = "libre" | "apartado" | "vendido";

export interface Model {
  id: ModelId;
  name: string;
  bedrooms: number;
  baths: number;
  interiorM2: number;
  terraceM2: number;
  parkingSpaces: number;
  rooms: string[];
}

export const MODELS: Record<ModelId, Model> = {
  ceiba: {
    id: "ceiba",
    name: "Ceiba",
    bedrooms: 1,
    baths: 1.5,
    interiorM2: 50,
    terraceM2: 4,
    parkingSpaces: 1,
    rooms: ["Acceso", "Cocina", "Comedor", "Sala de estar", "Recámara", "Clóset vestidor", "Baño completo", "Lavado", "Medio baño", "Terraza"],
  },
  chaka: {
    id: "chaka",
    name: "Chaká",
    bedrooms: 2,
    baths: 2,
    interiorM2: 65,
    terraceM2: 0,
    parkingSpaces: 1,
    rooms: ["Acceso", "Cocina", "Comedor", "Sala de estar", "Recámara principal", "Baño completo", "Recámara secundaria", "Baño completo", "Lavado"],
  },
};

/** Interior plus terrace, as the brochure states it ("50 + 4 m²"). */
export const totalM2 = (m: Model) => m.interiorM2 + m.terraceM2;

export interface Unit {
  number: string;
  floor: number;
  model: ModelId;
  price: number;
  status: Status;
}

// TODO: the price list gives unit 406 two baths, but it is a Ceiba (1.5). Using the model's value.
const ROWS: [string, ModelId, number, Status][] = [
  ["101", "chaka", 2640000, "libre"], ["102", "ceiba", 2280000, "libre"], ["103", "chaka", 2600000, "libre"], ["104", "ceiba", 2240000, "libre"],
  ["105", "chaka", 2600000, "libre"], ["106", "ceiba", 2240000, "libre"], ["107", "chaka", 2640000, "libre"], ["108", "ceiba", 2280000, "apartado"],
  ["201", "chaka", 2680000, "libre"], ["202", "ceiba", 2310000, "libre"], ["203", "chaka", 2880000, "vendido"], ["204", "ceiba", 2280000, "libre"],
  ["205", "chaka", 2640000, "libre"], ["206", "ceiba", 2280000, "libre"], ["207", "chaka", 2680000, "libre"], ["208", "ceiba", 2310000, "libre"],
  ["301", "chaka", 2720000, "libre"], ["302", "ceiba", 2350000, "libre"], ["303", "chaka", 2680000, "libre"], ["304", "ceiba", 2310000, "libre"],
  ["305", "chaka", 2680000, "libre"], ["306", "ceiba", 2310000, "libre"], ["307", "chaka", 2970000, "vendido"], ["308", "ceiba", 2520000, "vendido"],
  ["401", "chaka", 2760000, "libre"], ["402", "ceiba", 2380000, "apartado"], ["403", "chaka", 2720000, "libre"], ["404", "ceiba", 2350000, "libre"],
  ["405", "chaka", 2720000, "libre"], ["406", "ceiba", 2350000, "libre"], ["407", "chaka", 2760000, "libre"], ["408", "ceiba", 2380000, "apartado"],
  ["501", "chaka", 3180000, "apartado"], ["503", "chaka", 3010000, "vendido"], ["505", "chaka", 3130000, "apartado"], ["507", "chaka", 3180000, "apartado"],
];

export const UNITS: Unit[] = ROWS.map(([number, model, price, status]) => ({
  number,
  floor: Number(number[0]),
  model,
  price,
  status,
}));

export const FLOORS = [...new Set(UNITS.map((u) => u.floor))];
export const AVAILABLE = UNITS.filter((u) => u.status === "libre");
export const FROM_PRICE = Math.min(...AVAILABLE.map((u) => u.price));

export const DELIVERY = "Abril 2028";
export const DEPOSIT_MXN = 10000;
export const INSTALLMENTS = 30;

/** Payment scheme from the price list. Amounts are `pct` of the unit price. */
export const PLAN = [
  { key: "down", label: "Enganche", legend: "enganche", pct: 10, note: "a la firma" },
  { key: "monthly", label: "Mensualidades", legend: "mensualidades", pct: 10, note: `${INSTALLMENTS} pagos, meses 1–${INSTALLMENTS}` },
  { key: "month6", label: "Pago extraordinario", legend: "mes 6", pct: 5, note: "mes 6" },
  { key: "month12", label: "Pago extraordinario", legend: "mes 12", pct: 5, note: "mes 12" },
  { key: "delivery", label: "Contra entrega", legend: "contra entrega", pct: 70, note: DELIVERY },
] as const;
