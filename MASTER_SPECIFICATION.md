# THE LAST MONSOON — Master Game Specification

**Version:** 0.1.0 (foundational baseline)  
**Date:** 2026-12-27  
**Status:** Active working specification; technical baseline established, narrative/content canon awaiting owner confirmation.  
**Project type:** Cinematic Indian supernatural horror game  
**Initial target:** Windows PC; browser runtime is the current development harness.

> **Authority and truth labels.** This document consolidates the information available in the project conversation and the Phase 0 technical handoff. Facts are marked **CONFIRMED** when directly supported by that material. Decisions introduced to make the project buildable are marked **PROVISIONAL**. **TBD** means the source material available at this point does not establish the fact. Provisional ideas must not silently become story canon, creator identities, cultural claims, or release promises.

---

## 1. Product definition

### 1.1 High concept

**CONFIRMED:** THE LAST MONSOON is a cinematic Indian supernatural horror game intended for Windows PC. The technical direction calls for a third-person experience, a production-quality 3D world, atmospheric horror presentation, and an eight-creator YouTuber character roster.

**PROVISIONAL positioning statement:** A cinematic, third-person supernatural horror experience in which monsoon atmosphere, spatial sound, environmental storytelling, character relationships, exploration and carefully paced encounters create tension. The final one-sentence story premise, player role, setting and supernatural mythology remain owner-authored canon and are not established by the available brief.

### 1.2 Product pillars

1. **Cinematic horror:** controlled pacing, composition, lighting, camera language, animation and spatial audio; spectacle must support fear and narrative readability.
2. **Indian cultural specificity:** locations, languages, material culture, folklore and ritual references require a defined regional context and respectful research. Do not use generic pan-Indian visual shorthand as a substitute for specificity.
3. **Atmospheric monsoon identity:** wet materials, rain, fog, water response, low visibility and weather audio are core visual exploration targets; the final gameplay role of weather is TBD.
4. **Physical third-person presence:** reliable movement, collision, camera response, grounded animation and readable interaction affordances.
5. **Character integrity:** all eight creator portrayals require documented identity, likeness, voice, brand and performance permissions before public/commercial release.
6. **Technical scalability:** modular gameplay architecture, data-driven content, deterministic testing, measurable performance and clear quality tiers.

### 1.3 Platform and distribution

| Item | Requirement/status |
|---|---|
| Initial target platform | Windows PC — confirmed for technical planning |
| Windows version | TBD; current proposal is Windows 11 x64 pending audience and compatibility tests |
| Desktop shell | Electron is the Phase 0 proposal; not implemented in Phase 1 |
| Renderer | Three.js WebGL 2 |
| Development harness | Vite + JavaScript ES modules in a browser |
| Distribution channel | TBD (Steam, other storefront, direct distribution, or a combination) |
| Controller support | TBD; input abstraction must permit keyboard/mouse and gamepad |
| Cloud/online services | No requirement established; do not add network dependencies by assumption |

---

## 2. Story, setting and lore

### 2.1 Canonical story status

**TBD:** No approved synopsis, protagonist, exact location, historical era, timeline, supernatural rules, chapter list, ending, branching structure or dialogue script was present in the supplied project context. Those elements must be populated from owner-authored material and reviewed before content production.

The following is the required story-bible structure. Empty fields are intentional; do not fill them with invented canon.

| Story-bible field | Current specification |
|---|---|
| Logline / central mystery | TBD |
| Protagonist and player identity | TBD |
| Inciting incident | TBD |
| Main objective | TBD |
| Central emotional conflict | TBD |
| Antagonistic force / supernatural threat | TBD |
| Location / region / settlement | TBD |
| Historical era and current timeline | TBD |
| Monsoon chronology and significance | TBD |
| Folklore, oral histories and supernatural rules | TBD; cite research and cultural reviewers |
| Character relationships and secrets | TBD |
| Major reveals and reversals | TBD |
| Ending(s), post-credit content and replay state | The owner-directed main campaign closes at the bus stop with the photograph message ‘I came back to close it. If you are reading this, I failed.’ and destination board ‘YOUR HOME’. Optional/alternate endings remain Phase 11 scope; the final supernatural explanation remains TBD. |

### 2.2 Narrative structure contract

**PROVISIONAL implementation structure (not story canon):** represent story progression as data-driven chapters and beats rather than hard-coded renderer logic. Each chapter record should include an ID, location, entry conditions, objective graph, dialogue/cinematic references, world-state changes, checkpoints, completion conditions and optional content links. The final chapter count and sequence are TBD.

### 2.3 Working narrative outline template

The following act slots are a production template only; they do not assert a plot:

- **Opening / orientation:** establish the playable character, place, weather conditions, immediate objective and emotional baseline.
- **Rising tension:** reveal environmental anomalies, character tensions and the rules of exploration through authored encounters.
- **Escalation:** increase threat complexity and constrain player options without relying solely on jump scares.
- **Revelation / climax:** resolve the central mystery and test character relationships according to the approved story bible.
- **Resolution:** deliver the approved ending state, aftermath and any post-game content.

### 2.4 Dialogue and language

- Dialogue languages, dialects, code-switching policy, subtitle languages and voice cast are TBD.
- Dialogue must be stored outside gameplay code and support localization.
- Subtitle records need speaker ID, line ID, localized text, timing, speaker cue, optional emphasis and accessibility metadata.
- Creator catchphrases or recordings must not be scraped or copied. New performances and synthetic voice use require explicit, separately documented permission.

---

## 3. Characters and creator roster

### 3.1 Roster requirements

**CONFIRMED BY PROJECT OWNER:** the playable roster contains exactly these eight creator characters in this order. No additional playable roster entries may be introduced.

| Order | Asset key | Character name | Signature gameplay ability | Rights / model state |
|---:|---|---|---|---|
| 1 | `CHAR-CARRY` | **Carry** | Pressure Break | Temporary generic prototype; likeness approval and model assets pending |
| 2 | `CHAR-TECHNO` | **Techno** | Technical Instinct | Temporary generic prototype; likeness approval and model assets pending |
| 3 | `CHAR-FLEET` | **Fleet** | Route Sense | Temporary generic prototype; likeness approval and model assets pending |
| 4 | `CHAR-MYTHO` | **Mytho** | Lucky Find | Temporary generic prototype; likeness approval and model assets pending |
| 5 | `CHAR-BBS` | **BBS** | Quiet Movement | Temporary generic prototype; likeness approval and model assets pending |
| 6 | `CHAR-AJJU-BHAI` | **Ajju Bhai** | Steady Focus | Temporary generic prototype; likeness approval and model assets pending |
| 7 | `CHAR-LIVE-INSAAN` | **Live Insaan** | Social Connection | Temporary generic prototype; likeness approval and model assets pending |
| 8 | `CHAR-SMARTY` | **Smarty** | Sharp Observation | Temporary generic prototype; likeness approval and model assets pending |

The canonical names and order above are owner-authored. Real legal identities, channel metadata, biography, personal traits and creator-specific visual details must not be inferred from names alone. Gameplay role text and ability descriptions are fictional design attributes, not statements about the real creators.

Until approved references and permissions are supplied, use original, clearly labelled prototype models. Do not scrape photographs, make unauthorized facial clones, imitate private voices or use creator logos/branding as substitutes for licensed assets. The prototype models must not be presented as accurate likenesses.

### 3.2 Per-character specification

Each character needs a canonical record with: screen name, creator/channel reference, approved likeness references, fictional portrayal boundaries, narrative function, relationships, personality traits, wardrobe, silhouette, body proportions, height, rig, animation set, voice performer, dialogue languages, accessibility notes, signature props, asset IDs, and contract/clearance reference.

### 3.3 Character runtime requirements

- glTF 2.0 / GLB model and animation delivery; one metre per Blender unit.
- Consistent skeleton naming, rest pose, forward axis, root-motion policy and retargeting profile.
- Locomotion blend state is driven by authoritative gameplay movement values.
- Cinematic animation overrides must have explicit ownership and cleanup.
- Character LODs, texture budgets, visibility culling and shadow participation must be profiled.
- Do not use placeholder creator likeness, scraped images, channel logos, voices or trademarks as production assets.

### 3.4 Rights gate

Written agreements are required for names/stage names, likeness, voice/performance, wardrobe/signature elements where applicable, branding/trademarks, marketing usage, territory, term, platform and permitted adaptations. Synthetic voice/AI likeness requires explicit separate opt-in. Contributor releases are separately required for voice actors, models, mocap performers, photographers and artists. Obtain Indian IP counsel review for applicable copyright, performer, personality/publicity, privacy, trademark and endorsement rights. No creator is marked cleared or approved based only on public social content.

---

## 4. World, environment and level design

### 4.1 Environment direction

**CONFIRMED:** the game is Indian supernatural horror and monsoon atmosphere is a core technical/art exploration theme. **TBD:** the actual Indian state/region, village/city, architecture, biome, topography, era, cultural references and level list.

### 4.2 Environment production requirements

- Build modular, reusable environment kits with consistent scale, pivots, material slots and collision proxies.
- Use physically based metallic-roughness materials with documented texture color spaces and texel-density targets.
- Separate visual geometry from low-cost collision geometry.
- Use procedural instancing for repeated vegetation, rocks, debris, rain and other suitable repeated elements; support seeded placement and art-directed exclusions.
- Support LODs, distance culling, occlusion strategy and streaming boundaries for larger spaces.
- Wetness should be authored through material parameters/masks and selected surface response, not by globally making all assets mirror-like.
- Rain and fog need density, wind direction, falloff, quality-tier and accessibility controls.
- Water bodies, drainage, puddles and reflective surfaces must be justified by level art and optimized.

### 4.3 Initial test environment

Phase 1 includes a non-canonical technical greybox called **Monsoon Test Ground**. It contains procedural terrain, a wet path, puddle placeholders, ruined wall blocks, instanced tree proxies, rain particles and a player proxy. This is solely a renderer/input/collision/lighting test scene; it does not define the game's final location, architecture or story.

### 4.4 Environment system requirements

World chunks should have stable IDs, bounds, load/unload lifecycle, asset dependencies, collision data, navigation data, audio zones, lighting profiles and streaming priorities. Environment interaction points must be data-authored and testable independently from art meshes.

---

## 5. Gameplay and player systems

### 5.1 Camera and control

- Third-person camera is a required technical direction.
- Keyboard/mouse input is the initial Phase 1 harness; gamepad abstraction must remain possible.
- Camera supports damped follow, configurable yaw/pitch, sensitivity, distance, vertical offset and obstruction handling.
- Mouse capture must be user initiated and releasable. Camera must not remain locked after pause or focus loss.
- Player movement must be camera-relative, normalized diagonally and frame-rate independent.

### 5.2 Player locomotion

**PROVISIONAL Phase 1 greybox controls:** W/A/S/D or arrow keys to move; Shift to sprint; mouse to orbit; click canvas to capture pointer; Escape to pause/release; R to reset the test position. These are technical test controls, not final control mapping.

Full locomotion set (walk/run/sprint/crouch/lean/jump/climb/swim/etc.), stamina, injury, posture and movement restrictions are TBD until approved gameplay design is supplied.

### 5.3 Interaction and exploration

Architecture must support context-sensitive interaction queries, interaction prompts, inspectable objects, doors, switches, pickups, puzzles, traversal affordances and scripted triggers. Exact verbs, interaction range, priority rules, hold/tap behaviour and puzzle systems remain TBD. Interaction commands must be separated from UI presentation and support keyboard/gamepad remapping.

### 5.4 Inventory, objectives and progression

Inventory model, journal, map, quest log, collectibles, evidence, key items, resource systems and progression gates are TBD. Implement these as data-driven systems only after their actual design is approved. Do not create combat, weapon, crafting or survival mechanics by assumption.

### 5.5 Save and checkpoint system

Save slots, autosave cadence, checkpoint behaviour, death/retry rules, persistent world flags, settings persistence and platform cloud-save requirements are TBD. A save schema must be versioned and migration-tested before production use.

---

## 6. NPC simulation and behaviour

### 6.1 NPC categories

The approved NPC roster and roles are TBD. Runtime architecture must support named NPC archetypes, schedules, patrol routes, dialogue state, perception, navigation, interaction and story-state reactions without baking identities into engine code.

### 6.2 NPC architecture

**PROVISIONAL technical baseline:** use finite-state machines or hierarchical state machines for authored high-level behaviour, with utility scoring/behaviour trees only where complexity justifies them. Separate perception, decision, navigation and animation layers. Navigation uses baked Recast/Detour navmeshes where appropriate; locomotion adapters issue movement intent to the physics/controller layer.

NPC state data should include: current state, goal, perception facts, confidence, alert level, navigation target, last known player location, schedule/activity, dialogue availability and persistence flags. All transitions need deterministic tests for required story states.

### 6.3 Perception

Potential sensors include distance/field-of-view checks, line-of-sight raycasts, sound-event stimuli and scripted triggers. Their range, cone, hearing thresholds, occlusion, cooldown and difficulty tuning are TBD and must be data configured. Avoid polling every scene object each frame; use spatial partitions and event-driven stimuli.

---

## 7. Supernatural entity / monster AI

### 7.1 Canon and design gate

**Phase 9 implementation direction (owner supplied 2026-12-27):** one original main entity provisionally named *The Rain-Bound*, tied to the Devgaon sealed well. Its current procedural clay-mask/shrouded silhouette is a technical prototype for this vertical slice, not final global canon or finished production art. Its final mythology, origin, narrative role, vulnerabilities and appearance still require the story bible and visual review. No real-world creature, deity or folklore identity is asserted.

### 7.2 AI runtime contract

The system must support explicit guarded finite-state transitions, separate vision/hearing stimuli, field-of-view and line-of-sight checks, last-known-position memory, local obstacle-aware path following, investigation/search/recovery, finite attack wind-up/range validation, audio/animation/VFX state signals, encounter reset/checkpoint persistence, and bounded update intervals. Never give the entity direct knowledge of the player's current location unless an actual sensory stimulus justifies it.

**Phase 9 prototype state set:** Dormant, Patrol, Listening, Investigate, Stalk, Chase, Search, Attack, Recover and Return. The current local navigation uses A* over the existing collision world; it is not a full Recast/Detour navmesh. The procedural Rain-Bound rig uses hierarchical transform animation, not a skinned skeletal mesh or inverse kinematics. Perception, movement speed, damage, memory, search, attack and hiding parameters remain tunable data.

### 7.3 Horror pacing constraints

Threat design should preserve player readability and intentional pacing. Avoid constant pursuit as a default. Audio cues, environmental foreshadowing and encounter geometry should communicate threat consistently, with accessibility options for intensity and visual/audio cues considered during production.

---

## 8. Cinematics and scripted sequences

- Use a dedicated cinematic sequencer separate from real-time gameplay camera ownership.
- Support timeline tracks for cameras, character transforms/animation, dialogue, subtitles, audio cues, lighting, VFX, environment events and gameplay locks.
- Sequences need explicit start conditions, skip policy, pause/resume behaviour, cleanup/restore actions and failure recovery.
- Cinematic camera rails, authored shot composition, depth of field, camera shake and color grading must be data configurable.
- Animation and camera ownership must restore correctly on skip, interruption, save/load and scene unload.
- Dialogue, captions, subtitle localization, speaker labels and audio ducking must synchronize to timeline events.
- Canonical cinematics, runtime, cast and branching are TBD.

---

## 9. Side quests and optional content

**TBD:** side quest count, NPCs, locations, rewards, unlock conditions, collectibles and narrative outcomes.

**PROVISIONAL system structure:** each optional quest is a data record with ID, prerequisites, objective graph, activation trigger, objective state, completion/failure conditions, rewards, world-state mutations, localization keys and journal/subtitle references. Side content must not contradict main-story chronology or creator portrayal boundaries. Optional objectives should be discoverable and readable without external guides; accessibility/quest navigation options require design approval.

---

## 10. Graphics, rendering and VFX

### 10.1 Renderer baseline

- Three.js `WebGLRenderer`, WebGL 2.
- JavaScript ES modules; Vite development server and production bundler.
- glTF 2.0 / GLB for 3D delivery.
- ACES Filmic tone mapping and sRGB output are the initial prototype defaults, subject to art direction and calibration.
- PBR metallic-roughness materials; color-space correct texture loading.

### 10.2 Required graphics capabilities

| System | Design requirement | Current Phase 1 status |
|---|---|---|
| Dynamic shadows | Bounded shadow maps, tuned caster lists/bias and quality tiers | Phase 3 quality-scaled directional shadow maps added in source; browser render not tested |
| Atmosphere/fog | Height/depth fog; selected low-resolution shafts when justified | FogExp2 and moving rain/haze particles; true volumetrics/shafts not implemented |
| Planar reflections | Selected water/wet surfaces; throttle updates | One selective 512² Reflector water patch on High/Ultra; not browser-tested |
| Screen-space reflections | Optional selective enhancement; never relied upon for correctness | Evaluated but not enabled; PMREM plus selective planar reflection used as lower-risk fallback |
| Emissive bloom | HDR thresholded bloom with bounded halo | UnrealBloomPass on Medium/High/Ultra; not runtime-tested |
| Color grading | Controlled post-tone-map grade/LUT and calibrated review | Warm/cool contrast/saturation grade and vignette/grain ShaderPass on High/Ultra; no authored LUT |
| Rain/particles | Tiered, bounded particle systems | Quality-scaled rain, splash point pool and water ripple rings; render not tested |
| Procedural instancing | Seeded repeated mesh batches with exclusions | Seeded foliage InstancedMesh batches grouped into spatial cells with high/low/cull LOD levels |
| PBR | Metallic-roughness material workflow | Procedural albedo/normal/roughness/metalness/AO/detail maps, terrain blend and wet shaders in source; runtime unverified |
| LOD/streaming | Distance-based LOD and lifecycle-controlled chunks | Per-cell THREE.LOD plus default frustum culling; world streaming and occlusion culling not implemented |

### 10.3 Lighting

Use a controlled key-light strategy and local accent lights. Avoid multiple full-world shadow-casting lights. Interior and exterior lighting profiles should be separate data assets. Validate shadow acne, peter-panning, stability, exposure, black crush, red clipping and skin-tone neutrality in visual QA.

### 10.4 Rendering quality tiers

Initial provisional quality tiers: Low, Medium and High. Low may disable SSR/planar reflections and reduce shadows, particles, fog resolution and render scale. Medium targets 1080p/60 FPS on the provisional midrange profile. High enables optional visual enhancements only when measured. Actual hardware support is not confirmed.

---

## 11. Audio and sound design

- Web Audio API is the browser prototype audio backend; Windows desktop integration is a later shell task.
- Separate buses: master, music, ambience, dialogue, SFX and UI, with per-bus gain and ducking support.
- Spatial emitters need attenuation, pan, occlusion hooks, emitter lifecycle and zone transitions.
- Rain, wind, distant environmental cues, creature cues, foley and room tone should use loops with verified loop points.
- Dialogue requires subtitle association, localization metadata, loudness QA and performer clearance.
- Phase 1 contains a user-gesture audio unlock and generated UI tone only; there are no production music, ambience or dialogue assets.

---

## 12. UI, settings and accessibility

### 12.1 UI systems

Required architecture boundaries include title/menu, pause, settings, gameplay HUD, interaction prompt, objective/journal, subtitles, loading, failure/retry and developer diagnostics. Exact visual design and required screens remain TBD beyond the Phase 1 prototype HUD.

### 12.2 Settings

Settings must be persisted independently from progression saves and include configurable input/camera sensitivity, audio levels, quality preset, display controls, subtitles and accessibility options as they are approved. Phase 1 implements camera sensitivity/distance, master volume and debug visibility preferences.

### 12.3 Accessibility checklist

Plan for remappable controls, controller support, subtitle size/background/speaker labels, text scaling, color-safe cues, reduced camera shake, motion blur toggle, camera sensitivity, hold/toggle options, audio cue alternatives and intensity options. Final feature set and test matrix are TBD.

---

## 13. Technical architecture

### 13.1 Approved baseline

| Layer | Technology / responsibility |
|---|---|
| Language | JavaScript ES modules |
| Build/dev | Vite |
| 3D | Three.js / WebGL 2 |
| Audio | Web Audio API |
| Physics proposal | Rapier 3D (WASM) for robust production collision and character controller |
| Navigation proposal | Recast/Detour via recast-navigation-js (WASM) |
| Asset format | glTF 2.0 / GLB; textures PNG/KTX2 as validated |
| Desktop shell proposal | Electron, secure preload bridge, context isolation, no Node integration in renderer |
| Tests | Node built-in test runner for pure modules; browser integration and visual QA for runtime |

Phase 1 currently uses a small custom AABB collision facade for the greybox. It is not a replacement for the planned Rapier production physics integration.

### 13.2 Module boundaries

`src/main.js` is the composition root. Application lifecycle belongs in `app/`; reusable primitives in `core/`; input, settings, audio, UI, rendering and assets own their respective adapters; `world/` owns world creation/lifecycle and test content. Gameplay rules must not be embedded in render code. The renderer reads state and produces images; UI issues commands and displays state; assets do not import gameplay; actors do not step the physics world.

### 13.3 Required subsystems

- lifecycle/bootstrap and scene flow;
- event bus and game state;
- fixed-step clock and diagnostics;
- input router and remapping-ready action layer;
- settings and persistence;
- renderer factory, camera director, lighting and quality manager;
- asset catalog, GLTF/texture loading, caching and disposal;
- physics world, character motor, collision layers and interaction queries;
- world/chunk management and procedural instancing;
- animation controller and rig conventions;
- audio manager, spatial audio and audio zones;
- NPC, monster, cinematic, objective and quest systems once canonical design exists;
- UI screens, subtitles, localization and accessibility;
- structured error logging and developer telemetry.

### 13.4 Asset pipeline

Blender → source scene cleanup → apply transforms/scale/pivots → model/material/rig validation → export GLB → optimize geometry/textures → validate import in runtime → record manifest and rights metadata. KTX2/Basis Universal and Meshopt may be adopted only after decoder/build integration and compatibility tests. Keep editable source files and license evidence outside the runtime package where distribution terms require it.

### 13.5 Windows packaging/security

Electron remains a proposal for the later desktop packaging phase. Use a narrow preload API, context isolation, sandboxing where possible, deny arbitrary Node access to the renderer, validate IPC inputs, sign installers and test updates/uninstall/save migration. No Windows packaging is part of Phase 1.

---

## 14. Performance and test strategy

### 14.1 Provisional targets

- Midrange target: 1080p, 60 FPS at Medium; 45 FPS 1% low target.
- Minimum candidate: 720p/900p, stable 30 FPS at Low.
- 60 FPS frame budget: 16.67 ms; 30 FPS: 33.33 ms.
- Target 16 GB system RAM for the midrange profile; monitor memory growth and GPU residency.

These are planning goals, not measured guarantees. The actual Windows target machine and minimum specifications are TBD.

### 14.2 Required benchmarks

1. Empty renderer baseline.
2. Dense procedural foliage/instancing scene.
3. Wet reflective exterior with fog, shadow, reflection and bloom systems.
4. Interior horror lighting scene.
5. Character animation stress scene with required simultaneous character count.
6. Streaming traversal across world chunk boundaries.

Each should have repeatable seeds, settings, resolution, hardware metadata and at least three warm runs for production benchmark reporting.

### 14.3 Test layers

- Unit tests: state machines, clocks, collision math, deterministic placement, asset manifest validation, save migrations and quest/AI transitions.
- Integration tests: renderer creation, asset import, scene load/unload, input, camera, audio unlock, pause/resume and settings persistence.
- Browser/runtime tests: WebGL 2 availability, console errors, resize, pointer lock and lifecycle.
- Visual QA: fixed camera/seed comparison for shadows, fog, reflections, bloom, materials, color grading and subtitle/UI readability.
- Performance QA: frame-time percentiles, draw calls, triangles, geometry/texture counts, memory and streaming hitches.
- Release QA: Windows installer, startup, controller, audio devices, save migration, update/uninstall and rights audit.

---

## 15. Phase gates

### Phase 0 — Technical direction and feasibility

Architecture proposal, environment/tool inspection, asset/licensing and performance plan, rendering capability review and baseline project constraints. Phase 0 handoff package exists. Some GPU and dependency tests were not possible in the original environment.

### Phase 1 — Project foundation and playable greybox

Required outcomes: initialized repository; Vite project; Three.js renderer and scene; camera and render loop; procedural test world with terrain/objects/lighting; functional third-person movement and camera; basic collision; asset loading infrastructure; game state/scene flow/input/audio/UI/debug/settings modules; diagnostics/error logging; unit/source checks and production build evidence.

### Phase 2 — Third-person player controller and interaction foundation

Owner-confirmed Phase 2 scope (2026-12-27):

- Third-person player locomotion: walking, running, sprinting, crouching, jumping, smoothed acceleration/deceleration, natural turning, grounded state, terrain-aware movement and explicit animation-state transitions.
- Third-person orbit/follow camera: mouse rotation, interpolation, collision avoidance, configurable sensitivity, pitch limits and adjustable distance.
- Reusable interaction registry and contextual HUD prompts for doors, pickups, containers, inspectable objects, environmental objects and NPC interaction points. Interaction requires proximity, facing and line-of-sight through known static blockers.
- Static collision/grounding sufficient for the greybox: prevent walking through walls, terrain fall-through and camera obstruction; preserve sliding and crouch clearance.
- Temporary animated player model and a loader/animation adapter for all eight roster slots. Creator models require approved identities, assets and rights; The owner-confirmed eight-name roster is documented in Section 3 and must not be expanded.
- Automated movement, collision, camera-math, interaction and roster tests plus a browser-based acceptance pass.

The implementation may use a custom kinematic capsule-like controller for the static greybox. Rapier 3D remains an option for later dynamic rigid-body requirements; it is not a claim of current integration. Recast/Detour navigation and world streaming are separate technical work and are not silently substituted for the owner's Phase 2 scope.

### Phase 3 — Visual identity and rendering pipeline (owner-directed scope, 2026-12-27)

Implement PBR materials, terrain blending, wet surfaces, procedural environment instancing, foliage density and LOD, lighting/time-of-day/dynamic shadows, SSAO, fog approximations, selective reflections, post-processing, rain/water/wind effects, graphics profiles and measurable runtime performance. See `PHASE3_RENDERING_REPORT.md` for the detailed implementation and validation ledger.

### Phase 4 — First playable village vertical slice

Build one contained, genuinely playable Indian village chapter using the existing renderer, player controller, camera, collision and interaction systems. Include the main road, houses/interiors, tea and samosa stalls, three NPCs with dialogue and shop interactions, daytime/sunset/supernatural night progression, weather and procedural ambience, one monster encounter with perception/chase/hiding/escape logic, one evidence discovery, an investigation objective and a cliffhanger ending. The 15–20 minute target must be timed in an actual playthrough; source timers and unit tests alone do not satisfy acceptance. Devgaon is provisional slice content, not final global story canon.

### Phase 5 — Eight-character selection and gameplay identity

Owner-confirmed scope: exactly Carry, Techno, Fleet, Mytho, BBS, Ajju Bhai, Live Insaan and Smarty. Provide selection UI, temporary distinct full-body prototypes, character abilities, selected model/animation integration and separate save slots. Real creator likeness assets remain gated on approved references and rights.

### Phase 6 — Expanded interconnected Devgaon world (owner-directed scope, 2026-12-27)

Expand the starting village into a dense 2.5 km × 2.5 km interconnected world with exactly ten regions: main village centre, residential outskirts, agricultural/rice fields, forbidden forest, ancient temple complex, riverside/cremation ground, abandoned ancestral mansion, underground temple network, hills/hidden pathways, and flooded outskirts/abandoned settlement. Include region-appropriate Indian village architecture, household/street props, banyan/neem/mango/banana/bamboo/rice crops, vegetation/wildlife and auto/motorcycle/scooter/tractor/bicycle/jeep/local-bus props. Roads and pathways must connect. Implement continuous elevation, world boundaries, interior/exterior transitions, regional audio zones, terrain asset streaming, LOD, procedural instancing, spatial partitioning and visibility/occlusion culling. The in-game world atlas and `DEVGAON_WORLD_MAP.md` are part of this phase. Prototype geometry is not final production art.

### Phase 7 — Living Devgaon population

Populate Devgaon with the eleven owner-requested named residents plus ordinary background villagers. Each resident needs an identity, occupation, home/work points, daily routine, movement targets, knowledge, relationship notes, dialogue and bounded interaction memory. Support English/Hindi authored dialogue, reactions to the selected survivor, trust/suspicion and rupee-based shop transactions. Wallet, stock, inventory and resident memory are saved per character slot. The population and persistence are source-implemented; actual browser routine, transaction and save-reload acceptance remains open.

### Phase 8 — Basic gameplay and investigation foundation (owner-directed scope, 2026-12-27)

Build on the existing world interaction registry and Devgaon chapter rather than creating duplicate world/story state. Provide nearby contextual interaction prompts; opening/closing doors; pickups; readable letters/notes; inspectable objects; an item inventory with names/descriptions and supported item use; an investigation notebook for discovered clues, documents and photographs; a mission/objective tracker wired to existing chapter flags and story progression; and a basic save/load flow for inventory, evidence, mission/chapter progress and player progression/position. Add simple readable HUD panels for inventory, notebook, objectives and pause/save controls while preserving the current crimson/dark identity. Missing/corrupt save sections must fail safely and report partial restoration. Advanced photography, radio, complex stealth and unrelated large systems are explicitly outside this phase and remain future work. Phase 8 runtime acceptance requires actual browser gameplay checks and a successful production build; headless tests alone are insufficient.

### Phase 9 — Monster AI and supernatural horror (owner-directed scope, 2026-12-27)

Implement one original Devgaon supernatural entity with a distinctive prototype silhouette, articulated movement states and a finite-state AI: patrol/listen, sound and visual perception, investigation of a last-known stimulus, stalk/chase, search, attack with wind-up and valid-range checks, recovery and return to patrol. Integrate movement noise/crouching, lantern visibility, authored hiding spots, environmental distractions, player vitality/damage, day/sunset/night progression, the existing A* obstacle planner, save/load of encounter and one-shot horror-event history, and restrained story-gated atmospheric events. Add spatialized generated audio cues and HUD threat/health feedback using existing audio/UI infrastructure. Do not expand to multiple enemies or add advanced photography/radio systems.

**Phase 9 implementation limitations:** current creature mesh is a procedural hierarchical rig with prototype PBR material parameters, not final sculpted geometry, authored texture maps, skin weights, IK or motion capture. Audio is procedural Web Audio synthesis, not production recordings/voice acting. The local A* planner operates against registered static collision boxes; dynamic actor avoidance and a full navmesh are not present. Runtime/browser/GPU/audio verification and a production build remain required; source tests alone do not satisfy final runtime acceptance.

### Phase 10 — Main story and cinematic experience (owner-directed scope, 2026-12-27)

Build one connected eight-mission Devgaon campaign: Return to Devgaon; The Quiet Village; After Sunset; The First Disappearance; The Forgotten Path; Beneath the Temple; The Truth of 46 Nights; The 47th Night. The campaign begins with an in-engine 90–120 second opening (currently authored as 110 seconds with the selected-character beat), character-specific dialogue for the exact eight roster slots, bilingual authored captions, the GHAR MAT AANA warning, village/NPC/forest/temple evidence progression, first supernatural/monster reveals, Meera and temple cinematics, a playable final Rain-Bound pursuit and bus-stop ending. Reuse Phase 7–9 NPC, world, notebook, quest, weather, monster, save and audio systems. The final origin of the rain remains unresolved; do not invent it. Source implementation is recorded in `PHASE10_MAIN_STORY_REPORT.md`; browser/runtime acceptance remains pending.

### Phase 11 — Side quests, hidden discoveries and multiple endings (owner-directed scope, 2026-12-27)

Extend the same Devgaon world with eight optional, self-contained side stories: Ramesh's Last Samosa; The Missing Child; The Abandoned Auto; The Forgotten Well; The Silent School; The Midnight Photograph; The Farmer's Warning; and The Old Radio. Start quests naturally through named NPC conversation, existing notebook evidence or a discoverable world object. Every quest has ordered objectives, authored conclusions, wallet/item/notebook rewards, NPC follow-up dialogue and save-slot persistence. Optional markers are shown only after discovery. Add a compact set of optional discoveries including the Nandi shrine court at the ancient Mahadev Temple, riverside steps and a hidden hill overlook; portray Hindu worship, Lord Shiva and Nandi respectfully, and never as the supernatural evil. Add three shared-campaign endings selected only after the Phase 10 main campaign completes: THE FORGOTTEN for fewer than two completed core evidence quests; THE TRUTH for at least two of Forgotten Well, Silent School, Midnight Photograph and Old Radio; and THE COMPLETE REVELATION when all four are complete. Preserve completed ending flags and support replay. Use authored side-story and ending camera rails. The supernatural rain's ultimate origin remains unresolved; optional clues must not invent canon. Source implementation and verification are recorded in `PHASE11_SIDEQUESTS_REPORT.md`; browser/runtime acceptance remains pending.

### Phase 12 — Audio, visual polish and performance optimization (owner-directed scope, 2026-12-28)

Polish the existing game without adding another large gameplay system. Reuse the current `AudioManager`, `VillageSoundscape`, rendering stack, world culling/instancing, procedural environment, character rigs, UI, cinematic director and save/settings infrastructure. Provide separate master/music/ambience/SFX/dialogue buses; phase- and region-aware ambient transitions; generated spatial one-shots with distance attenuation, listener orientation and transient cleanup; contextual original synthesized music cues; and persisted volume settings. The current implementation uses Web Audio oscillators/noise rather than supplied recordings, recorded VO or a commissioned soundtrack; a dialogue gain bus exists for later voice assets.

Expose live Low/Medium/High/Ultra graphics profiles, render scale, frame-rate target, fullscreen/window sizing, shadow settings, supported post-processing choices, weather particle density and world visibility distance. Settings must map to actual renderer/world controls, not labels only. Include persisted subtitle enable/size/background, mouse sensitivity and impact camera shake strength. Do not claim that context-created antialiasing can be hot-swapped, and do not add inert motion-blur/key-remap controls. Improve disposal of post-processing passes and generated audio nodes. Reuse existing PBR maps/materials, terrain/foliage instancing and spatial culling, weather, fog, PMREM/planar reflection and post-processing; do not claim full GI, true volumetric rendering, SSR, motion blur or GPU optimization without implementation and measurements.

**Phase 12 implementation status:** source systems and headless tests are recorded in `PHASE12_AUDIO_VISUAL_PERFORMANCE_REPORT.md`. The current synthesis/renderer settings are prototypes. Browser audio playback, visual shader compilation, UI rendering, hardware performance, FPS/CPU/GPU/memory, animation polish and Windows compatibility remain unverified. Runtime acceptance requires a working Vite/browser/WebGL environment and measured target-hardware sessions.

### Phase 13 — Final quality assurance, integration and Windows delivery (owner-directed scope, 2026-12-28)

The owner supplied the Phase 13 brief. The goal is to audit and integrate Phases 0–12 into one release candidate, preserve all prior content, fix evidence-backed defects, validate assets/settings/save flows, run the complete automated and production test suite, measure performance on target Windows hardware, and prepare Windows delivery documentation/package only when a build can actually be produced.

Required acceptance includes: a clean integrated application boot; full main-campaign and optional-quest playthroughs; all three endings; NPC, economy, inventory, notebook, monster, weather, audio and save/load checks; WebGL shader/material/effect review; FPS/frame-time/memory/draw-call/loading measurements in representative scenes; graphics/accessibility settings validation; Windows 10/11 launch and package/uninstall tests; and a rights/asset audit. Source checks and headless tests are necessary but do not substitute for browser, GPU, audio-device, human playthrough or Windows evidence.

**Current Phase 13 result:** release QA and preflight documentation are source-implemented. Current container evidence is 148 passing Node tests, the source checker passing with 57 required files and 72 syntax checks, and 41 manifest records whose non-null local paths exist. npm registry DNS still fails with `EAI_AGAIN`; `three@0.180.0` and `vite@7.1.7` are missing; no npm lockfile or production `dist/` exists; Vite dev/build commands exit 127. No full browser playthrough, GPU/audio-device benchmark, Windows build, installer or executable has been produced. The project is **not accepted for release**. See `RELEASE_QA_MATRIX.md`, `WINDOWS_INSTALL.md` and `PHASE13_FINAL_QA_REPORT.md`.

The phase ordering above follows the owner-supplied Phase 0–12 work. Any later owner-provided full phase brief supersedes provisional sequencing.

---

## 16. Decisions, assumptions and change control

| ID | Decision | Classification | Reason / validation needed |
|---|---|---|---|
| D-001 | Keep Three.js + JavaScript ESM + Vite + WebGL 2 | Confirmed technical baseline | Phase 0 architecture selection |
| D-002 | Use Rapier 3D for production physics | Provisional | Better kinematic controller/collision foundation; package integration remains |
| D-003 | Use Recast/Detour for navigation | Provisional | Standard navmesh workflow; content bake process required |
| D-004 | Use GLB for runtime assets | Technical baseline | Interoperable glTF 2.0 asset format |
| D-005 | Electron for future Windows shell | Provisional | Desktop distribution; secure bridge required |
| D-006 | Eight creator slots; preserve “Mytho” spelling | Confirmed | Available project context |
| D-007 | Story, actual roster, setting, monster lore and chapter list are TBD | Confirmed gap | No canonical source supplied |
| D-008 | Phase 1 uses a non-canonical procedural greybox | Provisional | Allows renderer, movement, camera and collision implementation without fabricating level canon |
| D-009 | Use a custom kinematic capsule-like controller with 3D AABB static collision for the current greybox; evaluate Rapier for dynamic rigid-body requirements | Provisional | Delivers the owner-defined controller/collision scope without another package dependency; not a production rigid-body solver |
| D-010 | Owner-defined Phase 2 is the third-person player/camera/interaction foundation | Confirmed | User Phase 2 brief dated 2026-12-27 supersedes the earlier generic phase label |

Change requests must identify the source/owner, requirement ID, affected modules/assets/tests, migration impact and approval status. Canonical story facts cannot be silently overwritten by implementation convenience.

---

## 17. Open requirements register

The following must be supplied or approved before the corresponding content can be called complete: full synopsis and story bible; exact Indian setting and cultural references; full eight-person creator roster and each role; protagonist/player identity; approved character relationships; chapters and endings; player verbs and game mechanics; NPC roster and schedules; monster identity/rules; cinematic scripts; side quest list; languages/localization; accessibility acceptance list; target Windows hardware; release platform; rights agreements and production assets.

**Current status:** this is an actionable technical baseline, not a signed-off final narrative bible. Phase 1 may proceed against it. Story/content uncertainty is not a reason to block the technical repository foundation.

### 10.5 Owner Phase 3 visual identity requirements

The Phase 3 scope is the realistic, cinematic and atmospheric rendering foundation. Use a reusable metallic-roughness PBR pipeline with albedo/base-color, tangent-space normal, roughness, metalness, AO and optional detail maps. Support terrain material blending and rain-controlled wet-surface response. Procedural DataTextures are acceptable for technical fallbacks; production environment/prop materials require authored, rights-cleared textures.

Environment rendering must support procedural terrain, seeded foliage distribution, `InstancedMesh` batching, density tiers, distance LOD, frustum culling and spatial partitioning. Occlusion culling should only be added where measured scene complexity justifies the implementation cost.

Lighting requirements include dynamic directional shadows, time-of-day interpolation, hemispheric/ambient fill, SSAO where budget allows, fog, emissive materials, lightning illumination, exposure and tone mapping. Volumetric fog/lighting are optional approximations until a bounded and profiled implementation exists. Water may use selective planar reflections; environment probes/PMREM maps support broader PBR reflections. SSR is optional and must not be enabled without measured visual and performance benefit.

Post-processing tiers may include HDR bloom, a controlled cinematic grade, tone mapping, SSAO, depth of field and restrained grain. Motion blur requires a velocity-aware implementation and must remain disabled until validated. Weather prototypes include bounded rain, impacts/splashes, puddle ripple response, wetness, stylized flowing-water motion, foliage wind and atmospheric fog.

Graphics profiles are Low, Medium, High and Ultra. Their settings must map to real renderer/world options and must be performance-tested on target hardware; profile names alone are not performance guarantees.


## 18. Phase 4 first playable vertical slice — Devgaon (provisional content)

**Owner-directed scope:** build one small, genuinely playable Indian village section instead of expanding the entire world. This slice uses the existing Vite/Three.js renderer, player motor, camera director, collision world, interaction registry, lighting/material/weather systems and audio facade. It is not a separate project.

**Provisional content label:** Devgaon — One Last Evening. The village, named NPCs, 1998 mystery, monster and ending are first-slice content written to satisfy the Phase 4 production brief. They are not yet the global story bible or final regional setting. Cultural/art direction should be reviewed before final production.

### 18.1 Environment blockout

A compact laterite road runs from the south bus stop through five modest mud/plaster/brick houses toward a banyan and sealed well. Houses have pitched clay-tile roof forms, verandah steps, open front entries and simple interiors (floor, charpai, trunk, brass pot and lamp). Kamala's tea stall and Raghu's samosa cart sit directly along the road. Street dressing includes a hand pump, bicycle, pots, benches/poles and warm street lamps. Procedural geometry is a temporary, source-owned art blockout, not final photogrammetry or authored production assets.

### 18.2 Slice cast and interaction contract

- **Kamala — tea shop owner:** sequential dialogue about the monsoon and the sealed well; a repeated shop interaction grants one cutting chai.
- **Raghu — samosa seller:** dialogue about the bus and old well; a repeated shop interaction grants one samosa.
- **Shankar — villager:** daytime waypoint routine and escalating warnings about the banyan, the missing girl and voices in the rain.
- **Historical Phase 4 creature:** the original first-slice implementation used a procedural non-canonical figure placeholder with basic perception/chase/hiding. Phase 9 supersedes that presentation with The Rain-Bound prototype and its expanded FSM; neither design establishes final global story canon.

All NPC content must remain data-driven and eventually localized. Temporary procedural character geometry must not be interpreted as approved creator likeness assets.

### 18.3 Slice objective and pacing

1. Explore the daytime village and speak with all three NPCs; optional repeat interactions purchase chai/samosas.
2. Examine the 1998 family photo, bus ledger and (after sunset) the old bell rope as optional investigation clues.
3. Travel to the sealed well beneath the banyan and search beneath the loose stone to discover a brass anklet and photograph showing the player at the well on 17 July 1998.
4. The sunset investigation interval builds toward supernatural rain; fog, sky, wetness, puddles/ripples, wind, lightning, thunder and night ambience activate in stages.
5. The figure emerges from the well. It can visually detect the player or hear running/sprinting, pursue the last known location, collide against registered static obstacles and catch the player at contact distance. The tea-stall storeroom provides a hiding route.
6. After a successful encounter escape, return to the bus stop. The photo's reverse contains the player's handwriting (“I came back to close it. If you are reading this, I failed.”); another figure boards a bus marked “YOUR HOME”.

Default pacing is 540 seconds to sunset when the three conversations are complete (600-second fallback), 240 seconds for post-evidence investigation/sunset build-up, and 22 seconds from storm onset to the night reveal. Total target is 15–20 minutes after exploration, conversations, clue collection and pursuit are included; this is not a measured playtime claim until a full human playtest exists.

### 18.4 Acceptance gates

Source implementation and headless logic tests are not sufficient to accept this slice. Acceptance also requires an actual Vite launch, browser/WebGL play session, physical input, NPC/shop interactions, collision, day/sunset/storm/night transitions, monster sight/hearing/chase/hide/escape, evidence progression, ending and a timed 15–20 minute completion. Record real console errors and hardware performance. The first implementation status and unverified runtime limitations are in `DEVELOPMENT_STATUS.md` and `PHASE4_VILLAGE_SLICE_REPORT.md`.


## Phase 7 — Living Devgaon population

The village population consists of eleven named residents: Raghunath Kaka, Mohan, Ramesh, Bhola, Pappu, Sita, Shankar, Meera, Gopal Kaka, Kamla and Chhotu. Additional ordinary villagers may be added as background residents, but these named identities remain fixed. NPCs have individual appearance prototypes, personality, occupation, home/work locations, schedules, navigation targets, knowledge, relationship notes, bilingual authored dialogue, trust, suspicion and bounded interaction memory.

The dialogue system supports greetings, ordinary conversation, jokes, gossip, directions, investigation and story topics in Hindi and English. Authored dialogue is the offline fallback and the only dialogue mode in this phase. Character-specific reactions are keyed to the canonical eight survivor IDs. Trading uses local rupees and finite shop stock; purchases deduct currency and update player inventory. The Phase 7 implementation is documented in `PHASE7_POPULATION_REPORT.md`; browser acceptance remains a release gate.


## Phase 8 gameplay and investigation contract

### Required functional systems

- **Object interaction:** use the existing interaction registry for proximity/facing/line-of-sight prompts; support house doors, pickups, readable documents and evidence inspectables in the Devgaon slice.
- **Inventory:** maintain named items and descriptions, quantities, validated collection/removal, supported item use and per-save-slot serialization. Shop purchases must remain synchronized with the Phase 7 village economy rather than creating a second currency/inventory source of truth.
- **Investigation notebook:** collect unique clue/document/photograph entries, prevent duplicate discoveries, preserve source/type/description, and restore validated entries from a save. Image display is conditional on an actual supplied image asset; placeholder images are not fabricated.
- **Mission system:** derive objective completion from the existing `VillageChapterDirector` flags. The mission tracker must not duplicate or override chapter progression. Optional clues remain optional. Completion rewards are claimed once.
- **Save/load:** preserve inventory, notebook, objectives, chapter state, player transform and existing village economy/population state per character save slot. Reject invalid player transforms and tolerate missing/invalid sections without throwing or claiming a complete restore.
- **UI:** expose inventory (I), notebook (J), objectives (Tab), contextual interaction prompts, pause (Escape), save and load. Opening gameplay panels freezes simulation and releases pointer lock.

### Phase 8 verification gates

Headless tests cover validated inventory mutation, item use, notebook de-duplication/restore, mission mapping, chapter restore and character-slot persistence. Acceptance additionally requires a Vite/browser run that demonstrates a pickup, inventory view, document/clue reading, mission update, door interaction and save/reload with actual browser storage, plus a successful production build. The current network-restricted container cannot install Vite/Three.js, so no live runtime result may be inferred from the headless tests.
