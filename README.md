# Trailmark – hiking tracker

A small installable web app (PWA) for tracking hikes on your phone.

- **Distance** from GPS, with filtering for jitter and bad fixes
- **Elevation**: current altitude, total gain and loss, highest point, live elevation profile
- **Estimated calories** from body weight + backpack weight, walking speed and slope (ACSM walking equation)
- **Route map** (Leaflet) with Topo (trails & contours, OpenTopoMap) and Street (OpenStreetMap) layers,
  live position and a Map button for past hikes. Map tiles you've viewed are kept on the phone for use without signal
- Time, average pace, pause / resume
- Past hikes saved on the phone, exportable as GPX
- Works offline once installed; keeps the screen awake while recording

No server and no account: all data stays in the phone's browser storage.

## Android app (keeps GPS on with the screen locked)

Web apps lose GPS when the phone's screen locks. The Android app records in the background
instead, showing a "Trailmark is recording your hike" notification while it does.

1. On your phone, open the latest release: https://github.com/Bteoh99/Health_Hiking_App/releases/latest
2. Tap **Trailmark.apk** to download it, then open it and allow your browser to install apps.
3. Open Trailmark, allow **notifications** and **location** (while using the app, precise).
4. Honor / Huawei: Settings → Battery → App launch → Trailmark → **Manage manually**, all switches on.

New versions are built automatically by GitHub Actions on every push to `main` and install over the
old one, keeping your saved hikes. Needs Google Play services on the phone (for location).

Hikes saved in the web version stay in the web version; the two don't share storage.

## Install the web version on your phone

1. Open the app's GitHub Pages link in Chrome (Android) or Safari (iPhone).
2. Android: menu ⋮ → **Add to Home screen** / **Install app**.
   iPhone: Share → **Add to Home Screen**.
3. Allow location when asked.

Keep the app open with the screen on while hiking: phones pause GPS for web apps when the screen locks.

## How the data is processed

See the block diagram in [`docs/data-flow.html`](docs/data-flow.html). It's also online at
https://bteoh99.github.io/Health_Hiking_App/docs/data-flow.html.

## Elevation gain and loss formula

All heights are the phone's GPS altitude in metres. Symbols: `A_raw` = altitude from one GPS reading,
`A` = smoothed altitude, `R` = reference level (the last height that was counted), `STEP` = 4 m.

1. **Filter readings.** Ignore a reading if its horizontal accuracy is worse than 35 m, or if it would
   mean moving faster than 8 m/s (29 km/h) beyond its accuracy. Readings with no altitude are skipped for elevation.
2. **Smooth the altitude** (exponential moving average, weight 0.3):
   `A = A_raw` for the first reading, then `A = A + 0.3 × (A_raw − A)`.
3. **Start.** `R = A_start = A` at the first altitude reading.
4. **Count in 4 m steps.** Each time you've moved at least `max(5 m, 0.6 × accuracy)`:
   `D = A − R`
   - if `D ≥ +4`: `Gain = Gain + D`, then `R = A`
   - if `D ≤ −4`: `Loss = Loss + |D|`, then `R = A`
   - otherwise nothing is counted yet (GPS altitude noise is usually smaller than 4 m)
5. **Pause / resume / reopening the app** keep `A` and `R`, so height changed during a break is counted
   when recording continues.
6. **Finish.** The leftover `D = A − R` (less than 4 m) is added to Gain (if positive) or Loss (if negative),
   and `A_end = A`. This guarantees `A_start + Gain − Loss = A_end`.
7. **Highest point** = largest `A`; the altitude shown on screen is `A` too.

While recording, `A_start + Gain − Loss` can differ from the altitude shown by less than 4 m (a climb
not yet counted). Because `A` is smoothed, it trails a fast climb or descent by a few metres
(about `rate per reading × 0.7 / 0.3`).

Android reports altitude above the WGS84 ellipsoid rather than sea level, so the altitude shown can be
offset from a map's height by a fixed amount for your area. The offset cancels out in gain and loss.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: UI, GPS processing, elevation and calorie maths, storage |
| `sw.js` | Service worker that caches the app for offline use |
| `manifest.webmanifest` | App name, colours and icons for installing |
| `icon-*.png` | App icons |
| `android/`, `capacitor.config.json`, `package.json` | Android app (Capacitor) with the background GPS plugin |
| `scripts/copy-web.js` | Copies the web app into `www/` for the Android build |
| `.github/workflows/android.yml` | Builds the APK and publishes it as a release |
| `vendor/leaflet/` | Leaflet 1.9.4 map library (BSD-2-Clause), bundled so it works offline |
| `docs/data-flow.html` | Block diagram of how GPS data becomes distance, elevation and calories |

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. GPS needs `https` or `localhost`.

## Notes on accuracy

- GPS altitude is typically off by 10–20 m; gain/loss use smoothing and a 4 m threshold so noise isn't counted as climbing.
- Calories are estimates for guidance, not a measurement.
