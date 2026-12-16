# Zentia landing page architecture

Zentia is a Spanish-language, single-page site for the Temozón Norte apartment development in Mérida. Astro 7 builds it as static HTML, CSS, JavaScript and media. GitHub Pages serves the output. The deployed site has no application server, database or API routes. React handles the four interactive sections, Tailwind CSS v4 provides styling, and Three.js and MapLibre power the media viewers and map.

## Page and browser runtime

[`src/pages/index.astro`](../src/pages/index.astro) is the route. It assembles the hero, location, amenities, apartments and pricing in that order, with two full-width image breaks. It also mounts the fixed navigation, footer and mobile WhatsApp button. [`Layout.astro`](../src/layouts/Layout.astro) sets the page language, canonical URL, link-preview metadata, fonts and global styles.

Astro renders the initial HTML at build time, including the initial markup of the four React islands. Each island uses `client:visible` to defer hydration until it approaches the viewport. The hero, navigation and WhatsApp click listener use Astro scripts. React components rendered outside an island without a `client:*` directive contribute HTML without hydrating.

| Section | Entry point | Browser behavior |
| --- | --- | --- |
| Hero | [`Hero.astro`](../src/components/sections/Hero.astro) | A sticky scroll scene seeks through the exterior MP4. The aerial still is visible before the video is ready and serves as the fallback for reduced motion or media failure. |
| Location | [`LocationExplorer.tsx`](../src/components/location/LocationExplorer.tsx) | The island owns category filters and hovered or selected places. It lazy-loads the browser-only map and sends it the visible places and active route. |
| Amenities | [`AmenityTour.tsx`](../src/components/media/AmenityTour.tsx) | Scroll position selects one of five renders. Buttons jump to the corresponding scroll positions. The island loads the WebGL effects when the gallery is visible and motion is enabled. |
| Apartments | [`ApartmentTour.tsx`](../src/components/apartment/ApartmentTour.tsx) | The island switches between Ceiba and Chaká, shows model specs and available units, and mounts the selected model’s fly-in and room tour. |
| Pricing | [`PriceTable.tsx`](../src/components/prices/PriceTable.tsx) | The island filters units by model and floor, can hide sold units, and expands eligible rows to show payment schedules and unit-specific WhatsApp links. |

[`global.css`](../src/styles/global.css) defines Tailwind theme tokens, responsive layout utilities, sticky scene styles and the navigation height that offsets anchor scrolling. [`astro.config.mjs`](../astro.config.mjs) configures the build-time font downloads so Cormorant and Figtree are served with the site. [`palette.ts`](../src/lib/palette.ts) mirrors the colors needed by JavaScript.

## Data and external services

### Sales and leads

- [`units.ts`](../src/data/units.ts) defines the 36 units, the two models, the payment terms and the delivery date. The hero, apartment availability and pricing read the same module. It derives the available units, starting price and floor options from the inventory. Sales updates to this module reach the site on the next deploy. The SEO description in `Layout.astro` currently repeats the delivery date in its copy.
- [`PaymentPlan.tsx`](../src/components/prices/PaymentPlan.tsx) calculates payment amounts from the selected unit’s price and the shared percentages. [`format.ts`](../src/lib/format.ts) formats prices and numbers for `es-MX`.
- [`whatsapp.ts`](../src/lib/whatsapp.ts) builds `wa.me` links from the public build-time number and a general, visit or unit-specific message. [`WhatsApp.tsx`](../src/components/ui/WhatsApp.tsx) adds the CTA source and optional unit number as data attributes. The layout converts clicks into a `zentia:whatsapp` browser event with those fields. The event has no analytics subscriber today.

### Location

- [`places.ts`](../src/data/places.ts) joins [`places.json`](../src/data/places.json) to [`routes.json`](../src/data/routes.json) by place ID and sorts by driving distance. [`lot.json`](../src/data/lot.json) defines the starting point. [`build-routes.mjs`](../scripts/build-routes.mjs) calls OSRM to regenerate the checked-in paths, distances and durations after a location change. Visitors read the saved data.
- [`LocationMap.tsx`](../src/components/location/LocationMap.tsx) uses MapLibre via `react-map-gl` for the basemap and Zentia marker. Deck.gl draws the place markers and the active route. The browser loads [`public/map-style.json`](../public/map-style.json) from the site and fetches the basemap resources from OpenFreeMap. [`build-map-style.mjs`](../scripts/build-map-style.mjs) regenerates the local style from OpenFreeMap’s Positron style.
- Production bundles the MapLibre worker separately. In development, middleware in `astro.config.mjs` serves the package’s worker directly, avoiding Vite’s dev-client injection into the worker.

## Images, video and WebGL

[`images.ts`](../src/lib/images.ts) uses Astro’s image pipeline to generate WebP variants at 640, 1024, 1600 and 2400 pixels wide. [`MediaView.tsx`](../src/components/media/MediaView.tsx) supplies responsive image markup for sections that use the shared media type. Flight MP4s in [`src/assets/flights/`](../src/assets/flights/) and the panorama WebPs in [`src/assets/media/`](../src/assets/media/) ship as prepared assets. The source originals under `assets/source/` are gitignored and are only needed for offline media work.

- **Scroll video.** The hero and apartment fly-ins use [`scrub.ts`](../src/components/media/scrub.ts) to seek a video from normalized scroll progress. It coalesces seek requests while the decoder is busy and signals when the video frame can replace the still.
- **Amenities effects.** [`amenity.ts`](../src/components/media/amenity.ts) reuses a WebGL canvas for the active render. [`amenity.frag`](../src/components/media/amenity.frag) applies image-specific effects. The responsive stills remain available without WebGL, and the effects stop when the gallery is offscreen or the tab is hidden.
- **Apartment tour.** [`Apartment.astro`](../src/components/sections/Apartment.astro) assembles the cutaways, room stills, plans and panorama URLs. [`Flight.tsx`](../src/components/apartment/Flight.tsx) blends the model-specific MP4 into a draggable 4K living-room preview. Opening [`Walkthrough.tsx`](../src/components/apartment/Walkthrough.tsx) early offers the plan. Opening from the interactive landing passes the decoded image, camera framing and animation time into the native dialog. `Walkthrough` defines the room stops and links. [`panorama.ts`](../src/components/apartment/panorama.ts) projects the selected room on a Three.js sphere and chooses between 4K and 8K textures based on device capabilities and data-saver preference. The renderer upgrades a handed-off preview in place when 8K is available. Room changes keep the old view visible until the next texture is ready. Still photos cover WebGL or texture failures.

The current fly-ins and panoramas are illustrative. [Tour notes](TOURS.md) cover the room mappings and motion effects, and the [flight test](FLIGHT-TEST.md) records the current encodes and studio inputs. The SketchUp projection code in [`orbit.ts`](../src/components/media/orbit.ts) and its [`build-building.mjs`](../scripts/build-building.mjs) exporter are an offline experiment outside the live page path.

## Build and deployment

Use Node 26 as pinned in [`.nvmrc`](../.nvmrc).

```sh
npm ci
npm run dev
npm run check
npm run build
```

Development runs at `http://localhost:3000`. `npm run check` runs Astro diagnostics and ESLint. `npm run build` generates `dist/`, and `npm run preview` serves that output locally.

| Setting | Role |
| --- | --- |
| `BASE_PATH` | Defaults to `/`. GitHub Actions sets it to `/zentia_landing`. [`asset.ts`](../src/lib/asset.ts) applies it to references to files under `public/`. Astro uses it for generated URLs, and the layout uses it when constructing canonical and social metadata URLs. |
| `PUBLIC_WHATSAPP_NUMBER` | Country code and number, digits only. GitHub Actions reads it from the `WHATSAPP_NUMBER` repository variable. A build without it uses a placeholder. |

The [Pages workflow](../.github/workflows/pages.yml) runs on pushes to `main` and manual dispatch. It installs the locked dependencies, builds the static site, uploads `dist/` and deploys to [GitHub Pages](https://itstemo.com/zentia_landing/). The workflow runs the production build. The diagnostics and lint command is separate.

To reproduce the production path locally, run `BASE_PATH=/zentia_landing npm run build` and `BASE_PATH=/zentia_landing npm run preview`. Brand icons and the social preview are already checked in under [`public/`](../public/). Regenerate them with [`build-brand.mjs`](../scripts/build-brand.mjs) when the logo or preview changes.

See the [README](../README.md#open-decisions) for open project decisions.
