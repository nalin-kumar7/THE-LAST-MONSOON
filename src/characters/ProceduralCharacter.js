import * as THREE from 'three';

const DEFAULT_PROFILE = {
  id: 'TEMP-PLAYER', prototype: { skin: 0xb9826f, cloth: 0x713d3b, secondary: 0x25282d, hair: 0x171619, height: 1, build: 1, accent: 0xb86a55, hairStyle: 'short', accessory: 'none' },
};

/**
 * Original, clearly temporary character prototype. It deliberately avoids creator likenesses;
 * final GLB assets can replace it only after written likeness/model approval is supplied.
 */
export function createProceduralCharacter(profile = DEFAULT_PROFILE) {
  const spec = profile.prototype ?? DEFAULT_PROFILE.prototype;
  const root = new THREE.Group(); root.name = `${profile.displayName ?? profile.id ?? 'Temporary'} — temporary prototype`;
  const scale = Number(spec.height ?? 1);
  const build = Number(spec.build ?? 1);
  const makeMaterial = (color, roughness = 0.82, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const cloth = makeMaterial(spec.cloth ?? 0x713d3b, 0.91);
  const darkCloth = makeMaterial(spec.secondary ?? 0x25282d, 0.94);
  const skin = makeMaterial(spec.skin ?? 0xb9826f, 0.78);
  const hairMaterial = makeMaterial(spec.hair ?? 0x171619, 0.96);
  const accent = makeMaterial(spec.accent ?? 0xb86a55, 0.8);
  const boot = makeMaterial(0x17191e, 0.92);
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x171313, roughness: 0.55 });
  const highlightMaterial = new THREE.MeshBasicMaterial({ color: 0xf2e4d6 });
  const materials = [cloth, darkCloth, skin, hairMaterial, accent, boot, eyeMaterial, highlightMaterial];
  const makeMesh = (geometry, material, name, position, parent = root) => {
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name;
    if (position) mesh.position.set(...position);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const makeLimb = (name, material, length, radius, pivotPosition, parent = root) => {
    const pivot = new THREE.Group(); pivot.name = name; pivot.position.set(...pivotPosition); parent.add(pivot);
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.05, length - radius * 2), 4, 9), material);
    mesh.name = `${name} mesh`; mesh.position.y = -length * 0.5; mesh.castShadow = true; mesh.receiveShadow = true; pivot.add(mesh);
    return pivot;
  };

  const torso = makeMesh(new THREE.CapsuleGeometry(0.34 * build, 0.62 * scale, 5, 12), cloth, 'Torso', [0, 1.16 * scale]);
  torso.scale.set(1, scale, 0.86 + (build - 1) * 0.3);
  const chestPanel = makeMesh(new THREE.BoxGeometry(0.42 * build, 0.3 * scale, 0.035), accent, 'Clothing detail', [0, 1.25 * scale, 0.285]);
  chestPanel.rotation.z = -0.025;
  const belt = makeMesh(new THREE.CylinderGeometry(0.31 * build, 0.31 * build, 0.09, 12), darkCloth, 'Waist belt', [0, 0.77 * scale]);
  belt.rotation.y = Math.PI / 2;

  const headPivot = new THREE.Group(); headPivot.name = 'Head joint'; headPivot.position.set(0, 1.77 * scale, 0); root.add(headPivot);
  const head = makeMesh(new THREE.SphereGeometry(0.245 * scale, 22, 16), skin, 'Head', [0, 0, 0], headPivot);
  head.scale.set(0.92, 1.08, 0.95);
  makeMesh(new THREE.SphereGeometry(0.036, 10, 8), skin, 'Nose', [0, -0.035 * scale, 0.225 * scale], headPivot).scale.set(0.8, 1.25, 0.8);
  for (const side of [-1, 1]) {
    makeMesh(new THREE.SphereGeometry(0.026, 10, 8), eyeMaterial, 'Eye', [side * 0.083 * scale, 0.045 * scale, 0.209 * scale], headPivot);
    const brow = makeMesh(new THREE.BoxGeometry(0.075 * scale, 0.018 * scale, 0.025), hairMaterial, 'Eyebrow', [side * 0.083 * scale, 0.093 * scale, 0.21 * scale], headPivot);
    brow.rotation.z = side * -0.06;
  }
  makeMesh(new THREE.BoxGeometry(0.085 * scale, 0.012, 0.018), accent, 'Mouth', [0, -0.105 * scale, 0.216 * scale], headPivot);

  const hairStyle = spec.hairStyle ?? 'short';
  const cap = makeMesh(new THREE.SphereGeometry(0.249 * scale, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMaterial, 'Hair cap', [0, 0.085 * scale, -0.005], headPivot);
  if (hairStyle === 'long') {
    for (const side of [-1, 1]) makeMesh(new THREE.CapsuleGeometry(0.052, 0.38 * scale, 4, 8), hairMaterial, 'Long hair lock', [side * 0.205 * scale, -0.16 * scale, -0.035], headPivot);
  } else if (hairStyle === 'curly') {
    for (let i = 0; i < 9; i += 1) {
      const a = i / 9 * Math.PI * 2;
      makeMesh(new THREE.SphereGeometry(0.092 * scale, 10, 8), hairMaterial, 'Curled hair detail', [Math.cos(a) * 0.18 * scale, 0.12 * scale, Math.sin(a) * 0.15 * scale], headPivot);
    }
  } else if (hairStyle === 'swept') {
    const sweep = makeMesh(new THREE.SphereGeometry(0.16 * scale, 14, 9), hairMaterial, 'Swept fringe', [0.12 * scale, 0.15 * scale, 0.08 * scale], headPivot);
    sweep.scale.set(1.1, 0.58, 1.18); sweep.rotation.z = -0.34;
  } else if (hairStyle === 'fringe') {
    const fringe = makeMesh(new THREE.BoxGeometry(0.32 * scale, 0.13 * scale, 0.18 * scale), hairMaterial, 'Front fringe', [0, 0.09 * scale, 0.17 * scale], headPivot);
    fringe.rotation.x = -0.18;
  } else if (hairStyle === 'wavy') {
    for (const side of [-1, 1]) {
      const lock = makeMesh(new THREE.SphereGeometry(0.12 * scale, 12, 9), hairMaterial, 'Wavy hair lock', [side * 0.15 * scale, 0.13 * scale, 0.1 * scale], headPivot);
      lock.scale.set(1.15, 0.68, 1.2);
    }
  } else if (hairStyle === 'side') {
    const sidePart = makeMesh(new THREE.SphereGeometry(0.15 * scale, 12, 8), hairMaterial, 'Side part', [-0.13 * scale, 0.14 * scale, 0.04 * scale], headPivot);
    sidePart.scale.set(1.1, 0.58, 1.18);
  } else if (hairStyle === 'cropped') {
    cap.scale.set(1, 0.7, 0.92);
  }

  const shoulderWidth = 0.39 * build;
  const leftArm = makeLimb('Left shoulder joint', cloth, 0.72 * scale, 0.105 * build, [-shoulderWidth, 1.43 * scale, 0]);
  const rightArm = makeLimb('Right shoulder joint', cloth, 0.72 * scale, 0.105 * build, [shoulderWidth, 1.43 * scale, 0]);
  const leftHand = makeMesh(new THREE.SphereGeometry(0.105, 10, 8), skin, 'Left hand', [0, -0.73 * scale, 0], leftArm);
  const rightHand = makeMesh(new THREE.SphereGeometry(0.105, 10, 8), skin, 'Right hand', [0, -0.73 * scale, 0], rightArm);
  const legWidth = 0.17 * build;
  const leftLeg = makeLimb('Left hip joint', darkCloth, 0.82 * scale, 0.14 * build, [-legWidth, 0.82 * scale, 0]);
  const rightLeg = makeLimb('Right hip joint', darkCloth, 0.82 * scale, 0.14 * build, [legWidth, 0.82 * scale, 0]);
  const leftBoot = makeMesh(new THREE.BoxGeometry(0.24 * build, 0.13 * scale, 0.36 * scale), boot, 'Left boot', [-legWidth, 0.1 * scale, -0.06]);
  const rightBoot = makeMesh(new THREE.BoxGeometry(0.24 * build, 0.13 * scale, 0.36 * scale), boot, 'Right boot', [legWidth, 0.1 * scale, -0.06]);

  let accessory = null;
  switch (spec.accessory) {
    case 'wristband': accessory = makeMesh(new THREE.TorusGeometry(0.11, 0.025, 6, 14), accent, 'Prototype wrist band', [shoulderWidth, 0.99 * scale, 0.02]); accessory.rotation.z = Math.PI / 2; break;
    case 'shoulder-strap': accessory = makeMesh(new THREE.BoxGeometry(0.095, 0.9 * scale, 0.06), accent, 'Prototype shoulder strap', [0.17, 1.12 * scale, 0.275]); accessory.rotation.z = -0.29; break;
    case 'crossbody': accessory = makeMesh(new THREE.BoxGeometry(0.12, 0.95 * scale, 0.07), accent, 'Prototype crossbody strap', [-0.16, 1.1 * scale, 0.26]); accessory.rotation.z = 0.28; break;
    case 'scarf': accessory = makeMesh(new THREE.TorusGeometry(0.22, 0.055, 8, 20), accent, 'Prototype scarf', [0, 1.57 * scale, 0]); accessory.rotation.x = 0.1; break;
    case 'hood': accessory = makeMesh(new THREE.SphereGeometry(0.29 * scale, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), darkCloth, 'Prototype hood', [0, 1.78 * scale, -0.055]); break;
    case 'vest': accessory = makeMesh(new THREE.BoxGeometry(0.68 * build, 0.72 * scale, 0.11), accent, 'Prototype vest panel', [0, 1.16 * scale, -0.02]); break;
    case 'necklace': accessory = makeMesh(new THREE.TorusGeometry(0.16, 0.018, 6, 20), accent, 'Prototype necklace', [0, 1.52 * scale, 0.04]); accessory.rotation.x = Math.PI / 2.2; break;
    case 'glasses':
      accessory = new THREE.Group(); accessory.name = 'Prototype glasses';
      for (const side of [-1, 1]) { const lens = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.009, 5, 12), accent); lens.position.set(side * 0.083 * scale, 0.045 * scale, 0.227 * scale); accessory.add(lens); }
      accessory.position.set(0, 0, 0); headPivot.add(accessory); break;
    default: break;
  }
  if (accessory && accessory.parent !== headPivot && accessory.parent !== root) root.add(accessory);

  root.scale.setScalar(1);
  root.userData.prototype = true;
  root.userData.authorization = 'temporary-prototype-not-a-creator-likeness';
  root.traverse((object) => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; } });
  return {
    root,
    bones: { torso, head: headPivot, leftArm, rightArm, leftLeg, rightLeg, leftHand, rightHand, leftBoot, rightBoot },
    materials, scale,
    profileId: profile.id ?? DEFAULT_PROFILE.id,
  };
}

export class ProceduralCharacterAnimator {
  constructor(rig) { this.rig = rig; this.time = 0; this.currentState = 'idle'; this.interactionTime = 0; }
  triggerInteraction() { this.interactionTime = 0.62; }
  update(state, speed, delta) {
    this.time += delta;
    const { torso, head, leftArm, rightArm, leftLeg, rightLeg } = this.rig.bones;
    const active = ['walk', 'run', 'sprint', 'crouch-walk'].includes(state);
    const rate = state === 'sprint' ? 12 : state === 'run' ? 9 : 6.2;
    const amplitude = state === 'sprint' ? 0.82 : state === 'run' ? 0.62 : state === 'crouch-walk' ? 0.22 : 0.38;
    const phase = this.time * rate;
    const stride = active ? Math.sin(phase) * amplitude : 0;
    const ease = 1 - Math.exp(-12 * delta);
    leftLeg.rotation.x += (stride - leftLeg.rotation.x) * ease;
    rightLeg.rotation.x += (-stride - rightLeg.rotation.x) * ease;
    leftArm.rotation.x += (-stride * 0.72 - leftArm.rotation.x) * ease;
    rightArm.rotation.x += (stride * 0.72 - rightArm.rotation.x) * ease;
    const crouch = state.startsWith('crouch') ? 1 : 0;
    const interact = this.interactionTime > 0 ? Math.sin((0.62 - this.interactionTime) / 0.62 * Math.PI) : 0;
    this.interactionTime = Math.max(0, this.interactionTime - delta);
    torso.rotation.x += ((crouch * 0.16 + (active ? Math.sin(phase * 2) * 0.025 : 0) - interact * 0.12) - torso.rotation.x) * ease;
    torso.position.y += ((1.16 * (this.rig.scale ?? 1) - crouch * 0.22 + (active ? Math.abs(Math.sin(phase * 2)) * 0.035 : 0)) - torso.position.y) * ease;
    head.rotation.x += ((state === 'jump' ? -0.12 : state === 'fall' ? 0.13 : -interact * 0.05) - head.rotation.x) * ease;
    if (state !== this.currentState) this.currentState = state;
    return { state: this.currentState, speed, interacting: interact > 0.05 };
  }
}
