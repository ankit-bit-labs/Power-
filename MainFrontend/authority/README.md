# POWER MONITOR – Authority & Smart Meter Portal

Frontend-only React dashboard for the **Odisha Smart Meter Pilot** (1,091 smart meters, ~46.6 MWh/day, ~2.5 MW evening peak, 5 divisions), built with **React.js, JavaScript (JSX), pure CSS3, inline SVG visualizations, and `localStorage` offline fallback**.

A separate FastAPI backend serves the six trained ML models. All reads and writes go through a single shared adapter (`src/services/apiAdapter.js`) matching `docs/frontend_api_contract.md`.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Automated Tests

```bash
npm test
npm run build
```

`tests/app.test.mjs` verifies:
- Dual-confirmation closure (`Resolved` only when both field worker & consumer confirm; `"Not fixed"` moves to `Under Review`)
- Agent override requires a non-empty reason and records history
- Emergency button routes to Safety-lane (`Critical`, `safetyLane: true`, `expectedHours <= 2`, channel `Web/App`)
- Backend-offline automatic fallback to Mock mode
- Privacy & terminology hygiene (aliases only, no real-looking phone numbers/emails, no forbidden words)

## API Adapter & Backend Contract

Configure `.env` (see `.env.example`):

```env
VITE_API_MODE=backend
VITE_API_BASE_URL=http://localhost:8000/api
```

- **Backend mode (default):** Calls FastAPI endpoints defined in `docs/frontend_api_contract.md`, starting with `GET /health`.
- **Mock fallback:** If the backend is unreachable, `apiAdapter.js` automatically switches to local contract-compliant mock data with a visible status badge in the top bar and Settings page.

## Privacy & Provenance Rules
- Consumers appear only as aliases (`"Meter 001"` …).
- Fictional staff/accounts are marked `(Demo)` using reserved `example.test` emails and initials avatars.
- Every estimate/rule carries a visible source badge (`model estimate`, `rule`, or `Sample data`).
- Weather monitoring and the 85% transformer load threshold are explicitly labelled `"Sample data, not from the dataset"`.
- Exports (CSV and Excel `.xlsx`) contain meter aliases only and are gated by role permissions (`exportReports`).
