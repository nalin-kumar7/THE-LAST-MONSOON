# Known Issues and Unverified Work

Updated: 2026-12-28

1. **npm registry unreachable in current environment:** DNS resolution for `registry.npmjs.org` fails (`EAI_AGAIN` / no address from `getent`). Vite and Three.js are not installed. The dev server/build cannot start (`vite: not found`, exit 127).
2. **Browser/WebGL runtime not verified:** the prior managed browser returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`; Phase 2 code has not been visually tested in a real browser or GPU session.
3. **Physics is kinematic/static:** the current controller uses a radius-based upright capsule approximation against 3D AABB static blockers, substeps and axis sliding. It does not yet provide dynamic rigid bodies, arbitrary mesh colliders, stairs/steps on imported terrain or moving platforms. Rapier has not been integrated.
4. **Terrain sampling is greybox-specific:** `TestWorld.sampleGroundHeight` exactly matches the procedural terrain height function; imported terrain needs its own height-query/collider adapter.
5. **Playable models remain temporary prototypes:** Phase 5 now provides eight distinct original generic procedural player prototypes with profile-driven silhouette/colour/accessory differences and source-driven animation. Approved creator GLBs, finalized facial expressions, realistic skin/wardrobe assets and animation clips have not been supplied.
6. **Creator rights and likeness assets pending:** all eight roster names are owner-confirmed and implemented, but no creator likeness, voice, branding or performance assets have documented clearance. The eight slots remain limited to temporary prototypes until permissions and approved materials are supplied.
7. **Interaction content is greybox-only:** the test scene registers a door, pickup, container, inspectable marker, lantern and unnamed NPC point. These callbacks are proof-of-system samples, not final story/inventory/dialogue mechanics. Interaction visibility checks only the known static camera blockers.
8. **Camera/input browser verification pending:** pure orbit/boom math is unit-tested, but Three.js ray intersections, real pointer-lock sensitivity, camera feel and view obstruction need browser testing.
9. **Production navigation not implemented:** Recast/Detour, NPC schedules, path planning and navigation mesh authoring remain separate work.
10. **Rendering runtime validation pending:** Phase 3 now includes procedural PBR materials, terrain blending, wet shaders, instancing/LOD, dynamic lighting, PMREM, selective planar reflection, SSAO/bloom/grade/DOF/grain and quality profiles in source. None of the new shaders or post-process passes have compiled in a live Three.js renderer yet. SSR, volumetric lighting, true volumetric fog, motion blur, explicit occlusion culling and fluid simulation remain unimplemented or approximated.
11. **Windows packaging/device QA pending:** Electron shell, controller support, Windows audio devices, installer and signed build are future work.
12. **Remote font import:** current CSS requests Google Fonts. Offline use falls back to local system font stacks; a self-contained distribution should package licensed fonts or remove the remote import.

## Phase 1 environment blockers confirmed 2026-12-27

- The npm registry lookup failed with `EAI_AGAIN getaddrinfo registry.npmjs.org`.
- `npm run dev` exits 127 with `sh: 1: vite: not found`.
- `npm run build` exits 127 with `sh: 1: vite: not found`.
- Managed Playwright navigation previously returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` for both local file and local HTTP URLs.
- The Phase 1 browser/GPU acceptance gate therefore remains open. Do not infer a working Three.js renderer from source alone.

## Phase 2 verification status

- Pure logic tests: **PASS — 28/28**.
- Project checker: **PASS — 18 required files, 30 JavaScript syntax checks, all relative imports resolved, 3 asset manifest records**.
- `git diff --check`: **PASS**.
- Vite dev server and production build: **BLOCKED** by the same absent dependency caused by registry DNS resolution.
- Three.js rendering, visible procedural animation, real pointer lock, raycast collision and in-scene object interaction: **NOT TESTED** in browser.


## Phase 3 rendering limitations and environment validation

1. npm installation retried on 2026-12-27 and failed with `npm error code EAI_AGAIN` resolving `registry.npmjs.org`; no Three.js/Vite packages are installed.
2. The actual Vite build and browser/WebGL shader compilation remain unverified. Addon import availability, shader chunk names/GLSL compatibility and render-pass interactions must be checked against the installed Three.js 0.180.0 package.
3. Procedural DataTexture maps are placeholders. No external PBR texture library, authored biome splat maps, production terrain or foliage meshes have been supplied.
4. Terrain blend is a simple height/noise moss-soil mask, not a full multi-biome weighted splat pipeline. Detail-map modulation is a first-pass shader treatment.
5. Wetness/flow is a shader approximation. Puddle meshes do not spread/accumulate physically; splash and ripple systems are stylized. Rain vertex positions are updated on the CPU while point drawing is GPU-side.
6. Fog is exponential distance fog with particle haze, not true volumetric fog. Volumetric light shafts/froxels are not implemented.
7. Reflections: one static scene PMREM capture plus a single selective planar Reflector on High/Ultra. SSR is not included; local dynamic reflection probes are not implemented.
8. Post effects: SSAO/Bloom/Film grade/DOF are source-integrated only. Depth of field uses a prototype fixed focus. Motion blur is not implemented without a velocity buffer.
9. LOD/frustum culling use Three.js LOD and default frustum culling on spatially chunked InstancedMesh batches. Explicit occlusion culling is not implemented; no test scene evidence currently shows that it is necessary.
10. Performance instrumentation is added but has no runtime dataset yet. GPU timer queries depend on `EXT_disjoint_timer_query_webgl2`; JS heap relies on `performance.memory`; independent shadow-pass timing is unavailable. No FPS, CPU/GPU utilization, memory or shadow benchmark figures are claimed.
11. The four quality presets are provisional. High/Ultra may exceed the budget of a midrange GPU; actual per-hardware tuning remains pending. Profile changes apply after restart.


## Phase 4 playable slice limitations (2026-12-27)

1. **Launch remains blocked:** `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --loglevel=error` returned `npm error code EAI_AGAIN` resolving `registry.npmjs.org`. `npm run dev -- --host 127.0.0.1` and `npm run build` both exit 127 with `sh: 1: vite: not found`. No complete gameplay/browser run is claimed.
2. **Village art is procedural blockout:** five houses, roof tiles, tea/samosa stalls, props, trees and interiors use primitive/procedural meshes and simple material assignments. No final authored environment assets, decals, signs/textures, regional art direction review or licensed audio recordings are supplied.
3. **Temporary NPC visuals:** fifteen NPC stand-ins are generic procedural meshes without final models, facial rig, lip sync, cinematic animation or mocap. NPC movement is schedule/waypoint based; dynamic crowd simulation is absent.
4. **Monster prototype/navigation:** Phase 9 adds The Rain-Bound procedural articulated prototype and local A* path planning against registered static AABBs. It is not a final model, skinned rig, Recast/Detour navmesh or dynamic crowd solver; complex unregistered obstacles may still cause stalls. Browser navigation and animation have not been tested.
5. **Collision coverage:** player/monster collision blocks registered house walls, tea/samosa counters and storeroom walls. Not every tree, small prop, fence or irregular mesh has a collider. No dynamic rigid bodies are present.
6. **Weather/audio approximations:** rain/splash points, ripple rings, wetness and fog are procedural prototypes. Water is not a fluid simulation. Ambience is generated by Web Audio oscillators/noise and requires the user to click Enable Audio; it is not final mixed field recording.
7. **Playtime and visual quality:** the 15–20 minute duration is a target derived from chapter timers plus intended exploration and encounter time; no timed playthrough or visual quality test has run. Tune after real player testing.
8. **Global canon:** Devgaon, the names Kamala/Raghu/Shankar, the 1998 disappearance, the figure and the bus ending are provisional first-slice content. This does not resolve the full canonical story, region, protagonist identity or eight-creator roster.

## Phase 5 survivor selection limitations (2026-12-27)

1. **Browser/build remains blocked:** dependencies are not installed in this environment because npm registry DNS access has failed previously (`EAI_AGAIN`). Vite build/dev-server, DOM UI interaction and WebGL rendering have not been executed.
2. **Temporary model visuals only:** Carry, Techno, Fleet, Mytho, BBS, Ajju Bhai, Live Insaan and Smarty each use distinct original procedural archetypes. They are explicitly temporary generic prototypes, not accurate real-creator likenesses. Face proportions/details, realistic skin shader quality, creator-specific wardrobe, final expressions and finished animation sets await approved assets.
3. **Rights package absent:** no approved creator model files, approved likeness-reference package, creator release/contract, or approved voice performance assets have been supplied. The application therefore leaves all character profiles at `temporary-prototype` and model URLs unset.
4. **Preview uses a second WebGL renderer/context:** source creates a dedicated preview renderer on the character-selection canvas. This has not been checked in the target browser/GPU for context limits, GPU memory pressure, resize correctness or frame-time impact.
5. **Ability balance is provisional:** all eight ability effects and cooldowns are source-wired and logic-level tested, but no human gameplay balance session has measured their usefulness or impact across the village chapter.
6. **Persistence is browser-local:** three save slots use localStorage, with an in-memory fallback if storage is unavailable. Cloud sync, external backup, encryption and save migration from future schemas are not implemented.


## Phase 6 expanded-world issues and validation gates (2026-12-27)

1. **Runtime acceptance still blocked:** npm registry DNS has previously failed with `EAI_AGAIN`, so Three.js/Vite dependencies may be absent. The full world has not been launched for visual testing or player traversal.
2. **No measured performance budget:** terrain stream cost, culling effectiveness, vegetation LOD, shadows, post-processing, GPU memory and minimum/average frame rate are not measured. Instanced counts and source-side diagnostic counters are not benchmark results.
3. **Regional assets are generated eagerly:** terrain tiles are streamed dynamically; all regional architecture, vegetation clusters, wildlife and transport are created at startup, then hidden with spatial culling. If loading time or memory is excessive, add asynchronous region-level asset activation/unload while preserving interactable registration and save state.
4. **Navigation is graph-level:** `DevgaonNavigation` computes shortest region routes along authored road/trail links. There is no navmesh, local obstacle avoidance, NPC schedule pathing, vehicle navigation or route ribbon on the ground.
5. **Collision is incomplete by design:** player collision is still kinematic capsule-like movement against registered AABBs. Some vegetation, fences, rocks, water banks and small props do not have physical colliders. Terrain elevation is a smooth procedural field, not a hand-authored road/field/temple elevation sculpt.
6. **Building interiors are prototype shells:** doors and door-panel collision work in source; roof visibility toggles on open. Interior geometry, door clearances and camera visibility require real movement testing.
7. **Underground network is a greybox layer:** room/corridor connectivity, step traversal and exit placement need live collision and camera validation.
8. **Environmental assets are not final art:** houses, temple, mansion, bridge, cremation platforms, wells, market, wildlife, vehicles and foliage use simple procedural primitive geometry and shared prototype materials. Vehicles cannot be driven; wildlife does not animate.
9. **Chapter systems remain local:** the Phase 4 monster and three NPCs have not received world-scale navmesh, schedules or spatial story triggers. The chapter rain/puddle detail set is still centred on the original village while rain particles re-anchor to the player.
10. **Audio is synthesized:** region changes cross-fade generated noise/oscillator layers; this is not spatialized 3D positional audio or an authored field-recording mix.
11. **World edge presentation:** collision bounds clamp player coordinates at ±1,250 m, but edge cliffs/fences/fog gates and seamless exterior transition are not authored.


## Phase 7 living population issues and acceptance gates (2026-12-27, latest)

1. **Critical runtime gate remains blocked:** npm install still fails because this container cannot resolve `registry.npmjs.org` (`EAI_AGAIN`); direct outbound HTTPS is refused and the npm cache is empty. `npm run dev` and `npm run build` both stop at `vite: not found`. Playwright navigation to local HTTP is denied with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. No live browser gameplay has been observed.
2. **Browser persistence not yet verified:** wallet, inventory, shop stock, NPC trust, suspicion, knowledge, relationships, visits and bounded memory now serialize independently per save slot. Headless save/reload tests pass, but browser `localStorage` durability across an actual refresh still needs runtime verification. Storage unavailability/write failures return false rather than reporting success.
3. **Obstacle avoidance added but scoped:** local NPC movement now uses bounded A* against registered static AABB colliders and capsule clearance; synthetic wall-detour tests pass. Long-distance movement still uses the Devgaon region route graph. This is not a Recast/Detour navmesh, crowd simulation, dynamic actor avoidance or traffic navigation. Verify routes against the rendered Devgaon collision set and tune stuck cases in-game.
4. **Schedule abstraction:** routines remain phase-based (day/sunset/storm/night), not a fully continuous 24-hour calendar with per-minute events. A complete in-game day/night observation has not been performed.
5. **HUD/economy runtime evidence missing:** purchase, rupee deduction, stock and inventory logic remain automated-test-covered; the real HUD's currency and inventory response has not been observed in the browser.
6. **Prototype visuals:** all 15 residents use generic original procedural capsule/sphere bodies with distinct colour/accessory cues. They are not final realistic character models, facial rigs, lip-sync or motion-captured animations.
7. **Dialogue scope:** all dialogue is authored English/Hindi and deterministic. Optional AI free-text dialogue is not connected; this avoids hallucinated knowledge and provides an offline-first implementation.
8. **Story canon:** Meera's deeper story revelations and some gossip are provisional authored content pending the full narrative specification.
9. **Automated validation:** expanded headless suite passes 81/81 (74 previous tests + 7 persistence/navigation/storage regressions); project check passes with 35 required files, 55 JS syntax checks, complete relative import resolution and 20 asset records. These results are not substitutes for runtime acceptance.


## Phase 8 gameplay/investigation limitations (2026-12-27)

1. **Vite/runtime unavailable:** latest Phase 8 `npm run dev -- --host 127.0.0.1` and `npm run build` both exit 127 with `vite: not found`. This environment's registry/DNS/outbound HTTPS blocker remains unresolved. No browser gameplay or WebGL shader/renderer test has been run.
2. **Headless coverage only:** 89/89 Node tests pass, including eight Phase 8 tests. This does not prove DOM event wiring, visual panels, keyboard focus, pointer-lock handoff, `localStorage` persistence in a real browser or actual player interaction.
3. **Doorway clearance is approximate:** closing a door is blocked by a simple rectangular player-position check. Verify the door swing, collider removal/re-addition, camera clearance and player traversal in the rendered scene.
4. **Item-use scope is small:** oil lantern is the only usable item in this chapter. Food/trade purchases and evidence items are stored but do not yet have hunger, crafting or additional puzzle-use systems. Do not infer more functionality from the item catalogue.
5. **Notebook image content is conditional:** the UI can display an image URL on an entry, but no actual scanned letter or photograph image assets were supplied. Current evidence is text-only / prototype description.
6. **Save schema is version 1:** missing or invalid sub-sections are reported as partial restoration; there is no migration framework for future schema versions, cloud sync, encrypted backup or cross-device saves.
7. **Mission scope is the current Devgaon slice:** objectives map to `VillageChapterDirector` flags. There is not yet a general multi-chapter quest graph, branching quest authoring tool or reusable reward economy.
8. **Player restore validation is conservative:** saved coordinates outside the current world bounds or non-finite values are rejected; restored height is clamped to at least sampled ground height. The teleport/camera feel needs a browser playtest.
9. **Phases 10–13 are unspecified:** owner-authored specifications are still required; no implementation has begun.


## Phase 9 monster AI and supernatural horror limitations (2026-12-27)

1. **Runtime gate remains closed:** this container has no `node_modules`, no `package-lock.json`, and no usable npm registry DNS/outbound HTTPS. `npm run dev` and `npm run build` remain blocked by `vite: not found`. No actual browser scene, WebGL shader, monster animation, audio output, damage loop or save/reload has been observed.
2. **Creature is prototype geometry:** The Rain-Bound is built from procedural capsule/sphere/torus meshes and hierarchical transforms. It is not a skinned mesh with bone weights, inverse kinematics, authored mocap, facial rig, cloth simulation or final sculpt. It uses scalar roughness/metalness/clearcoat settings, not authored creature PBR texture maps.
3. **AI navigation is local and bounded:** local A* uses `NpcObstacleNavigation` against the existing registered static AABB colliders and reuses `CollisionWorld` capsule movement. It is not Recast/Detour, dynamic crowd avoidance or a navmesh across all ten Devgaon regions. Unregistered small props and complex irregular meshes may not block the creature.
4. **Perception is a prototype model:** line-of-sight is refreshed at roughly 7 Hz against `cameraBlockers`; hearing uses distance/intensity and a rain multiplier, not physical sound propagation, room acoustics or full occlusion attenuation. Player flashlight visibility is represented by the existing lantern light visibility/range multiplier.
5. **Hiding balance requires playtest:** the storeroom is lower concealment than the cupboard spots; discovery is probabilistic after the monster searches close by. Fairness, prompt usability, hide/exit collision and exploit cases have not been browser tested.
6. **Horror events are procedural scene beats:** silhouette and footprints are simple meshes; familiar doors animate through their existing pivot; footsteps stop when the camera turns toward the source. They are not full cinematics and require visual placement/timing review.
7. **Audio is synthesized:** oscillator/filter waveforms are spatialized with Web Audio PannerNode/HRTF where supported. They are not final recorded breathing, footsteps, monster vocalizations or whisper performances. Browser autoplay unlock, HRTF behavior and mix levels are untested.
8. **Rendering claims are deliberately scoped:** Phase 9 reuses existing weather/wet-surface/fog/post-processing systems. It does not add or verify true global illumination, physically simulated volumetric fog/light shafts, SSR, motion matching, production reflection probes or authored displacement maps.
9. **Save schema compatibility:** Phase 9 adds a version-1 monster/horror-event subrecord and version-1 player-vitals subrecord inside the existing Phase 8 gameplay save object. Older slots missing those subrecords fall back safely to defaults; malformed subrecords can lead to a partial restore report. No migration framework/cloud sync is present.
10. **Performance is unmeasured:** the FSM updates per simulation tick; LOS is sampled at 0.14-second intervals and the A* path replans at approximately 1.15-second intervals, with blocked-path retries. Actual CPU/GPU cost, framerate, animation cost and maximum path search time require in-browser profiling.


## Phase 10 — Main story/cinematic runtime gates

- **Runtime blocked:** Vite/Three.js dependencies are not installed; npm registry DNS/outbound access remains unavailable. Dev server, browser/WebGL and production build have not been tested.
- **Camera composition pending:** camera rails use hard cuts between smooth interpolated shots. Actual framing, terrain streaming, player continuity and vehicle/driver staging need in-browser review.
- **Dialogue/audio pending:** authored Hindi/English captions exist. No recorded or synchronized NPC voice lines or commissioned score have been integrated; current sound bed/cues are procedural.
- **Character performance pending:** selected generic prototype models are used. No creator likenesses, facial morph performances, motion capture or cinematic face close-up validation.
- **Campaign pacing unmeasured:** the 110-second opening and authored mission chain exist, but 60-minute end-to-end playtime has not been measured. No artificial campaign countdown is used.
- **Background life gap:** this phase reuses existing villager schedules and procedural world props; child cricket animations and continuous moving civilian traffic are not added here.
- **Narrative canon boundary:** the 46-night chronology, 47th-night approach, 1998 evidence and bus-stop warning are owner-directed. The ultimate supernatural origin/rules remain unresolved rather than invented.
- **Ending credits:** minimal in-game end-card only; no long scrolling production credits or final licensed soundtrack.
- **Final encounter:** source uses the existing Rain-Bound FSM, damage/hiding and escape state; the cinematic integration and final bus-stop play sequence remain runtime-unverified.

## Phase 11 — optional-story and ending runtime gates

- **Browser playthrough pending:** all eight quest interaction chains are represented by source interactables/events and unit tests, but walking the locations and completing each quest in a running browser game has not been performed.
- **Prototype side-quest props:** family/child proxies, parcel, footprints, register/photo, auto and radio props are procedural greybox objects; final custom meshes/material sets and visual composition are still needed.
- **Side-quest cinematics:** two short shared camera rails (`sidequest-discovery`, `sidequest-resolution`) are reused across quest conclusions; they are not eight bespoke cinematics. Three ending rails are distinct. Actual camera framing/subtitles remain unverified.
- **NPC conversations:** authored bilingual post-quest reactions are integrated into the existing conversation callback; in-browser dialogue sequence and subtitle layout remain untested.
- **Ending criteria:** three endings depend on completion of the main campaign and the count of four core evidence quests. Ending choice/flags have headless save/restore tests but no browser end-to-end test.
- **Audio/graphics:** Phase 11 reuses the current rain, fog, wet-surface, PBR fallback and procedural audio systems. No new recorded dialogue, original licensed music, true volumetric rendering, full global illumination or SSR was added.
- **Performance/build:** no browser FPS/CPU/GPU/memory profiling was possible; npm install/dev server/production build remain blocked by the environment-level registry DNS/outbound network failure.


## Phase 12 audio, visual and performance validation limits (2026-12-28)

1. **Audio is still prototype synthesis:** `AudioManager` creates tonal pad/one-shot cues from oscillators and filters; `VillageSoundscape` generates noise beds and synthesized cues. There are no recorded birds, crowd/children/cricket, shop, vehicle, animal, temple, storm, whisper, monster foley, spoken dialogue or commissioned music assets. The dialogue bus is a routing control only until recorded dialogue exists. Test fake-context success does not prove playback quality, mix levels, HRTF direction or speaker compatibility.
2. **No browser/WebGL execution:** the container still has no installed Vite/Three dependencies; Vite server, browser UI, graphics selection, fullscreen, audio unlock, shader compilation, post-processing, rain particles and save/load remain untested. Registry DNS/outbound access remains restricted.
3. **No measured hardware performance:** no FPS, 1% low, CPU frame time, GPU time, texture/GPU memory, JS heap, power or thermal data is available. Low/Medium/High/Ultra are provisional settings rather than certified hardware profiles. Ultra may be too expensive on modest GPUs.
4. **Graphics settings limitations:** render scale, profile, shadows, post-processing stack, rain particle count, coarse spatial view distance and frame cap apply in source. The current WebGL context's antialias option is fixed when the renderer is created; it is not switched live. Resolution follows the current browser/window size, with fullscreen and render-scale controls rather than a fixed resolution picker. Foliage instancing density and terrain mesh segmentation remain creation-time settings; changing profile does not rebuild the world.
5. **Post-processing and rendering claims:** existing SSAO, bloom, optional DOF, output conversion, subtle grade/grain/vignette are configured by quality profile. No full real-time GI, true volumetric fog/light shafts, SSR, motion blur or adaptive-resolution controller is implemented. Reflection/PMREM/planar options are prior prototypes and remain visually unverified.
6. **Environment/animation polish:** Phase 12 reuses existing PBR fallbacks, procedural foliage/instancing, LOD, spatial culling, terrain streaming and character/creature prototype animation; it does not add final authored textures, new model assets, skinned/IK animation, lip sync, motion matching or production-grade animation clips.
7. **Accessibility scope:** subtitle visibility/size/background, mouse sensitivity and impact camera shake scale are implemented in source. Key remapping, gamepad remapping and motion blur toggle are not implemented. No screen reader or full color-blindness audit has been performed.
8. **Frame limiter scope:** 30/60/120/unlimited controls cap the requestAnimationFrame update/render cadence. A 120 target cannot exceed the display refresh rate or device/GPU capability; this is not an adaptive performance controller.


## Phase 13 — final release blockers (2026-12-28)

13. **P0 — npm/network dependency access:** `npm ping --fetch-retries=0 --fetch-timeout=8000` fails with `EAI_AGAIN` for `registry.npmjs.org`; unrelated `example.com` DNS lookup also fails. `HTTP_PROXY`, `HTTPS_PROXY` and `ALL_PROXY` are unset. This container's DNS/egress must be restored or an approved proxy/offline npm cache provided.
14. **P0 — development server and production build unavailable:** `node_modules` is absent; `npm ls --depth=0` reports unmet `three@0.180.0` and `vite@7.1.7`. `npm run dev -- --host 127.0.0.1` and `npm run build` both exit 127 with `vite: not found`. No production `dist/` exists.
15. **P0 — no end-to-end runtime acceptance:** complete campaign, optional quest, monster, cinematic, save/load, audio and graphics flows have only source/headless coverage. No browser playthrough has been completed in this environment.
16. **P1 — no Windows delivery shell:** there is no Electron/Tauri integration, standalone executable, installer, signing, update or uninstaller path. Windows 10/11 compatibility has not been tested.
17. **P1 — performance not measured:** no target hardware, WebGL runtime or running game was available, so FPS, 1% lows, CPU/GPU frame time, memory, loading time, draw-call and thermal measurements do not exist. The Low/Medium/High/Ultra profiles are provisional.
18. **P1 — production content still uses prototypes:** playable survivors, NPCs, The Rain-Bound, village/temple/forest assets and much environmental audio are procedural prototypes. Recorded dialogue, commissioned soundtrack, authored final textures/models/animation and final likeness-rights approvals are not supplied.
19. **P1 — title/menu and input gaps:** the boot flow enters the character-selection menu, not a separate title screen with New Game / Continue / Options. Key remapping and gamepad/controller support are not implemented.
20. **P2 — save portability:** save slots/settings use browser `localStorage`; saves are tied to browser profile and origin. Cloud save, external backup/import and tested migration/export for desktop distribution are not implemented.
21. **P2 — remote typography:** CSS requests Google Fonts; offline fallback font stacks exist, but fully self-contained distribution should package appropriately licensed fonts or remove the remote request.
