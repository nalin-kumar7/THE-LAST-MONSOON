# Development Status — THE LAST MONSOON

**Updated:** 2026-12-28

**Repository:** Existing `THE LAST MONSOON` project; baseline branch and checkpoint tag preserved

**Baseline branch/tag:** `phase-0-7-baseline` / `phase-0-7-checkpoint` → `e48321ba2966944af8d1f7af8e4fa627116705f8`

**Current branch:** `full-game-development`

**Current phase:** Phase 12 — Audio, visual polish and performance optimization (source implemented; runtime acceptance pending)

**Overall status:** **Phase 0–7 remains preserved as an exact Git baseline. Phases 8–12 have source implementations on `full-game-development`; none are runtime-accepted because Vite/browser/WebGL and production-build validation remain blocked by the development environment network/dependency issue. Phase 13 final QA is now underway; release documentation and preflight tooling are implemented, but runtime/build/Windows release gates remain open.**

## 1. Execution summary

The project is being created from scratch as explicitly requested. No original repository is required. A new Vite + JavaScript ES module + Three.js project has been initialized. `MASTER_SPECIFICATION.md` consolidates confirmed project requirements and a complete subsystem structure. Missing narrative/content facts are marked TBD; provisional technical decisions are documented. Phase 1 source code, input, camera, movement/collision, assets, audio, settings, UI, diagnostics and logging modules have been created. The active application now boots into the Devgaon Phase 4 slice; `TestWorld.js` remains as a legacy technical reference, not the active scene.

The current execution environment has no usable outbound network: `registry.npmjs.org` fails DNS resolution (`EAI_AGAIN`), direct outbound HTTPS is refused, no proxy is configured, and the npm cache is empty. Consequently Vite and Three.js are not installed, so the Vite dev server and production build cannot run. Browser navigation to a local HTTP URL is also denied by the browser policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). These are external validation blockers; results below distinguish source-level tests from actual gameplay.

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

Capture the terminal output, browser console, Network panel and screenshots. If any step fails, record the exact error and fix before accepting Phase 1. Phase 1 remains unaccepted while these external gates are open; Phase 2 was subsequently begun at the owner's explicit request and is tracked separately below.


## 18. Phase 2 implementation and verification — 2026-12-27

**Phase 2 status: PARTIALLY IMPLEMENTED — core source and deterministic logic tests pass; browser/Three.js runtime acceptance remains unverified because Vite and Three.js dependencies cannot be installed in this execution environment.** Phase 2 work was made in the existing repository and retains the Phase 1 renderer, state, asset, audio, settings, UI and logging architecture. Phase 1's external build/browser acceptance status remains unresolved; beginning this owner-requested Phase 2 scope does not retroactively mark Phase 1 complete.

### 18.1 Implemented systems

- `src/player/PlayerController.js`: camera-relative kinematic movement with walk (2.65 m/s target), run (4.35), sprint (6.6), crouch (1.45), acceleration/deceleration response, smooth angular turning, jumping, gravity, ground snapping, crouch clearance check, terrain slope/step constraints and locomotion state transitions.
- `src/world/CollisionWorld.js`: 3D-bounded AABB obstacles, player-radius overlap, vertical body clearance, bounded movement substeps, axis-separated sliding, world bounds, dynamic collider add/remove and crouch-height clearance. This is a custom kinematic greybox solution; Rapier is not installed or integrated.
- `src/rendering/CameraOrbitModel.js`: dependency-free orbit math, normalized view basis, configurable sensitivity input, pitch limits and boom-distance collision calculation.
- `src/rendering/CameraDirector.js`: third-person boom placement, camera follow smoothing, mouse yaw/pitch, pitch clamps, adjustable zoom, raycast obstruction shortening and damped recovery.
- `src/interactions/InteractionSystem.js`: reusable registration/unregistration, nearest in-range target, view-cone filtering, visibility/enabled checks, optional line-of-sight callback, handler dispatch, error logging and diagnostics.
- `src/world/TestWorld.js`: terrain sampler matching the procedural displaced ground mesh; temporary non-canonical interactables for door, pickup, container, inspectable marker, environmental lantern and unnamed NPC point. Door panel collision is removed/restored on open/close; container lid and door animate procedurally.
- `src/characters/ProceduralCharacter.js`: generic procedural humanoid placeholder with separately pivoted arms/legs and procedural locomotion/jump/crouch pose transitions. This is a temporary rig, not an approved creator likeness or production skeletal asset.
- `src/characters/CharacterRoster.js` at the time of Phase 2: eight technical extension slots; the owner-supplied full roster had not yet been confirmed. Current roster requirements and implementations are recorded in Section 11.
- `src/characters/CharacterModelLoader.js`: GLB loading through the existing AssetManager, mesh shadow setup, semantic animation clip matching/crossfades and a loader API for any of the eight registered slots. No real creator GLB or animation asset was supplied or loaded.
- `src/app/GameApplication.js`, `src/input/InputRouter.js`, `src/ui/HUDController.js`: input/state integration, Space/E edge presses, contextual E prompt, interaction feedback, live movement/interaction diagnostics, camera sensitivity/zoom controls and optional GLB character replacement.

### 18.2 Requirement traceability

| Requirement | Status | Evidence / limitation |
|---|---|---|
| Walking | **Implemented — logic tested** | Default 2.65 speed target and walking state in `PlayerController`; acceleration test passes. |
| Running | **Implemented — logic tested** | Hold Shift; running state and target speed; automated state test passes. |
| Sprinting | **Implemented — logic tested** | Hold Shift + Alt; sprint state and target speed; automated state test passes. |
| Crouching | **Implemented — logic tested** | C/Ctrl reduces capsule height and speed; low-obstacle clearance test passes. |
| Jumping / gravity | **Implemented — logic tested** | Space edge press, vertical impulse/gravity and terrain landing; jump/landing test passes. |
| Smooth acceleration/deceleration | **Implemented — logic tested** | Exponential response for target velocity; start/stop test passes. |
| Natural turning | **Implemented — logic tested** | Damped shortest-angle interpolation; rotation test passes. |
| Ground detection / terrain awareness | **Implemented — logic tested** | Greybox height sampling, ground snapping, slope/step checks; grounded and maximum-slope tests pass. Arbitrary future terrain meshes are not yet sampled. |
| Animation transitions | **Partially Implemented** | Procedural temporary rig transitions idle/walk/run/sprint/crouch/jump/fall/land. Real skeletal animation clips require licensed/approved assets and runtime verification. |
| Third-person follow camera | **Implemented in source; runtime not tested** | `CameraDirector.js` integrated with player root and crouch focus height. |
| Mouse rotation and limits | **Implemented — math tested** | `CameraOrbitModel` applies sensitivity and pitch clamp; automated pitch/yaw test passes. Browser pointer-lock input remains untested. |
| Camera smoothing and zoom | **Implemented in source; runtime not tested** | Exponential follow and persisted camera-distance setting/slider. |
| Camera collision avoidance | **Implemented — math tested; raycast not browser-tested** | Raycast blockers shorten the boom with safe minimum and damped recovery; pure collision-distance function test passes. Actual Three.js ray intersection remains unverified. |
| Door interaction | **Implemented in source; runtime not tested** | Registered door handler toggles hinge pose and dynamic panel collider. |
| Pickup interaction | **Implemented in source; runtime not tested** | Collectible hides and unregisters after interaction. |
| Container interaction | **Implemented in source; runtime not tested** | Chest handler toggles animated lid. |
| Inspectable object | **Implemented in source; runtime not tested** | Marker returns inspection text through interaction toast. |
| Environmental object | **Implemented in source; runtime not tested** | Lantern interaction toggles point light. |
| NPC interaction point | **Implemented in source; runtime not tested** | Unassigned NPC placeholder returns a short response; no story identity/dialogue canon is inferred. |
| Context prompts | **Implemented in source; runtime not tested** | HUD prompt follows the focused target; E dispatches; toast reports handler result. |
| Collision against walls / sliding | **Implemented — logic tested** | Sub-stepped capsule-radius/AABB solver blocks straight wall movement and permits axis sliding. |
| Terrain fall prevention | **Implemented — logic tested** | Ground height sampling and vertical velocity snap to terrain; jump test returns to ground. |
| Eight playable-character slots | **Implemented — registry tested** | Eight slot records and GLB loader API; seven identities remain placeholders. |
| Temporary animated character | **Implemented in source; visual not tested** | Procedural humanoid rig and limb animation source; actual rendering cannot be verified without Three.js runtime. |
| Automated movement/collision/camera-math/interaction tests | **PASS — 28/28** | `npm test`; 28 passed, 0 failed. Includes slope, crouch clearance, jump/landing, wall blocking, sliding, facing/LOS, duplicate registration, eight character slots, camera pitch and boom collision math. |
| Project structure/syntax/import checks | **PASS** | `npm run check`: 18 required files, 30 JavaScript syntax checks, all relative imports resolved, 3 manifest records. |
| Vite development server | **Blocked** | `npm run dev` exits 127: `sh: 1: vite: not found`. `node_modules` is absent because registry DNS fails. |
| Three.js browser/GPU acceptance | **Not Tested** | The managed browser previously rejected navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR`; no application render was observed. |

### 18.3 Exact local command results

`npm test`: **PASS — 28 tests, 0 failures**.

`npm run check`: **PASS**:
```text
Project check passed: 18 required files, 30 JavaScript syntax checks, all relative imports resolved, 3 asset manifest records.
```

`git diff --check`: **PASS** (no whitespace errors).

`npm run dev`: **BLOCKED**, exit 127:
```text
> the-last-monsoon@0.1.0 dev
> vite --host 0.0.0.0

sh: 1: vite: not found
```

`npm run build`: **BLOCKED**, exit 127:
```text
> the-last-monsoon@0.1.0 build
> vite build

sh: 1: vite: not found
```

Registry probe: `getent hosts registry.npmjs.org` returned no address; the earlier direct npm registry lookup returned `EAI_AGAIN getaddrinfo registry.npmjs.org`. `node_modules` remains absent. No successful Vite build or browser session is claimed.

### 18.4 Remaining Phase 2 limitations

1. Install the pinned packages in an environment that can resolve the npm registry, then run the dev server and production build. Fix any bundler/import errors observed there.
2. Run the actual Three.js scene in a WebGL2 browser; verify player model pose, terrain contact, camera boom collision, door swing, collectible removal, chest lid, lantern light, prompts and NPC toast.
3. Test pointer-lock sensitivity and camera rotation limits using physical mouse input; verify F3 telemetry and browser console.
4. Load a real GLB with named idle/walk/run/jump clips via `loadPlayableCharacter(slotId, url)`. The generic procedural rig is currently the fallback and clip compatibility is not runtime-proven.
5. The custom collision layer is intentionally limited to static AABB props and an upright capsule-like player footprint; it does not simulate dynamic rigid bodies, arbitrary mesh colliders, stairs/steps on imported meshes or moving platforms. Re-evaluate Rapier when those needs enter scope.
6. Current terrain sampling is exact for the procedural greybox formula only. Imported terrain must provide a height-query/collider adapter.
7. Interaction test objects are non-canonical prototypes. Final door locks, pickup inventory, container contents, NPC dialogue and object effects need approved gameplay/story definitions.

### 18.5 Controls

- `WASD` / arrows: move relative to camera; no modifier = walk.
- `Shift`: run.
- `Shift + Alt`: sprint.
- `C` or `Ctrl`: crouch.
- `Space`: jump.
- Click canvas: capture pointer; mouse: orbit camera.
- `E`: interact with focused object.
- `Escape`: pause/resume; `F3`: diagnostics; `R`: reset.

**Phase 2 is not marked complete.** The deterministic player/collision/camera-math/interaction foundations and source integrations are implemented and unit-tested; real Three.js runtime, browser input, visible animation, actual interaction effects and production bundling require dependency/network and browser access.


## 9. Phase 3 — visual identity and rendering pipeline (2026-12-27)

**Status: PARTIALLY IMPLEMENTED.** Code systems and headless tests are present; the Vite/Three.js build, browser shader compilation, actual visuals and hardware performance acceptance remain unverified. Phase 1 and Phase 2 remain partially accepted/open; this status update does not retroactively close those phases.

### Implemented in source

- **PBR material workflow:** `src/rendering/ProceduralTextureMaps.js` generates albedo (sRGB), tangent-space normal, roughness, metalness, AO and detail DataTextures. `MaterialFactory.js` assembles MeshStandard/Physical materials, supports optional external map sets through `AssetManager`, clones geometry UVs to `uv2` for AO, blends a moss/soil terrain layer, adds detail-frequency sampling and provides rain-driven wetness/animated water-normal and roughness shader hooks. These are deterministic technical fallbacks, not supplied production texture assets.
- **Environment:** terrain tessellation now follows profile settings. Foliage is seeded and scattered with path exclusion; trunk/canopy batches use GPU `InstancedMesh`, grouped in 24 m spatial cells. Each cell uses `THREE.LOD` high/low/culled distance levels; Three.js default frustum culling remains enabled. Vegetation density, rain count, puddle count and view distance are profile driven. Explicit occlusion culling is not implemented; the small greybox does not justify its query/CPU cost without profiling.
- **Lighting:** dynamic directional key light and shadow map, hemisphere fill, 24-minute time-of-day interpolation, fog-color changes and rain-triggered lightning flashes. Emissive lantern materials remain. Renderer tone mapping remains ACES Filmic.
- **Reflections:** one scene-wide PMREM capture becomes `scene.environment`; High/Ultra create one selective 512² `Reflector` patch on the important path-water surface. SSR was evaluated but not enabled; PMREM and selective planar reflection are used as the lower-risk fallback until measured.
- **Post-processing:** High/Ultra use SSAO, bloom is enabled Medium+, Ultra adds Bokeh depth of field, and the composer includes `OutputPass` for tone mapping/output color-space conversion before the final film-grain/color treatment. High/Ultra add a subtle post-tone-map color grade, film grain and vignette. Motion blur is not implemented because a velocity buffer/object motion vectors are not present.
- **Weather:** quality-scaled rain Points, recycled splash points and ring ripples, shader-based wet path/puddles, stylized flowing-water normal/roughness modulation, vertex-shader canopy wind and exponential atmospheric fog. Puddle growth and full volumetric simulation are not implemented.
- **Graphics settings:** Low/Medium/High/Ultra profile selector in pause settings; selection persists and applies at next restart. Profile values are provisional, not hardware-certified.
- **Telemetry:** `Diagnostics.js` measures CPU frame cost, frame time/FPS, draw calls, triangle count, geometry/texture counts and JS heap when the browser exposes it; GPU frame time is collected when `EXT_disjoint_timer_query_webgl2` is available. A separate shadow-pass timer is not currently available.

### Phase 3 requirement status

See `PHASE3_RENDERING_REPORT.md` for the complete requirement-by-requirement matrix. Important limits: volumetric fog is approximated by FogExp2 and particles; volumetric lighting and SSR are not implemented; motion blur and occlusion culling are not implemented; planar reflection is selective; the reflection probe is static/global; puddle growth and water flow are stylized rather than fluid simulation.

### Checks actually run in this repository

| Check | Result | Evidence |
|---|---|---|
| `npm test` | **PASS — 31/31** | 31 Node unit/logic tests, 0 failures. Includes the Phase 3 quality-profile tests. |
| `npm run check` | **PASS** | 28 required files, 36 JS syntax checks, all relative imports resolved, 6 asset-manifest records. |
| `node --check` on core Phase 3 modules | **PASS** | `MaterialFactory.js`, `TestWorld.js`, `GameApplication.js` and other JS are covered by project checker. |
| `git diff --check` | **PASS** | No whitespace errors in the current Phase 3 changes. |
| `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=15000` | **BLOCKED** | Actual output: `npm error code EAI_AGAIN`, `getaddrinfo`, request to `https://registry.npmjs.org/three`. |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED** | Exit 127; actual output `sh: 1: vite: not found`. |
| `npm run build` | **BLOCKED** | Exit 127; actual output `sh: 1: vite: not found`; no build output exists. |
| Actual browser/WebGL/shader test | **NOT TESTED** | Dependencies are absent and earlier managed browser local navigation returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`. |
| CPU/GPU/memory/shadow performance benchmark | **NOT TESTED** | No live renderer or target GPU benchmark session was available. No FPS/performance numbers are claimed. |

### Performance measurement details

Runtime instrumentation is source-wired but not exercised. GPU time will show N/A where the disjoint timer-query extension is unavailable. JS heap relies on the non-standard `performance.memory` field and otherwise shows N/A. Draw calls, triangles, geometries and textures come from `renderer.info`. Shadow cost is included in total GPU frame timing; no isolated shadow-pass timer is currently recorded. No CPU usage percentage, GPU utilization percentage or shadow timing result is fabricated.

### Commands for external validation

On a Windows machine with network access, Node.js 22 (or compatible >=20.19) and a WebGL2-capable GPU/browser:

```powershell
npm install
npm test
npm run check
npm run build
npm run dev
```

Open `http://localhost:5173/`, press F3 and exercise all four profiles. Check DevTools Console for shader compile errors (`MaterialFactory`, `Reflector`, SSAO, Bokeh and Film shader paths), verify rain/wetness/water/foliage/day-night/lighting/reflection quality and resize behaviour. Record machine/GPU/driver/resolution/profile; capture median and 95th percentile frame time and available CPU/GPU/memory/draw-call/triangle values over a repeatable 120-second route. Then run `npm run build` and `npm run preview`.

### Final verification rerun after post-processing correction

A final review added Three.js `OutputPass` between the scene-space effects (SSAO/Bloom/Bokeh) and the final film-grain/grade pass. This ensures the composer path explicitly contains the output tone-mapping/color-space stage; it remains source-verified only until actual browser shader compilation.

Fresh command results:

- `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=15000`: failed with `npm error code EAI_AGAIN`, `getaddrinfo`, request to `https://registry.npmjs.org/three`.
- `npm test`: **PASS — 31/31** (0 failures).
- `npm run check`: **PASS** — 28 required files, 36 JavaScript syntax checks, all relative imports resolved, 6 asset-manifest records.
- `npm run build`: **BLOCKED**, exit 127, `sh: 1: vite: not found`.
- `npm run dev -- --host 127.0.0.1`: **BLOCKED**, exit 127, `sh: 1: vite: not found`.
- `git diff --check`: **PASS**, no whitespace errors.

No successful install, Vite dev server, production build, browser test, shader compilation, or hardware benchmark has occurred. The limitation remains an external registry DNS/network failure plus unavailable local browser/WebGL execution, not a verified code-build failure.

**Historical note:** when this Phase 3 entry was first recorded, Phase 4 had not started. The current Phase 4 implementation and acceptance ledger are in Section 10 below; Phase 3 still remains open.

## 10. Phase 4 — Devgaon first playable village slice (2026-12-27)

**Status: PARTIALLY IMPLEMENTED — source-integrated village chapter and headless gameplay checks pass; launch, Three.js runtime, browser playthrough and the 15–20 minute duration are NOT TESTED.** Phase 2/3 systems were reused; no new standalone project was created. The former `TestWorld` is no longer used by the application bootstrap for the active game scene.

### 10.1 Implemented content in source

- **Village layout:** `src/world/VillageSliceWorld.js` builds the compact Devgaon slice: a laterite main road, five mud/plaster/brick village homes with clay-tile roofs and open-front interiors, verandahs, charpai/trunks/brass pots, Kamala's tea stall, Raghu's samosa cart, banyan and sealed well, roadside trees, hand-pump, bicycle, clay pots, street lamps and bus stop/exit gate. Terrain, road/ruts/verge are height-sampled and deformed to the same ground function. The road mesh's Z sampling was corrected during review.
- **Walkable start and obstacle layout:** the Phase 2 `PlayerController`, `CameraDirector`, `CollisionWorld` and `InteractionSystem` are composed by `GameApplication`. House walls and shop counters register static blockers; the monster uses the same collision resolver. Shopkeeper interaction points were moved outside the stall counters and elevated to the character torso for focus/raycast alignment.
- **Temporary characters:** three procedural NPC stand-ins are generated: Kamala (tea shop owner), Raghu (samosa seller) and Shankar (villager). Shankar follows a small daytime waypoint loop; all three move toward home positions as sunset begins. Dialogue state is data-driven in `VillageChapterDirector.js`; repeated shop interactions purchase cutting chai and samosas once, then dialogue continues.
- **Interiors and investigation:** the first west house has a 1998 photograph clue; the well has a bell rope and evidence interaction; the village gate has the bus ledger; the tea-stall storeroom is a hiding point. Interactions are registered through the existing proximity/facing/line-of-sight system.
- **Day → sunset → storm → night:** the chapter state machine tracks three NPC conversations, timed sunset, well evidence, a storm hold and night reveal. `GameApplication` blends sky colour and exponential fog density; the existing `LightingRig` changes sun/moon intensity and colour; `VillageSliceWorld` turns on shop/interior/street lights, changes NPC routines, rain/splash/puddle/ripple visibility, wetness and procedural ambience.
- **Weather and audio:** bounded rain and splash particles are recycled, puddles and expanding ripple rings animate, wet material uniforms are driven by chapter phase, wind moves the instanced canopy, and lightning/thunder are generated. `VillageSoundscape.js` generates bird chirps, insects, wind, rain, low night drone and thunder via Web Audio after the player enables audio. No external sound assets are included.
- **Monster encounter:** `MonsterBrain.js` uses a vision cone, sight distance, wall line-of-sight raycast supplied by the world, speed-dependent hearing, last-known-position memory, chase/search states and contact detection. Movement is resolved against the static capsule/AABB collision world. Hiding in the storeroom prevents visual/hearing detection; remaining hidden for seven seconds after alert breaks pursuit. The player can also escape when the monster loses the trail after a visual chase.
- **Revelation and chapter ending:** collecting the brass anklet/photo at the sealed well triggers the investigation/storm sequence. The monster encounter must be registered and escaped before the player can leave through the bus stop. The ending reveals the photograph in the player's handwriting and a second figure aboard a bus whose destination changes to `YOUR HOME`.
- **Pacing:** default authored timers are 540 seconds to sunset after speaking with all three NPCs (600-second fallback), 240 seconds of sunset investigation/storm build-up after evidence, then a 22-second storm reveal. This supports a 15–20 minute *design target* when combined with conversations, shop visits, clue exploration, travel and the encounter. Actual play duration has not been measured; these timings remain tunable.
- **Pause correctness:** pause now freezes chapter time, NPC routines, weather, the monster and lighting simulation; the camera/UI may still render.

### 10.2 Requirement traceability

| Requirement | Status | Evidence / remaining validation |
|---|---|---|
| Main village road, Indian village houses, mud/brick walls and tiled roofs | **Implemented in source** | Procedural meshes in `VillageSliceWorld.js`; visual proportions/material quality not browser-checked. |
| Trees, vegetation, tea stall, samosa stall and street props | **Implemented in source** | Procedural props, instanced tree trunks/canopies, shop set dressing and street props. |
| Basic house interiors | **Implemented in source** | Open doorway, floor, charpai, trunk, brass pot, lamp and a photograph interaction. |
| Environmental audio | **Implemented in source** | Procedural Web Audio soundscape; audio unlock/browser speaker output not tested. |
| Existing third-person controller integration | **Implemented in source** | `GameApplication` creates the existing player motor, camera director and collision world for the village spawn; runtime control feel not tested. |
| Three NPCs and actual dialogue/shop interactions | **Implemented in source; logic tested** | Three registered NPC callbacks, dialogue progression and one-time chai/samosa purchase flags; real in-scene prompt/interaction not browser-tested. |
| Peaceful daytime / gradual sunset / NPC and streetlight changes | **Implemented in source** | Chapter phase machine, NPC targets, lamp intensities, interpolated key lighting and sky/fog blending; visual interpolation not tested. |
| Supernatural rain, puddles, wetness, water ripples, fog, lightning and night ambience | **Implemented in source** | Recycled particle buffers, ring ripple animation, PBR wetness hooks, FogExp2 transition, lights and audio; shader/visual fidelity not tested. |
| Monster detects player through gameplay logic | **Implemented in source; logic tested** | FOV/range/LOS and running/sprinting hearing, chase/search memory and contact state; world raycasts and runtime encounter not tested. |
| Hiding or escape opportunity | **Implemented in source; logic tested** | Storeroom hide spot plus 7-second hidden escape and search-distance escape; physical accessibility not browser-tested. |
| Evidence and investigation objective | **Implemented in source; logic tested** | Well evidence and optional family photo, bell-rope and bus-ledger clues; in-scene sequencing not runtime-tested. |
| Revelation and cliffhanger | **Implemented in source; logic tested** | Gate completion guard and ending text tested through chapter state machine; HUD/ending presentation not browser-tested. |
| 15–20 minute playable duration | **Partially implemented / Not Tested** | Long-form target timers and activities authored; no complete timed playthrough was possible. |
| Launch game, complete playable browser chapter | **Blocked / Not Tested** | npm install returns `EAI_AGAIN`; `npm run dev` and `npm run build` stop at `vite: not found`; browser/WebGL playthrough not available. |

### 10.3 Checks actually run for Phase 4

| Command/check | Result | Evidence |
|---|---|---|
| `npm test` | **PASS — 41 tests, 0 failures** | Node suite covers chapter phase progression, evidence gating, NPC dialogue/purchases, ending guard, monster FOV/LOS/hearing/hiding, monster collision resolver plus prior player/camera/interaction/material/quality helpers. |
| `npm run check` | **PASS** | `Project check passed: 28 required files, 41 JavaScript syntax checks, all relative imports resolved, 11 asset manifest records.` |
| `git diff --check` | **PASS** | No whitespace errors. |
| `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --loglevel=error` | **BLOCKED** | Actual: `npm error code EAI_AGAIN`, `getaddrinfo`, `request to https://registry.npmjs.org/three failed`. |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED**, exit 127 | Actual: `sh: 1: vite: not found`. |
| `npm run build` | **BLOCKED**, exit 127 | Actual: `sh: 1: vite: not found`. |
| Browser/WebGL/complete playthrough | **NOT TESTED** | No installed Three.js/Vite runtime; previous managed browser local navigation returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`. |

### 10.4 Remaining limitations

1. The game has not been launched. Three.js `VillageSliceWorld` meshes, post-processing, GLSL materials and audio nodes are source-written but not runtime-verified. No visual correctness, stability or playable completion claim is made.
2. NPCs and the monster use procedural placeholder meshes, not final character art, facial animation, motion-captured locomotion or creator likenesses. The monster uses kinematic pursuit, not navmesh pathfinding; it can get stuck on complex geometry even though static AABB collision prevents direct wall-crossing.
3. Collision covers registered static house/shop blockers and world bounds, not every prop/tree, arbitrary mesh collision, dynamic rigid bodies or navmesh navigation. NPC routines are simple waypoints/return targets rather than a full schedule simulation.
4. Rain, splashes and ripples are stylized point/ring systems. Puddles do not physically accumulate; flowing water is not a fluid simulation. Ambient audio is generated procedurally and is not a final authored mix or recorded village field ambience.
5. Story/setting “Devgaon”, character names, 1998 mystery and ending are provisional chapter content introduced for this vertical slice. They do not silently replace the still-TBD global story bible or the unknown eight-creator roster.
6. The 15–20 minute duration is an authored target based on timers and available interactions, not a measured end-to-end playthrough. Tune timings after first human playtest.
7. Phases 1–3 remain open because their previous dependency-backed build/browser/WebGL acceptance gates are unresolved. Phase 4 does not retroactively close earlier gates.

### 10.5 Windows manual acceptance procedure

On Windows with Node.js >=20.19 and working access to the npm registry, extract the Phase 4 ZIP and run from the project root:

```powershell
node --version
npm install
npm test
npm run check
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173/`). Click the canvas to capture the mouse. Click **ENABLE AUDIO** once. Controls: WASD/arrows to walk, Shift to run, Shift+Alt to sprint, C/Ctrl to crouch, Space to jump, mouse to orbit, E to interact, Escape to pause, F3 for diagnostics, R to reset.

Suggested first-playthrough route:

1. Speak with Kamala at the tea stall, interact again to buy cutting chai, then speak with Raghu and Shankar. Speak to all three to unlock the sunset evidence phase.
2. Walk the road, visit the first west house and examine the dated family photo; inspect the bus ledger at the south gate if desired.
3. At sunset, go beneath the banyan to the sealed well. Examine the bell rope and search beneath the loose stone for the anklet/photo evidence.
4. As the storm gathers and the figure appears, move away from the well. Do not sprint nearby unless you want to risk attracting it.
5. Use the `E` hide prompt at the tea-stall storeroom and remain concealed for seven seconds after it is alerted, then press E to leave; alternatively break its pursuit through distance after it has visually chased you.
6. Return to the bus stop/gate and use E to trigger the revelation ending.

Then complete a timed 15–20 minute playthrough and verify prompts, collision, NPC positions, visual phase changes, rain/wetness, thunder timing, monster pursuit/hiding/escape and the ending. Record browser console errors, actual duration, GPU/CPU/frame-time telemetry and any navigation deadlocks. Finally run `npm run build` and `npm run preview`.

**Historical Phase 4 status:** Phase 5 had not started when this Phase 4 acceptance note was originally written; see Section 11 for the current Phase 5 implementation and status.

## 11. Phase 5 — Eight-character survivor selection (2026-12-27)

**Status: PARTIALLY IMPLEMENTED — exact roster, source-integrated selection flow, distinct temporary prototype models, gameplay abilities and three-slot progression saves are implemented; browser/runtime acceptance and final approved creator models are NOT COMPLETE.** This phase continues in the same repository and preserves the Devgaon world and its systems.

### 11.1 Canonical roster (owner supplied)

The roster in `src/characters/CharacterRoster.js` now contains exactly eight entries, in the required order:

1. Carry — Pressure Break
2. Techno — Technical Instinct
3. Fleet — Route Sense
4. Mytho — Lucky Find
5. BBS — Quiet Movement
6. Ajju Bhai — Steady Focus
7. Live Insaan — Social Connection
8. Smarty — Sharp Observation

The former generic `Unassigned Character` slots have been removed. The roster is frozen at eight IDs; no other playable characters are added. Character descriptions and gameplay archetypes are fictional game mechanics and do not assert real-world creator biographies or personalities.

### 11.2 Implemented selection and preview source

- `src/ui/CharacterSelectionController.js` adds the opening selection flow before Devgaon, an eight-slot selector, per-character information/ability/strength/weakness copy, save-slot selection, progress display and confirmation to enter the existing village chapter.
- A dedicated Three.js preview renderer provides a full-body model view, pointer-drag rotation, rotate controls, wheel/slider zoom, idle motion and an introduction scale/pose transition. The preview has a temporary-prototype label and rights disclaimer.
- `src/characters/ProceduralCharacter.js` now builds eight profile-driven generic prototype looks with distinct colour palettes, proportions, hair silhouettes and accessories. It contains articulated limb/head/torso pivots, locomotion animation and a short interaction gesture. These are original generic prototypes, not facial likenesses.
- `src/characters/CharacterModelLoader.js` retains the GLB pipeline and semantic idle/walk/run/sprint/crouch/jump/fall/land transitions; interaction clips can be triggered and supplied facial morph targets can be set through named expression aliases. No approved creator GLB or morph-target face asset is present in the repository.
- On confirmation, `GameApplication.enterVillageWithCharacter()` saves the selected survivor, replaces the current player model in the already-built village, attaches the chosen animation driver and ability system, then transitions from the menu to `village-chapter`.

### 11.3 Implemented gameplay abilities

| Character | Ability | Runtime effect | Limitation / balancing |
|---|---|---|---|
| Carry | Pressure Break | 1.38× movement-speed modifier | 4.5 s active; 26 s cooldown |
| Techno | Technical Instinct | 1.42× range for nearby interaction types; temporary object pings | 8 s active; 30 s cooldown |
| Fleet | Route Sense | HUD bearing/distance to next relevant objective | 12 s active; 24 s cooldown; guidance is approximate |
| Mytho | Lucky Find | 3D marker and bearing to nearest available, uncollected clue | One target; story-locked evidence remains unavailable; 7 s active; 28 s cooldown |
| BBS | Quiet Movement | 0.08× movement-noise signal passed to monster hearing | Does not block visual detection; 8 s active; 32 s cooldown |
| Ajju Bhai | Steady Focus | 0.58× monster visual/hearing range | Does not erase an active chase or make the player invisible; 7 s active; 34 s cooldown |
| Live Insaan | Social Connection | 1.8× villager conversation range | NPC interactions only; 12 s active; 30 s cooldown |
| Smarty | Sharp Observation | 1.55× inspectable range, relaxed facing threshold and multi-clue 3D pings | Only available/uncollected inspectables; 8 s active; 32 s cooldown |

All abilities use Q, show active/cooldown feedback, reject cooldown use and reset their modifiers when their active window ends. Ability activations add five progression XP and increment the ability-use counter.

### 11.4 Saves and progression

`src/characters/CharacterSaveManager.js` provides three separate local save slots. Each slot stores its selected character and independent per-character progression (`level`, `xp`, `abilityUses`, and `chaptersCompleted`). The selected character is restored as the default highlight when opening that slot. Completing the chapter adds 100 XP and records a chapter completion. Storage failures fall back to an in-memory session rather than crashing the menu.

### 11.5 Verification evidence

- `node --test tests/*.test.js`: **PASS — 51/51 tests**, including exact roster order/count, unique ability metadata and cooldowns, three-slot persistence/isolation, save validation, menu-to-village scene transition, player movement modifier, interaction range modifiers, monster perception reduction and quiet-movement hearing suppression.
- `npm run check`: **PASS — 32 required files, 46 JavaScript syntax checks, all relative imports resolved, 12 asset-manifest records.**
- `git diff --check`: **PASS** — no whitespace errors after the Phase 5 report and integration clean-up.
- The project is in a network-restricted environment with no installed `node_modules`; npm install failed with `EAI_AGAIN` resolving `registry.npmjs.org`. `npm run build` and `npm run dev -- --host 127.0.0.1` both exit 127 with `vite: not found`. No browser selection interaction, second WebGL preview context, full character entry playthrough or visual QA is claimed. The detailed Phase 5 acceptance matrix is in `CHARACTER_SELECTION_REPORT.md`.

### 11.6 Character rights and asset acceptance gate

All eight character profiles currently have `authorization: temporary-prototype` and `modelAsset: null`. The final authorized models requested by the owner are not supplied. Before switching any profile to `approved-creator-asset`, provide appropriate model files and documented permissions/references covering likeness, name, brand and any voice/performance use. The approved model pipeline supports GLB skeleton animations and named facial morph-target expressions, but those capabilities cannot be verified against absent model assets. No creator photographs were scraped and no private voices were imitated.

### 11.7 Remaining acceptance work

1. Restore npm registry access/install dependencies; run `npm run dev` and `npm run build`.
2. Browser-test the complete eight-slot selection flow, preview framing/rotation/zoom/intro transitions, all three save slots, confirmation and actual player entry for every survivor.
3. Test all eight abilities in Devgaon with their actual cooldown timers, scene feedback, monster perception/hearing and interaction targets; record balance adjustments from playtesting.
4. Supply and clear approved creator likeness/model/animation/expression assets; validate GLB scale, rig, animation retargeting and morph targets per character.
5. Check disposal/context behaviour for the preview renderer and confirm desktop/mobile resolution layouts in a real browser.

**Acceptance decision: PHASE 5 IS NOT DONE.** The requested source implementation is integrated and passes headless checks; required runtime/browser acceptance and authorized final creator models are still outstanding.


## Phase 6 — Expanded interconnected Devgaon world (2026-12-27)

**Status: SOURCE IMPLEMENTED / PARTIALLY COMPLETE — NOT ACCEPTED.**

### Implemented

- Replaced the original village-only 80 m collision bound with a 1,250 m half-extent (2.5 km × 2.5 km total) world boundary.
- Added exactly ten named region records and twelve bidirectional road/trail connections in `src/world/DevgaonWorldMap.js`; the old Devgaon village remains the starting region.
- Added deterministic continuous elevation sampling, streamed 256 m terrain tiles (5 × 5 local neighbourhood), dense near-field mesh tessellation and disposal of old tiles.
- Added 128 m region-scoped spatial cells, camera distance/frustum checks, coarse AABB segment occlusion and oversized-cluster bounds. Vegetation has high/low InstancedMesh LOD sets.
- Added regional greybox content for homes/courtyards, kirana, school, clinic, panchayat, vegetable market, temple, wells, hand pump, water tower, fences, roads/bridge/trails, rice fields, forest, river/ghats, mansion, hills and flooded settlement.
- Added instanced banyan/neem/mango/banana/bamboo and rice crop prototypes; generated birds, dogs, goats, deer and cows.
- Added static auto, motorcycle, scooter, tractor, bicycle, jeep and local bus props. They are scenery and are not drivable.
- Added reusable regional door interactions. Opening a door removes the door-panel collider, swings it open and hides the roof so the player/camera can see the interior.
- Added surface-to-underground temple transition, separate cave colliders and camera blockers, and return interaction.
- Added region-based synthesized ambience crossfades and the in-game ten-region atlas (M).
- Added shortest route queries through `VillageSliceWorld.findRouteToRegion(targetRegionId)`.
- Updated `DEVGAON_WORLD_MAP.md`, `ASSET_MANIFEST.md` and `src/assets/asset-manifest.json`.

### Automated verification

- `npm test`: **58 tests passed, 0 failed** (includes exact ten-region map/bounds, graph connectivity, region lookup, deterministic terrain, world bounds, and route query regressions).
- `npm run check`: source syntax, import resolution, required project files and asset manifest checks. Record exact latest output before handoff.
- `git diff --check`: run before commit.
- Vite build/dev and browser/Three.js/WebGL playtest: previously blocked by npm registry DNS (`EAI_AGAIN`, leaving `vite`/`three` unavailable). Re-attempt and record the actual result for this phase; do not claim runtime acceptance.

### Not yet verified / limitations

- Full traversal, indoor camera/door movement, portal transitions, map UI and route visual continuity require a live browser playthrough.
- Terrain tile seams, vegetation LOD popping, culling false positives, frame time, draw calls and GPU memory have no measurements.
- Terrain tiles are streamed; regional prop groups are generated once at startup and visibility-culled rather than unloaded/reloaded as asset bundles.
- Navigation is a connected region graph, not a Recast/Detour navmesh. NPC/monster routefinding is not expanded to the full 2.5 km world.
- Vehicles are static props; animals are static placeholder meshes. No final authored buildings, vegetation, animal rigs, transport models, decals, signage or texture sets supplied.
- Local village puddles and chapter monster/NPC/weather story content remain chapter-scale; the world expansion does not make the full story chapter systemic across all regions.

See `DEVGAON_WORLD_MAP.md` for authoritative region coordinates, route links, world systems and prototype limits.


## Phase 7 — Complete living village population (2026-12-27)

**Status: SOURCE IMPLEMENTED / PARTIALLY COMPLETE — NOT ACCEPTED.**

### Implemented

- Added `src/world/VillagePopulation.js` as the data-driven resident system. The population contains exactly the eleven requested named residents — Raghunath Kaka, Mohan, Ramesh, Bhola, Pappu, Sita, Shankar, Meera, Gopal Kaka, Kamla and Chhotu — plus four ordinary background villagers.
- Every resident has a unique ID/name, distinct prototype colour/accessory appearance, occupation, personality traits, home/work coordinates, day/sunset/night routine, knowledge flags, relationship notes, authored English/Hindi dialogue topics, trust, suspicion, interaction memory and current AI state.
- Added schedule-driven movement between home/work targets. The resident manager can request the Devgaon region navigation graph for longer transitions and follows its route waypoints; local movements interpolate toward their routine target. Children and school staff return home after the daytime period; shopkeepers and other residents return home at night; night-averse residents warn the player rather than continuing investigation dialogue.
- Added seven authored conversation categories: greetings, ordinary conversation, jokes, gossip, directions, investigation and story. Dialogues are selected offline; free-text AI is intentionally deferred.
- Added protagonist-specific first-contact reactions for all eight canonical playable survivor IDs.
- Added local economy: 100 starting rupees, shop stock, purchases, inventory counts, rupee deductions and failure handling for insufficient funds, sold-out stock, closed shops and non-shopkeepers. Mohan, Ramesh, Pappu, Kamla and Chhotu have shop inventories. Repeat interaction at a shopkeeper completes a purchase.
- Integrated the original chapter's legacy conversation flags for Mohan/Ramesh/Shankar so the existing Phase 4 story progression gate remains intact. Chai and samosa purchases are mirrored into chapter inventory.
- Added HUD rupee balance and **L** language toggle; **E** remains the talk/shop interaction key.
- Updated `ASSET_MANIFEST.md`, machine-readable asset manifest, README, roadmap and known issues.

### Verification

- `npm test`: **PASS — 74/74 tests**. New coverage includes the exact eleven named residents plus four background residents, complete bilingual profile validation, memory/trust, language selection, routines, night avoidance/suspicion, inventory/currency transactions, per-instance shop stock, insufficient funds/closed shops, selected-protagonist reactions and dialogue topic progression.
- `npm run check`: **PASS — 34 required files, 53 JavaScript syntax checks, all relative imports resolved, 20 asset manifest records.**
- First test pass exposed two test-fixture assumptions (dialogue cycling and wallet balance); both fixtures were corrected and the full suite rerun successfully.
- Browser runtime and production build are not yet verified. This environment's Phase 1–6 issue remains: no installed Vite dependency and npm registry access has previously failed with `EAI_AGAIN`.

### Remaining acceptance work

1. Install dependencies and launch the browser build; verify every resident can be approached and interacted with across the map.
2. Playtest schedules, long-distance route following, home/work transitions, nighttime avoidance and interaction availability at real game times.
3. Verify each shop purchase updates HUD balance and inventory through the actual HUD, including closed/sold-out/insufficient-funds states.
4. Review the prototype resident visuals and add authored character models/animation only when suitable original/authorized assets are available.
5. Add persistent economy/inventory save integration if campaign persistence is required; current Phase 7 wallet/stock/inventory are session-local.

**Acceptance decision: PHASE 7 IS NOT DONE.** The source population and systems are integrated and pass headless tests, but browser/runtime and human playtest acceptance remain outstanding.


## Phase 7 follow-up verification — 2026-12-27 (latest)

**Historical decision at the time of this Phase 7 verification: NOT ACCEPTED; Phase 8 was then on hold. The project-separation plan subsequently created a protected Phase 0–7 baseline and a separate `full-game-development` branch. Phase 8 source work now exists only on that development branch; Phase 7 remains unaccepted and its runtime validation remains outstanding.

### Changes implemented in the same repository

- `CharacterSaveManager` now stores a versioned `villageState` independently in each of the three character save slots. This includes rupees, inventory, remaining shop stock, phase/language/time, resident trust/suspicion, visit count, knowledge, relationship notes, bounded dialogue/purchase memory, topic progression, resident positions and routine targets. Unknown items/residents and out-of-range values are filtered during restore.
- `VillagePopulationSystem` serializes state after conversations, night warnings, purchases, language/phase changes, and every 15 simulation seconds. State is restored when the selected save slot enters Devgaon. If browser storage is unavailable or quota/storage writes fail, the save manager now reports failure instead of claiming a durable save.
- Added `NpcObstacleNavigation`, a bounded local A* planner over the existing static AABB collision world. NPC local movement checks the full capsule path, routes around static obstacles, and continues to use the Devgaon region route graph for longer journeys. This is not a Recast/Detour navmesh or crowd/traffic solver.
- Added regression coverage for save-slot isolation, economy and resident-memory restoration, invalid/corrupt data handling, save-storage failure and NPC obstacle detours.

### Latest automated evidence

| Command | Actual result | Meaning |
|---|---|---|
| `node --test tests/*.test.js` | **PASS — 81/81, 0 failed, 0 skipped** | Includes all 74 tests in the previous Phase 7 suite plus seven new persistence/pathing/storage tests. Headless logic evidence only. |
| `npm run check` | **PASS — 35 required files, 55 JavaScript syntax checks, all relative imports resolved, 20 manifest records** | Structural and JavaScript syntax validation; does not bundle or run Three.js. |
| `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=8000` | **BLOCKED — `EAI_AGAIN` resolving `registry.npmjs.org`** | No packages or lockfile could be installed/generated. Npm registry is configured correctly; DNS/egress is unavailable from this container. |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED — exit 127, `vite: not found`** | Development server did not launch. |
| `npm run build` | **BLOCKED — exit 127, `vite: not found`** | No production bundle generated. |
| Playwright + `/usr/bin/chromium` opening local HTTP `127.0.0.1:4173` | **BLOCKED — `net::ERR_BLOCKED_BY_ADMINISTRATOR`** | The browser policy prevents local navigation. No in-game UI was reached. |

Additional dependency diagnosis: `npm config get registry` returned `https://registry.npmjs.org/`; `npm cache verify` reported **0 content bytes / 0 index entries**; `getent hosts registry.npmjs.org` returned no address; `curl` reported `Could not resolve host`; `HTTP_PROXY`, `HTTPS_PROXY` and `ALL_PROXY` were empty; direct external DNS/HTTPS probes were refused. Switching to another public registry would not overcome the container's outbound network restriction, so no registry mirror was configured as a false fix.

### Requirement-by-requirement runtime evidence

| User requirement | Status | Evidence / limitation |
|---|---|---|
| Fix npm dependency installation | **Blocked externally** | Reproduced DNS failure and tested direct egress; no usable network route or offline cache is available here. |
| Launch Vite development server | **Not launched** | Exact attempt failed with `vite: not found` because install cannot complete. |
| NPC conversations in browser | **Not tested** | Browser local navigation is blocked and Vite/Three.js are absent. Authored dialogue is covered by headless tests only. |
| NPC relationships and memory persist | **Implemented; storage round-trip headless-tested** | `MemoryStorage` save/reload tests cover visits, trust, suspicion, knowledge, relationships, memory and separate slots. Browser `localStorage` reload has not been exercised. |
| Observe a complete in-game day/night cycle | **Not tested in runtime** | Phase/routine state transitions remain covered by unit tests; no running-game observation or real-time schedule playthrough is claimed. |
| Shop purchases, rupee deductions, inventory/HUD | **Logic-tested; HUD runtime not tested** | Unit tests cover stock, balance, purchase outcomes and inventory; browser HUD response has not been observed. |
| Obstacle-aware NPC navigation | **Implemented; synthetic AABB integration-tested** | New A* tests verify detours and capsule clearance around a wall. Actual Devgaon obstacle traversal and schedule paths in the rendered scene remain unverified. |
| Persistent wallet and inventory | **Implemented; save-slot round-trip headless-tested** | Rupees, stock and item counts are serialized with resident memory to each save slot. Browser `localStorage` durability is not yet runtime-verified. |
| Retest original 74 tests | **PASS** | The complete expanded suite includes all prior tests and now totals 81/81. |
| Production build | **Not built** | `vite build` cannot start because Vite is unavailable. |

### Remaining Phase 7 acceptance gates

1. Restore outbound DNS/HTTPS or supply an approved offline package cache; install pinned dependencies and generate/commit a lockfile.
2. Launch Vite, then open the game in a browser with WebGL2. Exercise E interactions, all NPC dialogue categories/languages, save/reload, purchases and the actual HUD.
3. Observe and record the full game day/sunset/storm/night routine cycle, including each resident's home/work transitions and night behaviour.
4. Verify real NPC paths around Devgaon's doors, buildings, counters and regional obstacles; record any stuck/deadlock cases and tune route thresholds.
5. Verify browser `localStorage` persistence across page reloads and all three save slots, including write-failure behaviour.
6. Run `npm run build`, then `npm run preview`; record actual build output, browser console and runtime evidence.

**Acceptance decision: PHASE 7 IS NOT DONE.** Source-level persistence and local obstacle avoidance are implemented and pass the expanded tests, but all requested live browser/gameplay checks and the production build remain outstanding. This historical Phase 7 record is preserved on the baseline branch; current development continues independently on `full-game-development` as recorded below.


## Phase 8 — Basic gameplay and investigation foundation (2026-12-27)

**Branch:** `full-game-development`
**Baseline:** `phase-0-7-baseline` / tag `phase-0-7-checkpoint` at `e48321ba2966944af8d1f7af8e4fa627116705f8`
**Status:** **SOURCE IMPLEMENTED / PARTIALLY COMPLETE — NOT ACCEPTED.**

### Implementation

- Added `src/gameplay/InventorySystem.js`: validated item collection/removal, quantities, item metadata, supported oil-lantern use, save snapshots and shop-economy mirroring. Story items remain distinct from purchases.
- Added `src/gameplay/InvestigationNotebook.js`: append-only clue/document/photograph records, duplicate protection, typed/source metadata and validated versioned restore.
- Added `src/gameplay/MissionSystem.js`: Devgaon mission with required and optional objectives derived from the existing `VillageChapterDirector`; one-time milestone reward claim.
- Added `src/gameplay/PlayerSaveTransform.js`: validates stored player transforms against finite values/world bounds and sampled ground before restoring.
- Extended `VillageSliceWorld` and the existing interaction registry with house door open/close actions, doorway safety check, readable sealed-letter pickup, oil-lantern pickup and already-authored photograph/anklet/bell-rope/bus-ledger discoveries. Existing world collision is updated when a door opens/closes.
- Extended `HUDController` with BAG, NOTEBOOK and OBJECTIVES entry points; inventory, notebook and mission panels; item-use action; interaction prompts; pause menu save/load controls and save-status feedback.
- Integrated state through `GameApplication`: shop economy synchronization, clue/mission notifications, per-slot save/restore, 25-second autosave, manual save/load, simulation pause while panels are open and player lantern feedback. Slot entry now restores a valid saved player transform; manual restore resets movement velocity and rejects out-of-range/non-finite transforms.
- Extended `CharacterSaveManager` with backward-compatible versioned `gameplayState` storage within the existing three character slots.
- Added `tests/phase8-gameplay.test.js` for inventory behaviour, lantern use, economy sync, notebook deduplication/restore, mission/chapter progression and save-slot round-trip.
- Kept advanced photography, radio and complex stealth out of scope; these remain future systems rather than Phase 8 dependencies.

### Changed files

- `src/app/GameApplication.js`
- `src/characters/CharacterSaveManager.js`
- `src/story/VillageChapterDirector.js`
- `src/styles.css`
- `src/ui/HUDController.js`
- `src/world/VillageSliceWorld.js`
- `src/gameplay/InventorySystem.js` (new)
- `src/gameplay/InvestigationNotebook.js` (new)
- `src/gameplay/MissionSystem.js` (new)
- `src/gameplay/PlayerSaveTransform.js` (new)
- `tests/phase8-gameplay.test.js` (new)
- `MASTER_SPECIFICATION.md`, `DEVELOPMENT_ROADMAP.md`, `DEVELOPMENT_STATUS.md`, `KNOWN_ISSUES.md`, `ASSET_MANIFEST.md`, `src/assets/asset-manifest.json`, `README.md`, `scripts/check-project.js`, `PHASE8_GAMEPLAY_FOUNDATION_REPORT.md` (new), and `BASELINE_PRESERVATION_REPORT.md` (new).

### Verification actually run in this checkout

| Command | Result | Interpretation |
|---|---|---|
| `node --test tests/*.test.js` | **PASS — 91/91, 0 failed, 0 skipped** | 81 inherited baseline tests plus ten Phase 8 tests; headless only. |
| `npm run check` | **PASS — 41 required files, 60 JavaScript syntax checks, all relative imports resolved, 25 asset records** | Structural/import/JS syntax validation; does not compile or execute the Three.js renderer. |
| `git diff --check` | Pending final commit pass | Whitespace and patch hygiene. |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED — exit 127, `vite: not found`** | Vite is not installed; server did not start. |
| `npm run build` | **BLOCKED — exit 127, `vite: not found`** | No production bundle was produced. |

The npm registry previously failed DNS lookup with `EAI_AGAIN registry.npmjs.org`, and direct outbound HTTPS was refused. This Phase 8 session did not modify package versions or attempt an alternative public registry. There is no `node_modules` or lockfile in this checkout. Browser interaction, WebGL rendering, browser `localStorage` durability, screenreader/accessibility review and actual gameplay are **not tested**.

### Known limitations / remaining acceptance gates

1. Install the existing pinned package versions once outbound access or an approved offline package source is available; then launch Vite and run the production build.
2. Test door open/close and doorway clearance in a browser; the clearance rule currently uses a simple proximity region.
3. Play the chapter and confirm a real pickup appears in BAG, the letter/photograph/anklet/bell rope/bus ledger render correctly in the notebook, and mission notifications match the chapter.
4. Verify shop purchases, rupee deductions and BAG quantities together in the actual HUD. Phase 7 economy logic tests are inherited; Phase 8 panel rendering is not browser-tested.
5. Save, reload and verify position, inventory, clue set, objectives, NPC memory and rupee balance across all three slots using actual browser `localStorage`.
6. Test invalid/missing save sections in the browser, plus pause/pointer-lock/focus behaviour and responsive UI.
7. No final clue photographs/doc scans were supplied; the notebook accepts image references but this phase does not invent image assets.

**Acceptance decision: PHASE 8 IS NOT DONE.** The code is source-implemented and 91 headless tests pass, but runtime dependency installation, browser gameplay and production build remain outstanding.

## Future phase specification status

At the time this historical status note was written, the owner had supplied Phase 9–12 specifications and Phase 13 was not yet specified. The owner subsequently supplied Phase 13 on 2026-12-28; current Phase 13 work and release gates are recorded in the final section below.


## Phase 9 — Monster AI and supernatural horror (2026-12-27)

**Branch:** `full-game-development`
**Baseline:** `phase-0-7-baseline` and `phase-0-7-checkpoint` remain at `e48321ba2966944af8d1f7af8e4fa627116705f8`.
**Status:** **SOURCE IMPLEMENTATION COMPLETE / RUNTIME ACCEPTANCE PENDING.**

### Implementation

- Added one provisional main creature, **The Rain-Bound**, built by `src/story/DevgaonMonster.js`: asymmetric hunched silhouette, clay-mask face, long arms/fingers and trailing shroud. Its animator uses hierarchical transform poses for idle/breathing, listening, patrol, investigation/stalk, chase, search, attack, recover and return. It is not a skinned skeletal rig, IK, motion matching or final production art.
- Replaced the former basic direct pursuit controller with `MonsterBrain` FSM states: dormant, patrol, listening, investigate, stalk, chase, search, attack, recover and return. It uses FOV/range/LOS, movement noise, lantern visibility, rain hearing attenuation, environmental distractions and last-known-position memory. No omniscient player tracking is used.
- Reused `NpcObstacleNavigation` local A* and `CollisionWorld` capsule movement for monster pathing/collision; LOS is sampled at ~0.14 s, path replans at ~1.15 s or after a blocked path. This is static-collider local navigation, not Recast/Detour or dynamic crowd navigation.
- Integrated crouch/walk/run/sprint noise, existing lantern, character ability perception/noise modifiers, cupboards and storeroom hiding, and the well-bell distraction. High-concealment hiding prevents automatic detection; the lower-concealment storeroom can be found probabilistically during close search.
- Added `PlayerVitals` with health, damage, short invulnerability, defeat recovery, HUD feedback and per-character save/restore. Monster position/FSM memory/timers and horror-event cooldown/fired history are included in the existing Phase 8 gameplay save payload.
- Added `HorrorEventDirector` for phase-gated randomized one-shot distant footsteps, familiar-door opening, roadside silhouette, bell and wet footprints. Existing Devgaon world/weather/lighting systems are reused.
- Added generated spatial Web Audio cues (breathing, growl, detection, chase, attack, footsteps, bell and whisper) using PannerNode HRTF when available. These are synthesized prototypes, not recorded sounds or voice performances.

### Changed files

New: `src/gameplay/PlayerVitals.js`, `src/story/DevgaonMonster.js`, `src/story/HorrorEventDirector.js`, `tests/phase9-monster-ai.test.js`, `PHASE9_MONSTER_AI_REPORT.md`.

Modified: `src/app/GameApplication.js`, `src/audio/VillageSoundscape.js`, `src/player/PlayerController.js`, `src/story/MonsterBrain.js`, `src/styles.css`, `src/ui/HUDController.js`, `src/world/VillageSliceWorld.js`, `tests/village-chapter.test.js`, `src/assets/asset-manifest.json`, `scripts/check-project.js`, `MASTER_SPECIFICATION.md`, `DEVELOPMENT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, `ASSET_MANIFEST.md`, `KNOWN_ISSUES.md`.

### Verification actually run

| Command | Result |
|---|---|
| `node --test tests/phase9-monster-ai.test.js` | **PASS — 17/17** |
| `node --test tests/character-abilities.test.js tests/village-chapter.test.js` | **PASS — 12/12** |
| `node --test tests/*.test.js` | **PASS — 108/108, 0 failed, 0 skipped** |
| `npm run check` | **PASS — 46 required files, 64 JavaScript syntax checks, all relative imports resolved, 29 asset manifest records** |
| `git diff --check` | **PASS** |

### Runtime status and known limitations

`npm run build` was attempted and failed with exit 127: `sh: 1: vite: not found`. The Vite development server was not launched because the executable is absent.

The environment still has no installed `node_modules` and no `package-lock.json`. Previous direct diagnosis confirmed npm registry DNS (`EAI_AGAIN`), failed outbound HTTPS and no usable proxy. `vite` and `three` are not installed. No Vite server, browser, WebGL, creature rendering/animation, live LOS, audio playback, actual encounter or production build has been tested.

The creature uses primitive procedural meshes and scalar PBR material settings, not authored albedo/normal/roughness/metal/AO/displacement maps, skinning, IK or mocap. The AI uses registered static AABB collisions and local A*, not a full navmesh or dynamic obstacle avoidance. Hearing is distance/intensity-based, not full room-acoustic simulation. Supernatural beats are simple world triggers, not full cutscenes. Audio is synthesized Web Audio, not production foley. Performance (FPS/CPU/GPU/memory) is unmeasured. Existing weather/fog/post-FX are reused; true GI, volumetric light shafts, SSR and motion matching are not claimed. See `PHASE9_MONSTER_AI_REPORT.md` and `KNOWN_ISSUES.md`.

**Acceptance decision: Phase 9 source implementation is complete and available headless tests pass; Phase 9 is not runtime-accepted.** Browser/gameplay, save/load encounter, audio/visual and production-build checks remain outstanding. Do not infer runtime success from the 108 passing Node tests. Phases 11–13 remain TBD and have not started.


## Phase 10 — Main story and cinematic experience (2026-12-27)

**Branch:** `full-game-development`
**Baseline:** `phase-0-7-baseline` and `phase-0-7-checkpoint` remain at `e48321ba2966944af8d1f7af8e4fa627116705f8`.
**Status:** **SOURCE IMPLEMENTED / RUNTIME ACCEPTANCE PENDING.**

### Main campaign implementation

- Added `MainCampaignDirector` with the eight owner-directed missions in the requested order: Return to Devgaon; The Quiet Village; After Sunset; The First Disappearance; The Forgotten Path; Beneath the Temple; The Truth of 46 Nights; The 47th Night.
- Objective completion is driven by actual authored events from the opening, warning-note notebook entry, named NPC conversations, day/night changes, supernatural events, well evidence, forest marker, temple region/underground layer, inscriptions, the 46-night register, unfinished 47th entry, Meera conversation, final encounter and bus-stop completion.
- Campaign progression, played-cinematic history and campaign event flags are stored inside the existing per-character gameplay save payload. Existing Phase 8 inventory/notebook/mission and Phase 9 monster/vitals state remains in the same save flow.
- Added story-gated, bilingual authored dialogue for Raghunath, Mohan, Bhola, Pappu, Sita, Shankar, Gopal, Kamla, Chhotu and Meera. Existing Ramesh dialogue remains active. Dialogue does not assert an unapproved supernatural origin.
- Each of the eight selected playable roster IDs has a distinct authored Hindi/English opening line. Campaign remains shared; temporary generic prototype character models are used pending likeness/voice permissions.

### In-engine cinematics and gameplay set-pieces

- Added `CinematicDirector` plus dependency-free `CinematicSequences` data. Seven camera-rail sequences: opening, first supernatural incident, first monster reveal, temple discovery, Meera revelation, final confrontation and ending.
- Opening is 110 seconds including a 5-second black/rain hold and a 5-second selected-character dialogue beat. It includes aerial/village/field/temple shots, unexplained bell, silhouette, an animated procedural auto-rickshaw approach with driver refusal, warning-note reveal, mansion silhouette and the title/tagline.
- The warning-note evidence and `opening-complete` event are recorded even if the player skips the opening, preventing a progression deadlock. A replay-opening action is available from character selection.
- First supernatural, first monster, temple, Meera, final encounter and ending sequences are triggered by story/world events. The first monster reveal explicitly makes the creature visible and initializes its brain before the cutscene begins.
- The finale requires mission eight, a valid night/storm phase, a real Rain-Bound encounter and escape before the bus-stop gate can complete. Completion changes world state to ending/sunrise, disables rain and starts the ending camera sequence/credits UI.
- The temple and underground records retain the owner-supplied 46-night chronology and unfinished 47th entry. The ultimate cause of the rain is intentionally left unresolved.

### Graphics, audio and content boundaries

- Reuses existing Three.js procedural Devgaon locations, selected player prototype, Rain-Bound, rain/wet-surface/fog/lightning/post-process, NPC routines, population and spatial audio system. New procedural arrival vehicle/driver/note/silhouette set-pieces and story evidence props are prototypes.
- Camera rails use smooth interpolation and shot-specific look targets; each shot carries timed English and Hindi subtitle strings. Camera cuts are intentional between authored shots.
- Existing generated Web Audio cues and village ambience are reused. No recorded dialogue, commissioned score, final creature sound recordings, facial-performance capture or creator voice likeness is added.
- Existing rendering features are reused only; this phase adds no new claim of full real-time global illumination, true volumetric lighting, SSR or motion blur.

### Changed files

New: `src/story/MainCampaignDirector.js`, `src/story/CinematicDirector.js`, `src/story/CinematicSequences.js`, `tests/phase10-campaign.test.js`, `tests/phase10-cinematics.test.js`, `PHASE10_MAIN_STORY_REPORT.md`.

Modified: `src/app/GameApplication.js`, `src/world/VillageSliceWorld.js`, `src/world/DevgaonWorldExpansion.js`, `src/ui/HUDController.js`, `src/ui/CharacterSelectionController.js`, `src/styles.css`, `src/assets/asset-manifest.json`, `scripts/check-project.js`, `MASTER_SPECIFICATION.md`, `DEVELOPMENT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, `ASSET_MANIFEST.md`, `KNOWN_ISSUES.md`.

### Automated checks actually run

| Command | Result |
|---|---|
| `node --test tests/phase10-campaign.test.js tests/phase10-cinematics.test.js` | **PASS — 15/15** |
| `node --test tests/*.test.js` | **PASS — 123/123, 0 failed, 0 skipped**. |
| `npm run check` | **PASS — 52 required files, 69 JavaScript syntax checks, all relative imports resolved, 33 asset manifest records**. |
| `git diff --check` | **PASS** after the final documentation whitespace correction. |

### Runtime status and known limitations

Vite/Three.js are unavailable in this container: prior network diagnosis confirmed DNS `EAI_AGAIN` for `registry.npmjs.org`, refused outbound connections and no usable proxy. `node_modules` and a lockfile are absent. Vite development server, browser/WebGL and production build have not been verified. Cutscene camera framing, environment streaming during camera rails, actual auto/driver staging, subtitles, skip/replay, NPC timing, player/monster cinematics, sunrise transitions, the full campaign, and browser save/load remain unverified.

The opening and other cinematics use procedural scene props and generic prototype character geometry. The selected-character rig has no authored facial animation/morph-target performance. Dialogue has authored Hindi and English subtitles but no recorded/synchronized spoken dialogue. Background music is limited to the existing procedural soundscape; no original licensed music files were supplied. Credits are a minimal end-card, not a long production roll. The approximate 60-minute campaign duration has not been playtested or measured; no artificial timer was added. Child cricket gameplay/animations and moving civilian traffic are not newly implemented in this phase. The final explanation of the 46/47-night phenomenon remains a deliberate narrative TBD so the implementation does not invent canon.

**Acceptance decision: Phase 10 is source-implemented, not runtime-accepted.** Phase 10 targeted tests pass 15/15; the full Node suite passes 123/123; `npm run check` passes with 52 required files, 69 JavaScript syntax checks, all relative imports resolved and 33 manifest records; `git diff --check` passes. `npm run build` was attempted and failed with exit 127 (`sh: 1: vite: not found`). Do not interpret headless tests as proof of the one-hour browser campaign. At the time of this Phase 10 checkpoint, Phases 11–13 had not started.

## Phase 11 — Side quests, hidden discoveries and multiple endings

**Implementation status: source implemented; runtime acceptance pending.** Work is on `full-game-development` only. The Phase 0–7 baseline branch and checkpoint tag remain unchanged.

### Optional quest content

Added eight ordered, optional quest chains in `src/story/Phase11Director.js`:

1. **Ramesh's Last Samosa** — follow the delivery trace, recover the parcel and report to Ramesh.
2. **The Missing Child** — talk with the worried family, follow footprints to the dry pump shelter, find the child safe and report to Sita.
3. **The Abandoned Auto** — examine the forest-road auto, follow the route slip and listen for the passenger at night before reporting to Bhola.
4. **The Forgotten Well** — hear local folklore, examine offerings and read the inscription before returning to Shankar.
5. **The Silent School** — compare the old attendance register and class list, then preserve the names with Sita.
6. **The Midnight Photograph** — starts from the existing family-photo notebook clue; compare the location and second exposure.
7. **The Farmer's Warning** — inspect field prints by day and return to the irrigation edge after sunset.
8. **The Old Radio** — discover the radio in the abandoned house, find a battery, tune the marked frequency and hear the transmission.

Each quest has ordered event IDs, objective state, authored conclusion, reward rupees, registered inventory items, a notebook clue, and an optional camera-rail sequence. Quest starts are optional and do not gate the Phase 10 main campaign. Sita may introduce both the missing-child and school-record stories on conversation; they maintain independent progress.

### Discoveries, NPCs and endings

- Added discovered-only world-map markers for discovered quest sites and optional locations. The hidden site set includes footprint trail, dry pump shelter, delivery cache, forest-road bend, forgotten-well offering stone, school class list, mansion darkroom, field-edge watchpoint, radio frequency note, ancient Mahadev Temple shrine court, riverside steps and hidden hill overlook.
- The Mahadev shrine court includes a weathered Nandi representation, carved-stone/lamplight props and authored explanatory evidence that treats the sacred location and ongoing worship respectfully. The supernatural threat is not attributed to Lord Shiva, Nandi or Hindu religious practice.
- Named NPCs provide authored Hindi/English follow-up reactions after relevant optional quest conclusions. The final rain origin remains unknown; the side clues preserve dates, names and testimony without adding an unapproved explanation.
- Three ending variants are selected only after the main campaign completes: **THE FORGOTTEN** (fewer than two completed core evidence quests), **THE TRUTH** (at least two of Forgotten Well, Silent School, Midnight Photograph and Old Radio), and **THE COMPLETE REVELATION** (all four core evidence quests complete). Ending completion flags are saved, and completed endings can be replayed.
- Added optional-story and three ending camera-rail definitions; they use existing cinematic, HUD, notebook, inventory, wallet, NPC and per-character save infrastructure.

### Save/load and implementation details

`Phase11Director.serialize()/restore()` persists quest objective state, one-shot event history, discovered locations, selected ending and completed endings. `GameApplication` writes this state inside the existing version-1 per-character gameplay save and restores relevant world prop/child state. Invalid objective indexes are clamped to a safe active objective rather than silently marking the quest complete. All eight reward item IDs exist in the existing inventory catalog; rupee rewards use the village population economy.

### Files changed

New: `src/story/Phase11Director.js`, `tests/phase11-sidequests.test.js`, `PHASE11_SIDEQUESTS_REPORT.md`.

Modified: `src/app/GameApplication.js`, `src/gameplay/InventorySystem.js`, `src/story/CinematicDirector.js`, `src/story/CinematicSequences.js`, `src/story/MainCampaignDirector.js`, `src/ui/HUDController.js`, `src/world/VillagePopulation.js`, `src/world/VillageSliceWorld.js`, `tests/phase10-cinematics.test.js`, `scripts/check-project.js`, `src/assets/asset-manifest.json`, `MASTER_SPECIFICATION.md`, `DEVELOPMENT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, `ASSET_MANIFEST.md`, `KNOWN_ISSUES.md`.

### Automated checks actually run

| Command | Result |
|---|---|
| `node --test tests/phase11-sidequests.test.js tests/phase10-cinematics.test.js` | **PASS — 15/15** after the reward and save-slot integration cases were added. |
| `node --test tests/*.test.js` | **PASS — 138/138, zero failures, zero skipped.** |
| `npm run check` | **PASS — 55 required files, 71 JavaScript syntax checks, all relative imports resolved, 37 asset manifest records.** |
| `git diff --check` | **PASS.** |

### Runtime, visual and performance limitations

Vite/Three.js are still unavailable in this container, and the previously diagnosed npm registry DNS/outbound network restriction remains. The Vite dev server, browser gameplay, WebGL rendering, camera rails, actual map-marker visibility, NPC interaction in-browser, quest playthrough, reward HUD, browser save/reload and production build have not been verified. New optional world interactables use procedural prototype geometry (including a simple family/child proxy, parcel, footprints, paper records, auto and radio props), not final authored art. The old radio is a compact interaction/frequency clue, not a complex radio simulation. The Mahadev/Nandi shrine uses simple prototype geometry; it is not a finished temple asset set. Performance impact has not been benchmarked.

**Acceptance decision:** Phase 11 source implementation is recorded; do not call it runtime-accepted. Full Node tests and source checks are the only verified execution in this environment. Vite/browser/build acceptance remains outstanding. Phase 12 is now implemented in source; see the Phase 12 section below.


## Phase 12 — Audio, visual polish and performance optimization

**Branch:** `full-game-development`
**Baseline:** `phase-0-7-baseline` and `phase-0-7-checkpoint` remain at `e48321ba2966944af8d1f7af8e4fa627116705f8`.
**Status:** **SOURCE IMPLEMENTED / RUNTIME AND PERFORMANCE ACCEPTANCE PENDING.**

### Audio mixer, ambience and music cues

- Reworked `src/audio/AudioManager.js` into independent master, music, ambience, SFX and dialogue buses. Volume settings are persisted through `SettingsManager`; buses can be adjusted and ramped independently. The dialogue bus is an available route for later voice assets; no recorded dialogue exists.
- Added contextual synthesized tonal music beds and note motifs for menu, village, exploration, sunset, night, monster encounter, temple, emotional, ending and credits cues. `GameApplication` changes cues on chapter, region, encounter and cinematic state with cross-fades. These are original Web Audio oscillator/filter arrangements, not a production-composed or mastered soundtrack.
- Extended `VillageSoundscape` with phase-aware ambience beds, region-specific sound zones, randomized procedural one-shots for birds/market/children/traffic/animals/bells/footsteps/whispers, listener position/orientation, distance attenuation and HRTF panning where Web Audio exposes a PannerNode. Generated cues are stylized approximations rather than field recordings or actual human speech.
- Web Audio remains gesture-gated. Transient sounds, including thunder, are disconnected after the source ends; persistent ambience nodes are stopped/disconnected on disposal.

### Graphics, controls and UI

- Added immediate application of the existing Low/Medium/High/Ultra profiles: renderer pixel ratio/render scale, shadow enable/map resolution, post-processing pass set, weather rain/splash particle counts and coarse world spatial view distance are updated by the pause settings panel. Frame-rate cap options are 30/60/120/unlimited. Fullscreen uses the browser Fullscreen API and reports unavailable/denied states.
- `PostProcessingPipeline` now rebuilds and releases pass resources when quality changes. Existing supported stack includes SSAO on higher tiers, bloom, optional Ultra depth of field, OutputPass/tone conversion and restrained grade/grain/vignette. No full real-time GI, true volumetric light/fog, SSR or motion blur is claimed.
- Existing PBR fallbacks, procedural textures, instancing, vegetation LOD, spatial culling, terrain tiles, rain/wet surfaces, fog, environment probe and selective planar reflection are reused. `VillageSliceWorld.applyQualityProfile` changes rain/splash counts; `DevgaonWorldExpansion.applyQualityProfile` updates its visibility distance. Foliage density and terrain tessellation remain creation-time rather than hot-reloaded.
- The pause UI now exposes master/music/ambience/SFX/dialogue volumes, quality, render scale, FPS cap, fullscreen, camera distance/sensitivity, subtitles enabled/size/background and impact camera-shake strength. The new impact shake is triggered by player damage and can be disabled/reduced. Key remapping, gamepad remapping and motion blur controls were not added because those systems are not implemented.

### Files changed

Modified: `src/app/GameApplication.js`, `src/audio/AudioManager.js`, `src/audio/VillageSoundscape.js`, `src/rendering/CameraDirector.js`, `src/rendering/LightingRig.js`, `src/rendering/PostProcessingPipeline.js`, `src/rendering/RenderLoop.js`, `src/rendering/RendererFactory.js`, `src/settings/SettingsManager.js`, `src/styles.css`, `src/ui/HUDController.js`, `src/world/DevgaonWorldExpansion.js`, `src/world/VillageSliceWorld.js`, `src/assets/asset-manifest.json`, `scripts/check-project.js`, `MASTER_SPECIFICATION.md`, `DEVELOPMENT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, `ASSET_MANIFEST.md`, `KNOWN_ISSUES.md`.

New: `tests/phase12-polish.test.js`, `PHASE12_AUDIO_VISUAL_PERFORMANCE_REPORT.md`.

### Automated checks actually run

| Command | Result |
|---|---|
| `node --test tests/phase12-polish.test.js` | **PASS — 10/10** audio/settings/frame-cap/profile regression tests using fake Web Audio nodes where relevant. |
| `node --test tests/*.test.js` | **PASS — 148/148**, zero failures, zero skipped. |
| `npm run check` | **PASS — 63 required files, 73 JavaScript syntax checks, all relative imports resolved, 41 asset manifest records.** |
| `git diff --check` | **PASS.** |

### Runtime, visual and performance limitations

`node_modules` remains absent and the existing npm registry DNS/outbound restriction remains unresolved. Vite development server, Three.js renderer, browser UI, actual audio playback, Web Audio HRTF/spatialization, shader compilation, quality switching on a GPU, fullscreen behaviour and save/load in a running game have not been tested. A production build attempt fails with `vite: not found` (exit 127). No FPS, frame-time, GPU/CPU load, memory, thermal or target-hardware performance measurements have been collected; all four profiles remain provisional. No external recorded ambience, sound-effect library, original commissioned music or voice assets were supplied. Character/NPC/monster animation rigs and cinematics are reused; no new authored motion-capture, facial animation or IK content was added.

**Acceptance decision:** Phase 12 source implementation is committed on `full-game-development`; available automated tests and source validation pass. Phase 12 is **not runtime-accepted** until Vite launches, browser audio/visual/settings are verified, a full regression/browser session is completed, and target-hardware performance measurements are recorded. Phase 13 has not started.


## Phase 13 — Final QA, integration and Windows delivery (2026-12-28)

**Branch:** `full-game-development`
**Baseline:** `phase-0-7-baseline` and `phase-0-7-checkpoint` remain at `e48321ba2966944af8d1f7af8e4fa627116705f8`.
**Status:** **PARTIAL / NOT ACCEPTED FOR RELEASE.**

### Integration audit

- Reviewed the master specification, roadmap, phase reports, status/issue trackers, application composition, world/character/story/audio/rendering/settings/save interfaces, project manifest and tests.
- Confirmed the active `GameApplication` composes the existing renderer, player, collision, Devgaon world, character saves, inventory, notebook, mission/campaign, Phase 11 side-quest director, cinematics, monster, audio, HUD and settings systems. No full-system rewrite was justified.
- Confirmed the canonical roster remains exactly Carry, Techno, Fleet, Mytho, BBS, Ajju Bhai, Live Insaan and Smarty.
- Audited all 41 asset manifest entries; all non-null local source/runtime paths exist. Existing asset entries remain prototypes where documented.
- Added repeatable `npm run release:preflight`, `RELEASE_QA_MATRIX.md`, `WINDOWS_INSTALL.md`, `CONTROLS.md`, `RELEASE_NOTES.md` and this Phase 13 report. Updated the README, master specification, roadmap, asset ledger and issue tracker.
- The current boot flow enters the survivor character-selection menu; a separate production title screen with New Game / Continue / Options is not implemented.
- No Electron/Tauri package, Windows installer, executable, signing configuration or uninstaller exists.

### Actual verification

| Check | Result |
|---|---|
| `node --version` | `v22.16.0` |
| `npm --version` | `10.9.2` |
| `npm test` | **PASS — 148 passed, 0 failed, 0 skipped** |
| `npm run check` | **PASS — 63 required files, 73 JavaScript syntax checks, all relative imports resolved, 41 asset records** |
| Asset path audit | **PASS — 41 entries, zero missing non-null source/runtime paths** |
| `npm ls --depth=0` | **BLOCKED — missing `three@0.180.0` and `vite@7.1.7`** |
| `npm ping --fetch-retries=0 --fetch-timeout=8000` | **BLOCKED — `EAI_AGAIN` resolving `registry.npmjs.org`** |
| Node DNS lookup | **BLOCKED — both `registry.npmjs.org` and `example.com` return `EAI_AGAIN`** |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED — exit 127, `vite: not found`** |
| `npm run build` | **BLOCKED — exit 127, `vite: not found`** |
| Production output | **NOT AVAILABLE — no `dist/index.html`** |
| Windows launch/package | **NOT TESTED / NOT BUILT** |
| Browser full playthrough | **NOT TESTED** |
| FPS/CPU/GPU/memory/load-time benchmark | **NOT MEASURED** |

No dependency installation was attempted after the failed DNS probe. No package version was changed and no lockfile was generated. The npm registry URL is correct; proxy environment variables are unset and no approved proxy endpoint is available.

### Release blockers and unfinished work

1. Restore DNS/HTTPS access to `registry.npmjs.org` or provide an approved proxy/offline package cache.
2. Run `npm install` because this checkout has no `package-lock.json`; review and commit the generated lockfile. Use `npm ci` after the lockfile exists.
3. Launch Vite, produce a production build and run `npm run preview`; fix any actual module/API/bundling defects.
4. Perform browser/WebGL 2 testing for boot, selection, player movement/collision, NPCs/schedules/shops, inventory/notebook/quests, monster encounters, cinematics, all side quests, all three endings, settings, audio and save/load.
5. Validate sound on actual output devices and inspect shader/material/effect/animation/camera visuals.
6. Measure FPS averages/1% lows, frame-time consistency, draw calls, memory, asset loading and representative CPU/GPU behaviour on target Windows hardware. Do not certify quality presets without these measurements.
7. Decide and implement a secure desktop packaging technology; Electron remains a proposal, not an installed project dependency. Build and test Windows launch, save paths, installer, update and uninstall.
8. Close critical gameplay, save, asset-rights and accessibility issues; only then create the final release commit/tag.

### Acceptance decision

**THE LAST MONSOON IS NOT READY FOR RELEASE.** Source integration review and headless QA passed, but no production build, browser playthrough, audio-device/GPU validation, full three-ending playthrough or Windows package exists. See `PHASE13_FINAL_QA_REPORT.md` and `RELEASE_QA_MATRIX.md`.
