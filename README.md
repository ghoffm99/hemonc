# HemOnc Pocket – install on your iPad

A web app (PWA): after "Add to Home Screen" it runs full-screen and offline. All data stays on the iPad.

## 1. Host the files (one-time, ~5 min, free)
**GitHub Pages:** create a GitHub account → New repository (e.g. `hemonc`) → "uploading an existing file" → drag in ALL files from this folder (there are no subfolders) → Commit.
Then Settings → Pages → Source "Deploy from a branch", branch `main`, folder `/ (root)` → Save. After ~1 min the app is at `https://<your-user>.github.io/hemonc/`.
(Alternative: Netlify Drop – drag the folder onto app.netlify.com/drop.)
The hosted files contain only the app code – never patient data.

## 2. Install
Open the address in **Safari** on the iPad → Share → **Add to Home Screen**.

## 3. First start
Patients tab → choose a passphrase (encrypts patient data with AES-256; no recovery if forgotten). Settings → set auto-lock, export an encrypted backup regularly.

## Updating
Upload the new files to the repository; files with the same name are replaced. Then reopen the app. Your data and your edited checklists/regimens are kept.

## Data protection
Pseudonymised data are still personal data (GDPR). Before using it with real patients, check with the LMU Klinikum data protection officer/IT whether notes on a personal device are allowed.

## Paper alerts (optional)
1. In the repository: Add file → Create new file. Name it `.github/workflows/papers.yml`, paste the whole content of `workflow-to-paste.txt`, Commit changes.
2. In the installed app: Papers → Set up alerts → Allow notifications → Copy code.
3. In the repository: Settings → Secrets and variables → Actions → New repository secret. Name as shown in the app (PUSH_IPHONE, PUSH_IPAD or PUSH_MAC), paste the code, Add secret.
4. Actions → Paper alerts → Run workflow. A first notification confirms that it works.
Never put the code into a file: the repository is public.
