import * as THREE from 'three';

/** Stylized temporary rig used until approved creator GLB rigs and animation clips are supplied. */
export function createProceduralCharacter() {
  const root = new THREE.Group();
  root.name = 'Temporary playable character rig';
  const cloth = new THREE.MeshStandardMaterial({ color: 0x713d3b, roughness: 0.86 });
  const darkCloth = new THREE.MeshStandardMaterial({ color: 0x25282d, roughness: 0.92 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xb9826f, roughness: 0.78 });
  const boot = new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 0.95 });
  const makeLimb = (name, material, length, radius) => {
    const pivot = new THREE.Group(); pivot.name = name;
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.05, length - radius * 2), 4, 8), material);
    mesh.position.y = -length * 0.5; mesh.castShadow = true; pivot.add(mesh);
    return pivot;
  };
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.62, 5, 10), cloth);
  torso.position.y = 1.16; torso.castShadow = true; root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 14), skin);
  head.position.y = 1.83; head.castShadow = true; root.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), darkCloth);
  hair.position.y = 1.93; hair.castShadow = true; root.add(hair);
  const leftArm = makeLimb('Left Arm', cloth, 0.72, 0.105); leftArm.position.set(-0.39, 1.42, 0); root.add(leftArm);
  const rightArm = makeLimb('Right Arm', cloth, 0.72, 0.105); rightArm.position.set(0.39, 1.42, 0); root.add(rightArm);
  const leftLeg = makeLimb('Left Leg', darkCloth, 0.82, 0.14); leftLeg.position.set(-0.17, 0.82, 0); root.add(leftLeg);
  const rightLeg = makeLimb('Right Leg', darkCloth, 0.82, 0.14); rightLeg.position.set(0.17, 0.82, 0); root.add(rightLeg);
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.36), boot); leftBoot.position.set(-0.17, 0.1, -0.06); leftBoot.castShadow = true; root.add(leftBoot);
  const rightBoot = leftBoot.clone(); rightBoot.position.x = 0.17; root.add(rightBoot);
  const facing = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf0a078 }));
  facing.position.set(0, 1.85, 0.235); root.add(facing);
  root.traverse((object) => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; } });
  return { root, bones: { torso, head, leftArm, rightArm, leftLeg, rightLeg }, materials: [cloth, darkCloth, skin, boot] };
}

export class ProceduralCharacterAnimator {
  constructor(rig) { this.rig = rig; this.time = 0; this.currentState = 'idle'; }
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
    torso.rotation.x += ((crouch * 0.16 + (active ? Math.sin(phase * 2) * 0.025 : 0)) - torso.rotation.x) * ease;
    torso.position.y += ((1.16 - crouch * 0.22 + (active ? Math.abs(Math.sin(phase * 2)) * 0.035 : 0)) - torso.position.y) * ease;
    head.rotation.x += ((state === 'jump' ? -0.12 : state === 'fall' ? 0.13 : 0) - head.rotation.x) * ease;
    if (state !== this.currentState) this.currentState = state;
    return { state: this.currentState, speed };
  }
}
