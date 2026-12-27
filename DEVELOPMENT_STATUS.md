# Development Status — THE LAST MONSOON

**Updated:** 2026-12-27  
**Repository:** Freshly initialized project at `THE_LAST_MONSOON/`  
**Current phase:** Phase 1 — project foundation and playable technical greybox  
**Overall Phase 1 status:** **PARTIALLY IMPLEMENTED — source and unit checks present; dependency-backed build and browser/WebGL acceptance still unverified.**

## 1. Execution summary

The project is being created from scratch as explicitly requested. No original repository is required. A new Vite + JavaScript ES module + Three.js project has been initialized. `MASTER_SPECIFICATION.md` consolidates confirmed project requirements and a complete subsystem structure. Missing narrative/content facts are marked TBD; provisional technical decisions are documented. Phase 1 source code, test scene, input, camera, greybox movement/collision, assets, audio, settings, UI, diagnostics and logging modules have been created.

The current environment cannot resolve `registry.npmjs.org` (`EAI_AGAIN`). Therefore, the pinned Vite and Three.js dependencies have not been installed. The browser-based Three.js scene and production build cannot be run here. This is an environment validation blocker, not a reason to stop Phase 1 source implementation.

## 2. Phase 1 requirement traceability

Status meanings:
- **Implemented:** the feature exists in source and its direct automated checks passed where applicable.
- **Partially Implemented:** source exists, but some requested capabilities or integration/runtime validation remain incomplete.
- **Blocked:** an external prerequisite currently prevents validation or execution.
- **Not Tested:** no relevant test was run; existence in source is not treated as proof of runtime behaviour.

| Requirement | Status | Evidence / remaining validation |
|---|---|---|
| Create a new project repository from scratch | **Implemented** | New project tree and package manifest created; Git repository initialized; `.gitignore` present. |
| Consolidated `MASTER_SPECIFICATION.md` | **Implemented** | File contains product, story, roster, environment, gameplay, NPC, monster AI, cinematics, side quests, graphics, audio, UI, architecture, phase gates and TBD registers. Canon gaps are labelled. |
| Vite + JavaScript ESM project config | **Implemented** | `package.json`, `vite.config.js`, `index.html`; ESM mode and scripts declared. |
| Install Vite and Three.js dependencies | **Blocked** | npm registry lookup returned `EAI_AGAIN`; no `node_modules` or lockfile generated. |
| Three.js WebGL2 renderer bootstrap | **Partially Implemented** | `RendererFactory.js` checks WebGL2 and configures renderer settings. Cannot instantiate renderer until dependencies are installed and a capable browser/GPU is available. |
| 3D scene and test environment | **Partially Implemented** | `TestWorld.js` creates procedural terrain, wet path/puddle proxies, ruins, instanced vegetation, rain and player proxy. Actual rendered appearance not tested. |
| Camera and resize handling | **Partially Implemented** | `CameraDirector.js` has damped third-person follow, mouse yaw/pitch, configurable distance/height and wall raycast; app handles resize. Browser pointer-lock/camera behaviour not tested. |
| Stable render loop and frame clock | **Implemented (unit-tested clock)** | `RenderLoop.js` uses `requestAnimationFrame`, bounded `GameClock` and fixed-update callbacks; unit tests cover fixed-step, cap and invalid inputs. Actual browser loop not tested. |
| Player movement and input | **Partially Implemented** | `InputRouter.js` maps keyboard/pointer; app applies camera-relative walk/sprint. Browser controls not tested. |
| Collision for greybox | **Implemented (unit-tested helper)** | `CollisionWorld.js` provides axis-separated AABB collision, world bounds and wall sliding; tests pass. This is not production physics. |
| Asset loading infrastructure | **Partially Implemented** | `AssetManager.js` wraps Three.js GLTFLoader/TextureLoader, progress, cache and errors. No model/texture was loaded due missing dependency/runtime. |
| Game state and scene transitions | **Implemented (unit-tested)** | `GameState.js` and `SceneFlow.js`; allowed/invalid transitions tested. |
| Core modular architecture | **Partially Implemented** | App, core, input, rendering, world, asset, audio, settings, UI and debug modules exist. Production physics, navmesh, animation, gameplay, NPC and cinematic modules are later phases. |
| Audio manager | **Partially Implemented** | Gesture-gated Web Audio setup, master gain and UI tone exist. Audio hardware/browser behaviour not tested. |
| UI and settings | **Partially Implemented** | HUD, pause, debug controls and persisted volume/camera/debug preferences exist. Browser UI interactions not tested. |
| Developer FPS/performance diagnostics | **Partially Implemented** | FPS/frame-time and renderer counts are wired to F3 panel in source. Runtime measurement is unverified; no GPU performance data. |
| Error logging and recovery | **Partially Implemented** | Global error/unhandled rejection handlers, render-loop catch/stop, startup fatal panel and bounded logger exist. Browser fault-injection not tested. |
| Production build | **Blocked / Not Tested** | `npm run build` cannot locate Vite because dependency install is blocked. No successful build is claimed. |
| Browser/WebGL2 visual acceptance | **Not Tested** | Three.js packages are absent; prior container inspection lacked a usable GPU/WebGL2 path. |
| Windows packaging | **Not in Phase 1 / Not Tested** | Electron shell and Windows packaging remain future work. |

## 3. Automated checks actually run

| Check | Result | Evidence |
|---|---|---|
| `npm test` | **PASS — 12/12 tests** | Node test runner output: 12 passed, 0 failed. Covers EventBus, GameClock, GameState, SceneFlow, AABB collision, asset catalog, SettingsManager and Diagnostics. |
| `npm run check` | **PASS** | Output: `Project check passed: 12 required files, 22 JavaScript syntax checks, 2 asset manifest records.` |
| `npm run build` | **BLOCKED** | Attempted. Output: `sh: 1: vite: not found` because dependency installation could not complete. |
| npm registry access | **FAIL / ENVIRONMENT** | `npm view vite version --fetch-retries=0 --fetch-timeout=10000` failed with `EAI_AGAIN getaddrinfo registry.npmjs.org`; Vite/Three.js are not installed. |
| Browser/WebGL2 test | **Not tested** | No dependency-backed app runtime available; GPU access unavailable in the inspected container. |

## 4. Implemented source files

- Project/bootstrap: `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `.gitignore`, `.env.example`.
- Core: `EventBus.js`, `GameClock.js`, `GameState.js`, `SceneFlow.js`, `RuntimeLogger.js`, `Diagnostics.js`.
- Input/settings: `InputRouter.js`, `SettingsManager.js`.
- Rendering: `RendererFactory.js`, `CameraDirector.js`, `LightingRig.js`, `RenderLoop.js`.
- World/collision: `TestWorld.js`, `CollisionWorld.js`.
- Assets: `AssetManager.js`, `assetCatalog.js`, `asset-manifest.json`.
- Audio/UI: `AudioManager.js`, `HUDController.js`, `styles.css`.
- Tests/scripts: `tests/core.test.js`, `scripts/check-project.js`.
- Design/production docs: `MASTER_SPECIFICATION.md`, `TECHNICAL_ARCHITECTURE.md`, `ASSET_MANIFEST.md`, `DEVELOPMENT_ROADMAP.md`, `KNOWN_ISSUES.md`.

## 5. Bugs found and corrected during this work

1. **Fixed-step floating-point boundary:** first test run showed that two nominal 1/60-second steps could accumulate just below the second threshold due to floating-point representation. `GameClock` now applies a small tolerance and clamps tiny negative residue; regression test passes.
2. **Debug visibility state:** initial UI wiring showed the panel but did not initialize the app's telemetry flag from settings. The flag is now initialized before the render loop.
3. **Collision and camera obstruction:** greybox AABB colliders and camera raycast blockers were added for the procedural test walls.
4. **Escape handling:** Escape now routes through the pause state, which also releases pointer lock; SceneFlow pause/resume transitions are connected.

## 6. Remaining work before Phase 1 can be marked COMPLETE

1. Restore npm registry access or provide an approved offline package cache; run `npm install` and commit a generated lockfile.
2. Run `npm run build` and fix all Vite/Three.js bundling/import errors.
3. Launch `npm run dev` in a browser with WebGL 2; verify scene rendering, resize, movement, collision, pointer lock, camera obstruction, pause/resume, F3 diagnostics, audio unlock and asset loading.
4. Load at least one real test GLB and texture to verify successful import/cache/disposal, then record asset manifest evidence.
5. Capture runtime console output and screenshots; measure frame pacing on a Windows/WebGL2 target machine.
6. Review the AABB helper's limits and replace it with the approved production physics layer in Phase 2.

## 7. Next phase readiness

The Phase 1 repository and technical greybox source are in place. Do not claim Phase 1 fully accepted until dependency installation, production build and browser/WebGL2 acceptance are complete. Story/creator/monster content can remain TBD for the technical foundation, but must be owner-approved before narrative/content implementation. Phase 2 should begin only after the Phase 1 runtime gates pass or the remaining blockers are explicitly accepted by the owner.

## 8. Phase 1 verification session — 2026-12-27

This section records a fresh verification attempt after the Phase 1 handoff.

### Exact dependency/build failure

Command:
```text
npm view vite@7.1.7 version --fetch-retries=0 --loglevel=verbose
```
Actual npm error:
```text
npm error code EAI_AGAIN
npm error syscall getaddrinfo
npm error errno EAI_AGAIN
npm error request to https://registry.npmjs.org/vite failed, reason: getaddrinfo EAI_AGAIN registry.npmjs.org
```
The npm registry hostname cannot be resolved from this execution environment. `npm install --no-audit --no-fund` was attempted but timed out; a subsequent bounded verbose registry query produced the exact error above. There is no `node_modules` directory and no generated lockfile.

### Actual project commands

`npm test`: **PASS**, 12 tests passed, 0 failed.

`npm run check`: **PASS**, output:
```text
Project check passed: 12 required files, 22 JavaScript syntax checks, 2 asset manifest records.
```

`npm run dev`: **BLOCKED**, actual output:
```text
> the-last-monsoon@0.1.0 dev
> vite --host 0.0.0.0

sh: 1: vite: not found
```
Exit code: 127.

`npm run build`: **BLOCKED**, actual output:
```text
> the-last-monsoon@0.1.0 build
> vite build

sh: 1: vite: not found
```
Exit code: 127.

### Browser attempt

Chromium is installed at `/usr/bin/chromium` and Playwright is installed in the Python environment. A headless Playwright attempt to open the project first via `file://` and then via a local HTTP server was rejected by the managed browser policy with `net::ERR_BLOCKED_BY_ADMINISTRATOR` in both cases. Therefore no application JavaScript executed in a browser, and no Three.js scene, WebGL renderer, controls, asset request or diagnostic panel was browser-tested. The browser itself being installed is not evidence that the app was tested.

### Updated requirement verdict

- Dependency installation: **Blocked** — DNS resolution for `registry.npmjs.org` fails with `EAI_AGAIN`.
- Vite dev server: **Blocked** — Vite executable absent (`vite: not found`, exit 127).
- Production build: **Blocked** — same missing Vite executable, exit 127.
- Browser/Three.js scene and WebGL2: **Not Tested** — Playwright navigation denied by `ERR_BLOCKED_BY_ADMINISTRATOR`; no actual application runtime was reached.
- Renderer, scene, camera, lighting and browser render loop: **Not Tested** at runtime. Source modules exist; source presence is not runtime evidence.
- Player movement, pointer-lock and camera controls: **Not Tested** in browser.
- Asset loading: **Not Tested** with a real GLB/texture.
- Developer diagnostics: **Not Tested** in browser; diagnostics helper has unit coverage only.
- Unit tests: **Implemented and tested** — 12/12 pass.
- Static project check: **Implemented and tested** — passes 22 JS syntax checks and required-file checks.

### Reproducible manual acceptance procedure (Windows)

Prerequisites: Windows 10/11, Node.js 22 LTS (or Node >=20.19), npm, and a current Chrome/Edge browser with WebGL2 enabled. Internet access to `https://registry.npmjs.org/` is required for first-time installation.

From PowerShell:
```powershell
cd path\to\THE_LAST_MONSOON
node --version
npm --version
npm config get registry
npm install
npm test
npm run check
npm run build
npm run dev
```
Open the `http://localhost:5173/` URL printed by Vite. Open DevTools Console and Network, enable Preserve log, then verify:
1. No red console errors; no failed JS/module/asset requests.
2. A visible 3D greybox world appears; terrain, ruins, vegetation and rain are visible.
3. Resize the browser repeatedly; camera aspect ratio and renderer viewport update without stretching.
4. Click the game canvas to capture the pointer. Test W/A/S/D and arrow keys, Shift sprint, mouse yaw/pitch, Escape pause/resume, and R reset. Confirm player movement and camera obstruction against test walls.
5. Toggle F3; confirm live FPS/frame time and renderer draw-call/triangle diagnostics update. Toggle it off and on again.
6. Click ENABLE AUDIO after a user gesture; confirm no audio initialization error.
7. Load a valid GLB and texture through the asset manager (or add known-good test assets to the asset manifest); confirm Network 200, visible loaded object/material, cache reuse and useful error reporting for a deliberately missing file.
8. Stop the dev server. Run `npm run build`; confirm `dist/` is generated. Run `npm run preview` and repeat the scene smoke test against the production bundle.

Capture the terminal output, browser console, Network panel and screenshots. If any step fails, record the exact error and fix before accepting Phase 1. Do not advance to Phase 2 until these external runtime gates pass or the owner explicitly accepts the documented limitations.
