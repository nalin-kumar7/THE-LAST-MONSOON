# Development Roadmap

The project is one continuous repository; phases are delivery gates, not separate projects. Owner-supplied requirements supersede provisional planning. Earlier phase gates remain open until dependency-backed builds and browser/hardware acceptance are evidenced.

| Phase | Focus | Exit evidence | Current status |
|---|---|---|---|
| 0 | Technical direction, tool/environment review, architecture, licensing and feasibility | Architecture handoff and bounded prototypes | **Partially complete** — docs/utility tests exist; GPU feasibility remains unverified. |
| 1 | Project foundation and 3D runtime | Vite/Three.js scene, camera, stable loop, asset loader, UI/audio/settings/debug, production build and browser evidence | **Partially complete** — source and headless tests exist; npm registry DNS and browser execution block runtime acceptance. |
| 2 | Third-person player controller and interaction foundation | Walk/run/sprint/crouch/jump, camera, collision, six interaction classes, temporary animated rig, eight-slot loader and browser acceptance | **Partially complete** — source and logic tests exist; Three.js runtime/browser acceptance remains open. |
| 3 | Visual identity and rendering pipeline | PBR materials, procedural vegetation/LOD, lighting/weather/reflections/post FX, quality profiles, visual and performance benchmarks | **Partially complete** — source and logic checks exist; shader compilation, visual QA and hardware benchmarks remain open. |
| 4 | First genuinely playable Indian village slice | 15–20 minute chapter with village, NPC/shop dialogue, day/sunset/storm/night, monster, hiding, evidence and cliffhanger; complete browser playthrough | **Partially complete** — Devgaon source integrated and 41/41 headless tests pass; dependency install/dev server/build/browser playthrough are blocked or not tested. |
| 5 | Eight-character survivor selection and gameplay identity | Exact eight-name roster, cinematic selection UI, distinct prototype models, balanced abilities, selected-character runtime integration and separate progression save slots | **Partially implemented** — source and headless checks pass; browser/runtime acceptance and approved creator likeness assets remain open. |
| 6 | Expanded interconnected Devgaon world | 2.5 km × 2.5 km map, exactly ten connected regions, roads/trails, streamed terrain, regional content, interiors, world atlas, spatial partitioning, LOD and occlusion culling | **Partially implemented** — source/data/routes/atlas and headless map tests added; browser traversal/build/performance acceptance open. |
| 7 | Living village population | Eleven named residents plus ordinary villagers, routines, navigation, bilingual authored dialogue, trust/knowledge/memory, character reactions and local economy | **Partially complete** — per-slot wallet/inventory/NPC memory persistence and local A* obstacle avoidance are implemented; 81/81 headless tests pass, but npm install, Vite/browser runtime and production build remain blocked. |
| 8 | Basic gameplay and investigation foundation | Functional object interaction, inventory, notebook, missions, progression save/load, pause/UI, automated checks, browser gameplay and production build | **Source implemented / partially complete** — 91 headless tests pass; Vite/browser/build remain blocked by missing dependencies and container networking. |
| 9 | TBD — owner specification required | No Phase 9 scope is present in the available master specification or project brief | Not specified; do not start. |
| 10 | TBD — owner specification required | No Phase 10 scope is present in the available master specification or project brief | Not specified; do not start. |
| 11 | TBD — owner specification required | No Phase 11 scope is present in the available master specification or project brief | Not specified; do not start. |
| 12 | TBD — owner specification required | No Phase 12 scope is present in the available master specification or project brief | Not specified; do not start. |
| 13 | TBD — owner specification required | No Phase 13 scope is present in the available master specification or project brief | Not specified; do not start. |

## Phase 6 expanded world plan

The current Phase 6 source extends the existing Devgaon starting village into the ten-region map. `DEVGAON_WORLD_MAP.md` is the authoritative coordinates/route overview; `src/world/DevgaonWorldMap.js` is the machine-readable source of truth. Terrain is dynamically streamed in 256 m tiles, while regional procedural props are spatially culled rather than unloaded. The road graph supports shortest-route queries but is not an obstacle-aware navmesh. Phase 6 cannot be accepted until a live browser traversal and target-hardware performance measurements are completed.

## Phase 4 slice plan

The first chapter is deliberately bounded to Devgaon: a south bus stop, single laterite road, five houses, tea and samosa stalls, a banyan and sealed well. Use procedural geometry and temporary stand-ins until art/character/audio assets are supplied. Do not expand the open world during this gate. See `PHASE4_VILLAGE_SLICE_REPORT.md` for requirement-by-requirement evidence and external validation instructions.


## Phase 7 living population implementation

`src/world/VillagePopulation.js` is the data-driven population source of truth. `VillageSliceWorld` creates the procedural resident stand-ins and registers interactions; `GameApplication` supplies the selected survivor and language controls; `HUDController` displays currency. All dialogue is authored and bilingual, with no online AI dependency. Wallet, shop stock, inventory, trust, suspicion, knowledge, relationships and bounded resident memory now serialize per character save slot; local A* movement avoids registered static AABBs. See `PHASE7_POPULATION_REPORT.md` and the latest Phase 7 follow-up section in `DEVELOPMENT_STATUS.md` for verification and remaining acceptance gates.


## Phase 8 basic gameplay and investigation foundation

Phase 8 adds a small playable gameplay loop on top of the existing Devgaon interactions and ChapterDirector rather than introducing a parallel world/story simulation. `InventorySystem`, `InvestigationNotebook` and `MissionSystem` live in `src/gameplay/`; `CharacterSaveManager` stores their versioned state alongside the existing per-slot village population data. The HUD exposes inventory (I), notebook (J), objectives (Tab), item use, pause, save and load. Interactable doors, the sealed letter and oil lantern are registered in the existing `VillageSliceWorld`/`InteractionSystem`. See `PHASE8_GAMEPLAY_FOUNDATION_REPORT.md`.

Phase 8 is **not accepted** until runtime dependencies install, Vite launches, a browser playthrough exercises pickups/doors/evidence/objectives/save-reload, and the production build succeeds. Phases 9–13 remain unspecified and must not be invented from the roadmap labels.
