# Phase 11 — Side Quests, Hidden Discoveries and Multiple Endings

**Project:** THE LAST MONSOON  
**Development branch:** `full-game-development`  
**Implementation status:** Source implementation complete; runtime acceptance pending.  
**Baseline policy:** `phase-0-7-baseline` and `phase-0-7-checkpoint` were not modified.

## 1. Implemented side quests

Eight optional quest chains are defined in `src/story/Phase11Director.js` and connected to existing interaction, NPC, notebook, inventory, rupee and save systems.

| Quest | Discovery/start | Gameplay path | Conclusion/reward |
|---|---|---|---|
| Ramesh's Last Samosa | Talk to Ramesh | Follow the cart trace, recover the sealed parcel, report back | Ramesh changes the delivery routine; ₹35, sealed parcel and supplier note |
| The Missing Child | Talk to Sita and the worried family proxy | Family account, footprints, dry pump shelter, report back | Child is found safe and reunited; ₹50, child drawing and notebook evidence |
| The Abandoned Auto | Talk to Bhola | Search the old auto, follow route slip, return at night for the passenger voice, report back | Bhola changes his night route; ₹60, auto key and passenger ticket |
| The Forgotten Well | Talk to Shankar or Raghunath Kaka | Hear folklore, inspect offerings, read inscription, report back | Local history is restored; ₹30, keepsake token and inscription evidence |
| The Silent School | Talk to Sita | Read register, compare old class list, report back | Missing names are preserved in the record; ₹50, register copy and evidence |
| The Midnight Photograph | Existing `family-photo` notebook clue | Visit the mansion photograph location and inspect second exposure | Photograph evidence is preserved; ₹40, photograph item and notebook clue |
| The Farmer's Warning | Talk to Gopal Kaka | Inspect field prints by day, return after sunset, report back | Gopal marks a safer field boundary; ₹55, field charm and voice clue |
| The Old Radio | Discover the radio in the abandoned mansion | Find battery, tune marked frequency, listen to full transmission | A related date/route is recorded; ₹70, frequency card and audio-log clue |

Every quest has ordered objective event IDs, status, completion, optional cinematic data and versioned progress persistence. None gates the Phase 10 main campaign. The ending selector considers only four core evidence quests; it does not require every optional side activity.

## 2. Hidden locations and world content

Added discoverable interactables and map records for the residential footprint trail, dry pump shelter, delivery cache, forest auto bend, forgotten-well offering stone, school class list, mansion darkroom, field-edge watchpoint, radio-frequency note, ancient Mahadev Temple shrine court, riverside steps and hidden hill overlook.

The world map shows a discovery marker only after the corresponding location is recorded. On save restoration, one-shot quest evidence remains collected, the rescued child proxy appears only after the shelter objective, and discovered landmark props remain visible while their discovery interactions stay disabled.

The Mahadev shrine court has a weathered Nandi representation, small lamp props and respectful authored context that identifies the temple as a place maintained by villagers. Lord Shiva, Nandi and Hindu worship are not represented as the evil force. The supernatural origin of the rain remains unresolved.

## 3. NPC and character integration

Existing NPCs are reused. Ramesh, Sita, Bhola, Shankar, Gopal, Mohan, Kamla and Chhotu have authored post-quest dialogue where relevant; Raghunath can introduce the old-well story. Dialogue is authored in Hindi and English, and selected protagonist state remains shared across all side stories. The missing-child family interaction uses simple procedural adult proxies rather than an additional full resident simulation.

## 4. Rewards and endings

Quest rewards call the existing village rupee economy, add registered item IDs to `InventorySystem`, and append authored clues to `InvestigationNotebook`. All eight reward item identifiers are verified against the current inventory catalogue.

Endings are selected after the Phase 10 main campaign completes:

- **THE FORGOTTEN:** fewer than two completed core quests.
- **THE TRUTH:** at least two completed core quests from Forgotten Well, Silent School, Midnight Photograph and Old Radio.
- **THE COMPLETE REVELATION:** all four core quests are complete.

The three ending flags, selected ending, quest objective indexes, event history and discovered locations are serialized into the existing per-character gameplay save. The ending panel offers replay of completed ending camera rails. All variants retain Phase 10's bus-stop photograph message and `YOUR HOME` destination-board payoff. Ending text preserves the unanswered rain-origin question and adds no unapproved canon.

## 5. Cinematics and presentation

Added two short shared side-story rails (`sidequest-discovery`, `sidequest-resolution`) and three unique ending rails (`ending-forgotten`, `ending-truth`, `ending-revelation`). These reuse `CinematicDirector`, the existing bilingual subtitle HUD and current camera-rail data. They are short reusable sequences rather than eight bespoke cinematics.

Existing PBR fallback materials, weather, fog, wet surfaces, rain, audio cues, environment and lighting are reused. Phase 11 does not add or claim true global illumination, physically volumetric fog/light shafts, SSR, newly recorded dialogue, licensed music or production audio. New side-quest props are simple procedural prototype geometry (family/child proxies, parcel, footprints, register/photo records, auto, radio, shrine, river and overlook props), not final authored assets.

## 6. Files created or modified

**New:**
- `src/story/Phase11Director.js`
- `tests/phase11-sidequests.test.js`
- `PHASE11_SIDEQUESTS_REPORT.md`

**Modified:**
- `src/app/GameApplication.js`
- `src/gameplay/InventorySystem.js`
- `src/story/CinematicDirector.js`
- `src/story/CinematicSequences.js`
- `src/story/MainCampaignDirector.js`
- `src/ui/HUDController.js`
- `src/world/VillagePopulation.js`
- `src/world/VillageSliceWorld.js`
- `tests/phase10-cinematics.test.js`
- `scripts/check-project.js`
- `src/assets/asset-manifest.json`
- `MASTER_SPECIFICATION.md`
- `DEVELOPMENT_STATUS.md`
- `DEVELOPMENT_ROADMAP.md`
- `ASSET_MANIFEST.md`
- `KNOWN_ISSUES.md`

## 7. Automated checks actually run

| Command | Result |
|---|---|
| `node --test tests/phase11-sidequests.test.js` | **PASS — 15/15** |
| `node --test tests/*.test.js` | **PASS — 138/138; 0 failed, 0 skipped** |
| `npm run check` | **PASS — 55 required files, 71 JavaScript syntax checks, all relative imports resolved, 37 asset manifest records** |
| `git diff --check` | **PASS** |

These are offline Node.js tests and source-integrity checks. They do not certify live gameplay, browser rendering or the complete save/load flow in the game runtime.

## 8. Runtime status, known bugs and unfinished work

- Vite/Three.js are not installed in this environment; prior network diagnosis found DNS `EAI_AGAIN` for `registry.npmjs.org`, refused outbound connections and no usable proxy. No repeated npm install attempts were made.
- Vite development server, browser/WebGL rendering, physical interaction at all side-quest locations, all eight complete quest playthroughs, NPC subtitles in the browser, map-marker visibility, quest reward HUD, ending chain and browser save/reload remain unverified.
- The missing-child family and child are simple procedural proxies, not final skinned characters. Other props are greybox geometry and require visual review and art replacement.
- Only two reusable side-quest camera rails are used for all eight stories; ending variants each have their own short rail. Actual framing, terrain streaming, subtitles and camera handoff are unverified.
- The old radio is a simple power/tuning interaction. There is no advanced radio simulation, waveform display or recorded broadcast audio.
- The family interaction is a small scripted interaction with procedural figures, not a fully scheduled family added to the population simulation.
- No CPU/GPU/frame-time/memory benchmark was available; visual quality and performance impact have not been measured.
- `npm run build` was attempted: `sh: 1: vite: not found`, exit code 127; `node_modules/.bin/vite` is absent. The production build remains blocked pending the environment's DNS/outbound HTTPS restoration.

## 9. Git and acceptance status

Implementation is committed separately on `full-game-development`. The protected Phase 0–7 branch and tag remain at their existing checkpoint commit. The commit hash, baseline tree check and clean working-tree status are recorded in the final delivery summary.

**Acceptance decision: Phase 11 is source-implemented and headless-tested, but not runtime-accepted.** The browser/gameplay and production build gates remain mandatory during final integration when dependencies and a usable browser runtime are available. Phase 12 has not started.
