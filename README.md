# Zentia Temozón Norte · landing page

Zentia’s Spanish-language landing page presents the Temozón Norte apartment development in Mérida. Astro builds the static page, and React powers the location map, amenities gallery, apartment tours and price table. The primary contact channel is WhatsApp. [Live site](https://itstemo.com/zentia_landing/)

## Local development

Use Node 26 as specified in [`.nvmrc`](.nvmrc).

```bash
npm ci
npm run dev     # http://localhost:3000
npm run check   # astro check + eslint
npm run build   # static site in dist/
```

Set `PUBLIC_WHATSAPP_NUMBER` to the country code and number using digits only. GitHub Actions reads it from the `WHATSAPP_NUMBER` repository variable.

The [Pages workflow](.github/workflows/pages.yml) deploys `main` to GitHub Pages. To reproduce the deployment path locally, run `BASE_PATH=/zentia_landing npm run build` and `BASE_PATH=/zentia_landing npm run preview`.

## How the site works

- [Architecture](docs/ARCHITECTURE.md) covers the page structure, build, React islands, source data, external services and deployment.
- [Tour notes](docs/TOURS.md) describe the current Ceiba and Chaká previews. The [studio brief](docs/FLIGHT-TEST.md) records the source assets needed for accurate fly-ins and panoramas.
- [Inventory and payment terms](src/data/units.ts) are checked in from `ZENTIA_LISTA 0.pdf`. The hero, apartment availability and price table all read this snapshot. Update the data from the approved price list before publishing a sales update.
- [Location data](src/data/places.ts) combines the lot, places and precomputed driving routes. Run `node scripts/build-routes.mjs` after changing the lot or place data.

## Open decisions

- **Sales details.** Confirm current inventory, pricing and payment wording. Reconcile the brochure’s 12 Ceiba and 24 Chaká units with the price list’s 16 and 20, November 2027 with April 2028 delivery, and unit 406’s two listed bathrooms with the Ceiba specification of 1.5. The site currently uses the price-list unit mix and delivery date, and the model specification for unit 406.
- **Sales updates and tracking.** Move the inventory to a sales-maintained source that the static build can read. The site emits `zentia:whatsapp` events with the CTA source and optional unit number. These events still need an analytics subscriber.
- **Plans and visual assets.** Obtain approved floor-plan PDFs and confirm which studio renders belong to each model. Request furnished studio scenes or rendered panoramas for the tours, and raw drone footage for a real exterior approach. The current fly-ins and room views are illustrative.
- **Buyer-facing details.** Confirm the use of OSRM driving distances where they differ from the brochure, whether to display parking area separately, and whether sold units should be visible by default. Buyers can already toggle sold units in the price table.
- **Brand assets.** Request a vector logo and confirm licensed web fonts if the site should use the brochure’s typefaces. It currently uses Cormorant and Figtree.

The project’s source materials live in the shared Zentia Drive folder, including `Brochure/1. Brochure/Zentia Brochure.pdf`, `Precios/ZENTIA_LISTA 0.pdf`, and the `Renders/` folders. Release history is in [GitHub pull requests](https://github.com/itstemo/zentia_landing/pulls?q=is%3Apr+is%3Amerged).
