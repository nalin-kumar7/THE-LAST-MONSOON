# THE LAST MONSOON — Development Release Notes

## Integrated source checkpoint (Phase 13 QA pass)

This checkpoint audits the existing Phase 0–12 source history and adds Phase 13 release documentation/preflight tooling. It is not a playable binary release.

### Included development phases

- **Phase 0–7:** preserved baseline architecture, player/world systems, eight-character selection, Devgaon world and population.
- **Phase 8:** object interaction, inventory, investigation notebook, missions, save/load and UI source systems.
- **Phase 9:** The Rain-Bound prototype, finite-state monster AI, player vitality, hiding and supernatural events.
- **Phase 10:** eight-mission main campaign, opening and in-engine cinematic sequences, NPC/story progression and finale logic.
- **Phase 11:** eight optional quest chains, hidden discoveries, rewards and three evidence-based ending variants.
- **Phase 12:** procedural Web Audio cues, independent audio buses, graphics/performance settings and accessibility controls.
- **Phase 13:** repository integrity audit, release QA matrix, Windows source-run guide, controls, documentation and repeatable preflight.

### Known distribution limits

- Vite and Three.js dependencies are pinned in `package.json` but are not installed in this environment.
- No lockfile has been generated.
- No production build exists.
- No Electron/Tauri shell, Windows executable, installer, signing or uninstaller exists.
- All three endings and the full campaign remain unplayed in a running browser.
- Procedural models, scenery, textures and synthesized audio are prototypes, not a final commercial asset set.

See `RELEASE_QA_MATRIX.md`, `WINDOWS_INSTALL.md`, `KNOWN_ISSUES.md` and `PHASE13_FINAL_QA_REPORT.md` before distributing any build.
