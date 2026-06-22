# Architecture

## Overview

This repository ships a **Tauri desktop shell** around a bundled Unity WebGL build.

| Component | Path | Role |
|-----------|------|------|
| `app` | `app/` | SvelteKit static server + Tauri desktop wrapper |
| Game assets | `app/static/game/` | Unity WebGL build (committed, ~186 MB) |

## Data flow

```mermaid
flowchart LR
  G[(app/static/game)] --> B[pnpm build / stage-game.mjs]
  B --> BUILD[(app/build/)]
  BUILD --> T[Tauri bundle]
  T --> OUT[AppImage / NSIS installer]
```

## Game technology stack

The embedded game is a **Unity WebGL** build originally packaged for **Yandex Games**:

- **Loader**: `Shrek2.loader.js` exposes `createUnityInstance()`
- **Runtime**: `Shrek2.framework.js` + `Shrek2.wasm.br` + `Shrek2.data.br`
- **SDK**: Yandex Games (`YaGames`) — stubbed offline in `index.html` (ad-free)
- **Hosting**: Originally on `cdn.jsdelivr.net/gh/777kze777/shreh@main`

### Split Brotli files

Large `.br` files are split into 8 MB chunks (`.part0`, `.part1`, …) for WebKit/Tauri HTTP compatibility. The host merges them in-memory to blob URLs at runtime.

### Brotli decompression fallback

The Unity build has Brotli decompression fallback enabled. Extensionless aliases (`Shrek2.data`, `Shrek2.wasm`) avoid servers attaching `Content-Encoding: br` to `*.br` paths.

## Frontend architecture

The desktop app serves the game files directly — no Svelte wrapper, header, or custom loading overlay.

```
app/static/game/              # Unity host (served at /game/*)
app/src/routes/+page.svelte   # redirects / → /game/index.html (browser dev only)
app/scripts/stage-game.mjs    # copies game files to build/ for Tauri production
app/scripts/package-release.mjs  # zips CI/release artifacts
```

## Tauri integration

- **Dev**: Vite serves static files; Tauri webview loads `http://localhost:1420/game/index.html`
- **Production**: `pnpm build` stages game files into `app/build/`; Tauri bundles that folder
- **Security**: No custom Rust commands; the app is a local-only game shell

## CI / releases

`.github/workflows/release.yml` builds Linux and Windows on every push to `main`, packages each platform as a zip, and publishes a GitHub Release.

## Static asset serving

Game assets live in `app/static/game/` and are served at `/game/*` by SvelteKit:

| File | URL |
|------|-----|
| `Build/Shrek2.data.br` | `/game/Build/Shrek2.data.br` |
| `Build/Shrek2.wasm.br` | `/game/Build/Shrek2.wasm.br` |
| `manifest.json` | `/game/manifest.json` |
| `index.html` | Standalone offline test page |
