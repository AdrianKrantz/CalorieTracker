# AGENTS.md — CalorieTracker

Mobile-first PWA (vanilla HTML/CSS/JS, no build step) that logs calories and macros from food photos or typed descriptions. Deployed from `main` to GitHub Pages: https://adriankrantz.github.io/CalorieTracker/.

## Commands

```bash
npm install          # dev-only deps: playwright-core, eslint, prettier
npm run dev          # local server on http://127.0.0.1:8123
npm test             # full browser + unit test suite (node --test, needs Chrome)
npm run test:calendar / test:seasons / test:backup / test:content
npm run check:assets # verifies index.html ↔ sw.js ASSETS ↔ cache version match and all files exist
npm run bump         # increments asset/CACHE version everywhere (run after changing app assets)
npm run lint         # eslint + prettier --check
npm run format       # prettier --write
npm run preview:themes # screenshots every season into previews/ (gitignored)
```

Tests need a local Chrome: the helper finds it at common paths, via `CHROME_PATH`, or falls back to `channel: 'chrome'`.

## Structure

Scripts are plain classic `<script defer>` files loaded in dependency order in `index.html` (shared global scope, no imports/bundler). Keep each file focused and avoid re-declaring names.

| File | Responsibility |
| --- | --- |
| `js/utils.js` | small pure helpers (randomFrom, greetingPeriod, clone, formatNumber, escapeHtml, signedText, safeNumber, positiveOr) |
| `js/calendar.js` | pure dates: dayNumber, Gregorian Easter computus, Solar Hijri (Jalali) ↔ Gregorian conversion, Nowruz, Chaharshanbe Suri window, King's Day rule, date-key helpers (keyOf/parseKey/todayKey/shiftKey/dateLabel/monthStart) |
| `js/content.js` | non-seasonal content: `GREETING_TERMS`, `GREETING_OPENERS`, `GREETING_EMOJIS`, `PRAISE_MESSAGES` |
| `js/seasons/registry.js` | `SEASON_PACKS` + `registerSeason(pack)` |
| `js/seasons/<key>.js` | one data pack per seasonal theme (key, priority, `matches(date, ctx, jalali)`, greetingTerms, emojis, praise, bulbColors, motifColors, motifs) |
| `js/seasons/index.js` | sorts packs by priority, builds `SEASON_GREETINGS`/`SEASON_PRAISE`/`SEASON_MOTIFS`/`SEASON_MOTIF_COLORS`/`SEASON_BULB_COLORS`, exposes `seasonInfo(date)` |
| `js/backup.js` | localStorage helpers for mirror keys, IndexedDB + Cache Storage snapshot mirror/restore, JSON export/import |
| `js/state.js` | keys, defaults, limits, element map (`el`), mutable state (`settings`, `log`, `currentDate`, `view`, `editor`, …), load/save settings & log |
| `js/theme.js` | theme names, forced orange on King's Day, `applyTheme`, picker lock |
| `js/decor.js` | lights string (`bulbColours`, `buildSeasonGarland`), faint backdrop (`buildSeasonBackdrop`, non-overlapping placement), `updateSeason` |
| `js/ui.js` | greeting/praise selection, day + month rendering, `toast` |
| `js/ai.js` | prompt, image compression to 800px JPEG 0.8, OpenAI-compatible request/parsing, `normalizeMeal` |
| `js/editor.js` | review/edit dialog flow, manual meal create/update |
| `js/settings.js` | settings form + install/platform hints |
| `js/app.js` | event binding, service worker registration, `init()` |
| `sw.js` | network-first service worker + offline cache; `ASSETS` must list every script/style/icon |
| `styles.css` | layout + theme variables (`:root` princess, `princess-dark`, `black-red`, forced `orange`) |
| `index.html` | shell, dialogs, ordered script tags |
| `manifest.json`, `icons/` | PWA metadata + PNG icons (favicon-32, icon-192, icon-512, apple-touch-icon, icon-maskable-512) |
| `tests/` | node:test + playwright-core suites and `helpers.mjs` |
| `scripts/` | dev server, asset checker, version bump, theme screenshots |

## Invariants (do not break)

- **King's Day** (26–27 April; 25–26 April when 27 April is a Sunday): theme is forced to `orange`, theme picker disabled, saved theme untouched, and orange greetings + praise are forced for **all** themes including Demon.
- **Dutch wording only on King's Day.** Every other season and the base lists are English + Persian. No Dutch words or 🇳🇱 anywhere else.
- **No first-person words** (`me`, `my`, `mine`, `i`) in any praise message.
- **No hardcoded years** anywhere in content or logic. Seasonal windows use month/day or are computed (Gregorian Easter, Jalali conversion). New Year fills `{year}` from the device date.
- **Season priority** (higher wins, see `priority` in each pack): King's Day → Yalda → Christmas → New Year → Sadeh → Sepandarmazgan → Chaharshanbe Suri → Nowruz → Sizdah Bedar → Mehregan → Easter → Spring (`lente`) → Summer (`zomer`).
- **Decor:** 13 bulbs in the season palette and never the same colour twice in a row (Christmas strictly alternates red/green families). Seven faint background motifs using the season palette; their rotated bounding circles (radius = size/2·√2) must never overlap (12px gap) and stay inside the viewport. Backdrop is `pointer-events: none`; twinkle disabled under `prefers-reduced-motion`. Decor is repainted per launch and re-placed on real resize/orientation changes, not on small address-bar shifts.
- **Themes:** `princess` (default), `princess-dark`, `black-red` (label Demon), plus forced `orange`. Demon hides the greeting and uses "Meal saved" outside King's Day.
- **Limits:** see `LIMITS` in `js/state.js`; sanitize/clamp on load, render and import. Keep all text inputs ≥16px, safe-area padding, and no horizontal overflow at 320px.
- **Data:** `localStorage` keys `calorietracker.settings.v1`, `calorietracker.log.v1`, `calorietracker.installHintDismissed`, `calorietracker.savedAt.v1`. Mirror snapshot `{ savedAt, log, settings }` lives in IndexedDB `calorietracker-mirror`/`kv`/`snapshot` and Cache Storage `calorietracker-mirror` (service worker must keep that cache). Backups never include the API key; import merges by meal `id` and sanitizes.
- **Service worker / versions:** all app scripts + styles use one version `?v=N` matching `CACHE = 'calorietracker-vN'`; icons use `?v=6`. Never edit versions by hand — run `npm run bump`, then `npm run check:assets`.
- Keep LF line endings. Never commit secrets. No AI/co-authored-by trailers in commits.

## Adding or changing a seasonal theme

1. Add (or edit) `js/seasons/<key>.js` with `registerSeason({ key, priority, matches, greetingTerms, emojis, praise, bulbColors, motifColors, motifs })`.
   - `matches(date, ctx, j)` receives a local Date, `ctx` (`dayNumber`, `easterSunday`, `isKingsDayWindow`, `chaharshanbeSuriWindow`) and `j` (Solar Hijri `{jy, jm, jd}` from `jalaliOf(date)`).
   - Motifs are SVG path strings in a 24×24 viewBox with `rotate: true|false`.
2. Add `<script src="js/seasons/<key>.js?v=N" defer></script>` to `index.html` **before** `js/seasons/index.js`, and add the same path to `sw.js` `ASSETS`.
3. Update `tests/seasons.test.mjs` expected key list and `tests/calendar.test.mjs` date assertions if the dates are computed.
4. Run `npm run bump`, `npm run check:assets`, `npm test`.
5. Update README seasonal section.

## Adding UI/logic changes

- Edit the focused file under `js/`. Do not put season content back into logic files.
- If you add/rename a file under `js/`, update the ordered script tags in `index.html` and `ASSETS` in `sw.js`.
- Run `npm run format` / `npm run lint`, `npm run bump`, `npm run check:assets`, `npm test`.
- Screenshots: `npm run preview:themes` renders every season into `previews/`.

## Deployment

Push to `main` → GitHub Pages serves the repo root. The CI workflow template is `scripts/ci-workflow.yml` (copy to `.github/workflows/ci.yml` with a workflow-scoped token to enable; it runs `check:assets`, `lint` and `test` on Node 20 with system Chrome). After deploying, smoke-check https://adriankrantz.github.io/CalorieTracker/ and keep the `Downloads/CalorieTracker` copy + zip in sync when delivering to the user.
