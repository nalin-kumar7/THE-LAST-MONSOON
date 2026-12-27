# Final QA Matrix — Phase 13

Updated: 2026-12-28
Branch: `full-game-development`
Audited commit before Phase 13 documentation: `fda2ff3`

Legend: **PASS** = command or check actually succeeded; **BLOCKED** = attempted but environment prevented it; **NOT TESTED** = no runtime evidence was obtained; **SOURCE / HEADLESS** = implementation or logic test only, not a running-game result.

## Repository and source integrity

| Check | Result | Evidence / limitation |
|---|---|---|
| Current branch | PASS | `full-game-development` |
| Protected baseline branch | PASS | `phase-0-7-baseline` resolves to `e48321ba2966944af8d1f7af8e4fa627116705f8` |
| Protected checkpoint tag | PASS | `phase-0-7-checkpoint` resolves to the same Phase 7 commit |
| Baseline tree hash | PASS | `70fab10dcd605554bd8d78d1fcb7c28ace0b3ae3` |
| Development merge base | PASS | `git merge-base phase-0-7-baseline full-game-development` is the Phase 7 baseline commit |
| Phase commit history | PASS | Separate commits exist for Phases 8, 9, 10, 11 and 12 |
| Working tree before Phase 13 edits | PASS | Clean |
| Local asset-manifest source/runtime paths | PASS | 41 manifest records; zero missing non-null local paths |
| `npm run check` | PASS | 63 required files, 73 JavaScript syntax checks, all relative imports resolved, 41 asset records |
| `npm test` | PASS | 148 tests passed, 0 failed, 0 skipped |

## Dependency, development and build checks

| Check | Result | Actual evidence |
|---|---|---|
| Node.js | PASS | `v22.16.0` |
| npm | PASS | `10.9.2` |
| Registry configuration | PASS | `https://registry.npmjs.org/` |
| `npm ls --depth=0` | BLOCKED | `three@0.180.0` and `vite@7.1.7` are unmet dependencies |
| Lockfile | BLOCKED | No `package-lock.json` or `npm-shrinkwrap.json` exists |
| `npm ping --fetch-retries=0 --fetch-timeout=8000` | BLOCKED | `EAI_AGAIN` resolving `registry.npmjs.org` |
| Node DNS lookup | BLOCKED | `registry.npmjs.org` and `example.com` both return `EAI_AGAIN` |
| Proxy | BLOCKED / UNCONFIGURED | `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY` are unset; no approved proxy endpoint was supplied |
| `npm run dev -- --host 127.0.0.1` | BLOCKED | Exit 127, `sh: 1: vite: not found` |
| `npm run build` | BLOCKED | Exit 127, `sh: 1: vite: not found` |
| Production `dist/` output | NOT AVAILABLE | No successful build has created a production bundle |

## Gameplay and runtime matrix

| Area | Result | Evidence / limitation |
|---|---|---|
| Character roster and abilities | SOURCE / HEADLESS | Covered by tests; browser selection/preview not run |
| Player movement, camera and collision | SOURCE / HEADLESS | Math/state tests pass; pointer lock and visual feel not tested |
| Devgaon world and region routes | SOURCE / HEADLESS | Map/terrain/route tests pass; full traversal not tested |
| NPC schedules, dialogue and economy | SOURCE / HEADLESS | Population and transaction tests pass; rendered full-day cycle not observed |
| Inventory, notebook, missions and saves | SOURCE / HEADLESS | State and serialization tests pass; browser `localStorage` restore not tested |
| Monster perception, chase, attack and hiding | SOURCE / HEADLESS | AI and obstacle logic tests pass; actual encounter not played |
| Main campaign and cinematics | SOURCE / HEADLESS | Campaign/cinematic data and progression tests pass; camera/animation presentation not played |
| Eight optional quests and three endings | SOURCE / HEADLESS | Quest/reward/ending/save tests pass; all routes/endings not played in browser |
| Audio and soundscape | SOURCE / HEADLESS | Fake Web Audio context and routing tests pass; actual speakers/headphones and spatial mix not tested |
| Renderer, shaders, post-processing and effects | SOURCE ONLY | Syntax/import checks; no WebGL renderer or shader compilation in this session |
| Graphics settings | SOURCE / HEADLESS | Settings and frame-cap logic tests pass; live GPU settings not tested |
| Full start-to-ending playthrough | NOT TESTED | Application could not be launched |
| Optional quest playthrough | NOT TESTED | Application could not be launched |
| Three separate ending playthroughs | NOT TESTED | Application could not be launched |
| Windows 10/11 compatibility | NOT TESTED | Work environment is Linux; no Windows machine available |
| CPU/GPU/FPS/frame-time/memory benchmarks | NOT TESTED | No running game or target hardware measurements |
| Installer / standalone executable | NOT BUILT | No Electron/Tauri/desktop packaging configuration exists |

## Release decision

**NOT READY FOR RELEASE.** Source and headless checks pass, but dependency installation, development server, production build, browser gameplay, visual/audio QA, measured performance and Windows packaging are all open release gates. The Node test suite does not substitute for those tests.
