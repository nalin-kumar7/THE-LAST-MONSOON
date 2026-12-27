# Technical Architecture

**Status:** Phase 1 source implementation baseline · **Updated:** 2026-12-27

## Technology baseline

- JavaScript ES modules, Vite and Three.js `WebGLRenderer` (WebGL 2).
- Web Audio API for runtime audio.
- glTF 2.0 / GLB for runtime 3D assets.
- Rapier 3D (WASM) proposed for production physics and character controller.
- Recast/Detour via recast-navigation-js proposed for baked navigation meshes.
- Electron proposed as a future Windows desktop shell with context isolation and a narrow preload bridge.

## Runtime composition

`src/main.js` owns bootstrap and global failure capture. `GameApplication` composes the renderer, scene, camera, world, input, assets, audio, state, UI and render loop. Systems expose focused APIs; world/gameplay state does not live inside renderer or UI modules.

```text
main.js
└── GameApplication
    ├── EventBus / GameState / SceneFlow / GameClock / Diagnostics
    ├── InputRouter
    ├── SettingsManager
    ├── RendererFactory / CameraDirector / LightingRig / RenderLoop
    ├── AssetManager / assetCatalog
    ├── TestWorld / CollisionWorld
    ├── AudioManager
    └── HUDController
```

## Module responsibilities

| Module | Responsibility |
|---|---|
| `app/GameApplication.js` | lifecycle/composition, input orchestration, player proxy movement, pause/resume, resize and disposal |
| `core/EventBus.js` | subscriptions, one-shot events and isolated listener execution |
| `core/GameState.js` | application state with transition events |
| `core/SceneFlow.js` | guarded high-level scene transitions |
| `core/GameClock.js` | bounded frame delta and fixed-step accumulator |
| `core/Diagnostics.js` | frame timing, FPS and renderer telemetry |
| `core/RuntimeLogger.js` | bounded structured log and browser diagnostics event |
| `input/InputRouter.js` | keyboard state, pointer deltas and input cleanup |
| `settings/SettingsManager.js` | version-ready persisted user preferences |
| `rendering/RendererFactory.js` | WebGL 2 capability check and renderer policy |
| `rendering/CameraDirector.js` | damped third-person camera and obstruction raycast |
| `rendering/LightingRig.js` | hemisphere, directional shadow and point accent lights |
| `rendering/RenderLoop.js` | requestAnimationFrame lifecycle and safe exception handling |
| `assets/AssetManager.js` | GLTF/texture loading, progress hooks, caching and failure logging |
| `world/TestWorld.js` | non-canonical procedural greybox generation and teardown |
| `world/CollisionWorld.js` | small axis-separated AABB collision facade for the greybox only |
| `audio/AudioManager.js` | gesture-gated Web Audio context, master gain and UI tone |
| `ui/HUDController.js` | telemetry, input hints, pause controls and settings sliders |

## Render and world policy

WebGL 2 is required. The prototype configures sRGB output, ACES Filmic tone mapping, PCF soft shadow maps, one directional shadow light, hemisphere fill and one warm local accent. Scene fog, a procedural terrain mesh, wet path/puddle placeholders, instanced tree proxies, wall blocks and rain points form the Monsoon Test Ground. It is not a final authored level.

## Physics and navigation boundary

Phase 1 has a tested AABB collision helper with axis-separated movement and world bounds so the greybox can demonstrate blocking and wall sliding. It does not provide slope handling, stair stepping, dynamic bodies, CCD, contact events, ground snapping or a production character controller. Replace behind `CollisionWorld`/motor interfaces with Rapier in Phase 2. Recast/Detour navigation is not implemented.

## Asset policy

`src/assets/asset-manifest.json` records stable IDs, source, rights scope and status. `AssetManager` loads GLB and textures via Three.js loaders and caches requests. The two manifest entries are original-code procedural test content only. No creator likeness, final environment, production audio, or licensed third-party asset is included.

## Error handling and diagnostics

Startup failures are captured and displayed in a fatal panel. Global `error` and `unhandledrejection` events are logged. Render-loop failures stop the loop and publish a runtime-error event. F3 toggles FPS/frame-time, draw-call, triangle, geometry/texture, instance and object counts plus asset and latest log diagnostics.

## Known architecture follow-ups

1. Integrate Rapier and Recast/Detour with fixed-step simulation and baked content pipeline.
2. Introduce domain-specific gameplay state machines and data schemas only after canon is approved.
3. Add post-processing (bloom, selective SSR, grading), planar reflections, volumetric shafts, LOD and world streaming after renderer baseline is validated.
4. Add browser integration tests and visual/performance captures on WebGL 2 hardware.
5. Add Electron with a secure IPC/preload boundary only during Windows shell work.
