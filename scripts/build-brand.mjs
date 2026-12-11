// Regenerates the tab icons and the link-preview image from the logo in assets/brand/:
//   node scripts/build-brand.mjs
// The source is a black-on-white JPG (no vector logo on the Drive yet); ink coverage becomes alpha,
// so the logo can be recolored. Swap in an SVG/PNG master when the designer sends one.
import fs from "node:fs";
import sharp from "sharp";

const SRC = "assets/brand/logo-black.jpg";
const SAND = { r: 0xeb, g: 0xe6, b: 0xdf };
const ESPRESSO = { r: 0x42, g: 0x2e, b: 0x22 };
const OUT = "public";

/** The logo (or a region of it) as a solid-color image whose alpha is the ink coverage. */
async function inked(color, region) {
  let img = sharp(SRC);
  if (region) img = img.extract(region);
  const { data, info } = await img.greyscale().raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < data.length; i++) {
    // Paper is ~#f6, ink ~#00: stretch so paper is fully transparent and ink fully opaque.
    const a = Math.max(0, Math.min(255, Math.round(((235 - data[i]) / 215) * 255)));
    px.set([color.r, color.g, color.b, a], i * 4);
  }
  return sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

// The circular emblem, top-centre of the lockup.
const EMBLEM = { left: 490, top: 0, width: 556, height: 548 };
const emblem = await inked(SAND, EMBLEM);

/** Sand emblem on an espresso tile; `round` makes a circle (tab), otherwise a square (iOS masks it). */
async function icon(size, round) {
  const pad = Math.round(size * (round ? 0.1 : 0.16));
  const art = await sharp(emblem).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const bg = round
    ? Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#422e22"/></svg>`)
    : { create: { width: size, height: size, channels: 4, background: { ...ESPRESSO, alpha: 1 } } };
  const base = Buffer.isBuffer(bg) ? sharp(bg) : sharp(bg);
  return base.composite([{ input: art, left: pad, top: pad }]).png().toBuffer();
}

fs.writeFileSync(`${OUT}/favicon-32.png`, await icon(32, true));
fs.writeFileSync(`${OUT}/icon-192.png`, await icon(192, true));
fs.writeFileSync(`${OUT}/icon-512.png`, await icon(512, true));
fs.writeFileSync(`${OUT}/apple-touch-icon.png`, await icon(180, false));
fs.rmSync(`${OUT}/favicon.ico`, { force: true });

// Link preview (WhatsApp, iMessage, social): façade render, darkened, with the full sand logo.
const W = 1200;
const H = 630;
const logo = await sharp(await inked(SAND)).resize({ width: 520 }).toBuffer();
const { height: lh } = await sharp(logo).metadata();
const shade = Buffer.from(
  `<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1c130d" stop-opacity="0.55"/><stop offset="1" stop-color="#1c130d" stop-opacity="0.75"/>
  </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`,
);
await sharp("src/assets/media/fachada-2.jpg")
  .resize(W, H, { fit: "cover", position: "attention" })
  .composite([{ input: shade }, { input: logo, left: Math.round((W - 520) / 2), top: Math.round((H - lh) / 2) }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(`${OUT}/og.jpg`);

console.log("brand assets written to", OUT);
