import * as THREE from 'three';
import { resolveQualityProfile } from './QualityProfiles.js';

export function assertWebGL2(canvas) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL 2 is unavailable. Update the GPU driver or use a compatible browser/GPU.');
  return context;
}

export function createRenderer(canvas, quality = 'medium') {
  const profile = resolveQualityProfile(quality);
  assertWebGL2(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: profile.antialias, alpha: false, powerPreference: 'high-performance', logarithmicDepthBuffer: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = profile.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatio));
  renderer.setClearColor(0x090b12, 1);
  renderer.info.autoReset = false;
  return renderer;
}

export function applyRendererQuality(renderer, quality = 'medium', { renderScale = 1 } = {}) {
  const profile = resolveQualityProfile(quality);
  const scale = Number.isFinite(Number(renderScale)) ? Math.max(0.65, Math.min(1.15, Number(renderScale))) : 1;
  renderer.shadowMap.enabled = profile.shadows;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatio * scale));
  renderer.shadowMap.needsUpdate = true;
  renderer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), false);
  return profile;
}
