# Phase 7 — Living Devgaon Population Report

**Status: SOURCE IMPLEMENTED / PARTIALLY COMPLETE — NOT ACCEPTED**

## Population roster

| Resident | Occupation | Home / workplace | Shop |
|---|---|---|---|
| Raghunath Kaka | Village elder | Village centre | — |
| Mohan | Tea shop owner | Village centre | Cutting chai — ₹15 |
| Ramesh | Samosa seller | Village centre | Samosa — ₹20 |
| Bhola | Auto driver | Village centre | — |
| Pappu | Chai stall owner | Village centre | Jaggery chai — ₹12 |
| Sita | Teacher | Residential outskirts / school | — |
| Shankar | Temple caretaker | Village centre / temple | — |
| Meera | Returning resident / archivist | Ancestral mansion | — |
| Gopal Kaka | Rice farmer | Rice fields | — |
| Kamla | Vegetable seller | Village market | Vegetable bundle — ₹25 |
| Chhotu | Barber | Village centre | Grooming kit — ₹30 |
| Lata | Weaver | Village centre | — |
| Munna | Schoolboy | Residential outskirts / school | — |
| Bansi | Field hand | Rice fields | — |
| Ravi | Bus conductor | Village centre | — |

The eleven named identities are fixed. Four ordinary residents provide background population density.

## Systems implemented

- Data-driven resident profiles with unique IDs, occupations, personality traits, distinct prototype appearance palettes/accessories, home/work points, relationship notes and knowledge flags.
- Phase-based daily routines: day work, sunset returns and night home/avoidance. School staff and children return home in the evening; farmers work in the fields during the day; shopkeepers return home after closing.
- Population movement updates from authored home/work targets. Long transitions can request route waypoints from `DevgaonNavigation`; local movements use direct interpolation. This is not a full navmesh or crowd simulation.
- Per-resident visit count, trust, suspicion, bounded memory of meaningful conversation/purchase events and current AI state.
- Seven deterministic authored dialogue categories in English and Hindi: greetings, ordinary conversation, jokes, gossip, directions, investigation and story. Press **L** to switch language; press **E** near an NPC to talk.
- Selected-protagonist reactions for all eight canonical character IDs.
- Local economy with ₹100 starting balance, finite shop stock, rupee deductions, inventory counts, and safe handling of closed shops, sold-out items, insufficient funds and non-shopkeepers. Interact with a shopkeeper once to talk and again to buy the shop's default item.
- Existing Phase 4 story conversation IDs and chapter progression flags remain connected. Purchases of chai and samosas are also reflected in the chapter inventory.
- HUD rupee balance and inventory-count display, with item names exposed in the inventory tooltip.

## Latest verification and acceptance decision — 2026-12-27

### Source changes after the initial Phase 7 report

- `CharacterSaveManager` persists a versioned village snapshot in each independent character save slot.
- The saved snapshot includes rupees, inventory, shop stock, current phase/language/time, resident trust/suspicion, visits, knowledge, relationships, bounded memories, dialogue topic progression and resident position/targets.
- Conversations, purchases, phase/language changes and 15-second simulation checkpoints trigger save writes. Storage failures are surfaced as failed saves.
- `NpcObstacleNavigation` adds bounded local A* planning against registered static AABB colliders, with capsule-clearance checks. Long-distance movement continues to use the Devgaon region route graph.

### Automated checks (actual results)

- `node --test tests/*.test.js`: **81 passed, 0 failed, 0 skipped**. This includes all 74 tests in the initial Phase 7 handoff plus seven new persistence/pathing/storage regressions.
- `npm run check`: **PASS — 35 required files, 55 JavaScript syntax checks, all relative imports resolved, 20 asset manifest records**.
- New tests verify save-slot isolation, village economy and resident-state restoration, bounded-memory/known-item sanitization, storage-write failure reporting, A* detouring around a synthetic wall and NPC capsule movement reaching a target without overlapping that wall.

### Dependency failure investigation (actual environment evidence)

- `npm config get registry`: `https://registry.npmjs.org/`.
- `npm cache verify`: 0 content bytes and 0 index entries.
- `getent hosts registry.npmjs.org`: no address returned.
- `curl -I https://registry.npmjs.org/vite`: `curl: (6) Could not resolve host: registry.npmjs.org`.
- `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=8000`: `npm error code EAI_AGAIN`, resolving `registry.npmjs.org`.
- Direct external DNS/HTTPS probes were refused; `HTTP_PROXY`, `HTTPS_PROXY` and `ALL_PROXY` are empty. There is no approved offline dependency cache. Changing npm's registry URL would not solve the lack of outbound network, so no ineffective mirror was configured.

### Runtime attempts (actual results)

- `npm run dev -- --host 127.0.0.1`: **exit 127**, `sh: 1: vite: not found`.
- `npm run build`: **exit 127**, `sh: 1: vite: not found`.
- Playwright with `/usr/bin/chromium` attempted to open a local HTTP page and received `net::ERR_BLOCKED_BY_ADMINISTRATOR` for `http://127.0.0.1:4173/`.
- Because the Vite dev server could not start and browser navigation is policy-blocked, no NPC conversations, 3D interaction, HUD transactions, live resident schedules or browser `localStorage` reload test were executed. No production build was created.

### Acceptance matrix

| Requirement | Result | Evidence |
|---|---|---|
| npm dependencies installed | **Blocked** | DNS `EAI_AGAIN`, no direct egress, empty npm cache. |
| Vite development server launched | **Not launched** | `vite: not found`, exit 127. |
| NPC conversations tested in browser | **Not tested** | Browser navigation blocked; only unit tests cover authored conversations. |
| NPC relationship/memory persistence | **Implemented / headless-tested** | Save-and-restore tests cover trust, visits, knowledge, relationships and memory; browser `localStorage` test pending. |
| Full in-game day/night observation | **Not tested** | Phase/schedule unit tests pass; no real-time game run. |
| Shop purchase and HUD verification | **Logic-tested / HUD not tested** | Unit tests cover rupee deduction, stock and inventory; browser HUD not observed. |
| Obstacle-aware NPC navigation | **Implemented / synthetic collision-tested** | A* detour and NPC movement tests pass; rendered-world route validation pending. |
| Persistent wallet/inventory | **Implemented / headless save-slot-tested** | Economy snapshots are stored per slot; actual browser reload not verified. |
| All previous tests rerun | **PASS** | Expanded suite now reports 81/81 (includes original 74). |
| Production build | **Blocked** | Vite unavailable; no `dist/` output. |

### Remaining before Phase 7 acceptance

1. Restore registry/network access or provide an approved offline package cache, install dependencies and generate a lockfile.
2. Launch Vite in a browser and test authored NPC conversations, relationship changes/memory across refresh, all purchases and actual HUD updates.
3. Observe the complete game day/sunset/storm/night schedule cycle in the running game and record resident positions/states at each phase.
4. Validate NPC movement around actual Devgaon doors, houses, counters and regional obstacles; record stuck cases and revise pathing as needed.
5. Verify browser `localStorage` durability in all three save slots, including write-failure handling.
6. Run `npm run build` and `npm run preview`, fixing and documenting any bundler/runtime defects.

**Phase 7 is NOT accepted. Phase 8 must not begin.** Source implementation and headless tests are improved, but the user's requested live-game evidence and production build are still unavailable in this environment.
