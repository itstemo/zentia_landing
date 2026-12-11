// Regenerates src/data/routes.json: driving distance, time and route from the lot to each place,
// using the public OSRM demo server. Run after changing LOT or src/data/places.json:
//   node scripts/build-routes.mjs
import fs from "node:fs";

const LOT = JSON.parse(fs.readFileSync("src/data/lot.json", "utf8")); // [lng, lat]
const places = JSON.parse(fs.readFileSync("src/data/places.json", "utf8"));
const out = {};

for (const { id, coords } of places) {
  const url = `https://router.project-osrm.org/route/v1/driving/${LOT.join(",")};${coords.join(",")}?overview=simplified&geometries=geojson`;
  const { routes } = await (await fetch(url, { headers: { "User-Agent": "route-build-script" } })).json();
  const r = routes[0];
  out[id] = {
    km: Math.round(r.distance / 100) / 10,
    min: Math.round(r.duration / 60),
    // OSRM starts at the nearest road; start the drawn line at the pin itself.
    path: [LOT, ...r.geometry.coordinates.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)])],
  };
  console.log(id, out[id].km, "km", out[id].min, "min");
  await new Promise((res) => setTimeout(res, 400)); // be polite to the demo server
}

fs.writeFileSync("src/data/routes.json", JSON.stringify(out) + "\n");
