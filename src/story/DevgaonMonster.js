/** Articulated procedural creature rig. Geometry is prototype-grade, with hierarchical joints and pose blending. */
export function createDevgaonMonster(THREE) {
  const root = new THREE.Group(); root.name = 'The Rain-Bound — Devgaon well entity'; root.visible = false;
  const shroud = new THREE.MeshPhysicalMaterial({ color: 0x111719, roughness: 0.82, metalness: 0.02, clearcoat: 0.18, clearcoatRoughness: 0.58 });
  const flesh = new THREE.MeshPhysicalMaterial({ color: 0x303536, roughness: 0.72, metalness: 0.01, clearcoat: 0.12 });
  const mask = new THREE.MeshPhysicalMaterial({ color: 0xaaa18b, roughness: 0.46, metalness: 0.05, clearcoat: 0.34 });
  const shadow = new THREE.MeshStandardMaterial({ color: 0x080b0d, roughness: 0.94 });
  const mutedBrass = new THREE.MeshStandardMaterial({ color: 0x65523a, roughness: 0.42, metalness: 0.62 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x9b7962, emissive: 0x28110a, emissiveIntensity: 0.7, roughness: 0.34 });
  const add = (parent, geometry, material, name, position, scale = null) => {
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name; mesh.position.set(...position); if (scale) mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const capsule = (parent, radius, length, material, name, position, scale = null) => add(parent, new THREE.CapsuleGeometry(radius, length, 4, 8), material, name, position, scale);
  const sphere = (parent, radius, material, name, position, scale) => add(parent, new THREE.SphereGeometry(radius, 16, 12), material, name, position, scale);

  // A narrow torso, one low shoulder and a long right arm give the creature its silhouette.
  const torso = new THREE.Group(); torso.position.set(0, 2.05, 0); torso.name = 'Hunched ribcage joint'; root.add(torso);
  capsule(torso, 0.43, 1.28, shroud, 'Wet black torso', [0, 0, 0], [0.94, 1.18, 0.78]);
  sphere(torso, 0.48, flesh, 'Left shoulder mass', [-0.43, 0.48, 0], [0.94, 0.86, 0.83]);
  sphere(torso, 0.52, flesh, 'Lower right shoulder mass', [0.43, 0.28, 0], [0.9, 0.86, 0.8]);
  for (let i = 0; i < 4; i += 1) {
    const rib = add(torso, new THREE.TorusGeometry(0.37 - i * 0.025, 0.027, 5, 18, Math.PI * 0.92), mutedBrass, `Exposed rain-dark rib ${i + 1}`, [0, 0.16 - i * 0.2, 0.3]);
    rib.rotation.z = Math.PI;
  }
  const sternum = capsule(torso, 0.055, 0.76, shadow, 'Sunken sternum groove', [0.02, -0.05, 0.35], [0.6, 1, 0.3]); sternum.rotation.z = -0.06;

  const neck = new THREE.Group(); neck.position.set(0, 0.96, 0.02); torso.add(neck);
  capsule(neck, 0.16, 0.38, flesh, 'Corded neck', [0, 0.12, 0], [1, 1, 0.88]);
  const head = new THREE.Group(); head.position.set(-0.04, 0.47, 0.02); neck.add(head);
  sphere(head, 0.37, flesh, 'Uneven skull', [0, 0.12, 0], [0.88, 1.18, 0.9]);
  sphere(head, 0.29, mask, 'Cracked pale clay faceplate', [0, 0.13, 0.255], [0.9, 1.05, 0.3]);
  for (const side of [-1, 1]) {
    sphere(head, 0.09, shadow, 'Deep eye socket', [side * 0.13, 0.19, 0.34], [1.2, 0.74, 0.36]);
    sphere(head, 0.022, eye, 'Dull amber eye glint', [side * 0.13, 0.19, 0.385], [1, 0.82, 0.6]);
  }
  capsule(head, 0.035, 0.25, shadow, 'Vertical mouth fissure', [0.015, -0.13, 0.36], [0.45, 1, 0.38]);
  const crackGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.05, 0.43, 0.34), new THREE.Vector3(0.02, 0.3, 0.355), new THREE.Vector3(-0.02, 0.18, 0.36)]);
  const crack = new THREE.Line(crackGeometry, new THREE.LineBasicMaterial({ color: 0x302a22 })); crack.name = 'Mask fracture'; crack.frustumCulled = false; head.add(crack);

  const makeArm = (side, offsetY) => {
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.55, offsetY, 0); torso.add(shoulder);
    capsule(shoulder, side < 0 ? 0.145 : 0.18, side < 0 ? 0.76 : 0.88, shroud, 'Long upper arm', [0, -0.42, 0], [1, 1, 0.84]);
    const elbow = new THREE.Group(); elbow.position.set(0, -0.82, 0.015); shoulder.add(elbow);
    capsule(elbow, 0.12, side < 0 ? 0.7 : 0.94, flesh, 'Thin forearm', [0, -0.4, 0], [0.88, 1, 0.82]);
    const hand = new THREE.Group(); hand.position.set(0, -0.92, 0.03); elbow.add(hand);
    sphere(hand, 0.13, flesh, 'Knotted palm', [0, 0, 0], [0.8, 1.25, 0.58]);
    for (let finger = 0; finger < 4; finger += 1) {
      const x = (finger - 1.5) * 0.065;
      capsule(hand, 0.026, 0.22 + (finger % 2) * 0.035, flesh, 'Tapered finger', [x, -0.16, 0.045], [0.72, 1, 0.72]).rotation.z = (finger - 1.5) * 0.08;
      const nail = add(hand, new THREE.ConeGeometry(0.018, 0.095, 5), mutedBrass, 'Dark fingernail', [x, -0.29 - (finger % 2) * 0.035, 0.06]); nail.rotation.x = -0.14;
    }
    return { shoulder, elbow, hand };
  };
  const leftArm = makeArm(-1, 0.42); const rightArm = makeArm(1, 0.2);

  const makeLeg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.24, -0.66, 0); torso.add(hip);
    capsule(hip, 0.18, 0.65, shroud, 'Corded thigh', [0, -0.39, 0], [0.9, 1, 0.88]);
    const knee = new THREE.Group(); knee.position.set(0, -0.68, 0.02); hip.add(knee);
    capsule(knee, 0.105, 0.65, flesh, 'Lean shin', [0, -0.36, 0], [0.92, 1, 0.85]);
    const foot = sphere(knee, 0.16, shadow, 'Bare split-toed foot', [0, -0.59, 0.16], [0.72, 0.46, 1.38]);
    return { hip, knee, foot };
  };
  const leftLeg = makeLeg(-1); const rightLeg = makeLeg(1);

  // Torn strips trail the spine and react to movement/wind.
  const clothStrips = [];
  for (let i = 0; i < 3; i += 1) {
    const strip = add(torso, new THREE.ConeGeometry(0.13 - i * 0.018, 1.14 + i * 0.13, 5, 1), shroud, `Torn trailing shroud ${i + 1}`, [(i - 1) * 0.24, -0.72, -0.28 - i * 0.04], [0.72, 1, 0.18]);
    strip.rotation.x = -0.13; clothStrips.push(strip);
  }

  class Animator {
    constructor() { this.clock = 0; this.state = 'dormant'; this.speed = 0; this.stateElapsed = 0; }
    update(state, speed, delta) {
      const step = Math.max(0, delta);
      if (state !== this.state) this.stateElapsed = 0; else this.stateElapsed += step;
      this.clock += step; this.state = state; this.speed = Math.max(0, speed);
      const t = this.clock; const moving = ['patrol', 'investigate', 'stalk', 'chase', 'return'].includes(state);
      const stride = moving ? Math.min(1, this.speed / 3.4) : 0;
      const frequency = 2.5 + stride * 5.4; const wave = Math.sin(t * frequency); const counter = Math.cos(t * frequency);
      const crouch = state === 'stalk' || state === 'search' ? 1 : state === 'chase' ? 0.28 : 0;
      const attack = state === 'attack' ? Math.sin(Math.min(1, this.stateElapsed / 0.62) * Math.PI) : 0;
      const recover = state === 'recover' ? Math.sin(this.stateElapsed * 5) * 0.06 : 0;
      torso.rotation.x += ((0.08 + crouch * 0.24 + recover - attack * 0.55 + Math.sin(t * 1.25) * 0.025) - torso.rotation.x) * Math.min(1, delta * 7);
      torso.rotation.z += ((Math.sin(t * 0.8) * 0.025) - torso.rotation.z) * Math.min(1, delta * 3);
      torso.position.y = 2.05 + Math.sin(t * 2.1) * 0.022 + (moving ? Math.abs(wave) * stride * 0.045 : 0);
      head.rotation.x += (((state === 'listening' || state === 'listen' ? -0.2 : state === 'search' ? -0.12 : 0.03) + Math.sin(t * 0.9) * 0.035) - head.rotation.x) * Math.min(1, delta * 5);
      head.rotation.z = state === 'listening' || state === 'listen' ? Math.sin(t * 1.2) * 0.18 : Math.sin(t * 0.65) * 0.025;
      leftArm.shoulder.rotation.x = wave * stride * 0.36 + crouch * -0.22 + attack * -0.55;
      rightArm.shoulder.rotation.x = -wave * stride * 0.5 + crouch * -0.3 + attack * -1.12;
      leftArm.shoulder.rotation.z = -0.12 + crouch * -0.15;
      rightArm.shoulder.rotation.z = 0.18 + crouch * 0.18;
      leftArm.elbow.rotation.x = 0.14 + attack * -0.35;
      rightArm.elbow.rotation.x = -0.08 + attack * -0.5;
      leftLeg.hip.rotation.x = wave * stride * 0.55;
      rightLeg.hip.rotation.x = -wave * stride * 0.55;
      leftLeg.knee.rotation.x = Math.max(0, counter) * stride * 0.52;
      rightLeg.knee.rotation.x = Math.max(0, -counter) * stride * 0.52;
      leftLeg.foot.rotation.x = -leftLeg.knee.rotation.x * 0.42;
      rightLeg.foot.rotation.x = -rightLeg.knee.rotation.x * 0.42;
      for (let i = 0; i < clothStrips.length; i += 1) { clothStrips[i].rotation.x = -0.13 + Math.sin(t * (1.4 + i * 0.18) + i) * (0.035 + stride * 0.09); clothStrips[i].rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.035; }
    }
  }

  root.userData.creatureMaterials = [shroud, flesh, mask, shadow, mutedBrass, eye];
  return { root, animator: new Animator() };
}
