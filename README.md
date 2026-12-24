# CalorieTracker

A mobile-first Progressive Web App that logs calories and macros from food photos (or a typed description). Built to install cleanly on **iPhone (Safari)** and **Android (Chrome)**.

**Live app:** https://adriankrantz.github.io/CalorieTracker/

## Features

- **Photo logging** – pick or take a photo, it is compressed on-device (max 800 px, JPEG 0.8) and sent to an OpenAI-compatible vision model.
- **Text logging** – describe the meal instead of photographing it.
- **Editable results** – every AI estimate can be adjusted before it is saved.
- **Daily progress** – calories, protein, carbs and fat against your targets.
- **History** – date switcher for past days, delete individual meals.
- **Month overview** – calendar button in the header opens a month page: summary (days logged, average kcal, days over goal, net vs goal) and a per-day grid showing each day's calories and how far over or under the calorie goal it was, with back navigation through all previous months. Tap a day to open it.
- **Settings** – API key, base URL, model, daily targets and theme stored in `localStorage`.
- **Themes** – three per-device themes, picked at the top of Settings: **Princess** (soft pink, default), **Dark Princess** (dark mode with pink accents) and **Black & Red** (black with red accents).
- **Backup** – one-click JSON export and import (iPhone clears unused web-app storage after 7 days).
- **Offline shell** – service worker caches the app; only AI requests need the network.

## Phone compatibility

- `manifest.json`, Apple touch icon and `apple-mobile-web-app-capable` for Home Screen installs without browser chrome.
- Safe-area insets (`env(safe-area-inset-*)`) for the notch, Dynamic Island and swipe bar.
- `<input type="file" accept="image/*">` without `capture`, so iOS and Android both offer "Take Photo" or "Photo Library".
- Photos are drawn to a canvas before upload, avoiding Safari memory crashes with HEIC / large photos.
- Inputs are 16 px+ so iOS Safari does not zoom on focus.

## AI provider

Settings default to DeepSeek: base URL `https://api.deepseek.com/v1`, model `deepseek-chat`. Any OpenAI-compatible `POST <baseUrl>/chat/completions` endpoint works.

- Text logging works with any chat model.
- Photo logging needs a **vision-capable** model. DeepSeek's public `deepseek-chat` model is text-only; point the base URL and model at a vision endpoint (or your own proxy, e.g. a `deepseek-flash` deployment) to analyze photos.
- The endpoint must allow browser requests (**CORS**) — the app calls it directly from the page.
- The API key is stored only in this device's `localStorage`, never in the repo or backup file.

## Run locally

```powershell
python -m http.server 8123
# open http://localhost:8123
```

A service worker and install prompt need HTTPS or `localhost`.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository (e.g. `AdrianKrantz/calorietracker`).
2. Repository **Settings → Pages → Build and deployment → Deploy from a branch**: branch `main`, folder `/ (root)`.
3. Open `https://<user>.github.io/calorietracker/`.

## Install on a phone

- **iPhone:** open the URL in Safari → **Share** → **Add to Home Screen**.
- **Android:** open the URL in Chrome → **⋮** → **Install app** (or the Install button in the header).
