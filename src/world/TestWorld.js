import * as THREE from 'three';
import { createProceduralCharacter, ProceduralCharacterAnimator } from '../characters/ProceduralCharacter.js';

const COLORS = { earth: 0x252b2b, bark: 0x292326, leaf: 0x152e2b, warm: 0xff784f };

export class TestWorld {
  constructor(scene, logger, interactionSystem = null, collisionWorld = null) {
    this.scene = scene; this.logger = logger; this.interactionSystem = interactionSystem; this.collisionWorld = collisionWorld;
    this.group = new THREE.Group(); this.group.name = 'Monsoon Test Ground';
    this.player = null; this.characterAnimator = null; this.clock = 0;
    this.stats = { instances: 0, objects: 0 }; this.colliders = []; this.cameraBlockers = [];
    this.rain = null; this.door = null; this.containerLid = null; this.doorOpen = false; this.containerOpen = false;
    this.lanternLight = null; this.interactionMessages = [];
  }
  async build() {
    this.addGround(); this.addPath(); this.addRuinedStructures(); this.addVegetation();
    this.addPlayer(); this.addRainMist(); this.addTestInteractables();
    this.scene.add(this.group);
    this.logger?.info('world', 'Monsoon Test Ground generated.', { ...this.stats, interactionPoints: this.interactionSystem?.diagnostics().registered ?? 0 });
    return this;
  }
  sampleGroundHeight(x, z) {
    // Matches the displaced PlaneGeometry below after its -90° X rotation.
    return Math.sin(x * 0.11) * 0.055 + Math.cos(z * 0.08) * 0.06 + Math.sin((x - z) * 0.045) * 0.08;
  }
  addGround() {
    const geometry = new THREE.PlaneGeometry(180, 180, 80, 80);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i); const localY = positions.getY(i);
      positions.setZ(i, this.sampleGroundHeight(x, -localY));
    }
    geometry.computeVertexNormals();
    const ground = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: COLORS.earth, roughness: 0.95, metalness: 0.02 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'Terrain / placeholder';
    this.group.add(ground); this.stats.objects += 1;
    const grid = new THREE.GridHelper(180, 90, 0x59666a, 0x394246);
    grid.position.y = 0.012; grid.material.transparent = true; grid.material.opacity = 0.12; this.group.add(grid);
  }
  addPath() {
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 70), new THREE.MeshStandardMaterial({ color: 0x353438, roughness: 0.32, metalness: 0.18 }));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.04, -9); path.receiveShadow = true; path.name = 'Wet stone path / placeholder'; this.group.add(path);
    for (let i = 0; i < 9; i += 1) {
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.55 + (i % 3) * 0.19, 24), new THREE.MeshPhysicalMaterial({ color: 0x42515b, roughness: 0.12, metalness: 0.24, transparent: true, opacity: 0.7, clearcoat: 0.9 }));
      puddle.rotation.x = -Math.PI / 2; puddle.position.set(Math.sin(i * 2.4) * 1.8, 0.055, -30 + i * 6.3); puddle.scale.set(1.4, 0.65, 1); this.group.add(puddle);
    }
  }
  addRuinedStructures() {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x413b3b, roughness: 0.92 });
    const trimMaterial = new THREE.MeshStandardMaterial({ color: 0x665449, roughness: 0.86 });
    for (let i = 0; i < 5; i += 1) {
      const side = i % 2 === 0 ? -1 : 1; const z = -10 - Math.floor(i / 2) * 11;
      const width = 4 + (i % 3) * 0.8; const height = 2.6 + (i % 2) * 0.8;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.42), wallMaterial);
      const wallX = side * (7 + (i % 2)); const wallGround = this.sampleGroundHeight(wallX, z);
      wall.position.set(wallX, height / 2 + wallGround, z);
      wall.rotation.y = side * (0.04 + i * 0.015); wall.castShadow = true; wall.receiveShadow = true;
      wall.name = `Ruined wall placeholder ${i + 1}`; this.group.add(wall); this.cameraBlockers.push(wall);
      const halfW = width * 0.5 + 0.35;
      this.colliders.push({ minX: wall.position.x - halfW, maxX: wall.position.x + halfW, minZ: z - 0.55, maxZ: z + 0.55, minY: wallGround, maxY: wallGround + height + 0.2, id: wall.name });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.25, 0.18, 0.62), trimMaterial);
      lintel.position.set(wall.position.x, wall.position.y + height / 2 + 0.08, z); lintel.rotation.copy(wall.rotation); lintel.castShadow = true; this.group.add(lintel);
    }
  }
  addVegetation() {
    const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.22, 3.8, 7); const leafGeometry = new THREE.ConeGeometry(1.15, 3.4, 7);
    const trunkInstances = new THREE.InstancedMesh(trunkGeometry, new THREE.MeshStandardMaterial({ color: COLORS.bark, roughness: 1 }), 48);
    const leafInstances = new THREE.InstancedMesh(leafGeometry, new THREE.MeshStandardMaterial({ color: COLORS.leaf, roughness: 0.98 }), 48);
    const dummy = new THREE.Object3D(); let count = 0;
    for (let i = 0; i < 48; i += 1) {
      const angle = i * 2.399963; const radius = 13 + ((i * 17) % 27); const x = Math.cos(angle) * radius; const z = Math.sin(angle) * radius - 10;
      if (Math.abs(x) < 4.5 && z > -42 && z < 24) continue;
      const scale = 0.72 + ((i * 13) % 10) / 20;
      dummy.position.set(x, 1.9 * scale + this.sampleGroundHeight(x, z), z); dummy.scale.set(scale, scale, scale); dummy.rotation.y = angle; dummy.updateMatrix(); trunkInstances.setMatrixAt(count, dummy.matrix);
      dummy.position.y = 4.9 * scale + this.sampleGroundHeight(x, z); dummy.scale.set(1.15 * scale, scale, 1.15 * scale); dummy.updateMatrix(); leafInstances.setMatrixAt(count, dummy.matrix); count += 1;
    }
    trunkInstances.count = count; leafInstances.count = count; trunkInstances.castShadow = true; leafInstances.castShadow = true;
    this.group.add(trunkInstances, leafInstances); this.stats.instances = count * 2; this.stats.objects += 2;
  }
  addPlayer() {
    const rig = createProceduralCharacter();
    rig.root.position.set(0, this.sampleGroundHeight(0, 2), 2);
    this.group.add(rig.root); this.player = rig.root; this.placeholderPlayer = rig.root; this.characterAnimator = new ProceduralCharacterAnimator(rig); this.stats.objects += 1;
  }
  addTestInteractables() {
    if (!this.interactionSystem) return;
    const stone = new THREE.MeshStandardMaterial({ color: 0x4a4547, roughness: 0.88 });
    const rust = new THREE.MeshStandardMaterial({ color: 0x633b34, roughness: 0.76, metalness: 0.2 });
    // Door: pivoted leaf, hinged interaction and a matching temporary collision box.
    const doorX = -2.3; const doorZ = -5.2; const doorY = this.sampleGroundHeight(doorX, doorZ);
    const doorFrame = new THREE.Group(); doorFrame.position.set(doorX, doorY, doorZ); doorFrame.name = 'Test door interaction'; this.group.add(doorFrame);
    const posts = [];
    for (const x of [-0.86, 0.86]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.22), stone); post.position.set(x, 1.16, 0); post.castShadow = true; doorFrame.add(post); posts.push(post);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.22), stone); lintel.position.set(0, 2.28, 0); lintel.castShadow = true; doorFrame.add(lintel);
    const hinge = new THREE.Group(); hinge.position.set(-0.72, 0, 0.13); doorFrame.add(hinge);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.15, 0.12), rust); panel.position.set(0.69, 1.08, 0); panel.castShadow = true; hinge.add(panel); this.door = hinge;
    this.cameraBlockers.push(...posts, lintel, panel);
    for (const side of [-1, 1]) this.colliders.push({ minX: doorX + side * 0.86 - 0.12, maxX: doorX + side * 0.86 + 0.12, minZ: doorZ - 0.16, maxZ: doorZ + 0.16, minY: doorY, maxY: doorY + 2.35, id: `interaction-door-post-${side}` });
    this.colliders.push({ minX: doorX - 0.72, maxX: doorX + 0.66, minZ: doorZ - 0.03, maxZ: doorZ + 0.3, minY: doorY, maxY: doorY + 2.15, id: 'interaction-door-panel' });
    this.interactionSystem.register({ id: 'test-door', type: 'door', label: 'Wooden door', prompt: 'E  OPEN DOOR', object: doorFrame, range: 3.15, interact: () => {
      this.doorOpen = !this.doorOpen;
      if (this.doorOpen) { this.collisionWorld?.removeBox('interaction-door-panel'); this.colliders = this.colliders.filter((box) => box.id !== 'interaction-door-panel'); }
      else { const doorCollider = { minX: doorX - 0.72, maxX: doorX + 0.66, minZ: doorZ - 0.03, maxZ: doorZ + 0.3, minY: doorY, maxY: doorY + 2.15, id: 'interaction-door-panel' }; this.colliders.push(doorCollider); this.collisionWorld?.addBox(doorCollider); }
      return this.doorOpen ? 'The door creaks open.' : 'The door closes.';
    } });

    // Collectible pickup.
    const pickupX = 1.1; const pickupZ = -3.8; const pickup = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshStandardMaterial({ color: 0xf0a46b, emissive: 0x5c2415, emissiveIntensity: 0.65, metalness: 0.45, roughness: 0.26 }));
    pickup.position.set(pickupX, this.sampleGroundHeight(pickupX, pickupZ) + 0.48, pickupZ); pickup.castShadow = true; pickup.name = 'Test pickup'; this.group.add(pickup);
    this.interactionSystem.register({ id: 'test-pickup', type: 'pickup', label: 'Old brass charm', prompt: 'E  PICK UP CHARM', object: pickup, position: () => pickup.position, range: 2.7, interact: () => { pickup.visible = false; this.interactionSystem.unregister('test-pickup'); return 'Brass charm collected.'; } });

    // Container with an animated lid.
    const boxX = 2.8; const boxZ = -12.3; const boxY = this.sampleGroundHeight(boxX, boxZ);
    const container = new THREE.Group(); container.position.set(boxX, boxY, boxZ); container.name = 'Test storage container'; this.group.add(container);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.9), stone); body.position.y = 0.36; body.castShadow = true; container.add(body);
    const lid = new THREE.Group(); lid.position.set(0, 0.72, -0.42); container.add(lid);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 0.92), rust); lidMesh.position.set(0, 0, 0.46); lidMesh.castShadow = true; lid.add(lidMesh); this.containerLid = lid;
    this.colliders.push({ minX: boxX - 0.68, maxX: boxX + 0.68, minZ: boxZ - 0.55, maxZ: boxZ + 0.55, minY: boxY, maxY: boxY + 0.85, id: 'test-container' });
    this.interactionSystem.register({ id: 'test-container', type: 'container', label: 'Storage chest', prompt: 'E  OPEN CONTAINER', object: container, range: 2.8, interact: () => { this.containerOpen = !this.containerOpen; return this.containerOpen ? 'The container is open.' : 'The container is closed.'; } });

    // Inspectable environmental marker.
    const tabletX = -3.5; const tabletZ = -10.5; const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 0.18), new THREE.MeshStandardMaterial({ color: 0x3a4143, roughness: 0.95 }));
    tablet.position.set(tabletX, this.sampleGroundHeight(tabletX, tabletZ) + 0.62, tabletZ); tablet.rotation.y = -0.18; tablet.castShadow = true; this.group.add(tablet);
    this.interactionSystem.register({ id: 'stone-marker', type: 'inspectable', label: 'Carved stone marker', prompt: 'E  INSPECT MARKINGS', object: tablet, range: 2.8, interact: () => 'The weathered markings are too worn to read.' });

    // Environmental object with a simple toggle response.
    const lanternX = 3.5; const lanternZ = -4.6; const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffb777, emissive: 0xff5d23, emissiveIntensity: 0.2 }));
    lantern.position.set(lanternX, this.sampleGroundHeight(lanternX, lanternZ) + 1.3, lanternZ); this.group.add(lantern);
    this.lanternLight = new THREE.PointLight(0xff9a54, 0.8, 8, 2); this.lanternLight.position.copy(lantern.position); this.group.add(this.lanternLight);
    this.interactionSystem.register({ id: 'test-lantern', type: 'environment', label: 'Oil lantern', prompt: 'E  TOGGLE LANTERN', object: lantern, range: 3, interact: () => { this.lanternLight.visible = !this.lanternLight.visible; return this.lanternLight.visible ? 'Lantern lit.' : 'Lantern extinguished.'; } });

    // NPC interaction point; intentionally unnamed until story canon supplies identities.
    const npcX = 0.2; const npcZ = -17; const npc = new THREE.Group(); npc.position.set(npcX, this.sampleGroundHeight(npcX, npcZ), npcZ); npc.name = 'Unassigned NPC interaction placeholder';
    const npcBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.85, 4, 8), new THREE.MeshStandardMaterial({ color: 0x52616a, roughness: 0.88 })); npcBody.position.y = 0.95; npcBody.castShadow = true; npc.add(npcBody);
    const npcHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0x9d7665 })); npcHead.position.y = 1.75; npc.add(npcHead); this.group.add(npc);
    this.interactionSystem.register({ id: 'unassigned-npc-point', type: 'npc', label: 'Stranger', prompt: 'E  TALK', object: npc, range: 3.1, interact: () => 'The stranger watches the rain in silence.' });
    this.stats.objects += 10;
  }
  addRainMist() {
    const count = 800; const positions = new Float32Array(count * 3); let seed = 0x51a7;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < count; i += 1) { positions[i * 3] = (random() - 0.5) * 70; positions[i * 3 + 1] = random() * 22; positions[i * 3 + 2] = (random() - 0.5) * 70; }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x9cb6cc, size: 0.055, transparent: true, opacity: 0.42, depthWrite: false });
    this.rain = new THREE.Points(geometry, material); this.rain.name = 'Rain particles / prototype'; this.group.add(this.rain);
  }
  update(delta) {
    this.clock += delta;
    if (this.rain) {
      const positions = this.rain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) { let y = positions.getY(i) - delta * 13; if (y < 0) y = 20 + (i % 17) * 0.1; positions.setY(i, y); }
      positions.needsUpdate = true;
    }
    if (this.door) this.door.rotation.y += ((this.doorOpen ? -1.25 : 0) - this.door.rotation.y) * Math.min(1, delta * 8);
    if (this.containerLid) this.containerLid.rotation.x += ((this.containerOpen ? -1.05 : 0) - this.containerLid.rotation.x) * Math.min(1, delta * 8);
  }
  dispose() {
    this.interactionSystem?.clear();
    this.group.traverse((object) => { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose()); else object.material?.dispose?.(); });
    this.scene.remove(this.group);
  }
}
