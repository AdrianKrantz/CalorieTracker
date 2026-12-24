# CalorieTracker

A mobile-first Progressive Web App that logs calories and macros from food photos (or a typed description). Built to install cleanly on **iPhone (Safari)** and **Android (Chrome)**.

**Live app:** https://adriankrantz.github.io/CalorieTracker/

## Features

- **Photo logging** – **Take photo** opens the camera directly (`capture="environment"`), **Photo library** lets you pick an existing picture (`accept="image/*"`). Either is compressed on-device (max 800 px, JPEG 0.8) and sent to an OpenAI-compatible vision model.
- **Text logging** – describe the meal instead of photographing it.
- **Editable results** – every AI estimate can be adjusted before it is saved.
- **Manual meals** – save a meal by hand (no AI key needed), and edit any saved meal later with the pencil button (manual edits only, no AI call).
- **Daily progress** – calories, protein, carbs and fat against your targets.
- **History** – date switcher for past days, manually edit or delete saved meals.
- **Month overview** – calendar button in the header opens a month page: summary (days logged, average kcal, days on target, balance vs goal) and a per-day grid showing each day's calories and how it compares to the daily goal, with back navigation through all previous months. Tap a day to open it.
- **Settings** – API key, base URL, model, daily targets and theme stored in `localStorage`.
- **Themes** – three per-device themes, picked at the top of Settings:
  - **Princess** (default) – clean white surfaces with pink accents.
  - **Dark Princess** – clean near-black surfaces with pink accents.
  - **Demon** – black with red accents.
  - **Orange** – a fixed fourth theme that can't be picked; it overrides everything automatically on King's Day (see below).
- **Princess extras** – only when Princess or Dark Princess is active: a time-of-day greeting under the date (`Good morning …`, `Good afternoon …`, `Good evening …`, `Good night …` + an endearment + a favourite emoji) and a random motivational message instead of the plain "Meal saved" toast when logging a meal. Both mix English and Persian (Latin and script); Dutch wording only appears on King's Day. Demon keeps the plain toasts and hides the greeting, except on King's Day when orange greetings, praise and theme are forced for everyone.
- **Seasonal touches** – automatic from the device date, for every year without hard-coded dates (no badge or permanent label). Each season adds a slim string of lights under the header that never repeats the same bulb twice in a row (Christmas strictly alternates red and green), seven faint background motifs that never overlap, randomly rotated and recoloured on every launch, and its own greeting/praise wording. Greeting/praise wording is English + Persian on every day **except King's Day**, which is the only day with Dutch wording:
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
- **Backup file** – one-click JSON export and import. This is the only protection against uninstalling the app or clearing all website data; the API key is never included in a backup file.
- **Offline shell** – service worker caches the app; only AI requests need the network.

## Phone compatibility

- `manifest.json`, Apple touch icon and `apple-mobile-web-app-capable` for Home Screen installs without browser chrome.
- Safe-area insets (`env(safe-area-inset-*)`) for the notch, Dynamic Island and swipe bar.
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

- `calorietracker.settings.v1` – `{ apiKey, baseUrl, model, theme, targets: { calories, protein, carbs, fat } }`. `theme` is `princess` (default), `princess-dark` or `black-red`; legacy value `midnight` resolves to `black-red`.
- `calorietracker.log.v1` – `{ "YYYY-MM-DD": [meal, …] }` keyed by local date. A meal is `{ id, name, calories, protein, carbs, fat, ingredients[], source: "photo" | "text", createdAt }`.
- `calorietracker.installHintDismissed` – remembers that the iOS install banner was dismissed.
- `calorietracker.savedAt.v1` – timestamp of the latest local save, used to decide whether a mirror is newer than local data.

### Automatic backups

Every change to the log or settings is also written as a `{ savedAt, log, settings }` snapshot to two independent stores:

- IndexedDB database `calorietracker-mirror`, object store `kv`, key `snapshot`.
- Cache Storage cache `calorietracker-mirror` (the service worker keeps this cache when it cleans up old app caches).

On launch the newest valid snapshot of those two is compared with `calorietracker.savedAt.v1`. It is restored when it is newer than local data, or when local storage has no meals but the snapshot has some. Local data that is newer is kept and mirrored again. Corrupt or missing snapshots are ignored, and mirror failures never block the app. The app calls `navigator.storage.persist()` so the browser is less likely to evict its storage.

A Home Screen web app on iOS 17+ has its own storage, separate from Safari tabs, so it is not subject to Safari's 7-day script-storage cap. Keeping the app installed and opening it now and then keeps the data safe. Uninstalling the app or clearing all website data removes these on-device copies — an exported `.json` backup (Settings → Export backup) is the only copy that survives that.

Backup files contain `{ app: "CalorieTracker", version: 1, exportedAt, targets, log }` and are merged by meal `id` on import. Imports are sanitized: only valid `YYYY-MM-DD` date keys are accepted, ids are deduplicated (also within one file), and every field is clamped to the limits below.

### Limits (everything is bounded)

- Meal name ≤ 80 chars, ≤ 20 ingredients of ≤ 80 chars each, description ≤ 600 chars.
- Calories per meal ≤ 20,000 kcal, each macro ≤ 2,000 g; daily targets ≤ 20,000 kcal / 2,000 g per macro.
- API key ≤ 500 chars, base URL ≤ 300, model ≤ 120.
- Month navigation stops at January 1970; day navigation stops at 1970-01-01; future days are unreachable.
- Out-of-range or corrupted stored values are clamped when loaded/rendered, so the UI never shows runaway numbers or overflows.

## Project layout

- `index.html` – app shell and dialogs.
- `styles.css` – theme variables (`:root` = Princess, `[data-theme="princess-dark"]`, `[data-theme="black-red"]`, `[data-theme="orange"]`) and layout.
- `app.js` – state, AI requests, day/month views, themes, seasonal calendar (Gregorian Easter computus, Solar Hijri/Jalali conversion, Dutch & Persian days), greetings and praise messages.
- `sw.js` – network-first service worker with offline cache.
- `manifest.json`, `icons/` – PWA metadata and the strawberry logo (SVG sources + rendered PNGs).
- `README.md` – this file.

## Run locally

```powershell
python -m http.server 8123
# open http://localhost:8123
```

A service worker and install prompt need HTTPS or `localhost`.

## Deploy to GitHub Pages

1. Push this folder to `AdrianKrantz/CalorieTracker` (`main`).
2. Repository **Settings → Pages → Build and deployment → Deploy from a branch**: branch `main`, folder `/ (root)`.
3. Open https://adriankrantz.github.io/CalorieTracker/.

## Install on a phone

- **iPhone:** open the URL in Safari → **Share** → **Add to Home Screen**.
- **Android:** open the URL in Chrome → **⋮** → **Install app** (or the Install button in the header).

## Making changes

The service worker fetches network-first, and assets are versioned with `?v=N` query strings so a device with an old cache never mixes old JS/CSS with new HTML. When you change files:

1. Bump `styles.css?v=N` / `app.js?v=N` in `index.html` and the matching entries in the `ASSETS` list in `sw.js`.
2. Bump the icon query (`icons/…?v=N`) in `index.html`, `manifest.json` and `sw.js` when icon files change.
3. Bump the `CACHE` name in `sw.js`.
