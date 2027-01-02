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

## Elevation gain and loss formula (v2)

GPS altitude wanders by ±10–30 m, more under forest, much more than GPS position. Version 1
counted that wander as climbing (a Bukit Bendera hike of about 750 m showed about 3 km of gain), so
version 2 filters much harder. Symbols: `A_raw` = altitude from one GPS reading, `VA` = the phone's
own vertical accuracy for it, `A` = smoothed altitude, `R` = reference level (last height counted).

1. **Filter readings.** Ignore a reading if its horizontal accuracy is worse than 35 m or it implies
   moving faster than 29 km/h. For elevation, also ignore it if the phone rates its `VA` worse than 40 m.
2. **Median per step.** Altitude readings are collected until you've moved at least
   `max(5 m, 0.6 × accuracy)`; the step's altitude is their **median**, which drops spikes.
3. **Smooth over distance walked** (not per reading, so standing still adds nothing):
   `A = A + (1 − e^(−d / 40 m)) × (median − A)`, where `d` is the step's distance.
4. **Start.** `R = A_start = A`, from the first altitude readings.
5. **Count in steps that match the GPS quality:**
   `STEP = clamp(0.4 × VA_avg, 4 m, 15 m)` (6 m if the phone doesn't report `VA`), `D = A − R`
   - if `D ≥ +STEP`: `Gain = Gain + D`, then `R = A`
   - if `D ≤ −STEP`: `Loss = Loss + |D|`, then `R = A`
6. **Pause, resume, reopening the app** keep `A` and `R`, so height changed during a break is counted.
7. **Finish.** The leftover `D` goes to Gain or Loss, so `A_start + Gain − Loss = A_end` exactly.
8. **Highest point** = largest `A`; the altitude shown on screen is `A` too.

Accuracy on simulated hikes (5.5 km, 660 m climb plus small ups and downs, open sky to dense
forest): gain within about 20% of the truth (v1: 1.5× to 4.9× too high). It tends to read slightly
*low* in open sky, because ups and downs smaller than one step aren't counted.

**Older hikes** saved before v2 are recalculated automatically from their saved points the first time
the new version opens (original figures are shown next to them). Calories are recalculated too,
since the climb feeds into them.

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
