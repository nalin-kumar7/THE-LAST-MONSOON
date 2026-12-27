# Phase 4 — Devgaon playable village slice report

**Date:** 2026-12-27  
**Status:** PARTIALLY IMPLEMENTED — 41/41 headless tests pass; full runtime/browser acceptance is blocked by unavailable npm dependencies and is not claimed.

## Deliverable

A compact vertical slice named **Devgaon — One Last Evening** is integrated into the existing THE LAST MONSOON project. The application bootstrap now constructs `VillageSliceWorld` instead of the former `TestWorld`. It is a contained chapter, not an expanded open world.

### Village layout and dressing

- Main laterite road aligned to the procedural terrain height field, with wheel ruts and verges.
- Five village houses using plaster/mud/brick material assignments, pitched clay-tile roof geometry, verandah steps and open-front basic interiors.
- Interior dressing: charpai, rope surface, trunk, brass pot, wall lamp and a dated photograph clue.
- Kamala's tea stall with stove, kettle and cutting-chai glasses; Raghu's samosa cart with kadai and samosa props.
- Banyan and sealed stone well with bell, bell rope and offering bowl.
- Hand pump, bicycle, clay pots, street lamps, bus-stop gate and ledger board.
- Tree trunks/canopies are grouped as instanced geometry; houses and props are generated procedurally. No third-party asset was added.

### Gameplay route

1. Speak to Kamala, Raghu and Shankar. Their dialogue advances in sequence; repeat visits to the two sellers grant one cutting chai and one samosa.
2. Explore the house photograph, bus ledger and bell-rope clues.
3. When sunset begins, head to the banyan well and search under its loose stone to find a brass anklet and a photograph showing the player at the well on 17 July 1998.
4. The sunset investigation interval transitions into supernatural rain and night. Sky/fog/lighting, shop and interior lamps, NPC routines, wetness, puddles/ripples, rain/splashes, wind, lightning and the procedural ambience change by chapter phase.
5. The figure rises from the well. It detects the player using vision cone + range + wall line-of-sight; running/sprinting can attract it through hearing. It chases the last known position, searches after losing contact and collides against registered house/stall blockers.
6. The tea-stall storeroom is a hiding point. Remaining hidden for seven seconds after an alert breaks pursuit. A distance-based search escape is also possible after a visual chase.
7. Once evidence is found and the monster encounter is escaped, return to the village bus stop and interact with the gate. The photograph carries the player's handwriting; the bus destination changes to `YOUR HOME`, with a second figure already seated.

### Default pacing

| Segment | Timer / condition |
|---|---|
| Daytime village | 540 seconds when all three NPCs have been spoken to; 600-second fallback |
| Sunset investigation | 240 seconds after the well evidence is discovered |
| Storm reveal | 22 seconds from storm start to night/monster release |
| Whole chapter | Target 15–20 minutes including dialogue, shopping, clue exploration, travel, pursuit and ending; NOT measured in a complete playthrough |

## Code changes

- Added `src/world/VillageSliceWorld.js` for environment geometry, materials, props, NPCs, evidence, hiding place, weather particles, puddles/ripples, monster render placeholder, phase routines and soundscape bridge.
- Added `src/story/VillageChapterDirector.js` for dialogue, purchases, investigation flags, timers, objectives, monster encounter gates and ending.
- Added `src/story/MonsterBrain.js` for monster visual/auditory perception, chase/search state, memory, catch/escape and `resolveMonsterMotion()` collision adapter.
- Added `src/audio/VillageSoundscape.js` for generated bird chirps, insects, wind, rain, night drone and thunder through Web Audio.
- Updated `src/app/GameApplication.js` to create Devgaon, wire the current Phase 2 controller/camera/collision/interaction systems, progress story and phase atmosphere, and freeze simulation when paused.
- Updated `src/ui/HUDController.js` and `src/styles.css` with village objective, phase banner, dialogue, interaction prompt and chapter ending UI.
- Updated `src/core/SceneFlow.js` for a named `village-chapter` scene while retaining test-world compatibility.
- Updated `MASTER_SPECIFICATION.md`, `ASSET_MANIFEST.md`, `DEVELOPMENT_ROADMAP.md`, `KNOWN_ISSUES.md` and `DEVELOPMENT_STATUS.md`.

## Automated verification

| Check | Result |
|---|---|
| `npm test` | PASS — 41 tests, 0 failed |
| `npm run check` | PASS — 28 required files; 41 JavaScript syntax checks; all relative imports resolved; 11 asset manifest records |
| `git diff --check` | PASS — no whitespace errors |
| `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --loglevel=error` | BLOCKED — `npm error code EAI_AGAIN`, `getaddrinfo`, request to `https://registry.npmjs.org/three` |
| `npm run dev -- --host 127.0.0.1` | BLOCKED, exit 127 — `sh: 1: vite: not found` |
| `npm run build` | BLOCKED, exit 127 — `sh: 1: vite: not found` |
| Browser/WebGL playthrough | NOT TESTED — no installed Vite/Three.js runtime; previous managed browser refused local navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR` |
| Actual 15–20 minute playtime | NOT TESTED — no complete human playthrough |

The 41 tests cover the prior core/player/collision/camera/interaction/material/quality logic plus chapter progression, three-NPC dialogue gating, purchase state, optional evidence, monster vision cone, line-of-sight, hearing, hiding escape, monster collision resolver and chapter ending guards. They do not instantiate Three.js meshes or prove that the browser scene visually works.

## Known limitations

- Village meshes, NPCs and the monster are procedural greybox stand-ins. No final art, licensed creator characters, facial rig, lip sync, mocap, authored audio recordings or regional cultural review.
- NPC day activity is a small waypoint loop; sunset home routines are direct targets, not full navmesh schedules. The monster uses a collision-aware pursuit motor but has no Recast navmesh/pathfinding and can stall in complex geometry.
- Registered house walls, stall counters and storeroom boundaries are collidable. Not every small prop/tree/fence has a collider. No dynamic rigid bodies.
- Weather is stylized rain/splash points, ring ripples, wet shader response and exponential fog; water is not physically simulated.
- Story content (Devgaon, Kamala, Raghu, Shankar, 1998 disappearance and bus ending) is provisional slice content, not final global canon. The eight creator identities remain unresolved.
- Phases 1, 2 and 3 remain open because their earlier Vite/Three.js build and browser acceptance gates have not been closed. Phase 4 does not retroactively accept them.

## Windows run and manual acceptance procedure

Use Node.js >=20.19 and a working npm registry. From the project root:

```powershell
node --version
npm install
npm test
npm run check
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173/`. Click the canvas to capture the mouse, and click **ENABLE AUDIO** once.

Controls: WASD/arrows move; Shift runs; Shift+Alt sprints; C/Ctrl crouches; Space jumps; mouse orbits; E interacts; Escape pauses/resumes; F3 shows diagnostics; R resets position.

Perform the gameplay route above. Confirm all NPCs can be approached and talked to; repeat stall interactions purchase once; the family photo/bell rope/bus ledger prompts work; collision prevents passing through house/stall walls; pause freezes all simulation; phase changes adjust sky/fog/light/rain/audio; monster sees only within facing/range/LOS or hears running; storeroom hiding can break pursuit; caught/respawn works; evidence + escape unlocks the gate ending. Time the complete route and capture browser console output and F3 diagnostics. Then run:

```powershell
npm run build
npm run preview
```

**Phase 4 is open. No Phase 5 work has started.**
