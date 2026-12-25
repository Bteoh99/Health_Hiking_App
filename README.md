# Trailmark – hiking tracker

A small installable web app (PWA) for tracking hikes on your phone.

- **Distance** from GPS, with filtering for jitter and bad fixes
- **Elevation**: current altitude, total gain and loss, highest point, live elevation profile
- **Estimated calories** from body weight + backpack weight, walking speed and slope (ACSM walking equation)
- Time, average pace, route outline, pause / resume
- Past hikes saved on the phone, exportable as GPX
- Works offline once installed; keeps the screen awake while recording

No server and no account: all data stays in the phone's browser storage.

## Install on your phone

1. Open the app's GitHub Pages link in Chrome (Android) or Safari (iPhone).
2. Android: menu ⋮ → **Add to Home screen** / **Install app**.
   iPhone: Share → **Add to Home Screen**.
3. Allow location when asked.

Keep the app open with the screen on while hiking: phones pause GPS for web apps when the screen locks.

## How the data is processed

See the block diagram in [`docs/data-flow.html`](docs/data-flow.html). It's also online at
https://bteoh99.github.io/Health_Hiking_App/docs/data-flow.html.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: UI, GPS processing, elevation and calorie maths, storage |
| `sw.js` | Service worker that caches the app for offline use |
| `manifest.webmanifest` | App name, colours and icons for installing |
| `icon-*.png` | App icons |
| `docs/data-flow.html` | Block diagram of how GPS data becomes distance, elevation and calories |

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. GPS needs `https` or `localhost`.

## Notes on accuracy

- GPS altitude is typically off by 10–20 m; gain/loss use smoothing and a 4 m threshold so noise isn't counted as climbing.
- Calories are estimates for guidance, not a measurement.
