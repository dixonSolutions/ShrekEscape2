# Shrek: Escape from the Swamp — Offline Desktop

Play **Shrek: Escape from the Swamp** offline in a native desktop window. The game runs locally with no ads, no network calls, and progress saved to your machine.

Built with [Tauri 2](https://v2.tauri.app/) (Rust + system webview) and a bundled Unity WebGL build.

## Download

Pre-built packages are published automatically on every push to `main`:

1. Open [**Releases**](https://github.com/dixonSolutions/ShrekEscape2/releases)
2. Download the zip for your platform:
   - **Linux** — `ShrekEscape-linux-x64-*.zip` (contains an AppImage)
   - **Windows** — `ShrekEscape-windows-x64-*.zip` (contains the installer)

### Linux

```bash
unzip ShrekEscape-linux-x64-*.zip
chmod +x Shrek\ Escape\ from\ the\ Swamp_*.AppImage
./Shrek\ Escape\ from\ the\ Swamp_*.AppImage
```

### Windows

Extract the zip and run the setup executable inside.

## Features

- **Fully offline** — game assets ship with the app (~186 MB)
- **Ad-free** — Yandex Games ad hooks are stubbed out; no interstitials or rewarded pauses
- **Save persistence** — progress stored in local browser storage inside the Tauri webview
- **Native shell** — opens fullscreen-capable window, no browser tabs or URL bar

## Build from source

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 20 |
| pnpm | ≥ 10 |
| Rust | ≥ 1.70 |

**Linux only** — Tauri system libraries:

```bash
sudo apt install libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

### Commands

```bash
pnpm install      # install dependencies
pnpm app          # run in development (Vite + Tauri webview)
pnpm app:build    # production desktop bundle
pnpm check        # Svelte type checks
```

Development loads the game at `http://localhost:1420/game/index.html`. The root route redirects there automatically.

Production output lives in `app/src-tauri/target/release/bundle/` (AppImage on Linux, NSIS installer on Windows).

## Project structure

```
ShrekEscape2/
├── app/                    # Tauri + SvelteKit shell
│   ├── static/game/        # Bundled Unity WebGL assets
│   ├── src/                # Minimal SvelteKit app (redirect + dev server)
│   ├── scripts/            # Build helpers (stage game, package zips)
│   └── src-tauri/          # Rust / Tauri backend
├── docs/                   # Architecture, legal, running notes
├── .github/workflows/      # CI — build & release on push to main
└── package.json            # Workspace root
```

Game assets under `app/static/game/` are committed so CI can build releases without any external fetch step.

## How it works

1. **Play gate** — a Play button loads Unity only after click (skips the original online splash).
2. **Chunked loading** — large Brotli files are split into 8 MB parts and merged in-memory for WebKit compatibility.
3. **Offline SDK stub** — `YaGames` is mocked in `index.html`; saves go to `localStorage` under `shrek_escape_cloud_saves`.
4. **Production build** — `pnpm build` copies `static/game/` into `app/build/`; Tauri bundles that folder with the native binary.

See [docs/architecture.md](docs/architecture.md) for more detail.

## Related projects

| Repo | Description |
|------|-------------|
| [dixonSolutions/shrek-swamp-escape-2](https://github.com/dixonSolutions/shrek-swamp-escape-2) | Browser-playable ad-free WebGL build |
| [777kze777/shreh](https://github.com/777kze777/shreh) | Upstream game wrapper (original CDN source) |

## Documentation

- [Architecture](docs/architecture.md)
- [Running & building](docs/running.md)
- [Legal notice](docs/legal.md)

## Troubleshooting

| Issue | Fix |
|-------|------|
| Port 1420 in use | `fuser -k 1420/tcp` then retry `pnpm app` |
| Blank game canvas | Open devtools; confirm `app/static/game/Build/` exists |
| Tauri build fails on Linux | Install `webkit2gtk-4.1-dev` and related packages (see above) |
| Slow first launch | Normal — Unity loads ~95 MB of WASM + data on first run |

## License & legal

This repository contains the **desktop shell only**. Game assets are third-party content. See [docs/legal.md](docs/legal.md) for the full notice.
