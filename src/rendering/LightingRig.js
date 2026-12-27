import * as THREE from 'three';

export function createLightingRig(scene) {
  const hemi = new THREE.HemisphereLight(0x8fa5c7, 0x15121b, 1.05);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xb5c9ee, 2.1);
  moon.position.set(-18, 28, 12);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.left = -35; moon.shadow.camera.right = 35;
  moon.shadow.camera.top = 35; moon.shadow.camera.bottom = -35;
  moon.shadow.bias = -0.00025;
  moon.shadow.normalBias = 0.025;
  scene.add(moon);
  const warmAccent = new THREE.PointLight(0xe35d3d, 42, 17, 2);
  warmAccent.position.set(-4, 3.1, -2);
  scene.add(warmAccent);
  return { hemi, moon, warmAccent };
}
