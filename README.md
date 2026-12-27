# THE LAST MONSOON

A modular Three.js / Vite / JavaScript ES module foundation for a cinematic Indian supernatural horror game.

## Quick start

Requirements: Node.js `>=20.19.0` and npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Click the game canvas to capture the mouse.

## Current playable slice — Phase 4 Devgaon

The active application scene is now the compact Devgaon village chapter: five village houses, Kamala's tea stall, Raghu's samosa cart, Shankar the villager, a sealed well, optional investigation clues, a sunset/storm/night progression and a monster encounter with a tea-stall storeroom hiding point. Story and characters are provisional first-slice content, not the final global story bible. The target 15–20 minute duration has not been measured in a full playthrough.

## Phase 5 — survivor selection

The game now opens on an eight-slot survivor archive before entering Devgaon. Choose a survivor, inspect the temporary full-body 3D prototype, review the signature ability and confirm to enter the existing village chapter. Three independent browser-local campaign slots store the selected survivor and that survivor's progression. Final creator likeness models remain gated on approved references, assets and permissions. See `CHARACTER_SELECTION_REPORT.md` for implementation and acceptance status.

## Controls

- `W A S D` / arrow keys — camera-relative movement
- No modifier — walk
- `Shift` — run
- `Shift + Alt` — sprint
- `C` / `Ctrl` — crouch
- `Space` — jump
- Mouse — orbit camera while pointer is captured
- `E` — interact with the focused object
- `Q` — activate the selected survivor's signature ability
- `I` — open/close inventory
- `J` — open/close investigation notebook
- `Tab` — open/close current mission objectives
- `Escape` — pause/resume and release pointer
- `F3` — toggle diagnostics
- `R` — reset player position
- Click **ENABLE AUDIO** to unlock Web Audio

Interact with Kamala, Raghu and Shankar; repeat shop interactions for cutting chai and samosas. Examine the old house photograph, bell rope and bus ledger. Search beneath the sealed well stone, hide in the tea-stall storeroom when the figure is alerted, then return to the bus stop after escaping.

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
  audio/         Web Audio facade and generated village soundscape
  characters/    eight-slot roster, GLB/animation loader, temporary rig
  core/          event bus, clock, state, diagnostics, logging
  input/         keyboard/pointer input
  interactions/  reusable proximity, facing, line-of-sight and action registry
  gameplay/      inventory, investigation notebook, missions and save-transform validation
  player/        kinematic third-person motor and movement state machine
  rendering/     renderer, camera, lighting, render loop
  settings/      persisted runtime settings
  story/         chapter state machine and monster perception/pursuit logic
  ui/            HUD, interaction feedback, pause and diagnostics
  world/         legacy test ground and Devgaon procedural village slice
scripts/         project structure, syntax and local-import checks
tests/           Node unit tests
```

## Project rules

- `MASTER_SPECIFICATION.md` is the working requirements baseline. Facts are labeled confirmed, provisional or TBD.
- The legacy Phase 1/2 test world is retained as a non-canonical technical greybox; the active Devgaon Phase 4 slice is provisional story content, not the final global setting.
- Keep modules focused; do not introduce gameplay rules into renderer code.
- Every asset needs source, license/rights and verification metadata before production approval.
- Never mark creator identity/likeness assets cleared without written permissions.
- Update `DEVELOPMENT_STATUS.md`, `ASSET_MANIFEST.md` and `KNOWN_ISSUES.md` when implementation changes.

## Current caveats

The environment used for this handoff cannot resolve `registry.npmjs.org` (`EAI_AGAIN`); dependencies are not installed. Source-level and pure-logic tests can run, but the Vite build, Three.js browser runtime, pointer-lock, WebGL2 rendering and visual asset checks remain unverified here. See `DEVELOPMENT_STATUS.md` for the exact evidence and manual acceptance procedure.


## Phase 3 rendering foundation

Phase 3 adds the procedural PBR/material factory, terrain blend and wet shaders, instanced spatial-cell vegetation with LOD, dynamic day/night and lightning lighting, PMREM environment capture, selective planar water reflection, profile-driven post-processing, rain/splashes/ripples/wind prototypes and expanded CPU/GPU/render telemetry. See `PHASE3_RENDERING_REPORT.md` for exact feature status and limitations. These systems are source-implemented but not yet shader/browser/performance-verified because npm registry DNS is currently blocked in the development environment.


## Phase 4 validation

`npm test` and `npm run check` pass headlessly. The Vite app has not yet been launched because the current environment cannot resolve `registry.npmjs.org` (`EAI_AGAIN`); `npm run dev` and `npm run build` consequently fail with `vite: not found`. Do not treat the source/test results as a browser playthrough. See `PHASE4_VILLAGE_SLICE_REPORT.md` and `DEVELOPMENT_STATUS.md`.


## Phase 6 — expanded Devgaon world

The existing playable village is now the starting region of a 2.5 km × 2.5 km world prototype with exactly ten connected regions: village centre, residential outskirts, rice fields, forbidden forest, ancient temple, riverside/cremation ground, ancestral mansion, underground temple network, hills and flooded settlement. The map includes regional procedural buildings/interiors, crops, tree species, grass and bushes, wildlife, static vehicle props, connected roads/trails, a river crossing, terrain tile streaming, spatial cells, vegetation LOD, coarse occlusion culling, region ambience and an in-game atlas. Press **M** while playing to open the world map.

See `DEVGAON_WORLD_MAP.md` for region coordinates and routes, and `ASSET_MANIFEST.md` for source/rights/verification status. This is a dense procedural greybox, not final authored environment art. Vehicles are static, region props are generated at startup, and the route graph is not a navmesh. Browser traversal and performance profiling remain unverified because dependency installation is currently blocked by npm registry DNS.


## Phase 7 — Living Devgaon population

Devgaon now defines eleven named residents (Raghunath Kaka, Mohan, Ramesh, Bhola, Pappu, Sita, Shankar, Meera, Gopal Kaka, Kamla and Chhotu) plus four ordinary background villagers. Each profile has a role, appearance palette/accessory, personality, home/work points, day/sunset/night routine, knowledge, relationships, bilingual authored dialogue, trust/suspicion and bounded interaction memory.

- Press **E** near a resident to talk. Dialogue topics progress through greetings, ordinary conversation, jokes, gossip, directions, investigation and story.
- Press **L** to switch authored dialogue between English and Hindi.
- Shopkeepers offer purchases on repeat interaction; purchases deduct rupees and add items to the player inventory. The HUD displays the current rupee balance.
- NPC dialogue reacts to the selected survivor. Free-text generative dialogue is intentionally not enabled; authored dialogue is the reliable offline fallback.

Phase 7 is source-implemented and headless-tested. Browser/runtime playtesting remains pending while Vite dependencies are unavailable.


## Phase 8 — gameplay and investigation foundation

The existing Devgaon slice now has contextual door interactions, a sealed-letter pickup, an oil-lantern pickup, item inventory, an investigation notebook, chapter objectives and per-character save/load. Open the BAG with **I**, the notebook with **J**, and objectives with **Tab**. Use an eligible item from its inventory card. Press **Escape** for the pause menu, then choose **SAVE GAME** or **LOAD SAVE**. Progress is also autosaved every 25 seconds while playing. These source features pass the Node headless suite but have not yet been verified in a running browser because Vite/Three.js dependencies cannot currently be installed in this environment. See `PHASE8_GAMEPLAY_FOUNDATION_REPORT.md`.
