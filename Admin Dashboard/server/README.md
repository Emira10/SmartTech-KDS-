# Admin Dashboard Backend (Express + SQLite)

Runs a small API to persist data in SQLite instead of storing values in the frontend.

## Endpoints
- GET `/api/health`
- GET `/api/categories`
- POST `/api/categories` `{ name, description }`
- DELETE `/api/categories/:id`
- GET `/api/settings`
- GET `/api/settings/:key`
- POST `/api/settings` `{ key, value }` (upsert)
- DELETE `/api/settings/:key`

## Run (Windows PowerShell)
1. Install Node.js (if not yet):
```
winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
```
2. Install deps and start:
```
cd "D:/Programing/amira/Admin Dashboard/server"
"C:/Program Files/nodejs/npm.cmd" install
"C:/Program Files/nodejs/npm.cmd" start
```
API runs at `http://localhost:3001` and creates `server/data/app.db`.

## Troubleshooting
- If `npm` is not recognized, open a new PowerShell window or use the full path `"C:/Program Files/nodejs/npm.cmd"`.
- If port 3001 is busy, set `PORT=4000` before start:
```
$env:PORT=4000; "C:/Program Files/nodejs/npm.cmd" start
```