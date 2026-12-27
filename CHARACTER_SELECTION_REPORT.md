# Phase 5 — Eight-character selection system report

**Current decision: NOT DONE / PARTIALLY IMPLEMENTED.** The requested source-level system is integrated, and the headless checks pass. Runtime/browser acceptance and final authorized creator models are still outstanding.

## Final playable roster

Exactly eight slots are present, in the specified order, with no additional playable entries:

1. Carry — Pressure Break
2. Techno — Technical Instinct
3. Fleet — Route Sense
4. Mytho — Lucky Find
5. BBS — Quiet Movement
6. Ajju Bhai — Steady Focus
7. Live Insaan — Social Connection
8. Smarty — Sharp Observation

## Implemented in the existing repository

- The application now opens into a character archive/menu before the existing Devgaon chapter.
- Eight selectable UI slots show each character's information, ability, strengths and weaknesses.
- A Three.js full-body preview supports automatic idle presentation, a short introduction transition, pointer-drag rotation, left/right rotation controls, wheel zoom and a zoom slider.
- Each slot has a distinct original generic procedural prototype, with profile-driven proportions, clothing colours, hair silhouettes and accessories. The preview is labelled as a temporary prototype.
- The playable model is replaced in the existing Devgaon world when the player confirms a survivor. The selected character's animation driver and ability system are then attached to the current player controller.
- Eight ability effects are source-wired with cooldowns, feedback, limited durations and gameplay trade-offs. Q activates the selected character's ability.
- Three independent browser-local campaign slots persist the selected survivor and per-character level, XP, ability-use and chapter-completion progression.
- Input state is cleared as the game enters the village so menu input does not leak into the first gameplay frame.
- `CharacterModelLoader` retains the route for approved GLB skeletons, animation clips, interaction clips and supported facial morph-target aliases.

## Ability tuning in this build

| Character | Ability | Effect | Active / cooldown |
|---|---|---|---:|
| Carry | Pressure Break | 1.38× movement speed | 4.5 s / 26 s |
| Techno | Technical Instinct | 1.42× interaction reach and nearby object pings | 8 s / 30 s |
| Fleet | Route Sense | Objective bearing and distance in the HUD | 12 s / 24 s |
| Mytho | Lucky Find | Marks the nearest currently available clue | 7 s / 28 s |
| BBS | Quiet Movement | Reduces the monster's movement-noise signal to 0.08× | 8 s / 32 s |
| Ajju Bhai | Steady Focus | Reduces monster visual/hearing range to 0.58× | 7 s / 34 s |
| Live Insaan | Social Connection | 1.8× NPC conversation reach | 12 s / 30 s |
| Smarty | Sharp Observation | Marks available inspectables; 1.55× range and wider facing tolerance | 8 s / 32 s |

These are initial gameplay tuning values, not balance-tested final values. Cooldowns begin on activation. Effects end at the end of their active window; ability activation is recorded in the selected save slot.

## Verification performed

- `node --test tests/*.test.js`: **PASS — 51 tests, 0 failures**.
- `npm run check`: **PASS — 32 required files, 46 JavaScript syntax checks, all relative imports resolved, 12 asset manifest records.**
- `git diff --check`: **PASS** after the report and integration clean-up.

## Acceptance blockers / not verified

1. `npm install` cannot reach `registry.npmjs.org` in this environment and fails with DNS `EAI_AGAIN`. Vite is therefore not installed; `npm run dev -- --host 127.0.0.1` and `npm run build` both fail with `vite: not found` (exit 127).
2. The browser UI, preview WebGL renderer/context, real pointer/zoom/selection interaction, selected-model replacement and menu-to-Devgaon entry have not been run in a browser. Source checks and scene-state unit tests are not a substitute for that acceptance test.
3. Final approved creator likeness models, face assets, wardrobe/material references and authored animation sets were not supplied. All eight slots therefore remain clearly labelled generic prototype models (`authorization: temporary-prototype`, `modelAsset: null`). No creator photographs were scraped and no private voices were imitated.
4. Ability values pass source/logic checks but have not received a complete human gameplay balance playtest.
5. Three save slots currently use browser `localStorage`; cloud sync and backup are not implemented.

## Acceptance matrix

| Acceptance criterion | Result |
|---|---|
| Exactly eight specified roster slots, no extras | **PASS — roster contract test** |
| Each slot has distinct temporary prototype source | **IMPLEMENTED — browser appearance not visually verified** |
| Selection UI, full-body 3D preview, rotate and zoom | **IMPLEMENTED — browser/WebGL not verified** |
| Character information, abilities, strengths and weaknesses | **IMPLEMENTED — source** |
| Ability effects, feedback and limitations | **IMPLEMENTED — headless logic coverage; full balance test pending** |
| Selected character model/animation/ability attached to the existing world | **IMPLEMENTED — browser play-through not verified** |
| Separate save slots and progression | **PASS — persistence/isolation unit tests** |
| Player can confirm a character and enter Devgaon | **SOURCE-INTEGRATED — end-to-end browser acceptance pending** |
| Final approved real-creator likeness models | **BLOCKED — approved files/permissions not supplied** |

**Phase 5 is not accepted as complete.** It should be marked done only after dependencies install, the browser build runs, all eight choices are visually and functionally tested through entry into Devgaon, and any final creator likeness assets are supplied and authorized (or the acceptance scope explicitly allows the temporary prototypes).
