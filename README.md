# Tasting Notes (practice full-stack)

## Server (API)
- Node + Express + TypeScript
- SQLite (better-sqlite3)
- Zod validation
- Dev: `cd server && npm i && npm run dev`

## Endpoints
- `GET /api/notes` — list newest first
- `POST /api/notes` — body: `{ wine, rating (1–5), notes }`

## Health
- `GET /health` — `{ ok: true }`
