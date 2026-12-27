# Development Roadmap

The project is one continuous repository; phases are delivery gates, not separate projects. The owner's canonical phase requirements supersede this provisional sequence.

| Phase | Focus | Exit evidence | Current status |
|---|---|---|---|
| 0 | Technical direction, tool/environment review, architecture, assets/licensing and performance plan | Phase 0 handoff docs and feasibility tests | Documentation and source-level utility tests created; GPU/browser verification pending |
| 1 | Project foundation and playable greybox | Vite project, Three.js scene, camera, movement/collision, assets, UI/audio/settings/debug, checks/build | Source foundation and 12 baseline unit tests exist; still externally blocked by npm DNS and browser policy, not formally accepted |
| 2 | Third-person player controller, camera, interactions, collision and character animation foundation | Walk/run/sprint/crouch/jump; smooth motor and turning; ground-aware capsule collision; collision-safe camera; reusable typed interactions; animated temporary model; eight character slots; tests and manual browser evidence | **IN PROGRESS** — player motor, camera update, 3D AABB/capsule approximation, six interaction types, temporary procedural rig, GLB/clip loader and automated logic tests implemented; browser rendering remains unverified |
| 3 | Supernatural and narrative systems | Approved monster AI, objectives, side quests, progression, checkpoints and cinematics | Not started; story/monster canon TBD |
| 4 | Full content production | Approved eight-character roster, levels, cinematics, animation, dialogue and audio | Not started; creator rights and content TBD |
| 5 | Optimization, accessibility, QA and release | Windows performance, full playthrough, installer, legal clearance and release QA | Not started |
