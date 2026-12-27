import * as THREE from 'three';

const DAY_KEYS = Object.freeze([
  { hour: 0, color: 0x8197c4, intensity: 0.22, hemi: 0.34, fog: 0x101a27 },
  { hour: 5, color: 0xc18b78, intensity: 0.55, hemi: 0.58, fog: 0x29232a },
  { hour: 8, color: 0xe1c5a2, intensity: 1.65, hemi: 1.05, fog: 0x657079 },
  { hour: 16, color: 0xe8a17f, intensity: 1.15, hemi: 0.88, fog: 0x63505a },
  { hour: 19, color: 0xa17b9f, intensity: 0.48, hemi: 0.52, fog: 0x20202e },
  { hour: 24, color: 0x8197c4, intensity: 0.22, hemi: 0.34, fog: 0x101a27 },
]);

export function createLightingRig(scene, { shadowMapSize = 2048, shadows = true } = {}) {
  const hemi = new THREE.HemisphereLight(0x8fa5c7, 0x15121b, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xb5c9ee, 1.8);
  key.position.set(-18, 28, 12); key.castShadow = shadows;
  key.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  key.shadow.camera.left = -42; key.shadow.camera.right = 42; key.shadow.camera.top = 42; key.shadow.camera.bottom = -42;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 120; key.shadow.bias = -0.00025; key.shadow.normalBias = 0.025;
  scene.add(key);
  const warmAccent = new THREE.PointLight(0xe35d3d, 42, 17, 2); warmAccent.position.set(-4, 3.1, -2); scene.add(warmAccent);
  const lightning = new THREE.DirectionalLight(0xdbeaff, 0); lightning.position.set(5, 35, -18); lightning.castShadow = false; scene.add(lightning);
  let timeOfDay = 19.2; let lightningTimer = 5.5; let lightningRemaining = 0; let lightningStrength = 0;
  const setTimeOfDay = (hour) => { timeOfDay = ((Number(hour) % 24) + 24) % 24; };
  const update = (delta, { rainIntensity = 0.72, cycleTime = 24 } = {}) => {
    // A slow 24-minute day is the default; call setTimeOfDay for deterministic scenes.
    if (cycleTime > 0) timeOfDay = (timeOfDay + delta * 24 / (cycleTime * 60)) % 24;
    const pairIndex = DAY_KEYS.findIndex((item, index) => item.hour <= timeOfDay && DAY_KEYS[index + 1] && DAY_KEYS[index + 1].hour >= timeOfDay);
    const a = DAY_KEYS[Math.max(0, pairIndex)]; const b = DAY_KEYS[Math.min(DAY_KEYS.length - 1, Math.max(1, pairIndex + 1))];
    const span = Math.max(0.001, b.hour - a.hour); const t = THREE.MathUtils.clamp((timeOfDay - a.hour) / span, 0, 1);
    const mixColor = new THREE.Color(a.color).lerp(new THREE.Color(b.color), t);
    key.color.copy(mixColor); key.intensity = THREE.MathUtils.lerp(a.intensity, b.intensity, t);
    hemi.intensity = THREE.MathUtils.lerp(a.hemi, b.hemi, t);
    const angle = (timeOfDay / 24) * Math.PI * 2 - Math.PI / 2;
    key.position.set(Math.cos(angle) * 38, Math.max(5, Math.sin(angle) * 36), Math.sin(angle) * 28);
    const fogColor = new THREE.Color(a.fog).lerp(new THREE.Color(b.fog), t);
    if (scene.fog?.color) scene.fog.color.copy(fogColor);
    warmAccent.intensity = 32 + 12 * Math.sin(timeOfDay * 0.22);

    lightningTimer -= delta;
    if (lightningTimer <= 0 && rainIntensity > 0.25) { lightningRemaining = 0.12 + Math.random() * 0.08; lightningStrength = 5.5 + Math.random() * 5; lightningTimer = 12 + Math.random() * 23; }
    if (lightningRemaining > 0) {
      lightningRemaining -= delta;
      const envelope = lightningRemaining > 0.055 ? 1 : Math.max(0, lightningRemaining / 0.055);
      lightning.intensity = lightningStrength * envelope;
    } else lightning.intensity = 0;
  };
  let activeShadowSize = shadowMapSize; let activeShadows = shadows;
  const applyQualityProfile = (profile) => {
    activeShadowSize = Math.max(256, Number(profile?.shadowMapSize) || 1024); activeShadows = Boolean(profile?.shadows);
    key.castShadow = activeShadows; key.shadow.mapSize.set(activeShadowSize, activeShadowSize); key.shadow.needsUpdate = true;
  };
  return { hemi, key, moon: key, warmAccent, lightning, setTimeOfDay, update, applyQualityProfile, snapshot: () => ({ timeOfDay, lightningActive: lightning.intensity > 0, shadowMapSize: activeShadowSize, shadows: activeShadows }) };
}
