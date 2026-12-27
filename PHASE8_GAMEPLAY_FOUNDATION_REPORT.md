# Phase 8 — Basic Gameplay and Investigation Foundation

**Date:** 2026-12-27  
**Development branch:** `full-game-development`  
**Phase 0–7 baseline:** `phase-0-7-baseline` and `phase-0-7-checkpoint` at `e48321ba2966944af8d1f7af8e4fa627116705f8`  
**Status:** **SOURCE IMPLEMENTED / PARTIALLY COMPLETE — NOT ACCEPTED**

## 1. Scope delivered in source

Phase 8 builds on the existing Phase 2 interaction registry, Phase 4 Devgaon chapter and Phase 7 village economy. It does not create a duplicate chapter director or a new currency source.

### Object interaction

- Retained the existing contextual interaction focus, proximity/facing checks and E prompt.
- Added open/close interactions to the existing house doors. Opening removes the dynamic door collider; closing restores it. Closing is refused while the player is near the doorway.
- Added a readable, collectable sealed letter in the first house interior.
- Added an oil-lantern pickup near the bus stop. The lantern can be toggled from the inventory and attaches a small point light to the active player model.
- Reused existing Devgaon interactables for the family photograph, well evidence/brass anklet, bell rope and bus ledger.

### Inventory

- Added `InventorySystem` with item names, descriptions, categories, quantities, validation, remove/use behaviour and versioned snapshots.
- Mirrors purchased shop items from the Phase 7 population economy while retaining non-shop story items.
- The oil lantern is currently the one supported usable item. Other trade/food/evidence items are stored and described but have no consumable or crafting loop.

### Investigation notebook

- Added unique evidence entries with ID, title, description, type, source and optional image reference.
- Prevents duplicate discoveries and filters malformed entries during versioned restore.
- Notebook image rendering is supported only when an actual image asset/reference is present. No scanned letter/photo assets were supplied or fabricated.

### Mission system

- Added the `The Village Remembers` mission with required and optional Devgaon objectives.
- Objective completion is derived from the existing `VillageChapterDirector` flags; the mission tracker does not replace chapter progression.
- A one-time 100 XP milestone is awarded when the required chapter objectives complete.

### UI and save/load

- Added BAG, NOTEBOOK and OBJECTIVES panel access through the HUD and keyboard shortcuts I, J and Tab.
- Added item-use controls, contextual interaction prompts and pause-menu SAVE GAME / LOAD SAVE controls.
- Opening an inventory/notebook/objectives panel freezes gameplay simulation and releases pointer lock.
- Added versioned gameplay state to the existing per-character save slots. Inventory, notebook, mission state, chapter snapshot, player transform and existing village population/economy state are kept together.
- Autosaves every 25 seconds during play; interactions and item use also request a save. Failed storage writes return failure feedback rather than claiming success.
- Selecting a slot restores the saved player transform when valid. Manual load uses the same transform validation, snaps to at least the sampled ground height and clears residual player velocity.

## 2. Files changed

### Gameplay/runtime source

- `src/gameplay/InventorySystem.js` — new
- `src/gameplay/InvestigationNotebook.js` — new
- `src/gameplay/MissionSystem.js` — new
- `src/gameplay/PlayerSaveTransform.js` — new, validates saved positions and resolves safe ground height
- `src/app/GameApplication.js`
- `src/characters/CharacterSaveManager.js`
- `src/story/VillageChapterDirector.js`
- `src/ui/HUDController.js`
- `src/world/VillageSliceWorld.js`
- `src/styles.css`

### Tests, project checks and documentation

- `tests/phase8-gameplay.test.js` — new (now includes saved player transform validation)
- `scripts/check-project.js`
- `src/assets/asset-manifest.json`
- `MASTER_SPECIFICATION.md`
- `DEVELOPMENT_ROADMAP.md`
- `DEVELOPMENT_STATUS.md`
- `KNOWN_ISSUES.md`
- `ASSET_MANIFEST.md`
- `README.md`
- `PHASE8_GAMEPLAY_FOUNDATION_REPORT.md` — this report
- `BASELINE_PRESERVATION_REPORT.md` — Git checkpoint and recovery-reference record

No Phase 0–7 source files were removed. The pre-existing baseline branch/tag are not modified by Phase 8 commits.

## 3. Automated verification actually run

| Command | Actual result | Notes |
|---|---|---|
| `node --test tests/*.test.js` | **PASS — 91 tests, 0 failed, 0 skipped** | 81 inherited tests plus ten Phase 8 tests. Runs in Node's headless test runner. |
| `npm run check` | **PASS — 41 required files, 60 JavaScript syntax checks, all relative imports resolved, 25 asset records** | Structural/syntax/import/manifest checks; not a Vite bundle or browser run. |
| `npm run build` | **BLOCKED — exit 127, `sh: 1: vite: not found`** | No production artifact produced. |
| `npm run dev -- --host 127.0.0.1` | **BLOCKED — exit 127, `sh: 1: vite: not found`** | Vite development server did not start. |
| `git diff --check` | **PASS — exit 0** | No whitespace errors. |

## 4. Runtime tests not performed

No Vite server was running, so there is no actual browser evidence for:

- approaching and opening/closing a house door;
- picking up the lantern or sealed letter in the 3D scene;
- reading a letter and seeing the notebook update;
- observing the photo/anklet/bell-rope/ledger entries in the notebook panel;
- mission objective notifications appearing at the correct time;
- shop price/rupee/inventory updates in the real HUD;
- saving, refreshing/reloading the page and observing browser `localStorage` restoration;
- checking all three save slots, invalid-save UI feedback, pointer-lock release and pause/resume behaviour;
- visual layout, responsive behaviour, keyboard focus or screen-reader accessibility.

The environment has previously returned `EAI_AGAIN` for `registry.npmjs.org`; direct outbound HTTPS is blocked, and no approved proxy/offline package source is configured. `node_modules` is absent. The package versions were not changed, and no package files were deleted.

## 5. Known issues and remaining acceptance work

1. Restore DNS/HTTPS or supply an approved offline package source, then install the exact versions from `package.json` and generate a lockfile only through normal npm installation.
2. Launch Vite and run the browser test sequence listed above; collect screenshots, browser console output and save/reload observations as evidence.
3. Verify door swing/collider behaviour and doorway safety against the actual player/camera.
4. Verify the HUD's BAG count, notebook entries, objective notifications, rupee balance, save status and modal interactions.
5. Verify persistence across browser reload and between all three character save slots.
6. Test malformed/missing save records against actual browser storage; consider schema migration only when a future version requires it.
7. Supply authored evidence images if the notebook should display real photograph/document scans.
8. Expand item-use rules only when the chapter design specifies a required item puzzle; do not invent consumable systems.

## 6. Acceptance decision

**Phase 8 is not accepted.** Source modules and UI wiring are implemented and 91 headless tests pass. However, the Vite server cannot launch, the production build cannot run, and no actual browser gameplay test has been performed. This is an explicit validation blocker, not a claim of fully playable runtime functionality.

Phases 9–13 are currently unspecified in the available owner brief and master specification. They remain **TBD / NOT STARTED** until their requirements are supplied. Final integration and Windows delivery must wait until those phases are defined, implemented and validated.
