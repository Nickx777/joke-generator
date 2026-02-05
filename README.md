# Nick’s Joke Generator (Single‑Page, Offline‑First)

A modern premium **single-page** joke generator built with **static HTML/CSS/JS**.

## Features

- **Generate** clean-only jokes
- **Offline dataset** bundled (works with no internet)
- Optional **free online jokes** via **JokeAPI** (safe-mode) with **graceful fallback** to offline
- **Category filter**
- **Auto-generate** toggle + interval control
- **Copy to clipboard**
- **Favourites** (saved in `localStorage`) + list + remove + clear
- **Share** (Web Share API when available; otherwise copies a link)
- **Share link** supports opening a specific joke via URL parameters
- Responsive + accessible (keyboard focus, aria-live updates)

## Run it

### Option A — easiest
1. Open the folder.
2. **Double‑click `index.html`**.

### Option B — local server (recommended for best browser compatibility)
From this folder:

**Python (if installed):**
```bash
python -m http.server 5173
```
Then open:
- http://localhost:5173

**Node (if you have it):**
```bash
npx serve . -l 5173
```

## Notes

- Online jokes use: `https://v2.jokeapi.dev/joke/...` with:
  - `safe-mode`
  - `type=single`
  - `blacklistFlags=nsfw,religious,political,racist,sexist,explicit`
- If the API request fails or is disabled, the app instantly falls back to the bundled offline jokes.

## Files

- `index.html` — UI
- `styles.css` — premium dark theme styling
- `app.js` — logic (offline dataset, API fetch, favourites, share links)
- `vercel.json` — Vercel static + SPA routing (clean URLs)
- `package.json` — optional (handy `dev` script)

## Deploy to Vercel (static)

This project is **pure static** (no build step needed).

### Option A — Vercel Dashboard (recommended)

1. Push this folder to a Git repo (GitHub/GitLab/Bitbucket).
2. In Vercel: **Add New → Project** → import the repo.
3. If the repo contains multiple apps, set **Root Directory** to `joke-generator`.
4. Framework Preset: **Other**.
5. Build Command: **None**.
6. Output Directory: `.` (the folder containing `index.html`).
7. Deploy.

### Option B — Vercel CLI

From the `joke-generator` folder:

```bash
npm i -g vercel
vercel
```

For a production deploy:

```bash
vercel --prod
```

### Notes

- `vercel.json` enables **clean URLs** and rewrites all routes to `index.html` (SPA-friendly). Static assets (`/styles.css`, `/app.js`) still work normally.
