# Development Roadmap

The project is one continuous repository; phases are delivery gates, not separate projects. Owner-supplied requirements supersede provisional planning. Earlier phase gates remain open until dependency-backed builds and browser/hardware acceptance are evidenced.

| Phase | Focus | Exit evidence | Current status |
|---|---|---|---|
| 0 | Technical direction, tool/environment review, architecture, licensing and feasibility | Architecture handoff and bounded prototypes | **Partially complete** — docs/utility tests exist; GPU feasibility remains unverified. |
| 1 | Project foundation and 3D runtime | Vite/Three.js scene, camera, stable loop, asset loader, UI/audio/settings/debug, production build and browser evidence | **Partially complete** — source and headless tests exist; npm registry DNS and browser execution block runtime acceptance. |
| 2 | Third-person player controller and interaction foundation | Walk/run/sprint/crouch/jump, camera, collision, six interaction classes, temporary animated rig, eight-slot loader and browser acceptance | **Partially complete** — source and logic tests exist; Three.js runtime/browser acceptance remains open. |
| 3 | Visual identity and rendering pipeline | PBR materials, procedural vegetation/LOD, lighting/weather/reflections/post FX, quality profiles, visual and performance benchmarks | **Partially complete** — source and logic checks exist; shader compilation, visual QA and hardware benchmarks remain open. |
| 4 | First genuinely playable Indian village slice | 15–20 minute chapter with village, NPC/shop dialogue, day/sunset/storm/night, monster, hiding, evidence and cliffhanger; complete browser playthrough | **Partially complete** — Devgaon source integrated and 41/41 headless tests pass; dependency install/dev server/build/browser playthrough are blocked or not tested. |
| 5 | Eight-character survivor selection and gameplay identity | Exact eight-name roster, cinematic selection UI, distinct prototype models, balanced abilities, selected-character runtime integration and separate progression save slots | **Partially implemented** — source and headless checks pass; browser/runtime acceptance and approved creator likeness assets remain open. |
| 6 | Broader content production | Canonical story bible, further environments, chapters, side quests, cinematics, authored audio and licensed final creator assets | Not started. |
| 7 | Optimization, accessibility, QA and release | Target hardware benchmarks, full regression playthrough, Windows packaging, rights audit and release QA | Not started. |

## Phase 4 slice plan

The first chapter is deliberately bounded to Devgaon: a south bus stop, single laterite road, five houses, tea and samosa stalls, a banyan and sealed well. Use procedural geometry and temporary stand-ins until art/character/audio assets are supplied. Do not expand the open world during this gate. See `PHASE4_VILLAGE_SLICE_REPORT.md` for requirement-by-requirement evidence and external validation instructions.
