# Asset Manifest

**Version:** 0.2.0 · **Updated:** 2026-12-27

The machine-readable manifest is `src/assets/asset-manifest.json`. It includes the procedural environment, temporary player rig and interaction-prop set. These are technical placeholders, not approved production assets.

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

The runtime exposes `CharacterModelLoader` for any of the eight slots. It loads GLB scenes and animation clips, applies mesh shadow flags and maps common clip names to movement states. A generic procedural animated rig is used until the creator roster, licensed models and animation packages are approved. No creator is currently marked approved or integrated.

Obtain written rights covering likeness, name, voice/performance, branding and commercial distribution before using identifiable creator assets.

## Current inventory

| Category | Integrated production assets |
|---|---:|
| Characters | 0 production models; 1 generic procedural prototype |
| Environments | 0 production environments; 1 procedural greybox |
| Props | 0 production props; 1 non-canonical interaction test set |
| Textures/material libraries | 0 supplied libraries |
| Animation | 0 production clips; procedural placeholder locomotion only |
| VFX | 0 production VFX; prototype rain points only |
| Audio | 0 production audio assets; generated UI tone only |
| UI/fonts | 0 licensed production font assets; system/web fallback styling only |

## Phase 3 rendering/material inventory

- Procedural PBR fallback maps are generated in `src/rendering/ProceduralTextureMaps.js`: albedo (sRGB), tangent-space normal, roughness, metalness, AO and detail.
- Material assembly, optional external map loading, terrain moss/soil blending and wet-surface shader logic live in `src/rendering/MaterialFactory.js`.
- `src/assets/pbr/README.md` documents the folder convention for future authored maps. No authored texture sets have been supplied or integrated.
- Weather, water and foliage prototypes are in `src/world/TestWorld.js`; reflection/post-processing and lighting systems are in `src/rendering/`.
