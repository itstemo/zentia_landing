import { UNITS, type Unit } from "@/data/units";

// For now returns static data; later this becomes a fetch to a Next.js API route that reads a Google Sheet.
export function getUnits(): Unit[] {
  return UNITS;
}
