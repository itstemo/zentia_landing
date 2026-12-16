# Zentia Temozón Norte: landing page plan (living doc)

> **For future agent sessions:** read this file first. Update the **Status** table and the **Log** at the end of every session, and link the PR you opened. This file is the source of truth for the plan.

A one-page scrolling site for Zentia that turns the brochure and renders into five interactive sections, each ending in a WhatsApp call to action. Sections 1, 2 and 5 work with what we have today. Section 3 animates the five original amenity renders. The hero previews the orbit. Section 4 uses model-specific render transitions.

## Project facts

| Fact | Value |
| --- | --- |
| Project | Zentia, Temozón Norte, Av. Temozón 39466, Mérida, Yucatán |
| Developer | Desarrolladora Vertical HA (Grupo DVHA, S. de R.L. de C.V.) |
| Units | 36 on 5 floors |
| Ceiba | 1 bedroom, 1.5 baths, 50 m² interior + 4 m² terrace, 1 parking |
| Chaká | 2 bedrooms, 2 baths, 65 m² interior, 1 parking |
| Prices | $2.24M to $3.18M MXN (price list 0) |
| Payment plan | 10% down, 10% over 30 monthly payments, 5% month 6, 5% month 12, 70% at delivery |
| Deposit | $10,000 MXN, refundable, holds the unit 7 days |
| Delivery | April 2028 per price list (the brochure says November 2027, see open questions) |
| Status (list 0) | 26 available, 6 reserved, 4 sold |

Source files (Google Drive, shared folder `1y978EQpoXWXt9Gugz4uqLt-mktK8ZnN6`): `Brochure/1. Brochure/Zentia Brochure.pdf`, `Precios/ZENTIA_LISTA 0.pdf`, `Renders/{Exteriores, Amenidades, Departamento 1 Recámara, Departamento 2 Recamaras}`, brochure page PNGs in `Zentia Brochure Folder/JPGs`.

## Brand

Taken from the brochure (`Document fonts/AdobeFnt24.lst` and pages 3, 10, 16).

| Element | Brochure | On the site now |
| --- | --- | --- |
| Heading font | AQRADA (personal-use license) | Cormorant 500, uppercase (`font-display`, `title-caps`) |
| Body font | Avenir LT Pro (Light, Book, Black) | Figtree |
| Serif | Minion Pro | not used yet |
| Espresso brown | #422e22 | `espresso` (buttons, dark surfaces) |
| Brown text | #3a2a1f | `ink` |
| Cream | #ebe6df | `sand` (page) |
| Beige | #cdbfae | `beige` |
| Teal accent | #2aa995 (the "Z" pin, map frame) | `teal` (map route, Zentia marker) |

Tokens live in `@theme` in `src/app/globals.css`; the few colors JS needs (deck.gl, theme-color) are mirrored in `src/lib/palette.ts`. Layout utilities there: `container-page`, `title-caps`, `eyebrow`.

## Sections

| # | Section | Built now | Visual slot (placeholder until produced) | Later (drone + 3D) |
| --- | --- | --- | --- | --- |
| 1 | Hero / overview | Text left: pitch, 4 key facts, amenities, WhatsApp + "Ver precios" | Scroll from the aerial to the street facade | Drone approach with the building tracked in |
| 2 | Ubicación | MapLibre + deck.gl map, 12 places, category filters, list, hover/tap draws the drive route and shows km + minutes | (the map is the visual) | Mapbox satellite if needed |
| 3 | Amenidades | 5 full-width renders with overlaid captions | Scroll or use the five segment buttons | 360° tour from the building model |
| 4 | Departamentos | Ceiba/Chaká switch, cutaway to living room with specs; availability list with WhatsApp per unit | Scroll video, interactive floor plans and linked AI panoramas | Real fly-through, 360° rooms |
| 5 | Precios | 36-unit table, filters, expanding payment plan per unit, WhatsApp per unit | none | data from a Google Sheet |

## Code map

See [Architecture](ARCHITECTURE.md) for the current rendering, data, media and deployment paths.

Astro 7, static output (`dist/`). Sections are rendered to HTML at build time; only four parts hydrate as React islands (`client:visible`): `LocationExplorer`, `AmenityTour`, `ApartmentTour` and `PriceTable`. React components used without a `client:` directive ship no JS. The Next.js version is kept on the `nextjs-reference` branch.

- `src/pages/index.astro`: section order. `src/components/Nav.astro`: fixed nav with section links and the current-section underline; its height is `--nav-h` in global.css. Sections use the `section-y` utility for vertical spacing. `src/layouts/Layout.astro`: head, fonts (Astro fonts API, self-hosted), and the page-wide WhatsApp click listener.
- `src/components/sections/*.astro`: one per section; they load images and pass data to islands.
- `src/data/units.ts`: models, the 36 units, derived `AVAILABLE` / `FROM_PRICE` / `FLOORS`, `totalM2()` (interior + terrace) and the payment `PLAN`. Every section reads from here.
- `src/data/lot.json`, `places.json`, `routes.json`: lot pin, map places, and driving km/min/route per place. Regenerate routes with `node scripts/build-routes.mjs` after changing the lot or places.
- `public/map-style.json`: OpenFreeMap Positron recolored warm, baked by `node scripts/build-map-style.mjs`.
- `src/lib/whatsapp.ts`: `waLink()` and the message templates (`WA_GENERAL`, `WA_VISIT`, `unitMessage()`). Links carry `data-wa="<source>"`; `Layout.astro` turns clicks into `zentia:whatsapp` events (wire to analytics).
- `src/components/ui/`: `WhatsApp` (link, button, icon), `ToggleGroup` (all filters and the model switch), `SectionHeader` (caps title plus an optional italic `accent` line), `Stat`, `VisualSlot`, `SplitScroll`.
- `src/lib/media.ts` + `src/components/media/`: every visual slot takes a `Media` (`image` or `video` today) and renders through `MediaView`; `VisualSlot` (scroll-tour panels) wraps it with the "visual pendiente" placeholder. `ScrollScene.astro` pins a stage while you scroll through its `length` and exposes progress as the CSS view timeline `--scene`; the hero uses it. `ImageBreak.astro` is the full-width render between sections.
- **Where the 3D work plugs in:** See the [December 14 proposal](TOURS.md) for the hero orbit, two cutaway approaches and planned linked panoramas. Keep the delivery image before Precios.
- `AmenityTour` tracks the nearest step and scales each amenity image with scroll. The active render uses `src/components/media/amenity.ts` and `amenity.frag`. Masks use 560 × 315 reference coordinates. Recalibrate them if a source image changes.
- `src/assets/media/*.jpg`: renders (2400 px masters). `src/lib/images.ts` emits each as WebP at 640/1024/1600/2400 px at build time; `responsiveImage()` returns it as `Media`. Drive files over 10 MB can't be pulled through the connector.
- `src/components/location/*`: map (react-map-gl/maplibre + deck.gl `MapboxOverlay` for pins and the route; the Zentia pin is a MapLibre `Marker` pulsed in CSS). It only animates for 700 ms while a route draws. The MapLibre worker is bundled as its own file in builds; in dev a small middleware in `astro.config.mjs` serves it raw.
- `src/components/prices/*`: table, payment plan. When prices move to a Google Sheet, load it in `src/data/units.ts` so every section updates together.
- `.github/workflows/pages.yml`: builds with `BASE_PATH=/zentia_landing` and deploys `dist/` to GitHub Pages on push to `main`.

Run: `npm install && npm run dev` (port 3000). Check: `npm run check`. Build: `npm run build`.

## Status

| Item | Status | PR |
| --- | --- | --- |
| Repo, scaffold (Next.js 16, then migrated to Astro 7), Tailwind v4 | Done | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Brochure palette and font stand-ins | Done | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Section 1 hero (text + visual slot) | Recut exterior with a slower finish | [#15](https://github.com/itstemo/zentia_landing/pull/15), [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Section 2 map with animated routes | Done | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Section 3 amenities | Five full-width renders with direct navigation, reduced motion and image fallback | [#16](https://github.com/itstemo/zentia_landing/pull/16), [#14](https://github.com/itstemo/zentia_landing/pull/14) |
| Section 4 apartment scroll + availability list | Draggable landing, progressive 8K tour and compact availability. Unit-specific downloads still unavailable. | [#17](https://github.com/itstemo/zentia_landing/pull/17), [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Section 5 prices + payment plan | Currency and price-change notice simplified | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Real renders in `src/assets/media` (hero, alberca, terraza social, cowork, acceso, aerial, façade, Chaká cutaway, both living rooms) | Done | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| Parking render and amenities | Original parking render added. Rooftop and grills are included in Terraza social, gym in Servicios. | [#13](https://github.com/itstemo/zentia_landing/pull/13) |
| AI shots round 1 (H1, A1–A8, F1–F5, P1) | To do | |
| Scroll-scrubbed image sequence player in `SplitScroll` | To do | |
| Prices from Google Sheet via API route | To do | |
| Floor plan PDFs for download | Blocked: `Planos` folder empty | |
| Analytics for WhatsApp clicks | To do | |
| Real WhatsApp number (`NEXT_PUBLIC_WHATSAPP_NUMBER`) | Blocked: number needed | |
| Exact lot coordinates (`src/data/lot.json`) | Done | [#8](https://github.com/itstemo/zentia_landing/pull/8) |
| Tab icon and link preview (logo) | Done; regenerate with `node scripts/build-brand.mjs` | [#8](https://github.com/itstemo/zentia_landing/pull/8) |
| GitHub Pages config and workflow (`itstemo.com/zentia_landing`) | Live at https://itstemo.com/zentia_landing/ (deploys on every push to `main`) | [#1](https://github.com/itstemo/zentia_landing/pull/1) |
| [Building orbit and apartment tours](TOURS.md) | Both models use 8K with 4K fallbacks. Chaká has live fans, foliage and AC vents in both bedrooms and both lounge angles. | [#12](https://github.com/itstemo/zentia_landing/pull/12), [#13](https://github.com/itstemo/zentia_landing/pull/13) |
| [Architecture reference](ARCHITECTURE.md) | Documents the static build, browser runtime, data sources, media and deployment. | [#18](https://github.com/itstemo/zentia_landing/pull/18) |

## AI media plan

Tools: **Nano Banana** (image prep: upscale, clean brochure pages, extra angles, in-between frames, 360° tests), **Runway API** (batch first/last-frame video across Veo, Kling, Seedance, Gen-4.5), **Higgsfield** (camera presets for hero shots; Property Studio floor plan → narrated tour, ~1,500–2,000 credits each).

Rules: every clip starts and ends on a real render; 1080p+, 24–30 fps, no audio, steady camera; the general illustration disclaimer stays in the footer; floor plans and specs are never AI-made. Output to Drive `Generado/<shot>/<tool>-<model>-v1.mp4` with a scorecard (fidelity, motion, artifacts, scroll-friendliness, cost).

| Shot | Section | What | Source |
| --- | --- | --- | --- |
| H1 | 1 | Looping push-in on the aerial view | Vista Aerea CC.png |
| A1–A8 | 3 | One clip per amenity + transitions | Terraza.png, brochure pages, extra angles |
| F1 | 4 | Map → aerial render hand-off | Map flight + Vista Aerea |
| F2 | 4 | Aerial → façade | Vista Aerea → Fachada 2 |
| F3 | 4 | Façade → cutaway (per model) | Fachada → ISO 1 / ISO 2 |
| F4 | 4 | Cutaway → living room (per model) | ISO → SALA |
| F5 | 4 | Walk through rooms | SALA → cocina → recámara → baño; Higgsfield Property Studio |
| P1 | 4 | 360° living room | SALA |

## Incoming assets

| Asset | Unlocks | Delivery format |
| --- | --- | --- |
| Raw drone video | Real approach over the lot; building tracked into the shot | Original files, 4K, log profile if used, flight logs/GPS, shoot date |
| Building 3D model | 360° amenity tour, accurate fly-through, 3D building in browser | Native file + FBX/GLB with textures |
| Apartment 3D models | 360° rooms, dollhouse view, final cutaway → interior move | Same, one per model |

## Open questions

- [ ] WhatsApp number for leads.
- [ ] Unit count per model: brochure 12 Ceiba / 24 Chaká vs price list 16 / 20 (site uses the price list).
- [ ] Delivery date: brochure "Noviembre 2027" vs price list "Abril 2028" (site uses April 2028).
- [ ] Which renders belong to which model (the two Drive folders look swapped).
- [ ] Floor plan PDFs (`Planos` is empty).
- [ ] Unit 406 shows 2 baths in the price list; treated as Ceiba 1.5.
- [ ] Exact lot coordinates; map uses an approximation ~0.5 km north of La Isla.
- [ ] Distances: the site shows driving km from OSRM, which differ from the brochure's figures (e.g. Periférico: brochure 2.5 km, driving 7.5 km). Confirm the developer is fine with that, or show the brochure figures labeled as straight-line.
- [ ] Parking m² from the price list (Ceiba 12.5, Chaká 10.5) is no longer shown; "m² totales" is interior + terrace, as in the brochure.
- [ ] Logo files (the circular "Z" emblem and ZENTIA wordmark) as SVG.
- [ ] Web licenses for AQRADA and Avenir, or keep the stand-ins.
- [ ] Show or hide sold units (currently shown, greyed).
- [ ] Accounts: Gemini API, Runway API, Higgsfield, Mapbox only if satellite is needed.
- [ ] Legal review of price and payment wording (NOM-247-SE-2021).

## Log

- **2026-12-16** · [#18](https://github.com/itstemo/zentia_landing/pull/18) · Added a reference for the current Astro, React, data, media and GitHub Pages architecture.

- **2026-12-15** · [#17](https://github.com/itstemo/zentia_landing/pull/17) · Removed tour pause controls and carried the decoded panorama, camera and animation phase from the landing into both tours. Tightened mobile spacing and fixed contact overlap. The local Nano Banana comparison in `assets/source/tour-comparison/comparison.html` uses matched angles. Retained the live textures.

- **2026-12-14** · [#16](https://github.com/itstemo/zentia_landing/pull/16) · Removed repeated render labels and the amenities pause button. Kept the general disclaimer in the footer and retained room controls and reduced motion.

- **2026-12-14** · [#14](https://github.com/itstemo/zentia_landing/pull/14) · Replaced the amenities split layout with a full-width sticky gallery, shorter scroll intervals and selectable progress segments. Verified all five views at 320, 390 and 1200 px.

- **2026-12-14** · [#14](https://github.com/itstemo/zentia_landing/pull/14) · Added scroll zoom, ripples, foliage and lighting to five amenities. Tested desktop, mobile, reduced motion, pause, disabled WebGL and offscreen suspension.

- **2026-12-14** · [#13](https://github.com/itstemo/zentia_landing/pull/13) · Corrected Chaká’s entry to the right-hand living and dining space. Removed the leftward camera tracking and corrected the still fallback.

- **2026-12-14** · [#13](https://github.com/itstemo/zentia_landing/pull/13) · Added the reverse lounge animation in Cocina and multiple moving leaf clusters. Verified motion and pause in Sala, Cocina and both bedrooms.

- **2026-12-14** · [#13](https://github.com/itstemo/zentia_landing/pull/13) · Removed the internal price sheet label from the public pricing note.

- **2026-12-14** · [#13](https://github.com/itstemo/zentia_landing/pull/13) · Replaced the parking placeholder with the brochure render, grouped amenities without separate images and sized headings to the text column.

- **2026-12-14** · [#13](https://github.com/itstemo/zentia_landing/pull/13) · Upgraded all six Chaká stops to 8K with 4K fallbacks. Verified both texture sizes and room links. Rebuilt the reverse kitchen view from the plan and render references. Both scroll scenes now end on the opening panorama. Regenerated Chaká’s flight from the studio cutaway to the living-room camera, without a terrace.

- **2026-12-14** · [#12](https://github.com/itstemo/zentia_landing/pull/12) merged. The GitHub Pages deployment succeeded for the exterior, fly-ins, room transitions and Ceiba 8K pilot.

- **2026-12-14** · Kept zoom and tilt across room changes in both tours. The outgoing panorama stays visible until the next room loads, then dissolves over half a second. Verified delayed loading, zoomed navigation, rapid selection and reduced motion. Local only.

- **2026-12-14** · Generated four Ceiba panoramas with Nano Banana 3. Each room loads an 8K or 4K WebP. Both tours start and reset at maximum field of view. Removed the original-render toggle, zoom-out button and transition caption. Local only.

- **2026-12-14** · Increased apartment render quality and added 2× GPU texture reconstruction for the six panoramas. Added animated fans, vents and foliage to furnished views, pause controls and reduced-motion support. See [tour notes](TOURS.md). Local only, no PR.

- **2026-12-14** · Connected both apartment fly-ins to interactive plans and six illustrative AI panoramas with original renders available. Four Ceiba stops and six Chaká stops. Shared bedroom and bathroom references, limited Chaká kitchen. Local preview only. No PR.

- **2026-12-14** · [#15](https://github.com/itstemo/zentia_landing/pull/15) · Re-encoded exterior frames 0–187 to exclude the disappearing white sedan. Verified forward and reverse seeking and reduced motion.
- **2026-12-14** · Replaced the three 720p tests with five-second 1080p clips at 48 fps. Verified scrolling in both directions, model switching, gallery navigation, reduced motion and failed video requests in Chromium. Local only. See [encoding notes](FLIGHT-TEST.md).

- **2026-12-14** · Generated one Ceiba clip via Gemini Omni 1.2 Flash. Integrated 120 silent frames with scroll seeking, verified forward and reverse desktop and mobile. Chaká still uses the render transition. Local only.

- **2026-12-14** · Separated the hero orbit from the apartment fly-ins. Replaced the apartment mesh with studio renders. [Test frames and production brief](FLIGHT-TEST.md). Local preview only.

- **2026-12-14** · Three.js scroll preview in Departamentos, local GLB from SketchUp, Ceiba cutaway added and reduced-motion stills retained. See [tour notes](TOURS.md). Local only, no deployment or PR.

- **2026-12-14** · [Tour production proposal](TOURS.md) and asset review. Inspected all five floor projections and unused component assemblies. Neither furnished apartment is complete in the supplied SketchUp model. Local documentation only, no PR.

- **2026-12-11** · Production bug: Lightning CSS (Tailwind's build step) folded every `animation` + `animation-timeline` pair into one shorthand that Chrome rejects, so on the live site none of the scroll animations ran (hero zoom and copy fade, image-break zoom, text reveals, nav background, FAB reveal). Dev was fine, since it isn't minified. Rules are now written as longhands; verified on an `astro preview` build. Check scroll effects on a production build from now on. PR: [#11](https://github.com/itstemo/zentia_landing/pull/11)
- **2026-12-11** · Review with Google's `gemini-frontend-design` skill (installed in user skills). Fixed: mobile WhatsApp button hidden over the hero (it covered "Ver precios"; fades in past the hero via a scroll timeline); "Imagen ilustrativa", filter labels, stat labels and table headers in sentence case at 13px (nothing smaller on the page); section eyebrows, hero and image-break kickers, and the `01 / 04` counters removed; hero stat strip and amenity tags replaced by one wrapping line of facts; body type on three steps (13/14/18px, `--text-xs` is 13px), h3s on 30/48px. Not done (own PR): transparent nav over the hero, connected location filter. Kept against the skill: brochure palette and serif pairing, italic accent lines, brochure copy. PR: [#10](https://github.com/itstemo/zentia_landing/pull/10)
- **2026-12-11** · Map pin fix: the marker centered the label and dot together, drawing the dot ~12 px south of the lot, so routes seemed to start above it. The marker is now the dot alone (label positioned over it), and every route path starts at the pin before OSRM's snapped road point. PR: [#9](https://github.com/itstemo/zentia_landing/pull/9)
- **2026-12-11** · Real lot location from the owner's map (21.06874, -89.60404, northwest of the Temozón Norte junction); routes regenerated, "ubicación aproximada" note removed. Brand icons (tab, iPhone home screen) and a 1200×630 link preview for WhatsApp/iMessage/social, generated by `scripts/build-brand.mjs` from `assets/brand/logo-black.jpg` (a JPG; swap in a vector master when the designer sends one). PR: [#8](https://github.com/itstemo/zentia_landing/pull/8)
- **2026-12-11** · Design-engineering review (Emil Kowalski's guidelines): press feedback on every pill and card (`pressable` utility), stronger `ease-out` / `ease-in-out` tokens in `@theme`, tapped place cards can be deselected on phones (hover preview is mouse-only), reduced motion keeps fades and drops movement instead of killing every transition, balanced headings, smooth anchor scrolling, hover gated to real pointers, shorter accordion and crossfade timings, footer clears the WhatsApp button. PR: [#7](https://github.com/itstemo/zentia_landing/pull/7)
- **2026-12-11** · From the Behagen portfolio review: full-screen hero pinned in a `ScrollScene` (image pushes in, copy lifts away), two full-width image breaks (terraza social; façade with the delivery date), italic accent line under section titles (Cormorant italic). New shared `Media` type and `MediaView` renderer so video, frame sequences and the 3D tour drop into any slot. PR: [#6](https://github.com/itstemo/zentia_landing/pull/6)
- **2026-12-10** · One vertical rhythm for every section (`section-y` utility, 3.5rem on phones, 6rem on desktop); phone steps no longer pad to 75vh. Nav shows the section links on phones too (second row), with the current section underlined. `Nav` is now `Nav.astro`. PR: [#5](https://github.com/itstemo/zentia_landing/pull/5)
- **2026-12-10** · Map refits to the picked category (phones and desktop); "Todos" goes back to the start view. PR: [#4](https://github.com/itstemo/zentia_landing/pull/4)
- **2026-12-10** · Mobile map fixes: phones start zoomed on Zentia and nearby places and frame each route when picked; the info card is desktop-only and sits above the route; map credits start collapsed; fixed a rare crash when a route finished drawing. WhatsApp number set via the `WHATSAPP_NUMBER` repo variable.
- **2026-12-10** · Repo made public, PR #1 merged, site live at https://itstemo.com/zentia_landing/. CI moved to Node 26 LTS (`.nvmrc`) and the latest Pages actions.
- **2026-12-10** · Migrated from Next.js to Astro 7 (static, React islands); the Next.js version stays on the `nextjs-reference` branch. Same markup and look, checked side by side at 1280×800 and 375×812. Island JS on load went from 188 KB to about 75 KB gzipped, and renders are now WebP at 640–2400 px (a phone downloads 40–70 KB per render instead of about 600 KB). Added GitHub Pages workflow; the static build was tested under `/zentia_landing/`. PR: [#1](https://github.com/itstemo/zentia_landing/pull/1)
- **2026-12-10** · Cleanup after an adversarial review: removed GSAP, Lenis and @deck.gl/react; shared `ToggleGroup`, `WhatsAppButton`, `SectionHeader`, `Stat`, `container-page`; one source for units, payment plan and WhatsApp messages; tokens renamed (espresso, teal); map stops re-rendering every frame, style baked to `public/map-style.json`, routes reproducible by script. Fixed: map blank on mobile (0 px height), stray class `}` in nav, Location misaligned, m² totals inconsistent, fake tab semantics. Checked in the browser at 1280×800 and 375×812. PR: [#1](https://github.com/itstemo/zentia_landing/pull/1)
- **2026-12-10** · Added 8 renders from Drive to the hero, amenities and apartment slots; checked in the browser. PR: [#1](https://github.com/itstemo/zentia_landing/pull/1)
- **2026-12-10** · Repo created, scaffold and all five sections built with placeholders; map and prices tested in the browser (desktop 1280×800 and mobile 375×812). PR: [#1](https://github.com/itstemo/zentia_landing/pull/1)
