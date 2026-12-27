# Asset Manifest

**Version:** 0.6.0 · **Updated:** 2026-12-28

The machine-readable manifest is `src/assets/asset-manifest.json`. It includes the procedural render/material prototype, Devgaon world/chapter, temporary player and NPC stand-ins, the Phase 9 Rain-Bound creature rig, AI/horror systems, interaction props and generated ambience. These remain prototype assets, not approved production content.

## Playable character slots and rights ledger

| Order | Slot / Asset ID | Character label | Current model | Rights state |
|---:|---|---|---|---|
| 1 | `CHAR-CARRY` | **Carry** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 2 | `CHAR-TECHNO` | **Techno** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 3 | `CHAR-FLEET` | **Fleet** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 4 | `CHAR-MYTHO` | **Mytho** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 5 | `CHAR-BBS` | **BBS** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 6 | `CHAR-AJJU-BHAI` | **Ajju Bhai** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 7 | `CHAR-LIVE-INSAAN` | **Live Insaan** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |
| 8 | `CHAR-SMARTY` | **Smarty** | Distinct generic prototype; final GLB pending | Written likeness/model approval pending |

The playable roster is exactly these eight owner-confirmed names and order. The Phase 5 selector uses profile-driven, original generic prototype appearances; they are not accurate creator likenesses and are labelled temporary in the UI. No creator face/voice/brand asset is currently integrated. The runtime exposes `CharacterModelLoader` for approved GLB assets, semantic animation clip crossfades, interaction clips and named facial morph-target expression aliases; no approved creator GLBs or expression targets have been supplied or loaded.

Obtain written rights covering likeness, name, voice/performance, branding and commercial distribution before using identifiable creator assets. Do not scrape photographs or clone faces/private voices.

The Phase 4 slice began with a fictional well entity placeholder; Phase 9 replaces that presentation with the provisional Rain-Bound procedural articulated prototype. Phase 7 expands the village population to fifteen resident stand-ins. All remain source-generated prototype geometry and are not final character assets. The runtime exposes `CharacterModelLoader` for any of the eight playable-character slots. It loads GLB scenes and animation clips, applies mesh shadow flags and maps common clip names to movement states. A generic procedural animated rig is used until the creator roster, licensed models and animation packages are approved. No creator is currently marked approved or integrated.

Obtain written rights covering likeness, name, voice/performance, branding and commercial distribution before using identifiable creator assets.

## Current inventory

| Category | Integrated production assets |
|---|---:|
| Characters | 0 production creator models; 8 temporary player prototypes, 15 NPC stand-ins and 1 Rain-Bound creature prototype |
| Environments | 0 production art environments; 1 procedural Devgaon vertical-slice blockout plus earlier test ground source |
| Props | 0 production props; procedural village houses, stalls, interiors, well, street props and prior interaction test set |
| Textures/material libraries | 0 supplied libraries |
| Animation | 0 supplied production clips; procedural prototype locomotion/interaction motion and GLB semantic clip adapter |
| VFX | 0 production VFX; prototype rain points only |
| Audio | 0 production audio files; 1 procedural Web Audio ambience prototype plus generated UI tone |
| UI/fonts | 0 licensed production font assets; system/web fallback styling only |

## Phase 3 rendering/material inventory

- Procedural PBR fallback maps are generated in `src/rendering/ProceduralTextureMaps.js`: albedo (sRGB), tangent-space normal, roughness, metalness, AO and detail.
- Material assembly, optional external map loading, terrain moss/soil blending and wet-surface shader logic live in `src/rendering/MaterialFactory.js`.
- `src/assets/pbr/README.md` documents the folder convention for future authored maps. No authored texture sets have been supplied or integrated.
- Weather, water and foliage prototypes are in `src/world/TestWorld.js`; reflection/post-processing and lighting systems are in `src/rendering/`.


## Phase 4 Devgaon slice inventory

- `ENV-DEVGAON-VILLAGE-SLICE` — source-owned procedural geometry in `src/world/VillageSliceWorld.js`; five houses, road, two stalls, banyan/well, props and interiors. Prototype only; visual runtime verification pending.
- `CHAR-DEVGAON-NPC-STANDINS` — fifteen original procedural resident stand-ins, no final likeness/assets.
- `CHAR-DEVGAON-RAIN-BOUND` — articulated procedural clay-mask/shroud creature prototype in `src/story/DevgaonMonster.js`; not a skinned production model or final canon.
- `AUDIO-DEVGAON-PROCEDURAL-SOUNDSCAPE` — generated Web Audio birds, insects, wind, rain, night drone and thunder in `src/audio/VillageSoundscape.js`; no external audio recordings.
- `STORY-DEVGAON-CHAPTER` — provisional dialogue, objective, evidence flags, chapter pacing and ending in `src/story/VillageChapterDirector.js`.
- Phase 4 content remains provisional and requires visual playtest, narrative/cultural review and final authored assets before production approval.


## Phase 5 survivor selection inventory

- `CHAR-EIGHT-SURVIVOR-PROTOTYPES` — eight profile-driven generic placeholder models in `src/characters/ProceduralCharacter.js`, used in `src/ui/CharacterSelectionController.js` and in-game on selection. Not likeness assets.
- `src/characters/CharacterRoster.js` — exact owner-supplied eight-name roster and all eight signature ability descriptions.
- `src/characters/CharacterAbilitySystem.js` — Q-activated ability effects, cooldowns, HUD feedback, clue/object pings and monster perception/noise hooks.
- `src/characters/CharacterSaveManager.js` — three independent browser-local save slots and per-character progression.
- `src/ui/CharacterSelectionController.js` — cinematic selection screen, full-body Three.js preview, rotation/zoom/intro, character details, save selection and entry confirmation.
- Final creator GLB likeness, skin/wardrobe, face-expression and authored animation assets remain unprovided and uncleared.


## Phase 6 expanded Devgaon world inventory

- `ENV-DEVGAON-2500-WORLD` — canonical 2,500 m × 2,500 m source map and ten region definitions in `src/world/DevgaonWorldMap.js`; procedural 3D layout in `src/world/DevgaonWorldExpansion.js`.
- `ENV-DEVGAON-REGIONAL-SET` — regional building shells/interiors, village infrastructure, temple complex, riverside, mansion, fields, vegetation and static transport/wildlife prototypes in `src/world/DevgaonWorldExpansion.js`. All are original procedural geometry; no external asset packs were used.
- `SYS-DEVGAON-TERRAIN-STREAMING` — continuous terrain sampler and 256 m tile streaming around the active player.
- `SYS-DEVGAON-SPATIAL-LOD-CULLING` — 128 m region-scoped cells, frustum/distance/coarse occlusion culling and vegetation high/low LOD sets. Browser/GPU frame-time profiling remains open.
- `SYS-DEVGAON-ROAD-NAVIGATION` — twelve bidirectional road/trail links and shortest-route graph query. Not a production navmesh or obstacle-aware movement solver.
- `UI-DEVGAON-WORLD-ATLAS` — in-game canvas map with ten numbered regions, route lines and current-position marker; press M.
- `AUDIO-DEVGAON-SPATIAL-ZONES` — synthesized region-specific ambience gains in `src/audio/VillageSoundscape.js`, cross-faded on region changes.

No third-party models, images, textures, sounds or maps were scraped or imported. The world is a source-generated blockout and all Phase 6 entries remain **prototype** pending in-browser traversal, visual review, performance profiling and replacement with final authored assets. See `DEVGAON_WORLD_MAP.md` for coordinates, regions and links.


## Phase 7 — Living Devgaon population

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `SYS-DEVGAON-LIVING-POPULATION` | `src/world/VillagePopulation.js` | NPC simulation | Prototype | Eleven requested named residents plus four ordinary villagers; authored English/Hindi dialogue, daily routines, knowledge, relationships, trust/suspicion, interaction memory and local rupee trading. Visuals remain original generic procedural stand-ins. |

All residents are fictional project characters. No real-person likenesses, scraped photographs, private voices or third-party recordings are used. Live browser interaction and animation verification remain pending.


## Phase 8 — Gameplay and investigation foundation

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `SYS-PHASE8-INVENTORY` | `src/gameplay/InventorySystem.js` | Gameplay system | Prototype | Item metadata, quantity changes, shop-economy sync, oil-lantern use and snapshot/restore; browser use not tested. |
| `SYS-PHASE8-INVESTIGATION-NOTEBOOK` | `src/gameplay/InvestigationNotebook.js` | Gameplay system | Prototype | Unique typed/source evidence entries and versioned save restore; evidence images only appear when actual image assets are provided. |
| `SYS-PHASE8-MISSION-TRACKER` | `src/gameplay/MissionSystem.js` | Gameplay system | Prototype | Objectives derive from existing Devgaon chapter state; optional clue flags and one-time completion reward; browser UI not tested. |
| `UI-PHASE8-GAMEPLAY-PANELS` | `src/ui/HUDController.js`, `src/styles.css` | User interface | Prototype | BAG, notebook, objectives, pause, manual save/load and contextual prompts; no visual browser validation yet. |
| `SYS-PHASE8-PROGRESSION-SAVE` | `src/characters/CharacterSaveManager.js`, `src/gameplay/PlayerSaveTransform.js` | Save system | Prototype | Versioned per-slot inventory, notebook, mission, chapter, village population/economy and player transform; browser reload persistence not tested. |

All Phase 8 entries are original code and text. No third-party photographs, document scans, UI packages or external assets were added.


## Phase 9 — Monster AI and supernatural horror

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `CHAR-DEVGAON-RAIN-BOUND` | `src/story/DevgaonMonster.js` | Creature prototype | Prototype | Hierarchical transform-articulated silhouette with clay-mask face, long limbs and state-driven procedural pose animation; not a skeletal/skinned rig, IK or final sculpt/texture set. |
| `SYS-MONSTER-AI-FSM` | `src/story/MonsterBrain.js`, `src/world/VillageSliceWorld.js` | AI/navigation | Prototype | Patrol/listen/investigate/stalk/chase/search/attack/recover/return FSM, sensory memory, player noise/light, local A* and collision-resolved movement; in-browser traversal not tested. |
| `SYS-PLAYER-VITALS` | `src/gameplay/PlayerVitals.js`, `src/app/GameApplication.js` | Gameplay/save | Prototype | Health, attack damage, short invulnerability, HUD feedback and per-slot save/restore; browser damage loop not tested. |
| `VFX-DEVGAON-HORROR-EVENTS` | `src/story/HorrorEventDirector.js`, `src/world/VillageSliceWorld.js` | Horror event system | Prototype | Story/phase-gated distant footsteps, familiar door, road silhouette, temple bell and wet footprints; no authored cinematic cutscenes. |
| `AUDIO-RAIN-BOUND-CUES` | `src/audio/VillageSoundscape.js` | Spatial audio prototype | Prototype | Web Audio oscillator/filter cues and HRTF panner positions for breathing/growls/detection/chase/attack/steps; no recorded production foley or voice performances, playback unverified. |

Phase 9 adds no external models, sound recordings, textures or photographs. Existing PBR/lighting/weather systems are reused. The creature currently uses scalar PBR material parameters, not authored albedo/normal/roughness/metal/AO/displacement maps. True global illumination, volumetric light shafts, SSR, motion matching and IK are not claimed as Phase 9 deliverables. Browser/WebGL/GPU/audio performance and production-build verification remain outstanding.


## Phase 10 — Main story and cinematic experience

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `SYS-PHASE10-MAIN-CAMPAIGN` | `src/story/MainCampaignDirector.js`, `src/app/GameApplication.js` | Story/quest system | Prototype | Eight owner-directed missions, event-driven objectives, per-character save state and gated NPC dialogue; browser campaign progression not tested. |
| `SYS-PHASE10-IN-ENGINE-CINEMATICS` | `src/story/CinematicDirector.js`, `src/story/CinematicSequences.js` | Cinematic system | Prototype | Seven camera-rail sequences with timed bilingual captions; 110-second opening including selected-character beat; rendered camera framing/skip/replay not tested. |
| `ENV-PHASE10-ARRIVAL-SETPIECE` | `src/world/VillageSliceWorld.js` | Environment set-piece | Prototype | Procedural auto-rickshaw, generic driver, warning note and silhouettes; not final art or animated human performance. |
| `ENV-PHASE10-TEMPLE-STORY-EVIDENCE` | `src/world/DevgaonWorldExpansion.js` | Environment/evidence | Prototype | Forest marker, temple inscription, 46-entry register and unfinished 47th message; visuals and player traversal not tested. |

All Phase 10 entries are original project source and authored text. No stock footage, third-party music or voice recordings were added. No actual creator likeness or voice is used. Existing rendering/weather/audio systems are reused; no new claim of full real-time GI, true volumetric lighting, SSR or motion blur is made. The machine-readable manifest contains corresponding prototype records. Browser verification and production assets remain outstanding.

## Phase 11 — side quests, hidden discoveries and endings

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `SYS-PHASE11-OPTIONAL-QUESTS` | `src/story/Phase11Director.js` | Story/quest system | Prototype | Eight optional ordered quest chains, reward definitions, bilingual NPC follow-ups, discovered location records and versioned save/restore; browser traversal unverified. |
| `ENV-PHASE11-OPTIONAL-DISCOVERIES` | `src/app/GameApplication.js` | Environment interactables | Prototype | Procedural delivery cache, family/child proxies, route/footprint/document props, abandoned auto, radio, Nandi shrine court, riverside steps and hill overlook; visuals are greybox. |
| `SYS-PHASE11-ENDING-SELECTOR` | `src/story/Phase11Director.js` | Narrative progression | Prototype | Three endings gated by main-campaign completion and four core evidence quests; ending state persists and replay is wired; browser flow unverified. |
| `CIN-PHASE11-OPTIONAL-STORIES-ENDINGS` | `src/story/CinematicSequences.js`, `src/story/CinematicDirector.js` | Cinematic system | Prototype | Two shared optional quest rails and three distinct ending rails using existing camera sequencer and bilingual captions; rendered framing unverified. |

The Mahadev Temple discovery includes a respectful weathered Nandi representation, lamp props and authored context that frames the site as a cared-for place of devotion. The fictional supernatural threat is not attributed to Lord Shiva, Nandi or Hindu worship. All Phase 11 geometry and text are original procedural prototypes; no third-party images, recordings, temple scans or religious icon assets were imported. Browser visual QA and performance profiling remain pending.


## Phase 12 — Audio, visual polish and performance controls

| Asset ID | Source | Type | Status | Notes |
|---|---|---|---|---|
| `AUDIO-PHASE12-PROCEDURAL-MIXER` | `src/audio/AudioManager.js` | Audio mixer / synthesized score | Prototype | Independent master/music/ambience/SFX/dialogue gain buses; contextual synthesized tonal themes with crossfades; settings persistence and transient cleanup. Not a recorded or mastered soundtrack; browser playback remains unverified. |
| `AUDIO-PHASE12-DEVGAON-AMBIENCE` | `src/audio/VillageSoundscape.js` | Procedural spatial ambience | Prototype | Day/sunset/night phase beds, regional zones, generated one-shots, distance attenuation, HRTF panning where supported, listener orientation and cleanup. Cues are synthesized approximation tones/noise, not field recordings or recorded speech. |
| `SYS-PHASE12-LIVE-QUALITY-CONTROLS` | `src/rendering/RendererFactory.js`, `src/rendering/LightingRig.js`, `src/rendering/PostProcessingPipeline.js`, `src/world/VillageSliceWorld.js`, `src/world/DevgaonWorldExpansion.js`, `src/rendering/RenderLoop.js` | Rendering/performance controls | Prototype | Live render scale, quality profile, shadow settings, post-processing stack, rain particle count, world visibility distance and frame cap. No GPU/frame-time measurement is available yet. |
| `SYS-PHASE12-ACCESSIBILITY-CONTROLS` | `src/settings/SettingsManager.js`, `src/ui/HUDController.js`, `src/rendering/CameraDirector.js` | Accessibility/camera | Prototype | Persisted subtitle enable/size/background, mouse sensitivity and configurable impact camera shake. Key remapping and motion blur are not included. |

Phase 12 adds no third-party audio or visual files. Music and ambience are synthesized with the Web Audio API; no original commissioned soundtrack, recorded village ambiences, dialogue performances, creator voices, authored texture sets or animation clips were supplied. Existing PBR, instancing, spatial culling, rain, fog, reflections and post-processing remain in use. Browser audio, shader, display, and GPU performance validation remains pending.


## Phase 13 release audit (2026-12-28)

No production art, audio, model or texture files were added in Phase 13. The machine-readable manifest contains 41 records. A filesystem audit confirmed that every non-null `sourceFile` and `runtimeFile` path exists in this checkout (0 missing paths). This does not validate browser loading, shader compilation, visual appearance or runtime performance. Procedural/prototype status and rights notes above remain unchanged; no prototype is promoted to production-ready by this audit.
