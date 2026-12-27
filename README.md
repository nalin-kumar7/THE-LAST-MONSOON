# THE LAST MONSOON

**Cinematic Indian supernatural horror adventure — integrated source project**

This repository contains the Phase 0–12 source implementation on the `full-game-development` branch and the Phase 13 release-readiness work. It is built with JavaScript ES modules, Three.js and Vite.

> **Release status: NOT READY.** The Node test suite and source checks pass, but npm cannot resolve `registry.npmjs.org` in the current development container. Vite and Three.js are not installed, the production build has not been generated, browser gameplay has not been verified, and no Windows executable or installer exists. Do not treat this repository or its source ZIP as a finished Windows game.

## Project branches

- `phase-0-7-baseline` and `phase-0-7-checkpoint` preserve the Phase 0–7 recovery point at commit `e48321ba2966944af8d1f7af8e4fa627116705f8`.
- `full-game-development` contains the continuing Phase 8–12 implementation and Phase 13 release QA work.
- Keep all development on `full-game-development`. Do not reset, rewrite, or delete the baseline branch or tag.

## Included systems

- Eight temporary survivor prototypes: Carry, Techno, Fleet, Mytho, BBS, Ajju Bhai, Live Insaan and Smarty.
- Third-person movement, camera, collision and reusable interactions.
- Procedural interconnected Devgaon world, ten regions, terrain/vegetation systems and NPC routines/dialogue/economy.
- Inventory, investigation notebook, main campaign missions, optional quests, evidence and three ending conditions.
- The Rain-Bound prototype, state-based perception/chase/search/attack logic, hiding and horror event triggers.
- In-engine camera-rail cinematics, generated Web Audio cues, audio buses, graphics settings and accessibility controls.
- Three browser-local save slots and persisted settings.

Many art, character, audio and environment assets remain procedural prototypes. The Rain-Bound is not a final production sculpt/rig; character models are not creator likenesses; music and ambience are synthesized rather than recorded/licensed performances.

## Requirements

- Node.js `>=20.19.0` (the last tested CLI runtime here was Node `v22.16.0`).
- npm.
- A current WebGL 2-capable browser and compatible graphics driver for runtime use.
- Network access to `https://registry.npmjs.org/` for first-time installation, or an administrator-approved offline npm cache/proxy.

## Install and run

There is currently no `package-lock.json`. On a connected machine, from the repository root:

```powershell
node --version
npm --version
npm config get registry
npm ping
npm install
npm test
npm run check
npm run build
npm run preview
```

For development mode, use `npm run dev` instead of `npm run preview`. Vite prints the local URL. Open it in Chrome or Edge, click the canvas to capture the pointer and click **ENABLE AUDIO**.

After a reviewed lockfile is generated and committed, use `npm ci` for reproducible clean installations.

See [WINDOWS_INSTALL.md](WINDOWS_INSTALL.md) for PowerShell setup and troubleshooting. No desktop packaging configuration is present; Electron is only a proposal in the architecture documentation.

## Controls

See [CONTROLS.md](CONTROLS.md) for the current in-source control mapping. Main inputs include WASD/arrow keys to move, Shift to run, Shift+Alt to sprint, C/Ctrl to crouch, Space to jump, E to interact, Q for the selected ability, I for inventory, J for notebook, Tab for objectives, M for map, L to switch dialogue language, Escape to pause, F3 for diagnostics and R to reset position.

## Checks

```powershell
npm test
npm run check
npm run release:preflight
npm run build
```

`npm test` and `npm run check` run using Node's built-in APIs. `npm run release:preflight` verifies Git preservation, required release documentation, manifest paths and installed/build prerequisites. It intentionally exits non-zero while release blockers remain. `npm run build` requires Vite.

## Saves

Campaign save slots and settings currently use browser `localStorage`. They are tied to the browser profile and application origin; clearing browser site data or changing profiles/origins can make those saves unavailable. Cloud saves and a tested export/import path are not implemented.

## Documentation

- `MASTER_SPECIFICATION.md` — working product and technical specification.
- `DEVELOPMENT_STATUS.md` — phase-by-phase implementation and verification status.
- `DEVELOPMENT_ROADMAP.md` — phase plan and acceptance gates.
- `KNOWN_ISSUES.md` — active bugs and release blockers.
- `ASSET_MANIFEST.md` and `src/assets/asset-manifest.json` — asset provenance/status records.
- `RELEASE_QA_MATRIX.md` — actual verification results and open release gates.
- `PHASE13_FINAL_QA_REPORT.md` — current final QA report.
- `WINDOWS_INSTALL.md` — source setup/run procedure; not an executable installer.
- `CONTROLS.md` — key mapping.
- `RELEASE_NOTES.md` — included development scope and distribution caveats.

Do not claim runtime, WebGL, audio-device, performance, or Windows compatibility based only on source presence or passing Node tests.
