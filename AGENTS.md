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
| `js/workout-catalog.js` | body-part constants, `EXERCISE_CATALOG`, workout/weight normalisers (`normalizeWorkoutsStore`, `normalizeWorkoutPayload`, `normalizeWeightStore`), `exerciseArt(part, sex)` original SVG artwork |
| `js/backup.js` | localStorage helpers for mirror keys, IndexedDB + Cache Storage snapshot mirror/restore, JSON export/import for log/workouts/weights/habits |
| `js/state.js` | keys, defaults, limits, element map (`el`), mutable state (`settings`, `log`, `workouts`, `weights`, `habits`, `currentDate`, `view`, `editor`, …), load/save data stores |
| `js/habits.js` | habit memory (`buildHabitMemory`, `refreshHabitMemory`, `habitMemoryPrompt`, `habitSummaryText`) |
| `js/theme.js` | theme names, forced orange on King's Day, `applyTheme`, picker lock |
| `js/decor.js` | lights string (`bulbColours`, `buildSeasonGarland`), faint backdrop (`buildSeasonBackdrop`, non-overlapping placement), `updateSeason` |
| `js/ui.js` | greeting/praise selection, day + month rendering, favourites strip (`favouriteMeals`/`renderFavourites`), grouped meal list, `toast` with optional action button |
| `js/voice.js` | Web Speech API dictation for meal description fields (`setupVoiceInputs`, `startVoiceInput`, `stopVoiceInput`) |
| `js/celebrate.js` | `proteinGoalReached`/`celebrateProtein` + canvas confetti (`#confetti`) when daily protein first crosses the target |
| `js/ai.js` | prompts, image compression to 800px JPEG 0.8, OpenAI-compatible request/parsing, `normalizeMeal`, `analyzeDay`, `analyzeWorkout`, `analyzeProgressPhotos` |
| `js/editor.js` | review/edit dialog flow, meal-group picker, AI re-analyze (`runEditorReanalyze`), manual meal create/update, quick “log again” (`quickLogMeal`) |
| `js/settings.js` | settings form (theme, profile sex, display toggles, AI memory summary, AI provider, targets, backup) + install/platform hints |
| `js/fitness.js` | fitness view: workout list/sets, exercise picker/editor, AI workout dialog, progress charts, weight tracker, progress photos (IndexedDB) and burn suggestion |
| `js/app.js` | event binding, service worker registration, `init()` (`setupVoiceInputs`, `setupFitness`, `refreshHabitMemory`) |
| `sw.js` | network-first service worker + offline cache; `ASSETS` must list every script/style/icon |
| `styles.css` | layout + theme variables (`:root` princess, `princess-dark`, `black-red`, forced `orange`) |
| `index.html` | shell, dialogs, ordered script tags |
| `manifest.json`, `icons/` | PWA metadata + PNG icons (favicon-32, icon-192, icon-512, apple-touch-icon, icon-maskable-512) |
| `tests/` | node:test + playwright-core suites and `helpers.mjs` |
| `scripts/` | dev server, asset checker, version bump, theme screenshots |

## Invariants (do not break)

- **King's Day** (26–27 April; 25–26 April when 27 April is a Sunday): theme is forced to `orange`, theme picker disabled, saved theme untouched, and orange greetings + praise are forced for **all** themes including Demon. All of this is **disabled when `settings.showSeasonalThemes === false`** (Settings → Display toggle `#sSeasonalThemes`, default `true`).
- **Seasonal themes switch:** `seasonInfo(date)` returns `null` whenever `settings.showSeasonalThemes === false`. That single guard removes seasonal decor, seasonal greetings/praise and King's Day forcing (saved theme + picker are restored); keep all season logic behind `seasonInfo` so the toggle stays complete. The setting is persisted in `calorietracker.settings.v1` and resolved default-on in `loadSettings`.
- **Dutch wording only on King's Day.** Every other season and the base lists are English + Persian. No Dutch words or 🇳🇱 anywhere else.
- **No first-person words** (`me`, `my`, `mine`, `i`) in any praise message.
- **No hardcoded years** anywhere in content or logic. Seasonal windows use month/day or are computed (Gregorian Easter, Jalali conversion). New Year fills `{year}` from the device date.
- **Season priority** (higher wins, see `priority` in each pack): King's Day → Yalda → Christmas → New Year → Sadeh → Sepandarmazgan → Chaharshanbe Suri → Nowruz → Sizdah Bedar → Mehregan → Easter → Spring (`lente`) → Summer (`zomer`).
- **Decor:** 13 bulbs in the season palette and never the same colour twice in a row (Christmas strictly alternates red/green families). Seven faint background motifs using the season palette; their rotated bounding circles (radius = size/2·√2) must never overlap (12px gap) and stay inside the viewport. Backdrop is `pointer-events: none`; twinkle disabled under `prefers-reduced-motion`. Decor is repainted per launch and re-placed on real resize/orientation changes, not on small address-bar shifts.
- **Themes:** `princess` (default), `princess-dark`, `black-red` (label Demon), plus forced `orange`. Demon hides the greeting and uses "Meal saved" outside King's Day.
- **Dark safe areas (iPhone + Android):** dark themes (`princess-dark`, `black-red`) must set `color-scheme: dark`; `html` and `body` backgrounds use `var(--bg)`. `applyTheme` updates `meta[name="theme-color"]`, sets `meta[name="color-scheme"]` and the root inline `colorScheme` to `dark`/`light`, and swaps `link[rel="manifest"]` between `manifest.json` (light `background_color`) and `manifest-dark.json` (dark `background_color`). **Both manifests deliberately omit `theme_color`**: an installed Android WebAPK locks its bottom navigation bar to the manifest `theme_color` at install time; omitting it lets the bar follow the Android system light/dark setting instead of being stuck on one colour, while `<meta name="theme-color">` still drives Chrome/Safari browser chrome and the top status bar. Avoid re-adding `theme_color` to either manifest. **Native system bars only re-read these on load**, so: (1) the inline script at the top of `index.html` applies the saved theme (light **and** dark — never leave `color-scheme: light dark`, or a phone in system dark mode keeps dark system bars under the light app theme) before CSS/first paint, setting `data-theme`, `theme-color`, `color-scheme` meta, inline `colorScheme` and manifest href (update its colour map when adding a theme); and (2) saving the Settings form with a different theme calls `window.location.reload()` so switching dark → light (and light → dark) refreshes browser chrome/toolbars. Tests that change theme must wait for the `load` event; `tests/helpers.mjs` supports `colorScheme` to simulate system dark mode. Keep both manifests in sync apart from `background_color` and list `manifest-dark.json` in `sw.js` `ASSETS`. Any new theme must define `--bg` and the matching `THEME_COLORS` entry.
- **Meal groups:** each meal carries `group` (`breakfast` | `lunch` | `dinner` | `snack`), defaulted from local hour (05–10 breakfast, 11–15 lunch, 16–21 dinner, else snack), editable with the segmented picker in the editor, sanitized on backup import, and rendered in that fixed order with a per-group kcal subtotal.
- **Favourites / log again:** derived from the log (top 5 distinct meal names by count, then recency) — never stored separately. Hidden when there is no history **or when `settings.showFavourites === false`** (Settings → Display toggle `#sFavourites`, default `true`), rendered as a single horizontal scroll strip, one tap copies the meal to the selected day with a fresh `id`/`createdAt`, keeping its group and description, and offers Undo. Keep it compact; do not add extra controls to the meal cards for it.
- **Undo toast:** `toast(message, { actionLabel, onAction, duration })` supports one action button (`#toastAction`); only delete, quick log and batch save use it. Delete restores the removed meal to its original date and index; batch Undo removes every meal added by that batch. Normal toasts must leave `#toastText` equal to the message so tests and screen readers stay clean.
- **Protein celebration:** `celebrateProtein(before, after)` fires only when total protein crosses the daily target from below (< target → ≥ target) on save/edit/quick log, launches the confetti canvas from `el.meterPro`, and shows “Protein goal hit! 🎉”; skipped under `prefers-reduced-motion` (toast still shows). Never celebrate when already above target. Totals passed to it are `sumMeals()` result objects (`{ calories, protein, ... }`), not raw numbers.
- **AI re-analyze:** button `#reanalyzeBtn` is shown in the review/edit fields view (new meal from photo or text, editing an existing meal, and batch item editing) whenever `#editorFields` is visible; hidden in whole-day batch review/analysis. It sends the current name/ingredients details to `analyzeMeal()` — for new photo meals with edited details both the photo and details are sent — and updates only calories/macros, preserving what the user typed in the name and ingredients fields. If the fields are unchanged, the original typed description (text) or photo-only (photo) is sent. Errors reuse `#editorError`/`#retryBtn` via `editor.retry`. Use the word **analyze** (never “re-estimate”) in UI, code and docs.
- **Voice input:** `js/voice.js` wires Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) to buttons with `data-voice-target` (text dialog textarea, editor meal name, editor ingredients). Buttons stay hidden when unsupported, toggle `.listening`/`aria-pressed` while active, append to the target value (newline separator for ingredients) and dispatch `input`; never bind voice to calorie/macro inputs. Speech errors show a short toast; closing any dialog stops active dictation. `js/voice.js` must be loaded after `js/ui.js` (uses `toast`) and listed in `sw.js` `ASSETS`.
- **Description limits:** `LIMITS.description = 2000` (text dialog, editor description, AI prompt slice) and `LIMITS.dayDescription = 4000` (whole-day text dialog); `#fIng` maxlength 1200, `#textInput` maxlength 2000 (switched dynamically by `setTextLogMode`). Keep the HTML maxlengths in sync with `LIMITS`.
- **Fitness data model:** `workouts` is keyed by local date `{ "YYYY-MM-DD": [{ id, name, bodyPart, sets: [{ reps, weight }], createdAt }] }`; body parts are exactly `arms`, `legs`, `back`, `shoulders`, `chest`; sets are reps 0–500 and weight 0–500 kg. All writes go through `saveWorkouts()`/`saveWeights()` (which refresh habit memory and the mirror); normalise on load/import. The selected `workoutDate` is independent of the meal `currentDate`; the header dumbbell button toggles `setView('fitness')`.
- **Workout UI invariants:** exercise cards use the original inline `exerciseArt(part, sex)` SVGs (never external images; no copyright risk) and must re-render with `settings.profileSex` (`woman` default / `man`) after Settings saves. The exercise picker only adds what the user picks/custom-adds; exercises are grouped by body part. Re-adding an exercise prefills the last session's sets/weights via `exerciseHistory()` (also shown in the picker as `Last: …`). Editing/deleting supports Undo on delete; AI batches support Undo. Set rows are read from `#setList` `[data-set-reps]`/`[data-set-weight]` inputs.
- **Burn suggestion:** `estimateWorkoutBurn(exercises)` uses `max(10, totalSets × 3.5)` minutes, MET 6 for legs/back/chest or 4.5 otherwise, and latest tracked weight (fallback 65 kg woman / 80 kg man). `renderWorkoutPanel` shows `Suggested intake today: target + burn = total kcal` and `updateWorkoutBonusHint` shows `+burn kcal workout today · suggested budget …` under the day calories meter. It is an estimate, never stored.
- **Progress graphs:** `renderLineChart(container, points, unit)` renders accessible SVG charts (max weight and total reps per session) from workout history; no external chart library. Weight tracker stores `{ "YYYY-MM-DD": kg }` and also uses the same chart renderer.
- **Progress photos:** stored only in IndexedDB `calorietracker-photos`/`photos` (compressed with `compressImage`, 800 px JPEG 0.8); metadata has `{ id, date, createdAt, dataUrl, analysis }`. `analyzeProgressPhotos` sends the previous and current photo (labels `Previous progress photo` / `Current progress photo`) and stores normalized `{ summary, parts: { arms, legs, back, shoulders, chest }, suggestions }`. Photos are intentionally not part of localStorage/mirror/JSON backup.
- **Habit memory:** `buildHabitMemory()` derives frequent meals, common ingredients, usual exercises (with last max weight/sets), meal group counts and latest weight; `refreshHabitMemory()` writes `calorietracker.habits.v1` and is called after `saveLog`/`saveWorkouts`/`saveWeights`, on mirror restore, on backup import and in `init`. `habitMemoryPrompt()` is appended to meal/day/workout AI prompts; `habitSummaryText()` is shown in Settings → AI memory. Never store per-user secrets in habits.
- **Whole-day text logging:** the text dialog's `One meal | Whole day` segmented toggle (`input[name="textMode"]`) switches to `analyzeDay()` (`DAY_PROMPT`, returns `{ meals: [...] }`, normalized to ≤`LIMITS.dayMeals` with meal groups guessed from `meal_type`, name keywords or order). The shared editor dialog switches to a batch-review view (`#batchReview`/`#batchList`, `batchDraft` in `editor.js`) where rows can be edited (`openBatchItemEditor`, returns to the review with `Done`/`Back`) or removed; `Save all to log` adds all meals to the selected day, fires `celebrateProtein` once and offers a batch Undo that removes every added id. Closing the dialog calls `clearBatchDraft()`. Do not add another top-level home-screen button for this.
- **Typed specifics stay:** for text-logged meals the typed description is the meal title (single-line, capped at `LIMITS.mealName`) — never replace it with the AI's `meal_name` — and the full typed text (≤`LIMITS.description`) is stored on the meal as `description`. `openEditMeal` loads `description` plus original name/ingredients; `rememberEditorOriginals()` records the baseline fields after initial analysis/prefill so `editorFieldsChanged()` detects edits. Re-analyze sends the stored description when the fields are unchanged, otherwise the current fields (name + ingredients). Saving updates `description` accordingly; `quickLogMeal` copies it and backup import sanitizes it. Keep this invariant or re-analysis loses quantities like “40 grams hummus”.
- **Limits:** see `LIMITS` in `js/state.js`; sanitize/clamp on load, render and import. Meal description ≤ 2000 chars (`#textInput` maxlength 2000, `#fIng` maxlength 1200, whole-day `LIMITS.dayDescription` 4000), meal name ≤ 80, ≤ 20 ingredients of ≤ 80 chars, description ≤ 2000. Keep all text inputs ≥16px, safe-area padding, and no horizontal overflow at 320px. Test `localStorage`/rendered queries: group headings use CSS uppercase, so compare DOM text (`textContent`/`allTextContents`) when asserting labels.
- **Data:** `localStorage` keys `calorietracker.settings.v1`, `calorietracker.log.v1`, `calorietracker.workouts.v1`, `calorietracker.weights.v1`, `calorietracker.habits.v1`, `calorietracker.installHintDismissed`, `calorietracker.savedAt.v1`. Mirror snapshot `{ savedAt, log, settings, workouts, weights, habits }` lives in IndexedDB `calorietracker-mirror`/`kv`/`snapshot` and Cache Storage `calorietracker-mirror` (service worker must keep that cache). Backups never include the API key; import merges meals by `id`, workouts by `id` per date, weights by missing date, then rebuilds habits and sanitizes.
- **Fitness limits:** ≤30 exercises/day, ≤30 sets/exercise, reps 0–500, weight 0–500 kg; weight entries 20–500 kg; workout text ≤`LIMITS.workoutText` (2000), uploaded file text ≤`LIMITS.workoutFile` (12000); AI results are capped by `normalizeWorkoutPayload` to 30 exercises. Keep `ai.js` prompts and `normalizeWorkoutPayload` tolerant of `body_part`/`bodyPart`, `weight_kg`/`weight`, missing sets.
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
