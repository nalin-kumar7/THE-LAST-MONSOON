import * as THREE from 'three';
import { createProceduralPBRMaps, cloneUVToUV2 } from './ProceduralTextureMaps.js';

export class MaterialFactory {
  constructor({ assetManager, logger } = {}) { this.assets = assetManager; this.logger = logger; this.sharedMaps = new Map(); this.extraTextures = new Set(); }

  createPBRMaterial({ name = 'procedural-pbr', baseColor = [82, 76, 67], roughness = 0.88, metalness = 0.04, repeat = 4, maps = {}, color = 0xffffff, ...options } = {}) {
    const key = `${baseColor.join('-')}:${roughness}:${metalness}`;
    if (!this.sharedMaps.has(key)) this.sharedMaps.set(key, createProceduralPBRMaps({ baseColor, roughness, metalness }));
    const procedural = this.sharedMaps.get(key);
    const resolved = { ...procedural, ...maps };
    for (const texture of Object.values(maps)) if (texture) this.extraTextures.add(texture);
    for (const texture of Object.values(resolved)) {
      if (!texture) continue;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeat, repeat);
    }
    const material = new THREE.MeshStandardMaterial({ color, map: resolved.map, normalMap: resolved.normalMap, roughnessMap: resolved.roughnessMap, metalnessMap: resolved.metalnessMap, aoMap: resolved.aoMap, roughness, metalness, ...options });
    material.name = name;
    material.userData.detailMap = resolved.detailMap;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tlmDetailMap = { value: resolved.detailMap };
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tlmDetailMap;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat tlmDetailValue = texture2D(tlmDetailMap, vMapUv * 8.0).r;\ndiffuseColor.rgb *= mix(0.94, 1.06, tlmDetailValue);');
      material.userData.shader = shader;
    };
    material.customProgramCacheKey = () => `tlm-pbr-detail-${name}`;
    return material;
  }

  async loadPBRTextureSet(urls = {}) {
    const entries = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'detailMap'];
    const results = await Promise.allSettled(entries.map(async (slot) => urls[slot] ? [slot, await this.assets.loadTexture(urls[slot])] : null));
    const maps = {};
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const [slot, texture] = result.value;
        if (slot === 'map') texture.colorSpace = THREE.SRGBColorSpace;
        maps[slot] = texture;
      } else if (result.status === 'rejected') this.logger?.warn('materials', `Optional PBR texture failed: ${result.reason?.message ?? result.reason}`);
    }
    return maps;
  }

  createTerrainMaterial() {
    const material = this.createPBRMaterial({ name: 'terrain-pbr-blended', baseColor: [66, 69, 60], roughness: 0.94, metalness: 0.015, repeat: 9 });
    const moss = createProceduralPBRMaps({ baseColor: [35, 58, 43], roughness: 0.98, metalness: 0.005, seed: 0x7135 });
    for (const texture of Object.values(moss)) this.extraTextures.add(texture);
    const detailMap = material.userData.detailMap;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tlmMossMap = { value: moss.map };
      shader.uniforms.tlmDetailMap = { value: detailMap };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTlmWorldPosition;');
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTlmWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tlmMossMap;\nuniform sampler2D tlmDetailMap;\nvarying vec3 vTlmWorldPosition;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nfloat tlmMossNoise = texture2D(tlmMossMap, vMapUv * 2.7).r;\nfloat tlmHeightMask = smoothstep(-0.18, 0.22, vTlmWorldPosition.y);\nfloat tlmBlend = smoothstep(0.42, 0.72, tlmMossNoise + tlmHeightMask * 0.12);\nvec3 tlmMossColor = texture2D(tlmMossMap, vMapUv * 2.7).rgb;\nfloat tlmDetail = texture2D(tlmDetailMap, vMapUv * 11.0).r;\ndiffuseColor.rgb = mix(diffuseColor.rgb, tlmMossColor, tlmBlend * 0.58) * mix(0.91, 1.09, tlmDetail);`);
      material.userData.shader = shader;
    };
    material.customProgramCacheKey = () => 'tlm-terrain-blend-v1';
    return material;
  }

  createWetMaterial({ color = 0x35424b, roughness = 0.28, metalness = 0.18, wetness = 0.82, clearcoat = 0.8, ...options } = {}) {
    const base = [(color >> 16) & 255, (color >> 8) & 255, color & 255];
    const pbrMaps = createProceduralPBRMaps({ baseColor: base, roughness, metalness, seed: 0x9f31 });
    for (const texture of Object.values(pbrMaps)) this.extraTextures.add(texture);
    const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: pbrMaps.map, normalMap: pbrMaps.normalMap, roughnessMap: pbrMaps.roughnessMap, metalnessMap: pbrMaps.metalnessMap, aoMap: pbrMaps.aoMap, roughness, metalness, clearcoat, clearcoatRoughness: 0.12, ...options });
    material.userData.detailMap = pbrMaps.detailMap;
    material.name = 'dynamic-wet-surface';
    material.userData.wetness = wetness;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tlmWetness = { value: wetness };
      shader.uniforms.tlmTime = { value: 0 };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTlmWetUv;');
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTlmWetUv = uv;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float tlmWetness;\nuniform float tlmTime;\nvarying vec2 vTlmWetUv;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat tlmFlowWave = sin(vTlmWetUv.x * 26.0 + vTlmWetUv.y * 9.0 - tlmTime * 2.2) * 0.035;\nfloat tlmRainVariation = tlmFlowWave + 0.02 * sin(tlmTime * 2.1 + gl_FragCoord.x * 0.025 + gl_FragCoord.y * 0.019);\nroughnessFactor = mix(roughnessFactor, max(0.055, 0.16 + tlmRainVariation), clamp(tlmWetness, 0.0, 1.0));');
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat tlmWaveNormal = sin(vTlmWetUv.x * 23.0 + vTlmWetUv.y * 7.0 - tlmTime * 2.0);\nnormal.xy += vec2(tlmWaveNormal, cos(tlmTime * 1.7 + vTlmWetUv.y * 17.0)) * tlmWetness * 0.025;\nnormal = normalize(normal);');
      material.userData.shader = shader;
    };
    material.userData.setWetness = (value) => { material.userData.wetness = THREE.MathUtils.clamp(value, 0, 1); if (material.userData.shader) material.userData.shader.uniforms.tlmWetness.value = material.userData.wetness; };
    material.userData.setTime = (value) => { if (material.userData.shader) material.userData.shader.uniforms.tlmTime.value = value; };
    material.customProgramCacheKey = () => 'tlm-dynamic-wet-v1';
    return material;
  }

  createWindFoliageMaterial({ color = 0x193329 } = {}) {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.96, side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tlmWindTime = { value: 0 };
      shader.uniforms.tlmWindStrength = { value: 0.32 };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float tlmWindTime;\nuniform float tlmWindStrength;');
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat tlmHeightWeight = clamp(position.y * 0.24, 0.0, 1.0);\ntransformed.x += sin(tlmWindTime * 1.7 + position.x * 0.8) * tlmWindStrength * tlmHeightWeight;\ntransformed.z += cos(tlmWindTime * 1.3 + position.z * 0.7) * tlmWindStrength * 0.65 * tlmHeightWeight;');
      material.userData.shader = shader;
    };
    material.userData.setWind = (time, strength = 0.32) => { if (material.userData.shader) { material.userData.shader.uniforms.tlmWindTime.value = time; material.userData.shader.uniforms.tlmWindStrength.value = strength; } };
    material.customProgramCacheKey = () => 'tlm-wind-foliage-v1';
    return material;
  }

  applyGeometryPBR(geometry) { return cloneUVToUV2(geometry); }
  dispose() { for (const maps of this.sharedMaps.values()) for (const texture of Object.values(maps)) texture.dispose(); for (const texture of this.extraTextures) texture?.dispose?.(); this.sharedMaps.clear(); this.extraTextures.clear(); }
}
