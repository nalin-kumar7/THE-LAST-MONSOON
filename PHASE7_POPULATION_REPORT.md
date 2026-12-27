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

## Verification

- `npm test`: **74/74 passing**.
- `npm run check`: **34 required files, 53 JavaScript syntax checks, all relative imports resolved, 20 asset manifest records**.
- All new dialogue/economy/profile logic is covered by Node tests.

## Not verified / remaining

- Browser launch, actual 3D resident visuals, HUD currency changes and live NPC interaction have not been tested.
- Production build remains blocked until Vite dependencies are installed. The environment previously failed npm registry resolution with `EAI_AGAIN`.
- The 15 residents use temporary generic procedural stand-ins, not finished realistic character models, facial animation, lip-sync or mocap.
- Routine timing is phase-based, not a continuous 24-hour simulation.
- Movement is not a full obstacle-aware navmesh/crowd simulation. Route graph waypoints support long-distance routing, but local avoidance and collision are not implemented.
- Wallet, shop stock and inventory are session-local and are not yet written into the character save slots.
- Free-text AI dialogue is intentionally deferred; authored bilingual dialogue is the offline fallback and active implementation.

## Acceptance decision

**Phase 7 is not accepted yet.** Source integration and automated logic checks pass. Browser-based interaction, schedule playtesting, production build and persistence integration remain open.
