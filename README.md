# Zentia Temozón Norte · landing page

Static Astro one-pager for the Zentia apartment building in Mérida, with React islands for the map, the scroll tours and the price table. Plan, status and open questions: [docs/PLAN.md](docs/PLAN.md).

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # astro check + eslint
npm run build   # static site in dist/
```

Set `PUBLIC_WHATSAPP_NUMBER` (digits only, with country code) for real WhatsApp links; in CI it comes from the repo variable `WHATSAPP_NUMBER`.

Deploys to GitHub Pages (https://itstemo.com/zentia_landing/) from `main` via `.github/workflows/pages.yml` (Settings → Pages → Source: GitHub Actions). The site is served at `/zentia_landing/`; locally, `BASE_PATH=/zentia_landing npm run build` reproduces that.
