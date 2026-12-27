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
| 9 | Monster AI and supernatural horror | One main supernatural enemy with FSM, fair sensory detection, obstacle-aware pursuit, hiding/counterplay, damage, story-gated horror events, night integration, audio and persistence | **Source implemented / runtime validation pending** — 17 targeted tests and 108/108 full regression tests pass; Vite/browser/build remain blocked. |
| 10 | Main story and cinematic experience | Eight mission campaign, 110-second opening, seven in-engine sequences, NPC/evidence/temple progression, final Rain-Bound escape and ending | **Source implemented / runtime acceptance pending** — targeted logic/cinematic data tests pass; browser campaign and build blocked by unavailable Vite/Three dependencies. |
| 11 | Eight optional Devgaon quests, hidden discoveries, evidence-driven endings | Eight ordered quest chains with rewards, NPC follow-up, discovered-only map markers, three ending thresholds, save/load and cinematics | **Source implemented / runtime acceptance pending** — Phase 11 tests and full Node suite pass; Vite/browser/build remain blocked. |
| 12 | Audio, visual polish, accessibility and performance controls | Independent audio buses and contextual cues; live graphics profiles/render scale/FPS cap; post-FX lifecycle, subtitle and camera comfort controls; full regression/build/runtime evidence | **Source implemented / runtime acceptance pending** — 10 targeted tests and 148 full regression tests pass; Vite/browser/audio/GPU/performance validation remains blocked. |
| 13 | Final QA, integration and Windows delivery | Integrated release candidate, complete gameplay/runtime test evidence, performance measurements and Windows package | **In progress / release blocked** — offline source QA passes; dependencies, Vite build, browser playthrough, target-hardware measurement and Windows packaging remain unavailable.

## Phase 6 expanded world plan

The current Phase 6 source extends the existing Devgaon starting village into the ten-region map. `DEVGAON_WORLD_MAP.md` is the authoritative coordinates/route overview; `src/world/DevgaonWorldMap.js` is the machine-readable source of truth. Terrain is dynamically streamed in 256 m tiles, while regional procedural props are spatially culled rather than unloaded. The road graph supports shortest-route queries but is not an obstacle-aware navmesh. Phase 6 cannot be accepted until a live browser traversal and target-hardware performance measurements are completed.

## Phase 4 slice plan

The first chapter is deliberately bounded to Devgaon: a south bus stop, single laterite road, five houses, tea and samosa stalls, a banyan and sealed well. Use procedural geometry and temporary stand-ins until art/character/audio assets are supplied. Do not expand the open world during this gate. See `PHASE4_VILLAGE_SLICE_REPORT.md` for requirement-by-requirement evidence and external validation instructions.


## Phase 7 living population implementation

`src/world/VillagePopulation.js` is the data-driven population source of truth. `VillageSliceWorld` creates the procedural resident stand-ins and registers interactions; `GameApplication` supplies the selected survivor and language controls; `HUDController` displays currency. All dialogue is authored and bilingual, with no online AI dependency. Wallet, shop stock, inventory, trust, suspicion, knowledge, relationships and bounded resident memory now serialize per character save slot; local A* movement avoids registered static AABBs. See `PHASE7_POPULATION_REPORT.md` and the latest Phase 7 follow-up section in `DEVELOPMENT_STATUS.md` for verification and remaining acceptance gates.


## Phase 8 basic gameplay and investigation foundation

Phase 8 adds a small gameplay loop on top of the existing Devgaon interactions and ChapterDirector. `InventorySystem`, `InvestigationNotebook` and `MissionSystem` live in `src/gameplay/`; `CharacterSaveManager` stores their versioned state alongside village population/economy and player position. The HUD exposes inventory (I), notebook (J), objectives (Tab), item use, pause, save and load. See `PHASE8_GAMEPLAY_FOUNDATION_REPORT.md`. Phase 8 remains **not accepted** until Vite/browser gameplay, save-reload and production-build checks succeed.

## Phase 9 monster AI and supernatural horror

Phase 9 uses one entity, **The Rain-Bound**, provisionally tied to the sealed well. `MonsterBrain` implements Dormant/Patrol/Listening/Investigate/Stalk/Chase/Search/Attack/Recover/Return; it consumes player noise, light, visual cone/LOS, environmental noise events, hiding quality and the Phase 2 local obstacle planner. `PlayerVitals` connects the attack damage path to the HUD and save data. `DevgaonMonster` supplies a transform-articulated procedural creature, while `HorrorEventDirector` gates a small once-only set of footsteps/door/silhouette/bell/footprint events by chapter phase. `VillageSoundscape` generates spatialized synthetic cues; `VillageSliceWorld` owns path following, collision, hiding and event presentation.

Implementation is source-complete for this scope but **not runtime-accepted**: Vite is not installed, so the Three.js model, actual movement, browser audio spatialization, event visuals, encounter saves and production build remain unverified. See `PHASE9_MONSTER_AI_REPORT.md`.

Phase 12 has a source implementation and headless regression coverage; runtime acceptance remains open. The owner supplied Phase 13 on 2026-12-28. Phase 13 release QA is underway; npm registry DNS, missing Vite/Three.js dependencies, absent production build, browser runtime and Windows packaging remain blocking release gates.


## Phase 10 implementation gate

The eight-mission campaign and seven in-engine camera-rail sequences are authored in `MainCampaignDirector`, `CinematicSequences` and `CinematicDirector`. The 110-second opening, eight selected-character subtitle variants, story-gated NPC dialogue, temple records and final Rain-Bound escape are connected to existing world/quest/save events. Headless tests cover campaign ordering and pure cinematic sequence data. Phase 10 remains unaccepted until the live Vite browser runtime, full campaign traversal, cutscene presentation, save/reload, final encounter and production build are tested. See `PHASE10_MAIN_STORY_REPORT.md`.


## Phase 12 — Audio, visual polish and performance controls

Phase 12 extends `AudioManager`, `VillageSoundscape`, `SettingsManager`, `RenderLoop`, `RendererFactory`, `LightingRig`, `PostProcessingPipeline`, `CameraDirector` and the existing pause settings UI. It adds independent master/music/ambience/SFX/dialogue buses; original synthesized context cues; fade-based ambience and music transitions; HRTF panning/distance attenuation where Web Audio supports it; transient node cleanup; live quality/render-scale/FPS/shadow/rain/visibility changes; controlled post-processing pass recreation and disposal; subtitle comfort and impact camera shake controls. Existing environment instancing, culling, terrain streaming, PBR, wet materials and weather are reused rather than duplicated.

**Phase 12 implementation limitations:** all new audio is procedural Web Audio synthesis, not recorded village sound or a production soundtrack. The dialogue bus is ready for future voiced assets but no spoken dialogue recordings exist. No new production textures, environment meshes, animation clips or licensed music were supplied. Full GI, true volumetric lighting/fog, SSR, motion blur and real-time dynamic resolution are not claimed. Antialiasing remains a renderer-creation setting and is not hot-swapped. Key remapping and gamepad remapping are not implemented. Automated tests use a fake audio context and do not prove actual playback. No browser FPS, CPU/GPU time, memory or hardware compatibility benchmark was available. See `PHASE12_AUDIO_VISUAL_PERFORMANCE_REPORT.md`.
