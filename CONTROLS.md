# THE LAST MONSOON — Controls

These are the controls currently wired in the source. They have not yet been verified in a running browser or on Windows hardware.

| Input | Action |
|---|---|
| `W A S D` / Arrow keys | Move relative to camera |
| `Shift` | Run |
| `Shift + Alt` | Sprint |
| `C` / `Ctrl` | Crouch |
| `Space` | Jump |
| Mouse movement | Orbit camera while pointer is captured |
| Left-click on game canvas | Capture pointer; unlock Web Audio through the **ENABLE AUDIO** button |
| `E` | Interact with focused object / NPC; exit hiding where applicable |
| `Q` | Activate selected character ability |
| `I` | Inventory |
| `J` | Investigation notebook |
| `Tab` | Main mission objectives |
| `M` | Devgaon world map |
| `L` | Toggle authored dialogue language between Hindi and English |
| `Escape` | Pause/resume; release pointer. During a cinematic, skip it |
| `F3` | Toggle diagnostics |
| `R` | Reset player position |

## Notes

- The game boots to the survivor character-selection screen. A separate production title/menu flow with New Game / Continue / Options is not currently implemented.
- Audio must be unlocked by a user gesture in browsers that enforce autoplay restrictions.
- The UI exposes inventory, notebook, objectives, optional side stories, pause/save/load, audio mixer, graphics quality, render scale, frame cap, fullscreen and subtitle comfort settings.
- Key rebinding and gamepad/controller input are not implemented.
