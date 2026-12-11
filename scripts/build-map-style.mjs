// Writes public/map-style.json: the OpenFreeMap Positron style recolored to the brochure's warm palette.
// Baked at build time so the map never flashes the cool default colors. Run: node scripts/build-map-style.mjs
import fs from "node:fs";

const style = await (await fetch("https://tiles.openfreemap.org/styles/positron")).json();

const tint = (l) => {
  const id = l.id.toLowerCase();
  if (l.type === "background") return ["background-color", "#efe9df"];
  if (l.type === "fill" && id.includes("water")) return ["fill-color", "#cfd8d2"];
  if (l.type === "fill" && /park|landcover|grass|wood/.test(id)) return ["fill-color", "#dde2cf"];
  if (l.type === "fill" && id.includes("landuse")) return ["fill-color", "#e7dfd0"];
  if (l.type === "symbol") return ["text-color", "#4b544f"];
};

for (const l of style.layers) {
  const t = tint(l);
  if (t) l.paint = { ...l.paint, [t[0]]: t[1] };
}

fs.writeFileSync("public/map-style.json", JSON.stringify(style));
