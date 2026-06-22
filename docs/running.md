# Running & Building

## Development

```bash
pnpm install
pnpm app           # Tauri dev mode
```

`pnpm app` runs:

1. Vite dev server on port **1420** (serves `static/game/` at `/game/`)
2. Tauri webview loading **`/game/index.html`** — the Unity host, fullscreen with no Svelte shell

The game host persists progress in **localStorage**:

- **Cloud saves** (`SaveCloud` / `LoadCloud`) → key `shrek_escape_cloud_saves`
- **Unity PlayerPrefs** → standard browser `localStorage` keys (via Unity jslib)

Data survives restarts as long as the Tauri webview profile is unchanged (default). Do not clear site data for `localhost:1420` in dev.

## Type checking

```bash
pnpm check
```

Runs `svelte-kit sync` + `svelte-check`.

## Production build

```bash
pnpm app:build
```

Output: `app/src-tauri/target/release/bundle/` (AppImage on Linux, NSIS installer on Windows).

To create a release zip locally after building:

```bash
node app/scripts/package-release.mjs
# → app/release/ShrekEscape-<platform>-x64-<sha>.zip
```

### Build steps

1. `pnpm build` — SvelteKit static build to `app/build/`, copies game assets via `scripts/stage-game.mjs`
2. Tauri bundles `app/build/` + Rust binary into a native installer

## CI releases

Every push to `main` triggers [`.github/workflows/release.yml`](../.github/workflows/release.yml):

- Builds Linux (AppImage) and Windows (NSIS) in parallel
- Uploads both as zip files to a new GitHub Release

## Browser-only testing

Without Tauri, you can test in a browser:

```bash
cd app
pnpm dev
```

Visit `http://localhost:1420/game/index.html`.

The root URL (`/`) redirects to the game host automatically.

## Linux system dependencies

For Tauri builds on Linux:

```bash
# Debian/Ubuntu
sudo apt install libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

## Port configuration

| Service | Port |
|---------|------|
| SvelteKit dev | 1420 |
| Vite HMR (Tauri) | 1421 |

Configured in `app/vite.config.ts` and `app/src-tauri/tauri.conf.json`.

## Offline `.br` serving note

Unity WebGL Brotli files are stored as `Shrek2.data.br` / `Shrek2.wasm.br` with extensionless symlinks `Shrek2.data` / `Shrek2.wasm`. Vite adds `Content-Encoding: br` to `*.br` URLs, which breaks Unity's client-side decompression — the game host loads the extensionless aliases instead.

The host prefers **8 MB `.partN` chunks** (merged in-memory to blob URLs) because Tauri/WebKit on Linux often fails when downloading single 60 MB+ files over HTTP.

## Troubleshooting

| Issue | Fix |
|-------|------|
| Port 1420 in use | Kill the other process or change port in `vite.config.ts` + `tauri.conf.json` |
| Blank game canvas | Check browser console; ensure `app/static/game/Build/` is present |
| Tauri "webkit2gtk not found" | Install system deps above |
| Slow first load | Normal — Unity loads ~95 MB of WASM + data |
