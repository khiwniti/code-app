# VS Code Mobile

A mobile-first VS Code clone built with Expo + React Native (web target on Replit). All editor surfaces are wired to **real backends** — no mocks.

## Stack
- Expo Router (`app/` directory) with output mode `server` so API routes run on Node at runtime
- React Native Web rendered via Metro bundler on port 5000
- Deployment: autoscale, build `expo export -p web`, run `npx expo serve --port 5000`

## Real backends (all under `app/api/*+api.ts`)
- **`/api/fs`** — workspace filesystem. `GET ?path=` (list), `GET ?mode=read&path=` (read file), `POST {path,content}` (write), `DELETE ?path=` (delete). Sandbox-locked to `process.cwd()`.
- **`/api/shell`** — persistent bash shell per session (30-min TTL), sentinel-based command boundaries, 15s timeout, returns live cwd.
- **`/api/git`** — `GET` returns branch + porcelain status; `POST {action: commit|push|pull|diff, message?}`.
- **`/api/search`** — `POST {query, limit}` runs recursive `grep -rIn` excluding `node_modules`, `.git`, `.cache`, `.local`, `dist`, `.expo`.
- **`/api/ai`** — `POST {prompt, history, contextText, privacyMode}` calls **NVIDIA Llama-3.1-70B-Instruct** (`integrate.api.nvidia.com/v1`). Requires `NVIDIA_API_KEY` secret.

## Frontend wiring (`app/index.tsx`)
- Mounts → loads root tree from `/api/fs`; folders lazy-load on first expand.
- Open file → `GET /api/fs?mode=read`, opens tab with `baseContent` for unsaved diffing.
- Save → `POST /api/fs`, refreshes git changes after.
- Project search → debounced `POST /api/search`; clicking a hit opens the real file at the line.
- Source control panel → `GET /api/git` on open; commit/push/pull all hit `POST /api/git` and stream the log into the terminal.
- Terminal → posts to `/api/shell`, persists `sessionId` and live `cwd` (collapsed to `~`).
- AI panel → posts to `/api/ai` with selected scope (current file, open tabs, terminal tail, git diff). Privacy mode strips all context.

## UI conventions
- Termux-style terminal: black bg, traffic-light dots, single-line colored prompt `user@host:path $` using nested `<Text>` (avoid flex-row, breaks wrapping on mobile web).
- FAB toggles terminal directly.
- ActivityBar routes to drawers/panels; wide layout (≥820px) uses persistent SideBarShell instead of drawers.

## Secrets required
- `NVIDIA_API_KEY` — for AI chat panel.

## Files of note
- `app/index.tsx` — root screen, all state + backend wiring
- `app/api/{fs,shell,git,search,ai}+api.ts` — real backend routes
- `components/editor/*` — all panels (Explorer, SCM, Search, Terminal, AI, Settings, etc.)
- `metro.config.js` — blocks `.local`, `.git`, `.cache` from Metro
- `app.json` — `web.output: "server"`
