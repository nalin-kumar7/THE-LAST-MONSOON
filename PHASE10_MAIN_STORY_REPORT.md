# PHASE 10 — Main Story and Cinematic Experience

**Project:** THE LAST MONSOON  
**Branch:** `full-game-development`  
**Baseline refs:** `phase-0-7-baseline` and `phase-0-7-checkpoint`  
**Implementation status:** Source implemented; runtime acceptance pending  
**Date:** 2026-12-27

## 1. Main story and missions

Implemented the owner-directed eight-mission Devgaon campaign in `src/story/MainCampaignDirector.js`:

1. Return to Devgaon
2. The Quiet Village
3. After Sunset
4. The First Disappearance
5. The Forgotten Path
6. Beneath the Temple
7. The Truth of 46 Nights
8. The 47th Night

Objectives are driven by actual application/world events rather than decorative mission names: opening completion, warning-note evidence, authored NPC conversations, sunset/night transitions, supernatural events, well evidence, Rain-Bound reveal/escape, forbidden-forest marker, temple region and underground layer, temple inscription, the 46-entry register, unfinished 47th entry, Meera dialogue, final encounter start/escape and bus-stop completion.

Campaign state and played-cinematic IDs serialize inside the existing gameplay save state. Existing inventory, notebook, mission, chapter, player position, resident economy/memory, player vitals and monster encounter state remain integrated. No parallel save system was created.

The campaign records the owner-supplied chronology (46 previous supernatural nights and the approaching 47th). It deliberately does not explain the ultimate origin of the rain; that remains unapproved story canon.

## 2. Opening cinematic

`src/story/CinematicDirector.js` controls the camera and subtitles. `src/story/CinematicSequences.js` contains dependency-free authored shot data so timing and caption requirements can be tested without loading Three.js.

Opening duration is **110 seconds**:
- 5-second black screen/rain hold.
- Aerial Devgaon, village, fields and ancient temple views.
- Mysterious temple bell and unidentified silhouette.
- Animated procedural auto-rickshaw approach, generic driver and refusal dialogue.
- Selected-protagonist Hindi/English line.
- `GHAR MAT AANA` warning-note reveal.
- Ancestral mansion silhouette.
- `THE LAST MONSOON` title and “Some secrets should remain buried.” tagline.

The warning-note notebook evidence and `opening-complete` progression are applied even when the cinematic is skipped. Character selection includes a replay-opening action.

## 3. Other story cinematics

Seven camera-rail sequences are registered:
- Opening
- First supernatural incident
- First monster reveal
- Temple discovery
- Meera revelation
- Final confrontation
- Ending

Shot records contain start/end camera positions, start/end look targets, timed speaker labels, Hindi and English subtitle strings, and optional world set-piece actions. Smooth interpolation is used within shots; authored transitions between shots are camera cuts. The first monster reveal explicitly initializes and reveals The Rain-Bound before the cinematic starts. The ending switches the world to its ending/dawn state and stops rain before the ending sequence.

## 4. Playable character and NPC integration

All eight selected roster IDs receive distinct authored bilingual opening lines:
Carry, Techno, Fleet, Mytho, BBS, Ajju Bhai, Live Insaan and Smarty. The same campaign is used for every survivor. Existing temporary generic prototype models and their abilities remain in use; no creator likeness or voice clone was added.

Story-gated bilingual lines are added for Raghunath, Mohan, Bhola, Pappu, Sita, Shankar, Gopal, Kamla, Chhotu and Meera. Existing Ramesh authored village dialogue remains available. Meera's cinematic/dialogue is gated behind the underground 46-night register. The NPC dialogue does not disclose an unapproved final supernatural explanation.

## 5. Temple and final encounter

The existing connected Devgaon temple complex/underground network is reused. Evidence interactions include the forest marker, temple inscription, underground 46-night register and unfinished 47th entry. The clue text preserves the link between 46 recorded nights and the approaching 47th without asserting a cause.

The final sealed-well interaction is available during storm/night only when mission eight is active. It starts the existing Rain-Bound FSM. The player must be genuinely detected/heard and then escape the pursuit; the bus-stop gate checks the final campaign escape event as well as the existing chapter evidence/monster conditions. The ending presents the known photograph inscription and `YOUR HOME` destination board, not an invented origin reveal.

## 6. Day/night and presentation integration

The campaign reuses existing village NPC schedules, region streaming, time-of-day lighting, rain/wet surfaces, fog, lightning, storm audio, horror-event triggers, Rain-Bound AI and generated spatial Web Audio cues. The finale transitions to a dawn-like ending state on the same world map. No separate night map is introduced.

No new claims are made for full real-time global illumination, true volumetric lighting, SSR or motion blur. Existing post-processing/weather prototypes are reused. Dialogue is authored text with bilingual subtitles; recorded voice performances and a commissioned score were not supplied.

## 7. Files created and modified

**Created**
- `src/story/MainCampaignDirector.js`
- `src/story/CinematicDirector.js`
- `src/story/CinematicSequences.js`
- `tests/phase10-campaign.test.js`
- `tests/phase10-cinematics.test.js`
- `PHASE10_MAIN_STORY_REPORT.md`

**Modified**
- `src/app/GameApplication.js`
- `src/world/VillageSliceWorld.js`
- `src/world/DevgaonWorldExpansion.js`
- `src/ui/HUDController.js`
- `src/ui/CharacterSelectionController.js`
- `src/styles.css`
- `src/assets/asset-manifest.json`
- `scripts/check-project.js`
- `MASTER_SPECIFICATION.md`
- `DEVELOPMENT_STATUS.md`
- `DEVELOPMENT_ROADMAP.md`
- `ASSET_MANIFEST.md`
- `KNOWN_ISSUES.md`

## 8. Automated tests and checks actually run

| Command | Actual result |
|---|---|
| `node --test tests/phase10-campaign.test.js tests/phase10-cinematics.test.js` | **PASS — 15/15** |
| `node --test tests/*.test.js` | **PASS — 123/123; 0 failed; 0 skipped** |
| `npm run check` | **PASS — 52 required files, 69 JavaScript syntax checks, all relative imports resolved, 33 asset manifest records**. |
| `git diff --check` | **PASS** after the final documentation whitespace correction. |
| `npm run build` | **FAIL — exit 127, `sh: 1: vite: not found`; Vite dependencies are unavailable in this environment.** |

These are headless Node tests and static/source checks. They do not execute Three.js scene rendering, browser input or a complete campaign playthrough.

## 9. Known issues and runtime verification pending

- Vite and Three.js cannot currently be loaded in this development container. Prior diagnostics found `EAI_AGAIN` resolving `registry.npmjs.org`, refused outbound TCP connections and no usable proxy. No `node_modules` or lockfile is available.
- Vite development server, browser/WebGL rendering and production build have not been verified. Actual camera framing, cinematic continuity, terrain streaming, the auto-rickshaw/driver staging, subtitle legibility, skip/replay controls, NPC schedule timing, save/reload, final chase and bus-stop ending remain untested in a running game.
- The auto-rickshaw, driver and silhouettes are procedural greybox set-pieces. The character rigs do not have authored cinematic facial animation or performance capture.
- English/Hindi subtitles are authored and timed by shot, but no recorded NPC/player dialogue or synchronized voice tracks were supplied. Current ambience and creature cues are generated Web Audio prototypes; no commissioned score is integrated.
- Ending credits are a short in-game end-card rather than a full production credit roll.
- The 60-minute target is a pacing guideline and has not been measured by a human end-to-end playthrough. No artificial countdown is used.
- Child cricket activities and moving civilian traffic were not newly built in this phase; existing NPC schedules, shops and world props are reused.
- The final supernatural origin and detailed rules remain TBD by design.

## 10. Acceptance decision

**Phase 10 is source-implemented but NOT runtime-accepted.** The 15 targeted tests and 123-test full headless suite pass. Browser campaign traversal, cinematic presentation, full save/load, actual final encounter and a successful production build remain necessary before acceptance. Phase 11 has not started. The Phase 0–7 baseline branch and checkpoint tag are not modified by this implementation.
