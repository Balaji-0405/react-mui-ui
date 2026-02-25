# Service Operations Dashboard (React + MUI)

A React single-page dashboard built with Material UI and Vite. It includes a login flow, protected dashboard route, KPI cards, large table filtering/sorting/pagination, row detail drawer, and multi-format export.

## Tech Stack

- React 18
- React Router DOM 7
- Material UI (MUI) 7
- Emotion (`@emotion/react`, `@emotion/styled`)
- Vite 7
- ESLint 9

## Prerequisites

- Node.js: `^20.19.0 || >=22.12.0` (Vite 7 requirement)
- npm (comes with Node)

Check versions:

```powershell
node -v
npm -v
```

## Installation

From this folder (`react-mui-ui`):

```powershell
npm install
```

## Run the Project (Development)

```powershell
npm run dev
```

- Starts Vite dev server with HMR.
- Open the local URL printed in terminal (typically `http://localhost:5173`).

## Available Scripts

```powershell
npm run dev
```
- Start development server.

```powershell
npm run build
```
- Create production build in `dist/`.

```powershell
npm run preview
```
- Serve production build locally.

```powershell
npm run lint
```
- Run ESLint checks.

## Dependencies

### Runtime Dependencies

- `@emotion/react`: `^11.14.0`
- `@emotion/styled`: `^11.14.1`
- `@mui/icons-material`: `^7.3.8`
- `@mui/material`: `^7.3.8`
- `react`: `^18.2.0`
- `react-dom`: `^18.2.0`
- `react-router-dom`: `^7.13.0`

### Dev Dependencies

- `@eslint/js`: `^9.39.1`
- `@types/react`: `^19.2.7`
- `@types/react-dom`: `^19.2.3`
- `@vitejs/plugin-react`: `^5.1.1`
- `eslint`: `^9.39.1`
- `eslint-plugin-react-hooks`: `^7.0.1`
- `eslint-plugin-react-refresh`: `^0.4.24`
- `globals`: `^16.5.0`
- `vite`: `^7.3.1`

## Project Structure

```text
react-mui-ui/
  public/
  src/
    assets/
    components/
      Layout/
        Header.jsx
    pages/
      Login.jsx
      Dashboard.jsx
    App.jsx
    main.jsx
  eslint.config.js
  vite.config.js
  package.json
```

## Routing and Auth Flow

Defined in `src/App.jsx`:

- `/` -> Login page (if not logged in)
- `/dashboard` -> Dashboard page (protected route)

Auth state is demo/local-only:
- `localStorage.isLoggedIn = "true"` on login
- key removed on logout

## Main Features

### Login Page (`src/pages/Login.jsx`)

- MUI-based login UI
- Password visibility toggle
- Navigates to `/dashboard` after login callback

### Dashboard (`src/pages/Dashboard.jsx`)

- Mock service dataset (1000 records)
- KPI cards with animated counters
- Search + status/priority filters
- Filter presets
- Sortable table columns
- Pagination and rows-per-page controls
- Row click opens detail drawer
- Export options: `CSV`, `PDF (print window)`, `XLS`, `JSON`, `TXT`, `XML`
- Toast notifications (Snackbar/Alert)
- Auto-refresh toggle (re-renders filtered data every 60s)

## Build Output

After `npm run build`, static files are generated in `dist/`.

## Notes

- This project currently uses in-memory/mock data (no backend).
- Login is not secure authentication; it is local UI state for demo behavior.

## Troubleshooting

- If `npm run dev` fails due to Node version, upgrade Node to a compatible version.
- If port is occupied, Vite will usually offer/use another port automatically.
- If dependencies are corrupted, remove `node_modules` and `package-lock.json`, then run `npm install` again.
