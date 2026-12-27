# Asset Manifest

**Version:** 0.2.0 · **Updated:** 2026-12-27

The machine-readable manifest is `src/assets/asset-manifest.json`. It includes the procedural render/material prototype and the Devgaon village slice, temporary player/NPC/monster stand-ins, interaction props and procedurally generated ambience. These are placeholders, not approved production assets.

## Playable character slots and rights ledger

| Slot / Asset ID | Character label | Model status | Rights state |
|---|---|---|---|
| `CHAR-MYTHO` | **Mytho** | Generic rig fallback; creator GLB not supplied | Pending written clearance |
| `CHAR-UNASSIGNED-02` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-03` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-04` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-05` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-06` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-07` | TBD | Slot and GLB loader support ready | Not started |
| `CHAR-UNASSIGNED-08` | TBD | Slot and GLB loader support ready | Not started |

The Phase 4 slice adds three fictional village NPC stand-ins and one fictional monster placeholder; all are procedural source-generated geometry and are not final character assets. The runtime exposes `CharacterModelLoader` for any of the eight playable-character slots. It loads GLB scenes and animation clips, applies mesh shadow flags and maps common clip names to movement states. A generic procedural animated rig is used until the creator roster, licensed models and animation packages are approved. No creator is currently marked approved or integrated.

Obtain written rights covering likeness, name, voice/performance, branding and commercial distribution before using identifiable creator assets.

## Current inventory

| Category | Integrated production assets |
|---|---:|
| Characters | 0 production models; 1 temporary player rig, 3 NPC stand-ins and 1 monster placeholder |
| Environments | 0 production art environments; 1 procedural Devgaon vertical-slice blockout plus earlier test ground source |
| Props | 0 production props; procedural village houses, stalls, interiors, well, street props and prior interaction test set |
| Textures/material libraries | 0 supplied libraries |
| Animation | 0 production clips; procedural placeholder locomotion only |
| VFX | 0 production VFX; prototype rain points only |
| Audio | 0 production audio files; 1 procedural Web Audio ambience prototype plus generated UI tone |
| UI/fonts | 0 licensed production font assets; system/web fallback styling only |

## Phase 3 rendering/material inventory

- Procedural PBR fallback maps are generated in `src/rendering/ProceduralTextureMaps.js`: albedo (sRGB), tangent-space normal, roughness, metalness, AO and detail.
- Material assembly, optional external map loading, terrain moss/soil blending and wet-surface shader logic live in `src/rendering/MaterialFactory.js`.
- `src/assets/pbr/README.md` documents the folder convention for future authored maps. No authored texture sets have been supplied or integrated.
- Weather, water and foliage prototypes are in `src/world/TestWorld.js`; reflection/post-processing and lighting systems are in `src/rendering/`.


## Phase 4 Devgaon slice inventory

- `ENV-DEVGAON-VILLAGE-SLICE` — source-owned procedural geometry in `src/world/VillageSliceWorld.js`; five houses, road, two stalls, banyan/well, props and interiors. Prototype only; visual runtime verification pending.
- `CHAR-DEVGAON-NPC-STANDINS` — procedural temporary Kamala, Raghu and Shankar meshes, no final likeness/assets.
- `CHAR-DEVGAON-MONSTER-PLACEHOLDER` — procedural shrouded figure and emissive eyes; gameplay perception/pursuit logic is in `src/story/MonsterBrain.js`.
- `AUDIO-DEVGAON-PROCEDURAL-SOUNDSCAPE` — generated Web Audio birds, insects, wind, rain, night drone and thunder in `src/audio/VillageSoundscape.js`; no external audio recordings.
- `STORY-DEVGAON-CHAPTER` — provisional dialogue, objective, evidence flags, chapter pacing and ending in `src/story/VillageChapterDirector.js`.
- Phase 4 content remains provisional and requires visual playtest, narrative/cultural review and final authored assets before production approval.
