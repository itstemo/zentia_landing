import type { Category } from "@/data/places";
import { ESPRESSO, type RGB } from "@/lib/palette";

export const CATEGORY_COLOR: Record<Category, RGB> = {
  compras: ESPRESSO,
  salud: [166, 84, 64], // terracotta
  educacion: [70, 104, 120], // muted blue
  vialidades: [128, 116, 102], // stone
  recreacion: [168, 132, 70], // ochre
};
