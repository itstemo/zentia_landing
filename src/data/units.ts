// Source: ZENTIA_LISTA 0.pdf (price list 0). Prices change; confirm before publishing.
// TODO: unit 406 is listed with 2 baths in the price list but is a Ceiba (1.5). Using 1.5.

export type ModelId = "ceiba" | "chaka";
export type Status = "libre" | "apartado" | "vendido";

export interface Model {
  id: ModelId;
  name: string;
  bedrooms: number;
  baths: number;
  interiorM2: number;
  terraceM2: number;
  parkingM2: number;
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
    parkingM2: 12.5,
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
    parkingM2: 10.5,
    parkingSpaces: 1,
    rooms: ["Acceso", "Cocina", "Comedor", "Sala de estar", "Recámara principal", "Baño completo", "Recámara secundaria", "Baño completo", "Lavado"],
  },
};

export interface Unit {
  number: string;
  floor: number;
  model: ModelId;
  price: number;
  status: Status;
}

const C = "chaka" as const;
const E = "ceiba" as const;
const L = "libre" as const;
const A = "apartado" as const;
const V = "vendido" as const;

export const UNITS: Unit[] = [
  ["101", C, 2640000, L], ["102", E, 2280000, L], ["103", C, 2600000, L], ["104", E, 2240000, L],
  ["105", C, 2600000, L], ["106", E, 2240000, L], ["107", C, 2640000, L], ["108", E, 2280000, A],
  ["201", C, 2680000, L], ["202", E, 2310000, L], ["203", C, 2880000, V], ["204", E, 2280000, L],
  ["205", C, 2640000, L], ["206", E, 2280000, L], ["207", C, 2680000, L], ["208", E, 2310000, L],
  ["301", C, 2720000, L], ["302", E, 2350000, L], ["303", C, 2680000, L], ["304", E, 2310000, L],
  ["305", C, 2680000, L], ["306", E, 2310000, L], ["307", C, 2970000, V], ["308", E, 2520000, V],
  ["401", C, 2760000, L], ["402", E, 2380000, A], ["403", C, 2720000, L], ["404", E, 2350000, L],
  ["405", C, 2720000, L], ["406", E, 2350000, L], ["407", C, 2760000, L], ["408", E, 2380000, A],
  ["501", C, 3180000, A], ["503", C, 3010000, V], ["505", C, 3130000, A], ["507", C, 3180000, A],
].map(([number, model, price, status]) => ({
  number: number as string,
  floor: Number((number as string)[0]),
  model: model as ModelId,
  price: price as number,
  status: status as Status,
}));

export const DELIVERY = "Abril 2028";
export const DEPOSIT_MXN = 10000;

/** Payment scheme from the price list: 10% down, 10% in 30 monthly payments, 5% month 6, 5% month 12, 70% at delivery. */
export function paymentPlan(price: number) {
  return {
    down: price * 0.1,
    monthlyTotal: price * 0.1,
    monthly: (price * 0.1) / 30,
    months: 30,
    month6: price * 0.05,
    month12: price * 0.05,
    delivery: price * 0.7,
  };
}

export function totalM2(m: Model) {
  return m.interiorM2 + m.terraceM2 + m.parkingM2;
}
