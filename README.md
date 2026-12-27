# THE LAST MONSOON

A modular Three.js / Vite / JavaScript ES module foundation for a cinematic Indian supernatural horror game.

## Quick start

Requirements: Node.js `>=20.19.0` and npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Click the game canvas to capture the mouse.

## Phase 2 test controls

- `W A S D` / arrow keys — camera-relative movement
- No modifier — walk
- `Shift` — run
- `Shift + Alt` — sprint
- `C` / `Ctrl` — crouch
- `Space` — jump
- Mouse — orbit camera while pointer is captured
- `E` — interact with the focused object
- `Escape` — pause/resume and release pointer
- `F3` — toggle diagnostics
- `R` — reset player position
- Click **ENABLE AUDIO** to unlock Web Audio

The test world contains explicitly non-canonical examples of a door, pickup, container, inspectable marker, environmental lantern and an unassigned NPC interaction point.

## Checks

```powershell
npm test
npm run check
npm run build
```

`npm test` and `npm run check` use Node's built-in APIs. `npm run build` requires the pinned Vite dependency, and runtime rendering requires Three.js plus a WebGL 2-capable browser/GPU.

## Project layout

```text
src/
  app/           application lifecycle and composition
  assets/        asset manifest validation and GLTF/texture loading
  audio/         Web Audio facade
  characters/    eight-slot roster, GLB/animation loader, temporary rig
  core/          event bus, clock, state, diagnostics, logging
  input/         keyboard/pointer input
  interactions/  reusable proximity, facing, line-of-sight and action registry
  player/        kinematic third-person motor and movement state machine
  rendering/     renderer, camera, lighting, render loop
  settings/      persisted runtime settings
  ui/            HUD, interaction feedback, pause and diagnostics
  world/         procedural greybox, terrain sampling and collision facade
scripts/         project structure, syntax and local-import checks
tests/           Node unit tests
```

## Project rules

- `MASTER_SPECIFICATION.md` is the working requirements baseline. Facts are labeled confirmed, provisional or TBD.
- The Phase 1/2 test world is a non-canonical technical greybox, not a final story location.
- Keep modules focused; do not introduce gameplay rules into renderer code.
- Every asset needs source, license/rights and verification metadata before production approval.
- Never mark creator identity/likeness assets cleared without written permissions.
- Update `DEVELOPMENT_STATUS.md`, `ASSET_MANIFEST.md` and `KNOWN_ISSUES.md` when implementation changes.

## Current caveats

The environment used for this handoff cannot resolve `registry.npmjs.org` (`EAI_AGAIN`); dependencies are not installed. Source-level and pure-logic tests can run, but the Vite build, Three.js browser runtime, pointer-lock, WebGL2 rendering and visual asset checks remain unverified here. See `DEVELOPMENT_STATUS.md` for the exact evidence and manual acceptance procedure.


## Phase 3 rendering foundation

Phase 3 adds the procedural PBR/material factory, terrain blend and wet shaders, instanced spatial-cell vegetation with LOD, dynamic day/night and lightning lighting, PMREM environment capture, selective planar water reflection, profile-driven post-processing, rain/splashes/ripples/wind prototypes and expanded CPU/GPU/render telemetry. See `PHASE3_RENDERING_REPORT.md` for exact feature status and limitations. These systems are source-implemented but not yet shader/browser/performance-verified because npm registry DNS is currently blocked in the development environment.
