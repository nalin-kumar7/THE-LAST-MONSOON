# Known Issues and Unverified Work

Updated: 2026-12-27

1. **npm registry unreachable in current environment:** `npm view vite version --fetch-retries=0 --fetch-timeout=10000` failed with `EAI_AGAIN getaddrinfo registry.npmjs.org`. `vite` and `three` could not be installed. `npm run build` is therefore not yet executable in this environment.
2. **WebGL/browser validation not completed:** no usable `/dev/dri` or NVIDIA device was detected in the prior Phase 0 inspection; Chromium's earlier WebGL2 startup attempt failed. Three.js rendering, pointer lock and visual appearance still need an actual browser/GPU run.
3. **No production physics integration:** Phase 1 uses a simple AABB greybox collision facade. Rapier 3D remains planned for Phase 2.
4. **No production navigation:** Recast/Detour integration is planned, not implemented.
5. **No production character assets/animation:** generic capsule proxy only; all eight creator identities/roles except the short label Mytho are unknown, and no rights clearance evidence exists.
6. **Story and content canon incomplete:** synopsis, setting, folklore rules, chapters, protagonist, NPC roster, monster design, cinematics and side quests require owner-authored/approved details. These do not block the technical scaffold.
7. **Rendering enhancements pending:** planar reflections, SSR, bloom, a dedicated color-grading pass, volumetric shafts, LOD, world streaming and quality-tier automation are not implemented.
8. **Windows packaging/device QA pending:** Electron shell, controller, Windows audio devices, installer and signed build are future work.
9. **Remote font import:** current CSS requests Google Fonts. Offline use falls back to local system font stacks; for a fully self-contained distribution, package properly licensed font files or remove the remote import.
10. **Collision is greybox-only:** axis-separated AABB collision uses a planar capsule approximation and is not suitable as final physics for complex slopes, stairs, moving bodies or dynamic objects.
