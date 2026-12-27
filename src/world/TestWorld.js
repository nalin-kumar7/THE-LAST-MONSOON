import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { createProceduralCharacter, ProceduralCharacterAnimator } from '../characters/ProceduralCharacter.js';

const COLORS = { earth: 0x252b2b, bark: 0x292326, leaf: 0x152e2b, warm: 0xff784f };

export class TestWorld {
  constructor(scene, logger, interactionSystem = null, collisionWorld = null, { quality = {}, materials = null } = {}) {
    this.scene = scene; this.logger = logger; this.interactionSystem = interactionSystem; this.collisionWorld = collisionWorld;
    this.quality = { foliageDensity: 1, viewDistance: 90, rainCount: 800, puddles: 9, planarReflections: false, ...quality }; this.materials = materials;
    this.wetMaterials = []; this.windMaterials = []; this.ripples = []; this.splashes = null; this.vegetationLods = []; this.spatialCells = 0;
    this.group = new THREE.Group(); this.group.name = 'Monsoon Test Ground';
    this.player = null; this.characterAnimator = null; this.clock = 0;
    this.stats = { instances: 0, objects: 0, spatialCells: 0 }; this.colliders = []; this.cameraBlockers = [];
    this.rain = null; this.door = null; this.containerLid = null; this.doorOpen = false; this.containerOpen = false;
    this.lanternLight = null; this.interactionMessages = [];
  }
  async build() {
    this.addGround(); this.addPath(); this.addRuinedStructures(); this.addVegetation();
    this.addPlayer(); this.addRainMist(); this.addWaterRipples(); this.addTestInteractables();
    this.scene.add(this.group);
    this.logger?.info('world', 'Monsoon Test Ground generated.', { ...this.stats, interactionPoints: this.interactionSystem?.diagnostics().registered ?? 0 });
    return this;
  }
  sampleGroundHeight(x, z) {
    // Matches the displaced PlaneGeometry below after its -90° X rotation.
    return Math.sin(x * 0.11) * 0.055 + Math.cos(z * 0.08) * 0.06 + Math.sin((x - z) * 0.045) * 0.08;
  }
  addGround() {
    const segments = this.quality.terrainSegments ?? 80;
    const geometry = new THREE.PlaneGeometry(180, 180, segments, segments);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i); const localY = positions.getY(i);
      positions.setZ(i, this.sampleGroundHeight(x, -localY));
    }
    geometry.computeVertexNormals();
    this.materials?.applyGeometryPBR(geometry);
    const terrainMaterial = this.materials?.createTerrainMaterial() ?? new THREE.MeshStandardMaterial({ color: COLORS.earth, roughness: 0.95, metalness: 0.02 });
    const ground = new THREE.Mesh(geometry, terrainMaterial);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'Terrain / placeholder';
    this.group.add(ground); this.stats.objects += 1;
    const grid = new THREE.GridHelper(180, 90, 0x59666a, 0x394246);
    grid.position.y = 0.012; grid.material.transparent = true; grid.material.opacity = 0.12; this.group.add(grid);
  }
  addPath() {
    const pathGeometry = new THREE.PlaneGeometry(5.6, 70); this.materials?.applyGeometryPBR(pathGeometry);
    const pathMaterial = this.materials?.createWetMaterial({ color: 0x353438, roughness: 0.42, metalness: 0.16, wetness: 0.9 }) ?? new THREE.MeshStandardMaterial({ color: 0x353438, roughness: 0.32, metalness: 0.18 });
    this.wetMaterials.push(pathMaterial);
    const path = new THREE.Mesh(pathGeometry, pathMaterial);
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.04, -9); path.receiveShadow = true; path.name = 'Wet stone path / placeholder'; this.group.add(path);
    for (let i = 0; i < this.quality.puddles; i += 1) {
      const puddleMaterial = this.materials?.createWetMaterial({ color: 0x42515b, roughness: 0.16, metalness: 0.2, wetness: 0.98, transparent: true, opacity: 0.82, clearcoat: 0.95 }) ?? new THREE.MeshPhysicalMaterial({ color: 0x42515b, roughness: 0.12, metalness: 0.24, transparent: true, opacity: 0.7, clearcoat: 0.9 });
      this.wetMaterials.push(puddleMaterial);
      const puddleGeometry = new THREE.CircleGeometry(0.55 + (i % 3) * 0.19, 24); this.materials?.applyGeometryPBR(puddleGeometry);
      const puddle = new THREE.Mesh(puddleGeometry, puddleMaterial);
      puddle.rotation.x = -Math.PI / 2; puddle.position.set(Math.sin(i * 2.4) * 1.8, 0.055, -30 + i * 6.3); puddle.scale.set(1.4, 0.65, 1); this.group.add(puddle);
    }
    if (this.quality.planarReflections) {
      const reflector = new Reflector(new THREE.PlaneGeometry(2.2, 7.5), { textureWidth: 512, textureHeight: 512, clipBias: 0.003, color: 0x87949b });
      reflector.rotation.x = -Math.PI / 2; reflector.position.set(0.1, 0.061, -31); reflector.name = 'Selective planar water reflection'; this.group.add(reflector); this.planarReflector = reflector;
    }
  }
  addRuinedStructures() {
    const wallMaterial = this.materials?.createPBRMaterial({ name: 'weathered-laterite-stone', baseColor: [65, 59, 57], roughness: 0.93, metalness: 0.015, repeat: 3 }) ?? new THREE.MeshStandardMaterial({ color: 0x413b3b, roughness: 0.92 });
    const trimMaterial = this.materials?.createPBRMaterial({ name: 'aged-timber-trim', baseColor: [102, 84, 73], roughness: 0.88, metalness: 0.02, repeat: 2 }) ?? new THREE.MeshStandardMaterial({ color: 0x665449, roughness: 0.86 });
    for (let i = 0; i < 5; i += 1) {
      const side = i % 2 === 0 ? -1 : 1; const z = -10 - Math.floor(i / 2) * 11;
      const width = 4 + (i % 3) * 0.8; const height = 2.6 + (i % 2) * 0.8;
      const wallGeometry = new THREE.BoxGeometry(width, height, 0.42); this.materials?.applyGeometryPBR(wallGeometry);
      const wall = new THREE.Mesh(wallGeometry, wallMaterial);
      const wallX = side * (7 + (i % 2)); const wallGround = this.sampleGroundHeight(wallX, z);
      wall.position.set(wallX, height / 2 + wallGround, z);
      wall.rotation.y = side * (0.04 + i * 0.015); wall.castShadow = true; wall.receiveShadow = true;
      wall.name = `Ruined wall placeholder ${i + 1}`; this.group.add(wall); this.cameraBlockers.push(wall);
      const halfW = width * 0.5 + 0.35;
      this.colliders.push({ minX: wall.position.x - halfW, maxX: wall.position.x + halfW, minZ: z - 0.55, maxZ: z + 0.55, minY: wallGround, maxY: wallGround + height + 0.2, id: wall.name });
      const lintelGeometry = new THREE.BoxGeometry(width + 0.25, 0.18, 0.62); this.materials?.applyGeometryPBR(lintelGeometry);
      const lintel = new THREE.Mesh(lintelGeometry, trimMaterial);
      lintel.position.set(wall.position.x, wall.position.y + height / 2 + 0.08, z); lintel.rotation.copy(wall.rotation); lintel.castShadow = true; this.group.add(lintel);
    }
  }
  addVegetation() {
    const density = Math.max(0.1, this.quality.foliageDensity);
    const count = Math.round(190 * density);
    const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.22, 3.8, 7); this.materials?.applyGeometryPBR(trunkGeometry);
    const leafGeometry = new THREE.ConeGeometry(1.15, 3.4, 7);
    const lowGeometry = new THREE.ConeGeometry(1.28, 3.15, 5);
    const trunkMaterial = this.materials?.createPBRMaterial({ name: 'wet-bark-pbr', baseColor: [43, 34, 31], roughness: 0.96, metalness: 0.01, repeat: 2 }) ?? new THREE.MeshStandardMaterial({ color: COLORS.bark, roughness: 1 });
    const leafMaterial = this.materials?.createWindFoliageMaterial({ color: COLORS.leaf }) ?? new THREE.MeshStandardMaterial({ color: COLORS.leaf, roughness: 0.98 });
    this.windMaterials.push(leafMaterial);
    const lowMaterial = new THREE.MeshStandardMaterial({ color: 0x183128, roughness: 1, flatShading: true });
    const cells = new Map();
    const seeded = (n) => { const value = Math.sin(n * 127.1 + 19.19) * 43758.5453; return value - Math.floor(value); };
    for (let i = 0; i < count; i += 1) {
      const angle = i * 2.399963; const radius = 13 + seeded(i + 4) * 39;
      const x = Math.cos(angle) * radius; const z = Math.sin(angle) * radius - 10;
      if (Math.abs(x) < 4.5 && z > -42 && z < 24) continue;
      const cellX = Math.floor(x / 24); const cellZ = Math.floor(z / 24); const key = `${cellX}:${cellZ}`;
      if (!cells.has(key)) cells.set(key, []);
      const scale = 0.68 + seeded(i + 81) * 0.62;
      cells.get(key).push({ x, z, scale, angle });
    }
    const dummy = new THREE.Object3D();
    for (const [key, trees] of cells) {
      const lod = new THREE.LOD(); lod.name = `Vegetation spatial cell ${key}`;
      const [cellX, cellZ] = key.split(':').map(Number); const centerX = (cellX + 0.5) * 24; const centerZ = (cellZ + 0.5) * 24; lod.position.set(centerX, 0, centerZ);
      const high = new THREE.Group();
      const trunks = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, trees.length);
      const canopies = new THREE.InstancedMesh(leafGeometry, leafMaterial, trees.length);
      for (let index = 0; index < trees.length; index += 1) {
        const tree = trees[index]; const ground = this.sampleGroundHeight(tree.x, tree.z);
        dummy.position.set(tree.x - centerX, 1.9 * tree.scale + ground, tree.z - centerZ); dummy.scale.set(tree.scale, tree.scale, tree.scale); dummy.rotation.y = tree.angle; dummy.updateMatrix(); trunks.setMatrixAt(index, dummy.matrix);
        dummy.position.set(tree.x - centerX, 4.9 * tree.scale + ground, tree.z - centerZ); dummy.scale.set(1.15 * tree.scale, tree.scale, 1.15 * tree.scale); dummy.updateMatrix(); canopies.setMatrixAt(index, dummy.matrix);
      }
      trunks.instanceMatrix.needsUpdate = true; canopies.instanceMatrix.needsUpdate = true; trunks.castShadow = true; canopies.castShadow = true; trunks.receiveShadow = true;
      high.add(trunks, canopies);
      const low = new THREE.Group();
      const lowCanopies = new THREE.InstancedMesh(lowGeometry, lowMaterial, trees.length);
      for (let index = 0; index < trees.length; index += 1) {
        const tree = trees[index]; dummy.position.set(tree.x - centerX, 3.55 * tree.scale + this.sampleGroundHeight(tree.x, tree.z), tree.z - centerZ); dummy.scale.set(1.05 * tree.scale, tree.scale, 1.05 * tree.scale); dummy.updateMatrix(); lowCanopies.setMatrixAt(index, dummy.matrix);
      }
      lowCanopies.instanceMatrix.needsUpdate = true; low.add(lowCanopies);
      lod.addLevel(high, 0); lod.addLevel(low, 48); lod.addLevel(new THREE.Group(), this.quality.viewDistance);
      lod.updateMatrixWorld(true); lod.frustumCulled = true; this.group.add(lod); this.vegetationLods.push(lod);
      this.stats.instances += trees.length * 3; this.stats.objects += 3;
    }
    this.spatialCells = cells.size; this.stats.spatialCells = cells.size;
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
    const count = this.quality.rainCount; const positions = new Float32Array(count * 3); let seed = 0x51a7;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < count; i += 1) { positions[i * 3] = (random() - 0.5) * 70; positions[i * 3 + 1] = random() * 22; positions[i * 3 + 2] = (random() - 0.5) * 70; }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x9cb6cc, size: 0.055, transparent: true, opacity: 0.42, depthWrite: false });
    this.rain = new THREE.Points(geometry, material); this.rain.name = 'GPU-friendly rain particle field'; this.group.add(this.rain);
    const splashPositions = new Float32Array(Math.max(80, Math.floor(count * 0.18)) * 3);
    this.splashes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xb4c8d5, size: 0.075, transparent: true, opacity: 0.58, depthWrite: false }));
    this.splashes.geometry.setAttribute('position', new THREE.BufferAttribute(splashPositions, 3)); this.splashAges = new Float32Array(splashPositions.length / 3); this.splashAges.fill(999); this.group.add(this.splashes);
  }
  addWaterRipples() {
    const count = Math.max(6, Math.floor(this.quality.puddles * 1.5));
    for (let i = 0; i < count; i += 1) {
      const material = new THREE.MeshBasicMaterial({ color: 0xa6c0cd, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
      const ripple = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.105, 24), material);
      ripple.rotation.x = -Math.PI / 2; ripple.position.set(Math.sin(i * 5.1) * 1.85, 0.067, -30 + (i % Math.max(1, this.quality.puddles)) * 6.3); ripple.visible = false; this.group.add(ripple);
      this.ripples.push({ mesh: ripple, age: 2 + i * 0.17, duration: 1.6 + (i % 4) * 0.25 });
    }
  }
  update(delta) {
    this.clock += delta;
    if (this.rain) {
      const positions = this.rain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) { let y = positions.getY(i) - delta * 13; positions.setX(i, positions.getX(i) + delta * 0.75); positions.setZ(i, positions.getZ(i) + delta * 0.28); if (y < 0) { y = 20 + (i % 17) * 0.1; const splashIndex = i % this.splashAges.length; this.splashAges[splashIndex] = 0.01; const splash = this.splashes.geometry.attributes.position; splash.setXYZ(splashIndex, positions.getX(i), 0.065, positions.getZ(i)); } positions.setY(i, y); }
      positions.needsUpdate = true;
      const splashPositions = this.splashes.geometry.attributes.position; for (let i = 0; i < this.splashAges.length; i += 1) this.splashAges[i] += delta; splashPositions.needsUpdate = true;
      this.splashes.visible = this.splashAges.some((age) => age < 0.16);
      this.rain.material.opacity = 0.25 + 0.16 * Math.min(1, this.quality.rainCount / 900);
    }
    for (const ripple of this.ripples) {
      ripple.age += delta; if (ripple.age > ripple.duration) { ripple.age = 0; ripple.mesh.visible = true; ripple.mesh.scale.setScalar(0.55); }
      const t = ripple.age / ripple.duration; ripple.mesh.visible = t < 1; ripple.mesh.scale.setScalar(0.6 + t * 3.8); ripple.mesh.material.opacity = (1 - t) * 0.28;
    }
    for (const material of this.wetMaterials) { material.userData.setTime?.(this.clock); material.userData.setWetness?.(0.78 + Math.sin(this.clock * 0.13) * 0.08); }
    for (const material of this.windMaterials) material.userData.setWind?.(this.clock, 0.22 + 0.12 * Math.sin(this.clock * 0.3));
    if (this.door) this.door.rotation.y += ((this.doorOpen ? -1.25 : 0) - this.door.rotation.y) * Math.min(1, delta * 8);
    if (this.containerLid) this.containerLid.rotation.x += ((this.containerOpen ? -1.05 : 0) - this.containerLid.rotation.x) * Math.min(1, delta * 8);
  }
  dispose() {
    this.interactionSystem?.clear();
    this.group.traverse((object) => { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose()); else object.material?.dispose?.(); });
    this.scene.remove(this.group);
  }
}
