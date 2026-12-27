# Known Issues and Unverified Work

Updated: 2026-12-27

1. **npm registry unreachable in current environment:** DNS resolution for `registry.npmjs.org` fails (`EAI_AGAIN` / no address from `getent`). Vite and Three.js are not installed. The dev server/build cannot start (`vite: not found`, exit 127).
2. **Browser/WebGL runtime not verified:** the prior managed browser returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`; Phase 2 code has not been visually tested in a real browser or GPU session.
3. **Physics is kinematic/static:** the current controller uses a radius-based upright capsule approximation against 3D AABB static blockers, substeps and axis sliding. It does not yet provide dynamic rigid bodies, arbitrary mesh colliders, stairs/steps on imported terrain or moving platforms. Rapier has not been integrated.
4. **Terrain sampling is greybox-specific:** `TestWorld.sampleGroundHeight` exactly matches the procedural terrain height function; imported terrain needs its own height-query/collider adapter.
5. **Temporary character only:** the playable placeholder is a procedural humanoid rig with source-driven limb animation. No real GLB or animation clips were provided/loaded. The GLB loader and animation state adapter are available but not runtime-verified.
6. **Eight-character roster incomplete:** the eight technical slots exist; only the label “Mytho” is known. Seven slots remain unassigned. No creator likeness/voice/brand assets have documented clearance.
7. **Interaction content is greybox-only:** the test scene registers a door, pickup, container, inspectable marker, lantern and unnamed NPC point. These callbacks are proof-of-system samples, not final story/inventory/dialogue mechanics. Interaction visibility checks only the known static camera blockers.
8. **Camera/input browser verification pending:** pure orbit/boom math is unit-tested, but Three.js ray intersections, real pointer-lock sensitivity, camera feel and view obstruction need browser testing.
9. **Production navigation not implemented:** Recast/Detour, NPC schedules, path planning and navigation mesh authoring remain separate work.
10. **Rendering enhancements pending:** planar reflections, SSR, bloom, dedicated color grading, volumetric shafts, LOD, world streaming and quality-tier automation are not implemented.
11. **Windows packaging/device QA pending:** Electron shell, controller support, Windows audio devices, installer and signed build are future work.
12. **Remote font import:** current CSS requests Google Fonts. Offline use falls back to local system font stacks; a self-contained distribution should package licensed fonts or remove the remote import.

## Phase 1 environment blockers confirmed 2026-12-27

- The npm registry lookup failed with `EAI_AGAIN getaddrinfo registry.npmjs.org`.
- `npm run dev` exits 127 with `sh: 1: vite: not found`.
- `npm run build` exits 127 with `sh: 1: vite: not found`.
- Managed Playwright navigation previously returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` for both local file and local HTTP URLs.
- The Phase 1 browser/GPU acceptance gate therefore remains open. Do not infer a working Three.js renderer from source alone.

## Phase 2 verification status

- Pure logic tests: **PASS — 28/28**.
- Project checker: **PASS — 18 required files, 30 JavaScript syntax checks, all relative imports resolved, 3 asset manifest records**.
- `git diff --check`: **PASS**.
- Vite dev server and production build: **BLOCKED** by the same absent dependency caused by registry DNS resolution.
- Three.js rendering, visible procedural animation, real pointer lock, raycast collision and in-scene object interaction: **NOT TESTED** in browser.
