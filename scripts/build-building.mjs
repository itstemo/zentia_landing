import fs from "fs";
import { parseSkp } from "openskp";
import earcut from "earcut";
import { Document, NodeIO } from "@gltf-transform/core";
// Offline only. Supply the architect's original file outside the public tree.
// See docs/TOURS.md for the source-specific crop and coordinate conventions.
if (!process.argv[2]) throw Error("Supply the source SketchUp path");
const m = parseSkp(fs.readFileSync(process.argv[2])),
  sets = new Map();
const cache = new Map();
function visit(d, A, mat) {
  // Skip dense entourage meshes, then crop to the building in source metres.
  if (d.faces.length && d.edges.length < 10000) {
    let map = new Map(),
      lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (let { x, y, z, id } of d.vertices) {
      let v = [0, 1, 2].map((i) => ((A[i] * x + A[i + 4] * y + A[i + 8] * z + A[i + 12]) * 0.0254) / A[15]);
      for (let i = 0; i < 3; i++) {
        lo[i] = Math.min(lo[i], v[i]);
        hi[i] = Math.max(hi[i], v[i]);
      }
      map.set(id, v);
    }
    if (lo[0] > 13 && hi[0] < 53 && lo[1] > 4 && hi[1] < 29 && hi[2] > -0.1 && lo[2] < 23.5) {
      if (!cache.has(d)) {
        let edges = new Map(d.edges.map((e) => [e.id, e])),
          tris = [];
        for (let f of d.faces) {
          let loops = f.loops
            .map((l) =>
              l
                .map((c) => {
                  let e = edges.get(c.edgeId);
                  return c.orientation === 1 ? e?.v1Id : e?.v2Id;
                })
                .filter((i) => map.has(i)),
            )
            .filter((l) => l.length >= 3);
          if (!loops.length) continue;
          let ids = loops.flat(),
            p = ids.map((i) => map.get(i)),
            v = loops[0].map((i) => map.get(i)),
            areas = [0, 1, 2].map((i) =>
              Math.abs(
                v.reduce((s, a, j) => {
                  let b = v[(j + 1) % v.length],
                    k = (i + 1) % 3;
                  return s + a[i] * b[k] - b[i] * a[k];
                }, 0),
              ),
            );
          // Triangulate on the dominant plane so window and door holes survive.
          let r = areas.indexOf(Math.max(...areas)),
            holes = [],
            count = 0;
          for (let l of loops) {
            if (count) holes.push(count);
            count += l.length;
          }
          let ix = earcut(
            p.flatMap((a) => [a[r], a[(r + 1) % 3]]),
            holes,
          );
          for (let i = 0; i < ix.length; i += 3)
            tris.push([ids[ix[i]], ids[ix[i + 1]], ids[ix[i + 2]], f.materialId ?? f.backMaterialId]);
        }
        cache.set(d, tris);
      }
      for (let [a, b, c, f] of cache.get(d)) {
        let [u, v, w] = [map.get(a), map.get(b), map.get(c)];
        let [x, y, z] = v.map((n, i) => n - u[i]),
          [X, Y, Z] = w.map((n, i) => n - u[i]);
        let area = Math.hypot(y * Z - z * Y, z * X - x * Z, x * Y - y * X) / 2;
        // Omit fine detail below 20 square centimetres for the orbit.
        if (area < 0.002) continue;
        let name = m.materialsById.get(f ?? mat)?.name || "Default";
        if (!sets.has(name)) sets.set(name, { pos: [], idx: [], key: new Map(), area: 0 });
        let s = sets.get(name);
        s.area += area;
        // Recenter, rotate from Z-up to Y-up, and weld by millimetre within each finish.
        for (let [x, y, z] of [u, v, w]) {
          let pt = [x - 33, z, 16.5 - y].map((n) => Math.round(n * 1000) / 1000),
            key = pt.join();
          if (!s.key.has(key)) {
            s.key.set(key, s.pos.length / 3);
            s.pos.push(...pt);
          }
          s.idx.push(s.key.get(key));
        }
      }
    }
  }
  // Compose OpenSKP’s compact column-major instance matrix with the parent.
  for (let { matrix: B, refIdx, materialId, hidden } of d.instances)
    if (!hidden)
      visit(
        m.definitions.get(refIdx),
        A.map((_, i) =>
          [0, 1, 2, 3].reduce(
            (s, r) => s + A[(i % 4) + 4 * r] * (r === 3 ? (i >= 12 ? B[12] : 0) : B[3 * Math.floor(i / 4) + r]),
            0,
          ),
        ),
        materialId ?? mat,
      );
}
visit(m.root, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const doc = new Document(),
  scene = doc.createScene(),
  buffer = doc.createBuffer();
for (let [name, { pos, idx, area }] of sets) {
  console.log(name, idx.length / 3, Math.round(area));
  let mesh = doc.createMesh(name),
    prim = doc.createPrimitive();
  prim.setAttribute("POSITION", doc.createAccessor().setType("VEC3").setBuffer(buffer).setArray(new Float32Array(pos)));
  prim.setIndices(
    doc
      .createAccessor()
      .setType("SCALAR")
      .setBuffer(buffer)
      .setArray(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx)),
  );
  mesh.addPrimitive(prim);
  scene.addChild(doc.createNode().setMesh(mesh));
}
if (!sets.size) throw Error("No geometry inside Zentia crop");
await new NodeIO().write(process.argv[3] ?? "public/models/zentia.glb", doc);
