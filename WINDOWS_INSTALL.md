# Windows Installation and Run Guide

**Distribution status: source project only.** No Windows executable, installer, Electron shell, code signing, or uninstall package has been produced or tested. These instructions describe how to run the current Vite browser build from source after dependencies can be downloaded.

## Requirements

- Windows 10 or Windows 11 (compatibility is a target, not yet verified).
- Node.js 20.19 or newer and npm.
- A current Chrome or Edge browser with WebGL 2 support.
- A graphics driver capable of running the browser's WebGL 2 implementation.
- Network access to `https://registry.npmjs.org/` for first-time installation, unless an approved offline npm cache is supplied.

## First-time setup (PowerShell)

Open PowerShell in the extracted project folder:

```powershell
node --version
npm --version
npm config get registry
npm ping
```

The configured registry should be `https://registry.npmjs.org/`. Do not change package versions or switch registries to work around a DNS/egress restriction. If your network requires a corporate proxy, obtain its approved endpoint and configuration from the network administrator; do not put proxy passwords or tokens in project files.

This repository currently has no `package-lock.json`. Therefore, for the first successful dependency installation, run:

```powershell
npm install
```

After a reviewed lockfile has been generated and committed, use `npm ci` for reproducible clean installs.

## Verify and run

```powershell
npm test
npm run check
npm run build
npm run preview
```

For local development instead of previewing a production build:

```powershell
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173/`). Click the game canvas to capture the mouse and click **ENABLE AUDIO** to unlock browser audio. See [CONTROLS.md](CONTROLS.md).

## Save data

The current browser prototype stores campaign save slots and settings in browser `localStorage`. The data remains associated with that browser profile and origin. Clearing browser site data, using a different browser profile, or changing the origin can make those saves unavailable. Export/import or cloud-save functionality is not implemented.

## Troubleshooting

- `EAI_AGAIN registry.npmjs.org`: DNS or network egress is unavailable. Ask the network administrator to restore DNS and HTTPS access or provide an approved proxy/offline package source. Retest with `npm ping` before installing.
- `vite: not found`: the Vite dependency is not installed. Do not delete project files; resolve registry access and run `npm install`.
- WebGL context errors: update the graphics driver, enable hardware acceleration and verify WebGL 2 in the browser.
- No audio: click **ENABLE AUDIO** after the page loads; check the browser tab and OS output device.
- Lost saves: check the browser profile and site-data settings; saves are browser-local.

## Desktop executable status

The project currently uses Vite + Three.js in a browser. Electron is only a proposed future shell in the architecture notes; no Electron package, secure preload bridge, desktop build configuration, Windows installer, signing or uninstaller is present. Do not represent the source ZIP as a standalone Windows game. Desktop packaging and Windows launch tests are release blockers.
