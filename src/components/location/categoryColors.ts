import type { Category } from "@/data/places";

export const CATEGORY_COLOR: Record<Category, [number, number, number]> = {
  compras: [66, 46, 34], // espresso
  salud: [166, 84, 64], // terracotta
  educacion: [70, 104, 120], // muted blue
  vialidades: [128, 116, 102], // stone
  recreacion: [168, 132, 70], // ochre
};

export const hex = ([r, g, b]: [number, number, number]) => `rgb(${r} ${g} ${b})`;
