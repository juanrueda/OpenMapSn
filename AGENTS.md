# AGENTS.md

Single-project Angular 22 app (CLI name `OpenMapSn`, package `open-map-sn`). Entrypoint `src/main.ts` → `App` (`src/app/app.ts`), which renders `CityMap` (`src/app/city-map/`) plus a `<router-outlet />`; `app.routes.ts` is empty.

## Project goal

Frontend-only tool to visualize two city heatmaps on a map: most frequent traffic accident zones and most frequent crime zones. It consumes the OpenStreetMap API to render the geo-localized, delimited city map (first milestone). Heatmaps will initially use simulated in-memory data; real data comes later from a separate backend project, so do not add backend/API persistence here.

## Roadmap / current milestone

1. Show the geolocalized city map via OpenStreetMap (done — `CityMap` renders Leaflet + OSM tiles centered on San Nicolás de los Arroyos with `CITY_CENTER`/`CITY_ZOOM` in `city-map.ts`; no boundary polygon is drawn because the city relation omits other localities in the partido).
2. Overlay heatmaps from simulated in-memory data (implemented — `CityMap` geocodes mock events from `EventService` and renders a `leaflet.heat` layer; no point markers/tooltips, for privacy. `FiltersPanel` on the left filters by category, subtype and date range, defaulting to the last year).
3. Real data integration is out of scope for this repo (separate backend project).

## Commands

- Use **npm** only (lockfile is `package-lock.json`; `angular.json` pins `cli.packageManager: npm`). Do not use pnpm/yarn.
- Requires Node `^22.22.3 || ^24.15.0 || >=26` (from `@angular/cli` engines); older Node fails on install/build.
- `npm start` — dev server on `http://localhost:4200/`.
- `npm run build` — production build by default (output: `dist/OpenMapSn/`). This is the **only** template-aware compile check: there is no lint, typecheck, or format script, and no ESLint config.
  - It enforces budgets from `angular.json`: build **fails** if the initial bundle exceeds 1 MB or any component stylesheet exceeds 8 kB. A budget error is not a compile error.
- Tests (Vitest + jsdom via `@angular/build:unit-test`; specs are `src/**/*.spec.ts`):
  - `npm test -- --no-watch` — single run. Always pass `--no-watch`: watch mode is the default in a TTY and will hang an agent shell.
  - `npm test -- --no-watch --include src/app/city-map/city-map.spec.ts` — one spec file.
  - `npm test -- --no-watch --filter CityMap` — suites/tests whose name matches a regex.

## Current state to know before touching tests

- **The suite is already red before any change.** `src/app/app.spec.ts` › `should render title` expects an `<h1>` containing `Hello, OpenMapSn`, but `app.html` was replaced with `<app-city-map>` and the router outlet. This is a stale scaffold test, not a regression you caused.
- README mentions `ng e2e`, but no `e2e` target exists in `angular.json`; running it prompts to install a framework.

## Conventions

- The app is **zoneless** (no `zone.js` dependency; `app.config.ts` registers `provideBrowserGlobalErrorListeners` and `provideRouter` only). Use signals for reactive state, not `NgZone`/zone-dependent patterns.
- Map rendering uses Leaflet (a CommonJS package, whitelisted in `angular.json` `allowedCommonJsDependencies`). Its CSS is loaded from `angular.json` `styles`; keep it there rather than importing it in component CSS.
- City config (center, zoom, bbox, query context, Nominatim/Overpass URLs) is centralized in `src/app/city-map/city-config.ts`. `GeocodingService` resolves `calle`+`altura` via Nominatim and `calle`+`entrecalle1`/`entrecalle2` via Overpass (midpoint of both intersections), with in-memory caching and a 1 req/s queue controlled by `GEOCODING_REQUEST_INTERVAL_MS` (tests set it to 0 and mock HTTP).
- Filter logic is pure and lives in `src/app/models/event-filters.ts` (`createDefaultFilters`, `filterEvents`, `getSubtypes`), consumed by `FiltersPanel` and `CityMap`. `CityMap` resolves/geocodes events once and recomputes heat points on filter changes; don't add per-event markers/tooltips.
- `leaflet.heat` 1.x ships ESM but its types target Leaflet 2 generics (`L.Layer<...>`), while the app uses Leaflet 1.9 typings. Add it with `map.addLayer(heatLayer as unknown as L.Layer)`; tests stub `HTMLCanvasElement.prototype.getContext` because jsdom has no canvas implementation.
- Angular 20+ naming, as produced by `ng generate component <name>`: no `.component` file suffix (`city-map.ts`, `city-map.html`, `city-map.css`) and no `Component` class suffix (`class CityMap`). Selector prefix is `app-`. Components are standalone and imported directly into `imports: []`.
- Prettier (`.prettierrc`: 100 cols, single quotes) is installed but not enforced, and several existing files fail `prettier --check`. Do **not** mass-reformat; only keep new/edited code consistent with nearby style (2-space indent, single quotes, final newline per `.editorconfig`).
