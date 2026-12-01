# ארכיון גן שמואל – הדגמה (Gan Shmuel Archive demo)

React + Vite + Mantine (right-to-left). All data is fake and lives in memory (`src/data.js`); nothing is saved between page reloads.

## Run locally
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # one self-contained file: dist/index.html

## Publish on GitHub Pages (automatic)
1. Upload this whole folder to the repository (keep the `.github` folder).
2. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions** (one time).
3. Every upload to `main` rebuilds and publishes the site. The address is `https://<user>.github.io/<repo>/`.

## Publish without any build (quick)
Upload only the pre-built `dist/index.html` (renamed `index.html`) to the repository root and set Pages to "Deploy from a branch → main / root".

## Where things are
- `src/theme.js` – colors, font sizes, default button/input sizes (change the look in one place)
- `src/data.js` – collections, items, sample files for the AI-intake simulation
- `src/pub.jsx` – public site: home + search, collection page, item page
- `src/admin.jsx` – admin: collections list, collection page (table, sort, filter, bulk edit), dialogs, backup
- `src/wizards.jsx` – add-item flow and create-collection flow
- `src/App.jsx`, `src/router.js`, `src/store.jsx` – shell, hash routing (`#/admin/collection/1`), in-memory state
