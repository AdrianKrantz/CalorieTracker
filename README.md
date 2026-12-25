# FitnessTracker

A mobile-first Progressive Web App for calories, meals, workouts, personal maxes, body weight and progress photos. Built to install cleanly on **iPhone (Safari)** and **Android (Chrome)**.

> Renamed from CalorieTracker. The repository URL, service worker cache and `calorietracker.*` storage keys keep the original name so existing data and installs keep working.

**Live app:** https://adriankrantz.github.io/CalorieTracker/

## Features

- **Photo logging** – **Take photo** opens the camera directly (`capture="environment"`), **Photo library** lets you pick an existing picture (`accept="image/*"`). Either is compressed on-device (max 800 px, JPEG 0.8) and sent to an OpenAI-compatible vision model.
- **Text logging** – describe one meal (or switch to **Whole day** in the same dialog to describe everything you ate). Whole-day mode asks the AI to split your description into meals with meal types, shows a review list where each meal can be edited or removed, then saves them together with a batch Undo. For a single meal, what you type (e.g. `1 egg, 40 grams hummus, 50 grams bread`) stays as the meal title instead of being replaced by a generic AI name, and the full text is stored with the meal as its description.
- **Editable results** – every AI estimate can be adjusted before it is saved.
- **Manual meals** – save a meal by hand (no AI key needed), and edit any saved meal later with the pencil button.
- **Home screen** – on launch FitnessTracker asks **“What are we tracking?”** with two cards: **Calories** and **Workout**. Tap the logo anytime to return home; the header shortcuts appear inside each section.
- **AI re-analyze** – in the review dialog (for new meals from photo or text) and when editing an existing meal, add or change the name/ingredients and tap **Re-analyze with AI** to refresh only the calories and macros from the new details. What you typed stays intact. The previous meal analysis (name, kcal, macros, ingredients) is sent as **Previous analysis context** so the AI understands what was added or removed and adjusts accordingly. If you have not changed the fields, the original typed description (including exact quantities) or photo is sent to the AI so the analysis stays consistent; for photos with edited details both the photo and the new details are sent. Voice dictation is available for the meal description fields (text dialog, meal name and ingredients) where the browser supports the Web Speech API; macro inputs are never voice-controlled. Meal descriptions can be up to 2000 characters (4000 for whole-day descriptions).
- **Voice input** – small microphone buttons appear next to the meal description fields (text logging dialog, meal name and ingredients in the review/editor) to dictate instead of typing. Buttons are hidden when the browser has no speech recognition; errors and microphone permission issues show a short toast.
- **Favourites / log again** – a compact horizontal strip of your five most-logged meals (frequency, then recency) sits above the log; one tap logs that meal again on the selected day, with an Undo action. Hidden until there is meal history, and can be switched off any time in Settings → Display.
- **Meal groups** – every meal is Breakfast, Lunch, Dinner or Snack (picked automatically from the time, adjustable in the editor); the day view groups meals under small headings with a per-group kcal subtotal.
- **Undo delete** – deleting a meal shows an Undo action in the toast and restores it to its original day and position.
- **Protein goal celebration** – the moment total protein crosses your daily target, a short confetti burst launches from the protein meter and the toast says “Protein goal hit! 🎉” (skipped under reduced motion).
- **Daily progress** – calories, protein, carbs and fat against your targets.
- **History** – date switcher for past days, edit or delete saved meals.
- **Month overview** – calendar button in the header opens a month page: summary (days logged, average kcal, days on target, balance vs goal) and a per-day grid showing each day's calories and how it compares to the daily goal, with back navigation through all previous months. Tap a day to open it.
- **Settings** – API key, base URL, model, daily targets, theme, Display toggles (Seasonal themes, Favourites) and the read-only **AI memory** summary stored in `localStorage`.
- **Themes** – three per-device themes, picked at the top of Settings:
  - **Princess** (default) – clean white surfaces with pink accents.
  - **Dark Princess** – clean near-black surfaces with pink accents.
  - **Demon** – black with red accents.
  - **Orange** – a fixed fourth theme that can't be picked; it overrides everything automatically on King's Day (see below).
- **Princess extras** – only when Princess or Dark Princess is active: a time-of-day greeting under the date (`Good morning …`, `Good afternoon …`, `Good evening …`, `Good night …` + an endearment + a favourite emoji) and a random motivational message instead of the plain "Meal saved" toast when logging a meal. Both mix English and Persian (Latin and script); Dutch wording only appears on King's Day. Demon keeps the plain toasts and hides the greeting, except on King's Day when orange greetings, praise and theme are forced for everyone.
- **Seasonal touches** – automatic from the device date, for every year without hard-coded dates (no badge or permanent label). Can be switched off entirely in Settings → Display → Seasonal themes (also disables the forced King's Day orange); existing data and the normal theme/greeting/praise lists are unaffected. Each season adds a slim string of lights under the header that never repeats the same bulb twice in a row (Christmas strictly alternates red and green), seven faint background motifs that never overlap, randomly rotated and recoloured on every launch, and its own greeting/praise wording. Greeting/praise wording is English + Persian on every day **except King's Day**, which is the only day with Dutch wording:
  - **Koningsdag / Oranje, 26–27 April** (Koningsnacht and King's Day; 25–26 April when 27 April is a Sunday) – the **whole app turns orange for everyone and the theme picker is locked until the next day** (saved theme is kept for afterwards); orange/blue/red/gold lights and faint crowns, Dutch flags, balloons, roze koeken, bunting and tompouces; Dutch orange greetings and praise are forced for every theme, including Demon.
  - **Easter, Good Friday to Easter Monday** (movable, Gregorian Easter computus) – pastel lights and faint eggs, bunnies, chicks, baskets and flowers; English + Persian greetings and praise.
  - **Spring (internal key `lente`), 20 March–31 May** – tulip-pink, yellow, green and sky-blue lights and faint tulips, kites, bicycles, butterflies, flowers and blossom branches; English + Persian greetings and praise.
  - **Summer (internal key `zomer`), 1 June–31 August** – sunny yellow, sky-blue, orange and pink lights and faint suns, ice creams, beach balls, sunglasses, watermelons and lemonade; English + Persian greetings and praise.
  - **Christmas, 1–26 December** – red/green alternating lights and red/green faint snowflakes, trees, gifts, baubles, stars and candy canes; Christmas greetings and praise (tree, gifts, snow, fairy lights, Budapest at Christmas, Persian endearments).
  - **New Year, 1–15 January only** (starts at 00:00 on 1 January, no December lead-up) – champagne-gold, silver, midnight-blue, violet and pink lights and faint fireworks, sparkles, stars, party poppers and champagne glasses; countdown/fireworks/midnight greetings and praise. Years are never hard-coded: `{year}` is filled from the device date with that January's year (`2027 is yours 👑✨`, `2027 princess`).
  - **Persian days (non-religious, pre-Islamic, Isfahan-flavoured)** – all dates computed from the device date with an embedded Solar Hijri (Jalali) ↔ Gregorian converter (the jalaali algorithm, valid for Solar Hijri years 1178–3177 ≈ 1799–3798 CE; every festival window verified programmatically for 2025–2200):
    - **Chaharshanbe Suri** – the last Tuesday evening and Wednesday before Nowruz (any year) – fire-red, orange and gold lights and faint flames, sparkles, stars, lanterns, sparklers and firecrackers; fire-festival greetings and praise ("Chaharshanbe Suri queen 🔥👑").
    - **Nowruz** – Farvardin 1–12 (starts at 00:00 on Nowruz, around 20–21 March; beats Easter/Spring when they overlap) – green, sky-blue, pink and gold lights and faint sabzeh sprouts, painted eggs, goldfish, mirrors, candles, tulips and an Isfahan tiled arch (Naqsh-e Jahan style); Nowruz greetings and praise ("Nowruz Mubarak", haft-sin, "Isfahan spring looks good on you 🌷👑").
    - **Sizdah Bedar** – Farvardin 13 (Nature Day, around 1–2 April) – green, blue, yellow and orange lights and faint kites, picnic baskets, an Isfahan bridge (Si-o-se-pol arches), butterflies, water waves and sprouts; picnic/nature greetings and praise ("Kite high, queen higher 🪁👑").
    - **Yalda** – 30 Azar and 1 Dey (around 20–21 December; beats Christmas on those days, Christmas resumes afterwards) – crimson, pomegranate red, midnight blue and gold lights and faint pomegranates, watermelon slices, candles, Hafez books, lanterns and stars; Yalda greetings and praise ("Yalda Mubarak, zendegim 🍎🕯️", "Hafez would write poems about you 📖👑").
    - **Sadeh** – 10 Bahman (late January / early February) – fire orange, gold and indigo lights and faint bonfires, flames, sun wheels, moons, stars and sparklers; greetings and praise ("Sadeh Mubarak 🔥👑").
    - **Sepandarmazgan** – 29 Bahman and 5 Esfand (Persian day of love, February) – rose, pink and gold lights and faint roses, hearts, love letters, candles, gifts and sparkles; greetings and praise ("Sepandarmazgan Mubarak, eshgham 💗", "Prettiest rose 🌹💖").
    - **Mehregan** – 16 Mehr (early October) – amber, rust and gold lights and faint autumn leaves, pomegranates, marigolds, suns, baskets and wheat; greetings and praise ("Mehregan Mubarak, eshgham 🍂", "Golden like Mehr ✨👑").
  - Overlap priority is Koningsdag → Yalda → Christmas → New Year → Sadeh → Sepandarmazgan → Chaharshanbe Suri → Nowruz → Sizdah Bedar → Mehregan → Easter → Lente → Zomer, so Yalda temporarily replaces Christmas, Nowruz/Sizdah Bedar replace Easter and Spring, and Koningsdag beats everything. Outside all windows there is no decor and the normal greeting/praise lists are used. The backdrop is fixed, `pointer-events: none` and faint (`--season-bg-opacity`, lower on light themes); bulbs have a soft twinkle disabled under `prefers-reduced-motion`. Except on Koningsdag, the Demon theme shows the decor only and keeps its greeting hidden and "Meal saved" toast.
- **Automatic backups** – every save is mirrored to two extra on-device stores (IndexedDB and Cache Storage). If the app's `localStorage` is cleared, the newest valid copy is restored automatically on the next launch and a "Backup restored" toast is shown. The app also asks the browser for persistent storage.
- **Backup file** – one-click JSON export and import. This is the only protection against uninstalling the app or clearing all website data; the API key is never included in a backup file. Logs, workouts, weights, maxes, workout templates and habit memory are included; progress photos stay in their on-device IndexedDB store.
- **Habit memory** – the app derives and stores a small profile from the meal and workout history (frequent meals, common ingredients, usual exercises with last used weights, latest weight). That memory is shown in **Settings → AI memory** and fed into the meal, whole-day and workout AI prompts so estimates and parsing personalise over time.
- **Fitness & workouts** – the persistent **Calories | Workout** tabs open the Fitness view with four tabs:
  - **Workout** – per-day workout log; add exercises from a **371-exercise library** taken from the Tamadu open exercise data (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)) with locally bundled exercise drawings (including the owner-supplied **Hip abduction (Machine)**, **Hyperextension**, **Preacher curl (Machine, single arm)**, **Incline bench press (Machine)** and **Chest press (Machine)**), grouped into nine body areas: **Chest, Shoulders, Back, Arms, Abs, Glutes, Legs, Calves and Endurance**, or add custom ones. Old short names (e.g. `Bicep Curl`, `Bench Press`, `Leg Extension`, `Hip Abduction`, `Hyper Extension`) still resolve to their library exercise for search, history, max prefill and progress. The exercise picker has a **Search exercises** box that filters across all body parts by name (e.g. `lateral`, `bench`) and shows each result's body part; clearing it returns to the body-part tabs. While a search query is active the picker keeps its full height and scrolls the search bar to the top, so few or zero results no longer make the sheet collapse and jump down the screen. Each exercise has sets with reps and weight per set; the weight field is clearly labelled **kg / arm** for two-arm dumbbell exercises (enter ONE dumbbell's weight, e.g. Lateral Raise) and **kg total** for bar/machine/single-weight exercises. The last session's sets and weights are remembered and prefilled when the exercise is added again. Each logged exercise shows its own estimated burn (`≈ N kcal burned`). Exercises can be deleted with Undo. **AI / upload** accepts a text description, workout file (any file read as text such as CSV/JSON/notes, or a workout photo/screenshot) and organises it into exercises with sets automatically; AI batches can be undone.
  - **Cardio** – there are no cardio options in the exercise library; use **Add cardio** to type which cardio you did (`Running`, `Cycling`, `Walking`, `Swimming`, `Rowing`, `Jump rope`, etc.), how many minutes and optionally a pace/speed/intensity (`5:30 /km`, `20 km/h`, `moderate`). The dialog previews the estimate before saving, and cardio entries can be edited or deleted with Undo. Estimates use MET values based on the activity, pace/speed/intensity and your latest logged weight (fallback 65 kg), e.g. 30 min running at 5:30 /km ≈ 358 kcal at 65 kg.
  - **My maxes** – save your current personal max weight and max reps for any exercise without logging a workout, so new users can set everything up on day one. Add them one at a time from the illustrated picker, or paste a whole list in one go with **Import maxes** (one exercise per line, e.g. `Bench Press: 60 kg x 8`, `Squat 80kg 10 reps`, `Pull-Up: 12 reps`, or CSV `Bench Press, 60, 8`; existing names are updated). Maxes appear in the **Personal maxes** list with a **Search personal maxes** box (matches names, old aliases and body parts; edit/delete with Undo). Each max has **Use today**, which opens today's workout prefilled from that max's sets, weight and reps so you can adjust them and save without picking through the catalog. Searching the max list automatically scrolls the search bar to just below the header and keeps enough space below it even when only one result matches. Maxes also show in the exercise picker and prefill that exercise's sets when added; they are also remembered in AI memory.
  - **Progress** – search your logged exercises instead of using a dropdown: the search bar filters an inline list of exercise buttons (matching names, aliases and body parts), automatically shows the first match and lets you tap any result to switch the graphs. Typing keeps the search bar at the top just like the other search bars, and leaving/reopening the Progress tab clears the search. Two SVG graphs are shown for the selected exercise: **Max set PR (reps + weight)**, which combines each session's best set using estimated 1-rep max (Epley) and marks every new PR with a `PR` point, and **Max weight**, which tracks the heaviest single-set weight regardless of reps and marks the all-time max with `MAX`; the summary shows the best PR set, its e1RM and the all-time max weight.
  - **Workout calendar** – the **Workout calendar** button in Fitness opens a separate month overview like the calories calendar. Worked-out days are highlighted with a dumbbell mark, show the day's calories burnt (cached AI estimate when available, otherwise the research-based estimate) and a badge with the number of PRs broken that day (`0 PRs` when none); days without workouts show a dash. The summary shows days worked out, total kcal burnt, average kcal per workout day and total PRs broken. Previous/next month, **Jump to this month**, **Back to workouts**, and tapping any day opens that day's workout.
  - **Weight** – add weight entries by date, see latest weight and change vs previous, a weight history graph and a deletable list.
  - **Photos** – take or upload body progress photos (stored locally in IndexedDB, compressed), edit each photo's date (so older photos from before the app can be added), delete them, and **Analyze progress** uses AI vision to compare the latest-dated photo with the previous one and reports observations for Arms, Legs, Back, Shoulders, Chest, Butt / Glutes and Stomach. Photos are always sorted and compared by their chosen photo date.
  - **Workout burn & suggested calorie budget** – estimates calories burned per exercise and per cardio entry (`≈ N kcal burned` on each item) and for the day's total, then shows a suggested intake (`daily target + workout burn`) in the Fitness view and under the day's calories meter. With an API key configured, **DeepSeek estimates each item's burn** using a physiology prompt (MET ranges, body weight, sets/reps/weight, per-arm dumbbells, cardio pace) and the result is cached per day/workout signature; stale responses and incomplete item lists are ignored. Without AI or if it fails, a research-based fallback sums every set with a per-set base (`5 kcal`, scaled by body weight), `0.005 kcal per kg-rep` for weighted sets (100 kg × 10 reps ≈ 10 kcal) and `0.35 kcal per rep` for bodyweight sets (plus added weight). The burn card shows whether the number is an AI estimate or research-based fallback.
  - **Exercise illustrations** – locally bundled Tamadu exercise drawings (`images/exercises/*.webp`, 224×224, ~1 MB total; CC BY-SA 4.0, attributed in Settings and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)); exercises without a drawing fall back to locally bundled Material Design Icons (Pictogrammers Free License). No external images or runtime imports. After the first load the service worker warms all 371 drawings into the offline cache so they remain available without a connection.
  - **Calories / Workout tabs** – inside the app a persistent two-tab switch (Calories | Workout) replaces the old toggleable dumbbell button. Tapping Workout always opens the workout section and tapping Calories always opens the calorie day view; tapping the active tab never deselects it. The calorie month and workout calendar belong to their respective tabs.
  - **Copy a previous day** – the day view has a **Copy previous day** button. Pick an earlier date and choose Meals, Workout or both; meals, exercises, sets, cardio and notes are copied with fresh IDs, daily limits are respected, maxes are synced and the whole copy can be undone.
  - **Workout templates & same as last time** – **Templates** opens a compact dialog that saves the current day's exercises and cardio as a named template. Templates persist in localStorage, can be applied to any workout day in one tap (with Undo) and deletions go to Recently deleted. In the exercise editor, **Same as last time** refills the set rows from the most recent earlier session of that exercise so weights/reps can be adjusted. Exercises also accept an optional **Notes** field (form cues, how it felt), shown on the workout card, copied with days/templates and preserved in backups.
  - **New PR badges & automatic maxes** – the workout cards show a **New PR** badge for recent sessions (last 14 days) that set a new estimated-1RM PR for that exercise. Whenever a workout is saved (manual, AI, copy or template) and beats an existing max by estimated 1RM — or creates a max for a new exercise/bodyweight reps — the personal max is created/updated automatically without ever lowering an existing max.
  - **Weekly recap** – the **Weekly recap** button asks the AI to review the last 7 days (meals, workouts, cardio, weight, maxes, PRs and progress photos) and returns a short summary, wins and actionable suggestions.
  - **Workout voice logging** – the AI workout dialog has a microphone button. Speaking a quick description automatically sends it for parsing; voice logging only maps to exercises you have logged (or maxed) before, ignores unknown exercises and tells you how many were skipped.
  - **Home AI assistant** – the home screen has an **Ask AI / quick log** box with text and a microphone. It answers questions using recent app data (last 7 days of meals and workouts, recent weights, maxes, recent PRs and progress-photo analyses) and can log meals, workouts with notes, cardio, weight and maxes to the day you name (or today), with a single Undo that rolls back every change from that message.
  - **Recently deleted** – Settings keeps deleted meals, exercises, cardio, weights, maxes, workout templates and progress photos for 7 days. Every item can be restored or permanently removed, and anything older than 7 days is purged automatically on launch and when Settings opens; existing Undo toasts still work immediately.
  - **Update available** – when the service worker detects a new deployment, a persistent banner offers **Reload** to load the latest version; first installs never show the prompt.
- **Offline shell** – service worker caches the app and exercise drawings; only AI requests need the network.

## Phone compatibility

- `manifest.json`, Apple touch icon and `apple-mobile-web-app-capable` for Home Screen installs without browser chrome.
- Safe-area insets (`env(safe-area-inset-*)`) for the notch, Dynamic Island and swipe bar. The `html`/`body` backgrounds follow the active theme and dark themes set `color-scheme: dark`; on every theme change the app also updates `meta[name="theme-color"]`, sets `meta[name="color-scheme"]`, and swaps the manifest between `manifest.json` and `manifest-dark.json` (differing only in `background_color`) so the iPhone home-indicator area and browser toolbars follow the theme. Because iOS/Android only re-read those hints on a fresh load, a tiny inline head script applies the saved theme before first paint — explicitly forcing the light hints too, so a phone in system dark mode does not keep dark bars under the light app theme — and saving a new theme reloads the page once. Both manifests omit `theme_color` on purpose: an installed Android WebAPK bakes `theme_color` into its bottom navigation bar at install time, so omitting it lets the bar follow the phone's system light/dark mode instead of being locked to one colour (re-add the Home Screen app once after this change to refresh the shell).
- Two photo inputs: `capture="environment"` (`accept="image/*"`) opens the rear camera app directly on iPhone and Android; a second `accept="image/*"` input without `capture` opens the library / "Take Photo or Photo Library" chooser. Both feed the same compression + analysis flow.
- Photos are drawn to a canvas before upload, avoiding Safari memory crashes with HEIC / large photos.
- Inputs are 16 px+ so iOS Safari does not zoom on focus.

## AI provider

Settings default to DeepSeek: base URL `https://api.deepseek.com/v1`, model `deepseek-chat`. Any OpenAI-compatible `POST <baseUrl>/chat/completions` endpoint works.

- Text logging works with any chat model.
- Photo logging needs a **vision-capable** model. DeepSeek's public `deepseek-chat` model is text-only; point the base URL and model at a vision endpoint (or your own proxy, e.g. a `deepseek-flash` deployment) to analyze photos.
- The endpoint must allow browser requests (**CORS**) — the app calls it directly from the page.
- The app asks for JSON via `response_format: { type: "json_object" }` and retries once without it if the endpoint rejects that field.
- The API key is stored only in this device's `localStorage`, never in the repo or backup file.

## Data & storage

Everything lives in `localStorage` on the device:

- `calorietracker.settings.v1` – `{ apiKey, baseUrl, model, theme, showFavourites, showSeasonalThemes, targets: { calories, protein, carbs, fat } }`. `theme` is `princess` (default), `princess-dark` or `black-red`; legacy value `midnight` resolves to `black-red`. `showFavourites` defaults to `true` and hides the “log again” strip when `false`; `showSeasonalThemes` defaults to `true` and turns off all date-based themes (decor, seasonal greetings/praise and King's Day forcing) when `false`. The old `profileSex` key is ignored and dropped on load.
- `calorietracker.log.v1` – `{ "YYYY-MM-DD": [meal, …] }` keyed by local date. A meal is `{ id, name, calories, protein, carbs, fat, ingredients[], group: "breakfast" | "lunch" | "dinner" | "snack", description, source: "photo" | "text", createdAt }`. `description` keeps the typed details (or the composed name + ingredients for photo/manual meals) for AI re-analysis. Meals saved before groups existed (or imported without one) get their group inferred from `createdAt`'s local hour: 05–10 breakfast, 11–15 lunch, 16–21 dinner, otherwise snack. On load, invalid date keys are ignored and legacy meals missing an `id` or storing ingredients as a string are repaired so they can still be edited and deleted.
- `calorietracker.aiburn.v1` – cached AI workout-burn estimates per date, keyed by a signature of that day's exercises/cardio and latest body weight; not part of backups.
- `calorietracker.installHintDismissed` – remembers that the iOS install banner was dismissed.
- `calorietracker.savedAt.v1` – timestamp of the latest local save, used to decide whether a mirror is newer than local data.
- `calorietracker.workouts.v1` – `{ "YYYY-MM-DD": [entry, …] }`. An exercise entry is `{ id, name, bodyPart: "chest" | "shoulders" | "back" | "arms" | "abs" | "glutes" | "legs" | "calves" | "endurance", sets: [{ reps, weight }], createdAt }`; legacy exercise names are matched through `LEGACY_EXERCISE_ALIASES` (`canonicalExerciseName()`). For two-arm dumbbell exercises `weight` is the weight of one dumbbell (per arm), otherwise the total weight, derived by `exerciseUsesPerArmWeight()`. A cardio entry is `{ id, kind: "cardio", name, minutes, pace, met, kcal, weightKg, createdAt }`; cardio entries are excluded from exercise history, max prefill, progress graphs and habit exercise memory but count toward the day's burn and suggested intake.
- `calorietracker.weights.v1` – `{ "YYYY-MM-DD": kg }` for body weight entries (kg, 20–500).
- `calorietracker.maxes.v1` – `{ "exercise name lowercased": { name, bodyPart, weight, reps, updatedAt } }` for personal maxes saved independently of workouts.
- `calorietracker.habits.v1` – derived AI memory snapshot `{ meals, ingredients, exercises, maxes, groups, weightKg, updatedAt }`; rebuilt after meal/workout/weight/max changes and after mirror restore.
- Progress photos live in IndexedDB database `calorietracker-photos`, object store `photos` (records `{ id, date, createdAt, dataUrl, note, analysis }`).

### Automatic backups

Every change to the log or settings is also written as a `{ savedAt, log, settings }` snapshot to two independent stores:

- IndexedDB database `calorietracker-mirror`, object store `kv`, key `snapshot`.
- Cache Storage cache `calorietracker-mirror` (the service worker keeps this cache when it cleans up old app caches).

On launch the newest valid snapshot of those two is compared with `calorietracker.savedAt.v1`. It is restored when it is newer than local data, or when local storage has no meals but the snapshot has some. Local data that is newer is kept and mirrored again. Corrupt or missing snapshots are ignored, and mirror failures never block the app. The app calls `navigator.storage.persist()` so the browser is less likely to evict its storage.

A Home Screen web app on iOS 17+ has its own storage, separate from Safari tabs, so it is not subject to Safari's 7-day script-storage cap. Keeping the app installed and opening it now and then keeps the data safe. Uninstalling the app or clearing all website data removes these on-device copies — an exported `.json` backup (Settings → Export backup) is the only copy that survives that.

Backup files contain `{ app: "FitnessTracker", version: 1, exportedAt, targets, log, workouts, weights, maxes, habits }` and are merged by meal `id` on import. Imports are sanitized: only valid `YYYY-MM-DD` date keys are accepted, ids are deduplicated (also within one file), and every field is clamped to the limits below.

### Limits (everything is bounded)

- Meal name ≤ 80 chars, ≤ 20 ingredients of ≤ 80 chars each, description ≤ 2000 chars (whole-day description ≤ 4000 chars, max 8 meals per batch).
- Workouts: ≤ 30 exercises per day, ≤ 30 cardio entries per day, ≤ 30 sets per exercise, reps 0–500, weight 0–500 kg; personal maxes weight 0–500 kg / reps 0–500; body weight entries 20–500 kg (future dates rejected); workout text ≤ 2000 chars per request, uploaded file text ≤ 12000 chars; progress-photo analysis compares the latest two photos and keeps photos in IndexedDB (compressed to 800 px JPEG). The app blocks adding beyond these limits and keeps exercise/cardio caps separate on load.
- Calories per meal ≤ 20,000 kcal, each macro ≤ 2,000 g; daily targets ≤ 20,000 kcal / 2,000 g per macro.
- API key ≤ 500 chars, base URL ≤ 300, model ≤ 120.
- Month navigation stops at January 1970; day navigation stops at 1970-01-01; future days are unreachable.
- Out-of-range or corrupted stored values are clamped when loaded/rendered, so the UI never shows runaway numbers or overflows.

## Project layout

The app is vanilla HTML/CSS/JS with **no build step**. Scripts are plain `<script defer>` files loaded in dependency order from `index.html` (shared global scope, zero dependencies at runtime).

- `index.html` – app shell, dialogs, ordered script tags.
- `styles.css` – theme variables (`:root` = Princess, `[data-theme="princess-dark"]`, `[data-theme="black-red"]`, `[data-theme="orange"]`) and layout.
- `js/utils.js` – small pure helpers.
- `js/calendar.js` – dates: Gregorian Easter computus, Solar Hijri (Jalali) ↔ Gregorian conversion, Nowruz, Chaharshanbe Suri, King's Day rule, date-key helpers.
- `js/content.js` – base (non-seasonal) greetings and praise.
- `js/seasons/` – one self-contained data pack per seasonal theme (`christmas.js`, `new-year.js`, `kings-day.js`, `easter.js`, `lente.js`, `zomer.js`, `chaharshanbe-suri.js`, `nowruz.js`, `sizdah-bedar.js`, `yalda.js`, `sadeh.js`, `sepandarmazgan.js`, `mehregan.js`) + `registry.js`/`index.js` which merge them by priority and expose `seasonInfo(date)`.
- `js/icons.js` – locally bundled Material Design Icons paths (Pictogrammers Free License) for calories, weight, body-part and exercise fallback icons.
- `js/exercise-library.js` – generated `TAMADU_EXERCISES` (371 exercises with name, body part, equipment, type and local image path) and `LEGACY_EXERCISE_ALIASES` (old short names → library exercise); exercise data and drawings are Tamadu open data based on wger.de, CC BY-SA 4.0 (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)), plus the owner-supplied Hip abduction (Machine), Hyperextension, Preacher curl (Machine, single arm), Incline bench press (Machine) and Chest press (Machine) images.
- `images/exercises/` – 371 locally bundled exercise drawings (small WebP, 224×224, ~1 MB total); regenerate/extend this folder together with `exercise-library.js` whenever the catalog changes.
- `js/workout-catalog.js` – nine body-part constants, `EXERCISE_CATALOG` (Tamadu library), per-arm/legacy alias/image/search helpers (`canonicalExerciseName`, `exerciseImageFor`, `exerciseMatchesSearch`), workout/cardio/weight/max normalisers (`isCardioEntry`, `normalizeWorkoutEntry`) and `exerciseArt(part, name)`/`cardioArt(name)` artwork (Tamadu drawing when available, MDI SVG fallback).
- `js/cardio.js` – cardio MET tables and `estimateCardioBurn` for running, walking, cycling, swimming, rowing, elliptical, jump rope, stairs, hiking, boxing, dance and HIIT, including pace/speed parsing (`5:30 /km`, `20 km/h`, `mph`) and intensity words.
- `js/backup.js` – snapshot mirror (IndexedDB + Cache Storage) and JSON export/import for log, workouts, weights, maxes, templates and habits.
- `js/state.js` – keys, defaults, limits, element map (`el`), mutable state, settings/log/workout/weight/max/template/habit persistence.
- `js/trash.js` – 7-day recently-deleted store for meals, exercises, cardio, weights, maxes, templates and (via deletedAt in IndexedDB) photos; Settings list, restore/permanent delete and expiry.
- `js/home-ai.js` – recent app-data context builder, home AI text/voice handler and action applier (meals, workouts, cardio, weight, max) with batch Undo.
- `js/habits.js` – habit memory derived from meals/workouts/weights, prompt context and Settings summary.
- `js/theme.js` – theme selection and the forced orange King's Day theme.
- `js/decor.js` – lights string, faint non-overlapping backdrop motifs, seasonal decor refresh.
- `js/ui.js` – greeting/praise rendering, day (grouped meals, favourites strip), month and fitness view switching, toast with optional Undo action.
- `js/celebrate.js` – protein-target detection and the canvas confetti burst.
- `js/ai.js` – prompts, image compression (800 px JPEG 0.8), OpenAI-compatible request and response parsing, meal/day/workout/burn/progress-photo/weekly-recap/home-assistant analysis.
- `js/voice.js` – Web Speech API dictation for meal description fields, workout AI and home AI (hidden when unsupported); dispatches `voice:complete` on the target input when dictation ends.
- `js/editor.js` – review/edit dialog for new and existing meals, meal-group picker, AI re-analyze, quick “log again”.
- `js/settings.js` – settings form (theme, display toggles, AI memory summary, AI provider, targets, backup, recently deleted) and install hints.
- `js/fitness.js` – fitness view: workouts and sets, notes, same-as-last-time, copy day, templates, auto maxes, PR badges, workout voice, weekly recap, personal maxes, exercise picker/editor, AI workout dialog, progress charts, weight tracker, progress photos and burn suggestion.
- `js/app.js` – event wiring, Calories/Workout tab navigation, update-available banner, service-worker registration, `init()`.
- `sw.js` – network-first service worker with offline cache (`ASSETS` lists every script, style and icon).
- `manifest.json`, `manifest-dark.json`, `icons/` – PWA metadata (light and dark `background_color`; both intentionally omit `theme_color` so installed Android WebAPKs don't lock the bottom bar to one colour) and PNG icons (`favicon-32`, `icon-192`, `icon-512`, `apple-touch-icon`, `icon-maskable-512`), generated from the app icon artwork.
- `tests/` – `node:test` + `playwright-core` suites: `core`, `fitness`, `seasons`, `calendar`, `backup`, `content`.
- `scripts/` – `dev.mjs` (local server), `bump.mjs` (version bump), `check-assets.mjs`, `preview-themes.mjs`.
- `AGENTS.md` – conventions, invariants and step-by-step recipes for AI/contributor edits.
- `README.md` – this file.

## Run locally

```powershell
npm install      # dev tools only (playwright-core, eslint, prettier)
npm run dev      # http://127.0.0.1:8123
```

`python -m http.server 8123` also works. A service worker and install prompt need HTTPS or `localhost`.

## Tests & checks

```powershell
npm test             # full browser + unit suite (needs Chrome)
npm run lint         # eslint + prettier --check
npm run check:assets # index.html ↔ sw.js ASSETS ↔ cache version consistency
npm run bump         # bump ?v=N + CACHE version everywhere
npm run preview:themes # screenshots every season into previews/
```

The suite verifies the home screen split and AI assistant, logging flow, legacy meal repair, favourites/log-again + undo, meal groups, protein confetti, AI re-analyze with previous analysis context (review, edit and voice input), settings + dark safe-area colours, month view, fitness (371-exercise catalog with all local images and nine body areas, catalogue search + legacy aliases, workout sets/history prefill, same-as-last-time, exercise notes, copy previous day, templates, automatic max updates, recent PR badges, Calories/Workout persistent tabs, workout voice restricted to history, weekly AI recap, update banner, research-based strength burn + cardio MET estimates + AI item burn, cardio limits/validation, 30-exercise/30-set daily caps, per-arm vs total weight rules, canonical alias progress, deleting workouts updates progress, workout calendar with burnt calories and PR counts, personal maxes with search + quick Use today + prefill + Undo, AI text/file parsing, habit memory, burn suggestion, PR/max-weight progress graphs, weight tracker with Undo, progress photos + AI comparison including butt/glutes and stomach, deleting during analysis safety, recently-deleted recovery and 7-day expiry), every seasonal theme (dates, greetings, praise, palettes, non-overlapping decor, no Dutch outside King's Day, forced orange on King's Day), offline exercise-image caching, Easter/Jalali calendars across 2025–2200, backup/restore + open-settings refresh and content invariants. A ready GitHub Actions workflow lives in `scripts/ci-workflow.yml`: copy it to `.github/workflows/ci.yml` (push with a workflow-scoped token) to run `check:assets`, `lint` and `test` on pushes and PRs.

## Deploy to GitHub Pages

1. Push this folder to `AdrianKrantz/CalorieTracker` (`main`).
2. Repository **Settings → Pages → Build and deployment → Deploy from a branch**: branch `main`, folder `/ (root)`.
3. Open https://adriankrantz.github.io/CalorieTracker/.

## Install on a phone

- **iPhone:** open the URL in Safari → **Share** → **Add to Home Screen**.
- **Android:** open the URL in Chrome → **⋮** → **Install app** (or the Install button in the header).

## Making changes

The service worker fetches network-first, and assets are versioned so a device with an old cache never mixes old JS/CSS with new HTML. One version `?v=N` is shared by `styles.css` and every `js/**/*.js`, and must match `CACHE = 'calorietracker-vN'`.

1. Edit the focused file(s) under `js/` (seasonal content lives in `js/seasons/<key>.js`).
2. If you added a script, add it to the ordered `<script>` tags in `index.html` and to `ASSETS` in `sw.js`.
3. Run `npm run bump` (updates every `?v=N` in `index.html` and `sw.js`, and the cache name). Never bump by hand.
4. Run `npm run check:assets`, `npm run lint` and `npm test`.
5. When the app logo changes, regenerate the PNG set in `icons/` and bump the icon query `?v=N` (currently `?v=6`) in `index.html`, `manifest.json` and `sw.js`. Exercise/calorie/weight icons are bundled MDI paths from `js/icons.js` (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)); keep new paths in `js/icons.js` and copy any inline `index.html` icon path from the same source.

See [AGENTS.md](./AGENTS.md) for the invariants (King's Day forced orange, Dutch only on King's Day, no first-person praise, no hardcoded years, season priority order, decor rules, data schema) and a checklist for adding a new seasonal theme.
