# TimeTable · 6BTMA (F3/A3 · HCI2) — Android APK + Instant iPhone App

Ultra-lightweight college timetable built with **Tauri v2 (Rust + Vite)** — Liquid Tide live progress bar, Frost/AMOLED/Paper themes inside the phone, 5-column Week matrix, Subject Customizer, hidden 3-tap `"By Adiii"` Room Edit, and Android 16 notifications with custom Night Digest time & 25 KB gentle chime.

## 1. Android APK (Automatic on Push)
1. Push this folder to a GitHub repo (`main` branch).
2. Open **Actions** → **Build Tiny Android APK (Tauri v2)** builds your `aarch64` `.apk` (~3–6 MB) automatically.
3. Download **`TimeTable-APKs`** from Artifacts and install on Android.

## 2. Instant iPhone Home Screen App (Zero Apple Account!)
1. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions**.
2. Pushing to `main` automatically deploys your live **TimeTable** URL via `deploy-iphone-pwa.yml` (with offline Service Worker caching).
3. Open that URL in Safari on iPhone and tap **Share → Add to Home Screen**.
*(Optional: if you ever want to sideload a native unsigned `.ipa` via AltStore/Sideloadly, run **Build iPhone Unsigned IPA** manually from the Actions tab.)*
