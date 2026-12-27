# THE LAST MONSOON

A modular Three.js / Vite / JavaScript ES module foundation for a cinematic Indian supernatural horror game.

## Quick start

Requirements: Node.js `>=20.19.0` and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Click the game canvas to capture the mouse.

## Controls (Phase 1 greybox)

- `W A S D` / arrow keys — move relative to camera
- `Shift` — sprint
- Mouse — orbit camera while pointer is captured
- `Escape` — pause/resume and release pointer
- `F3` — toggle diagnostics
- `R` — reset the player proxy
- Click **ENABLE AUDIO** to unlock Web Audio

## Checks

```bash
npm test
npm run check
npm run build
```

`npm test` and `npm run check` use Node's built-in APIs. `npm run build` requires the pinned Vite dependency, and runtime rendering requires Three.js plus a WebGL 2-capable browser/GPU.

## Project layout

```text
src/
  app/          application lifecycle and composition
  assets/       asset manifest validation and GLTF/texture loading
  audio/        Web Audio facade
  core/         event bus, clock, state, diagnostics, logging
  input/        keyboard/pointer input
  rendering/    renderer, camera, lighting, render loop
  settings/     persisted runtime settings
  ui/           HUD, pause, diagnostics controls
  world/        procedural greybox and collision facade
public/assets/  source-controlled asset landing zones
scripts/        local project checks
 tests/         Node unit tests
MASTER_SPECIFICATION.md  consolidated project requirements and canon gaps
```

## Project rules

- `MASTER_SPECIFICATION.md` is the working requirements baseline. Facts are labeled confirmed, provisional or TBD.
- The Phase 1 test world is a non-canonical technical greybox, not a final story location.
- Keep modules focused; do not introduce gameplay rules into renderer code.
- Every asset needs source, license/rights and verification metadata before production approval.
- Never mark creator identity/likeness assets cleared without written permissions.
- Update `DEVELOPMENT_STATUS.md`, `ASSET_MANIFEST.md` and `KNOWN_ISSUES.md` when implementation changes.

## Current caveats

The development environment used for this handoff could not resolve `registry.npmjs.org`; dependencies could not be installed. This repository contains the source and pinned package manifest, but the Vite production build and browser/WebGL render have not yet been verified here. See `DEVELOPMENT_STATUS.md` for exact evidence.
