# HemOnc Pocket – install on your iPad

A web app (PWA): after "Add to Home Screen" it runs full-screen and offline. All data stays on the iPad.

## 1. Host the files (one-time, ~5 min, free)
**GitHub Pages:** create a GitHub account → New repository (e.g. `hemonc`) → "uploading an existing file" → drag in ALL files from this folder (index.html, manifest.webmanifest, sw.js, icons/) → Commit.
Then Settings → Pages → Source "Deploy from a branch", branch `main`, folder `/ (root)` → Save. After ~1 min the app is at `https://<your-user>.github.io/hemonc/`.
(Alternative: Netlify Drop – drag the folder onto app.netlify.com/drop.)
The hosted files contain only the app code – never patient data.

## 2. Install
Open the address in **Safari** on the iPad → Share → **Add to Home Screen**.

## 3. First start
Patients tab → choose a passphrase (encrypts patient data with AES-256; no recovery if forgotten). Settings → set auto-lock, export an encrypted backup regularly.

## Updating
Replace the files in the repository; bump the cache name in sw.js (`hemonc-1.4.0` → `hemonc-1.0.1`) so the iPad loads the new version. Your data and your edited checklists/regimens are kept.

## Data protection
Pseudonymised data are still personal data (GDPR). Before using it with real patients, check with the LMU Klinikum data protection officer/IT whether notes on a personal device are allowed.
