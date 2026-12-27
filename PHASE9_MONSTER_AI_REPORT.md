# Phase 9 — Monster AI and Supernatural Horror

**Project:** THE LAST MONSOON  
**Date:** 2026-12-27  
**Branch:** `full-game-development`  
**Parent commit:** `226bcef` — Phase 8 gameplay and investigation foundation  
**Status:** **SOURCE IMPLEMENTATION COMPLETE / RUNTIME ACCEPTANCE PENDING**

## 1. Summary

Phase 9 adds one provisional main supernatural enemy, **The Rain-Bound**, to the existing Devgaon well encounter. The work extends the current chapter/world/audio/HUD/save systems. It does not create a separate map, duplicate the quest framework, or add multiple unfinished enemies. The creature's mythology and final visual design remain provisional rather than becoming global story canon.

## 2. Creature and animation implementation

`src/story/DevgaonMonster.js` creates a procedural articulated creature with a hunched asymmetric silhouette, long limbs, trailing shroud strips, a pale cracked-clay faceplate, recessed sockets and dim amber eye glints. Meshes use Three.js physical/standard materials with scalar roughness, metalness and clearcoat parameters.

A hierarchical transform animator blends breathing/idle, patrol, investigate, stalk, chase, listening, search, attack, recover and return poses. This is a procedural joint hierarchy, **not** a skinned skeletal mesh with bone weights, inverse kinematics, motion matching, mocap, facial rig or cloth simulation. It is a technical prototype rather than final production art. No authored creature texture maps or external assets were added.

## 3. AI and navigation

`src/story/MonsterBrain.js` implements a finite-state controller with these states:

- Dormant
- Patrol
- Listening
- Investigate
- Stalk
- Chase
- Search
- Attack
- Recover
- Return

The controller uses field-of-view, configurable vision range, line-of-sight input, player movement-noise levels, a lantern visibility multiplier, rain hearing attenuation, hiding state/concealment, and explicit environmental noise events. It remembers the last actually perceived or heard location rather than reading the player's current location as a target. Investigation/search timers lead to return-to-patrol behaviour. Attacks require visible contact, an attack wind-up and a final range/LOS/hidden-state check.

`VillageSliceWorld` supplies the Devgaon patrol points and handles the creature's physical movement through the existing `CollisionWorld`. It reuses `NpcObstacleNavigation` local A* against registered static AABB colliders and replans on a bounded interval or blocked movement. This is not a full Recast/Detour navmesh, dynamic crowd avoidance or navigation across all ten regions.

## 4. Player stealth, health and progression integration

- PlayerController now publishes distinct movement noise for crouch, walk, run, sprint and jump/land; the value is included in its snapshot.
- Existing character ability multipliers are passed through to monster perception/hearing.
- The existing lantern light contributes to visual detection.
- Existing cupboard and storeroom hiding spots feed the AI's hidden/concealment state. High-concealment cupboards remain hidden; the lower-concealment storeroom can be discovered during close search. Hiding is not universal invisibility to environmental noise.
- Environmental distractions, including the existing well bell, can attract the monster even while the player is hidden.
- `src/gameplay/PlayerVitals.js` provides health, damage, brief invulnerability, defeat state and validated save/restore. `GameApplication` applies damage, updates the HUD, handles defeat/recovery and persists vitals.
- Monster position, FSM memory/timers and the horror-event director's once-only history are stored in the existing Phase 8 gameplay save payload. Older saves without these Phase 9 subrecords remain valid; malformed sections are reported as partial restore.

## 5. Supernatural events and audio

`src/story/HorrorEventDirector.js` schedules low-frequency, story-phase-gated, randomized and once-only beats with a minimum cooldown:

- distant footsteps behind the player;
- a nearby familiar door slowly opening;
- a brief roadside silhouette during the storm;
- an unexplained temple/well bell;
- wet footprints appearing behind the player.

`VillageSliceWorld` presents these with the existing world objects/meshes and temporary event timers. These are brief environmental beats, not full cinematics or high-frequency jumpscares.

`VillageSoundscape` adds generated breathing, growl, detection, chase, attack, footsteps, bell and whisper-like cues. They use Web Audio oscillators/filters and HRTF panners/listener pose where supported; completed one-shot oscillator/filter/panner nodes are disconnected and removed when their source ends. These are synthesized placeholder cues, not recorded production foley, creature vocalizations or voice performances. Browser autoplay, spatialization and speaker output are unverified.

## 6. Graphics and performance scope

Phase 9 reuses the existing Devgaon rain, wet materials, puddle/ripple, fog, lighting and post-processing systems. No new claim is made for true global illumination, volumetric light shafts, physically simulated volumetric fog, SSR, motion matching, production reflection probes or displacement-mapped creature skin. There are no measured FPS/CPU/GPU/memory results.

The FSM updates on the simulation tick; line-of-sight is sampled at approximately 0.14-second intervals, and local path planning is throttled to approximately 1.15 seconds with blocked-path retries. These are source-level intervals, not benchmark evidence.

## 7. Files changed

### New
- `src/gameplay/PlayerVitals.js`
- `src/story/DevgaonMonster.js`
- `src/story/HorrorEventDirector.js`
- `tests/phase9-monster-ai.test.js`
- `PHASE9_MONSTER_AI_REPORT.md`

### Modified
- `src/app/GameApplication.js`
- `src/audio/VillageSoundscape.js`
- `src/player/PlayerController.js`
- `src/story/MonsterBrain.js`
- `src/styles.css`
- `src/ui/HUDController.js`
- `src/world/VillageSliceWorld.js`
- `tests/village-chapter.test.js`
- `src/assets/asset-manifest.json`
- `scripts/check-project.js`
- `MASTER_SPECIFICATION.md`
- `DEVELOPMENT_STATUS.md`
- `DEVELOPMENT_ROADMAP.md`
- `ASSET_MANIFEST.md`
- `KNOWN_ISSUES.md`

## 8. Automated tests and source checks

Actual commands and results in this checkout:

| Command | Result | Scope |
|---|---|---|
| `node --test tests/phase9-monster-ai.test.js` | **PASS — 17/17** | Patrol/listening, vision/FOV/LOS/perception, hearing/source memory, hidden distractions, quiet movement, chase/search/recovery, attack wind-up/final validation, hiding, A* obstacle detour/collision, day/sunset inactivity, event timing/cooldown, vitals and save/restore. |
| `node --test tests/character-abilities.test.js tests/village-chapter.test.js` | **PASS — 12/12** | Targeted regressions for character sensory abilities and existing village chapter/monster interactions. |
| `node --test tests/*.test.js` | **PASS — 108/108, 0 failed, 0 skipped** | Combined Phase 0–8 and Phase 9 headless test suite. |
| `npm run check` | **PASS — 46 required files, 64 JavaScript syntax checks, all relative imports resolved, 29 manifest records** | JavaScript syntax, required-file presence, relative imports and manifest schema/unique IDs. |
| `npm run build` | **BLOCKED — exit 127, `sh: 1: vite: not found`** | No production bundle was produced; dependencies are absent. |
| `git diff --check` | **PASS** | Patch whitespace validation. |

These tests run in Node.js without launching the Three.js renderer. They are not evidence of browser gameplay.

## 9. Runtime and build verification

`npm run build` was attempted and failed with exit 127 (`sh: 1: vite: not found`), so no production bundle was produced. The Vite development server was not launched because its executable is absent. The project has no `node_modules` directory and no `package-lock.json`; previous npm diagnostics established DNS failures (`EAI_AGAIN` for multiple domains), outbound TCP refusal, no configured usable proxy and failed `npm ping`. No browser scene was launched, and no live monster encounter, WebGL shader compilation, audio output or browser save/reload was tested.

## 10. Known limitations / remaining work

1. Restore container DNS/HTTPS access or provide an approved offline dependency source; install the existing pinned Vite/Three.js versions without changing package versions without evidence.
2. Launch Vite and visually inspect the creature, animation poses, lighting/material response, hiding prompts and all horror event staging.
3. Play through Devgaon day/sunset/storm/night and verify encounter release timing and event pacing in the actual chapter.
4. Exercise line-of-sight against rendered walls/doors and tune perception in-game. Current ray tests depend on the existing registered `cameraBlockers` set and are not physical sound/vision simulation.
5. Test A* paths across real collision layouts, identify unregistered obstacles, stuck cases and any path-search spikes. Dynamic actor avoidance is not present.
6. Test attack damage, invulnerability, defeat/recovery, hiding fairness, and monster/vitals/horror-event save restoration through browser storage.
7. Unlock browser audio and check HRTF position/orientation, actual cue levels, autoplay and disposal in supported browsers.
8. Profile CPU/GPU/frame time and memory; no Phase 9 performance benchmark has been recorded.
9. Replace the prototype creature and generated audio with approved production art/performance only after the narrative/visual direction and rights are confirmed.

## 11. Acceptance decision

**Phase 9 source implementation is complete and all available headless checks pass. Phase 9 is not runtime-accepted.** The final acceptance criteria requiring a running browser game, verified rendered movement/animations/AI, actual audio, save/load encounter testing and production build remain open. Phases 10–13 are not started.
