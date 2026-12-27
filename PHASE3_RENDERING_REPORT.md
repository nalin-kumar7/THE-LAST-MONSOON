# Phase 3 — Visual Identity and Rendering Pipeline Report

**Updated:** 2026-12-27  
**Implementation status:** PARTIALLY IMPLEMENTED — code and source tests present; Three.js runtime, shader compilation, browser visuals and hardware benchmarks are not verified in this environment.

## Summary

Phase 3 extends the existing Three.js/WebGL2 renderer rather than replacing it. New systems are modular: `QualityProfiles`, `ProceduralTextureMaps`, `MaterialFactory`, `PostProcessingPipeline` and `EnvironmentProbe`. `TestWorld` now uses the material and quality systems for its terrain, wet path, puddles, ruins and vegetation. The application bootstraps the selected profile, PMREM environment capture, post-processing stack, animated lighting and expanded diagnostics.

No authored production texture packs, final foliage/terrain assets or target GPU were supplied. Procedural texture maps are technical fallback content, not final art.

## Requirement traceability

| Requirement | Status | Source / evidence | Limitation |
|---|---|---|---|
| Albedo maps | Implemented in source | `ProceduralTextureMaps.js`, `MaterialFactory.js` | Procedural fallback; not visually calibrated |
| Normal maps | Implemented in source | Generated tangent-space normal DataTexture | Shader/render not compiled |
| Roughness maps | Implemented in source | Generated roughness DataTexture | Not calibrated against final authored assets |
| Metallic maps | Implemented in source | Generated metalness DataTexture | Greybox material values only |
| AO maps | Implemented in source | Generated AO map; geometry UV copied to `uv2` | AO render not verified |
| Detail textures | Implemented in source | Detail map blended in material shader | Shader compilation not verified |
| Terrain blending | Implemented in source | World-height/noise-driven soil/moss blend | Stylized 2-layer blend; no multi-biome splat authoring |
| Wet-surface shader | Implemented in source | Dynamic roughness/specular and animated normal perturbation | GPU shader not executed |
| Procedural terrain | Implemented in source | Segmented displaced PlaneGeometry and shared height sampler | Non-streamed test terrain |
| Procedural/GPU instancing | Implemented in source | Per-cell InstancedMesh trunk/canopy batches | Runtime draw-call count not measured |
| Foliage scattering | Implemented in source | Seeded distribution with path exclusion | Proxy trees, not final species |
| Vegetation density controls | Implemented in source | Four quality profiles | Runtime profile switching requires restart |
| LOD | Implemented in source | Per-cell THREE.LOD: high, low and culled distance levels | Visual transitions not browser-tested |
| Frustum culling | Implemented by Three.js defaults | InstancedMesh and LOD object frustum culling remain enabled | Actual culling not profiled |
| Occlusion culling | Not implemented | Deliberately not added to the small test scene | GPU occlusion-query stalls and no measured need; revisit for large occluded levels |
| Spatial optimization | Implemented in source | 24 m vegetation cells, LOD bounds and instanced batches | No world streaming or BVH yet |
| Dynamic directional lighting | Implemented in source | `LightingRig.js` | Runtime output not visually verified |
| Time-of-day lighting | Implemented in source | 24-minute default cycle and interpolated light/fog keys | No authored per-level lighting curves |
| Dynamic shadow mapping | Implemented in source | Quality-scaled directional shadow map | Shadow stability/performance not benchmarked |
| Ambient lighting | Implemented in source | HemisphereLight | Needs art calibration |
| Screen-space AO | Implemented in source | SSAOPass on High/Ultra | Shader and performance unverified |
| Volumetric fog | Approximated | FogExp2 plus rain/haze particles | Not ray-marched or true volumetric fog |
| Volumetric lighting | Not implemented | Not included in current stack | Requires a tested shaft/froxel solution |
| Emissive materials | Implemented in source | Existing emissive lantern and material support | Visual intensity not calibrated |
| Lightning illumination | Implemented in source | Short directional-light flashes under rain | Random timing; no authored thunder synchronization |
| Exposure/tone mapping | Implemented in source | ACES Filmic tone mapping and exposure | Display calibration not performed |
| Planar reflections | Implemented in source | Selective Reflector on one path-water section, High/Ultra | One 512² target; can be expensive; not browser-tested |
| Screen-space reflections | Not implemented | Evaluated; PMREM + selective planar reflection used instead | SSR not included due quality/performance risk and lack of runtime profiling |
| Reflection probes/environment maps | Implemented in source | One scene PMREM capture assigned to `scene.environment` | Static scene-wide probe, not local/dynamic probe volumes |
| Bloom | Implemented in source | UnrealBloomPass on Medium/High/Ultra | Threshold/intensity needs visual tuning |
| Cinematic color grading | Implemented in source | `OutputPass` followed by post-tone-map warm/cool bias, contrast and saturation grade | No authored LUT yet; shader runtime unverified |
| Depth of field | Implemented in source | BokehPass on Ultra | Fixed prototype focus; requires camera/shot focus integration |
| Motion blur | Not implemented | No velocity buffer | Deferred until camera/object velocity data and cost can be measured |
| Film grain/vignette | Implemented in source | ShaderPass on High/Ultra | Subtle procedural effect; not art-approved |
| Rain particles | Implemented in source | Bounded Points buffer scaled by quality | Positions update on CPU; particle rendering is GPU-side |
| Water ripples | Implemented in source | Recycled transparent RingGeometry ripples | Stylized ring pool, not fluid simulation |
| Rain splashes | Implemented in source | Recycled Points splash pool | Prototype-only |
| Dynamic puddles | Approximated | Wetness shader and animated surface highlights | Puddle geometry does not accumulate/spread physically |
| Flowing water | Approximated | UV/time-driven normal and roughness perturbation | Shader ripple, not fluid simulation |
| Wind-driven foliage | Implemented in source | Vertex-shader bend uniforms | Proxy canopy deformation; no authored wind fields |
| Graphics profiles | Implemented in source | Low, Medium, High, Ultra `QualityProfiles.js` and pause menu selector | Changes apply after restart; hardware-specific scaling still needs tuning |
| CPU/GPU/perf telemetry | Partially implemented | `Diagnostics.js`: CPU frame time, GPU timer query if extension exists, FPS, frame time, draw calls, tris, geometry/texture counts, JS heap where exposed | No benchmark could be recorded; GPU timing may report N/A |
| Shadow rendering benchmark | Not tested | Shadow map profile is reported; total GPU time can include shadow pass | Separate shadow-pass timing is not available from current WebGL renderer telemetry |

## Quality profiles

| Profile | Render scale cap | Shadow map | SSAO | Bloom | DOF | Planar reflection | Foliage density | Rain points |
|---|---:|---:|---|---|---|---|---:|---:|
| Low | 0.85× | Off / 512 configured | Off | Off | Off | Off | 0.45× | 260 |
| Medium | 1.00× | 1024 | Off | On | Off | Off | 0.72× | 520 |
| High | 1.35× | 2048 | On | On | Off | On | 1.00× | 900 |
| Ultra | 1.60× | 4096 | On | On | On | On | 1.35× | 1400 |

The Low profile disables shadow rendering even though a 512px shadow-map size is retained in its profile data. Profiles are initial cost tiers, not measured hardware recommendations. Ultra can exceed practical memory/bandwidth budgets on midrange GPUs.

## Performance measurement status

No FPS, CPU percentage, GPU frame time, memory or shadow timing numbers are claimed. npm cannot resolve `registry.npmjs.org` (`EAI_AGAIN`), so the Vite/Three.js runtime cannot start in this container. Earlier managed-browser navigation returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`; this session has no functioning WebGL benchmark path.

When run on the target Windows machine, use F3 telemetry and record:

1. Resolution, GPU, driver, CPU, RAM, browser and graphics profile.
2. 60-second warm run and 120-second steady-state capture in the same camera route.
3. Median and 95th-percentile frame time; CPU frame time; GPU timer-query frame time (or N/A); draw calls; triangles; geometry/texture counts; JS heap (or N/A).
4. Repeat with shadows off/on and post-processing off/on. Shadow-specific cost is only isolated by a controlled A/B comparison; no direct per-shadow-pass timer currently exists.
5. Note GPU timer extension availability and WebGL renderer limits.

## Automated checks run

- `npm test`: **31/31 passed** (Node unit and logic tests; no browser rendering test).
- `npm run check`: **PASS**, 23 required files, 36 JavaScript syntax checks, all relative imports resolved, 6 asset manifest records.
- `git diff --check`: **PASS** (no whitespace errors after the final OutputPass integration).
- `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=15000`: **BLOCKED** with `npm error code EAI_AGAIN`, `getaddrinfo`, request to `https://registry.npmjs.org/three`.
- `npm run dev -- --host 127.0.0.1`: **BLOCKED**, exit 127, `sh: 1: vite: not found`.
- `npm run build`: **BLOCKED**, exit 127, `sh: 1: vite: not found`.
- Actual WebGL shader compilation, render pass output, reflection quality, LOD/frustum behaviour and GPU benchmark: **NOT TESTED**.

## Next validation actions (Phase 3 remains open)

Install packages on a network-enabled machine, run the app using `npm run dev`, test all profiles, inspect the browser console for shader errors, view the scene under the day/night transition, toggle F3, and record the above performance data. Tune shader chunks against Three.js 0.180.0 once the actual renderer compiles them. Do not label the phase complete before those gates pass.
