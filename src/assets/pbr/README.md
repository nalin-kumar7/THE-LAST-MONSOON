# PBR texture sets

Place authored, rights-cleared texture sets here and register them in `src/assets/asset-manifest.json`.

For each material, prefer the glTF metallic-roughness convention:

- `*_basecolor` / albedo: sRGB color texture.
- `*_normal`: tangent-space normal, linear data.
- `*_roughness`: linear data (may share packed ORM channels).
- `*_metallic`: linear data (may share packed ORM channels).
- `*_ao`: linear data; geometry should provide `uv2` (the PBR factory can clone `uv` to `uv2` for suitable static meshes).
- `*_detail`: optional high-frequency detail map, linear data.

The current game uses deterministic generated DataTextures as technical fallbacks. No third-party texture pack is included, and no external asset rights are implied. `MaterialFactory.loadPBRTextureSet()` loads optional maps through `AssetManager`.
