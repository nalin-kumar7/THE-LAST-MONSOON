import * as THREE from 'three';
import { createProceduralCharacter, ProceduralCharacterAnimator } from '../characters/ProceduralCharacter.js';
import { MonsterBrain } from '../story/MonsterBrain.js';
import { createDevgaonMonster } from '../story/DevgaonMonster.js';
import { HorrorEventDirector } from '../story/HorrorEventDirector.js';
import { VillageSoundscape } from '../audio/VillageSoundscape.js';
import { DevgaonWorldExpansion } from './DevgaonWorldExpansion.js';
import { sampleDevgaonElevation, getDevgaonWorldSnapshot } from './DevgaonWorldMap.js';
import { DEVGAON_NPCS, VillagePopulationSystem } from './VillagePopulation.js';
import { NpcObstacleNavigation } from './NpcObstacleNavigation.js';

const MAT = {
  earth: new THREE.MeshStandardMaterial({ color: 0x68533b, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0x57483a, roughness: 0.98 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xb99b74, roughness: 0.94 }),
  ochre: new THREE.MeshStandardMaterial({ color: 0xa86d45, roughness: 0.95 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x754638, roughness: 0.93 }),
  tile: new THREE.MeshStandardMaterial({ color: 0x713c2e, roughness: 0.86 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x493126, roughness: 0.9 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x211914, roughness: 0.96 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x77736a, roughness: 0.96 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x393d3d, roughness: 0.45, metalness: 0.58 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x334d32, roughness: 0.96 }),
  leafDark: new THREE.MeshStandardMaterial({ color: 0x20392c, roughness: 1 }),
  warm: new THREE.MeshStandardMaterial({ color: 0xffbd70, emissive: 0xff7028, emissiveIntensity: 0.22 }),
};

/** Compact, walkable village chapter. Geometry is intentionally modular and asset-free. */
export class VillageSliceWorld {
  constructor(scene, logger, interactionSystem, collisionWorld, { quality = {}, materials = null, chapter = null, campaign = null } = {}) {
    this.scene = scene; this.logger = logger; this.interactionSystem = interactionSystem; this.collisionWorld = collisionWorld; this.quality = quality; this.materials = materials; this.chapter = chapter; this.campaign = campaign;
    this.group = new THREE.Group(); this.group.name = 'Devgaon — Village Slice';
    this.colliders = []; this.cameraBlockers = []; this.wetMaterials = []; this.rain = null; this.splashes = null; this.puddles = []; this.ripples = [];
    this.lamps = []; this.npcs = []; this.population = new VillagePopulationSystem(); this.clock = 0; this.phase = 'day'; this.playerHidden = false; this.caughtHandled = false;
    this.monsterBrain = new MonsterBrain(); this.monsterRoot = null; this.monsterAnimator = null; this.monsterOrigin = { x: 0.5, z: -39.5 }; this.monsterReleased = false;
    this.monsterPatrolRoute = [{ x: 0.5, z: -39.5 }, { x: 0.2, z: -34 }, { x: 0.15, z: -25 }, { x: -0.15, z: -14 }, { x: 0.5, z: -39.5 }];
    this.monsterNavigation = new NpcObstacleNavigation({ cellSize: 1.25, radius: 0.48, height: 2.8, maxNodes: 1600, searchMargin: 22, arrivalRadius: 1.5 });
    this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0; this.monsterBlockedTime = 0; this.monsterPerceptionTimer = 0; this.monsterLosCache = false; this.monsterFootstepTimer = 0; this.monsterBreathTimer = 0; this.activeNoiseEvent = null;
    this.horrorDirector = new HorrorEventDirector(); this.shadowFigure = null; this.shadowFigureTimer = 0; this.followingFootstepsTimer = 0; this.followingFootstepsSource = null; this.horrorViewDirection = new THREE.Vector3(); this.footprintsTimer = 0; this.familiarDoorEvent = null; this.bellEventTimer = 0; this.hideSpots = []; this.activeHideSpot = null;
    this.soundscape = new VillageSoundscape(logger); this.stats = { instances: 0, objects: 0, spatialCells: 0, villageHouses: 5, npcCount: DEVGAON_NPCS.length };
    this.player = null; this.characterAnimator = null; this.currentLayer = 'surface'; this.expansion = null; this.playerController = null; this.surfaceCameraBlockers = null; this.arrivalVehicleWheels = []; this.arrivalVehicleDriving = false; this.arrivalVehicleStartZ = 40; this.arrivalVehicleStopZ = 24;
  }

  async build() {
    this.addTerrainAndRoad(); this.addVillageHouses(); this.addShops(); this.addTreesAndStreetProps(); this.addLightingProps();
    this.addNPCs(); this.addWellAndEvidence(); this.addHidingPlace(); this.addVillageGate(); this.addArrivalSetpieces(); this.addPlayer(); this.addWeather(); this.addMonster(); this.addHorrorEventProps();
    this.scene.add(this.group);
    this.expansion = new DevgaonWorldExpansion(this.scene, this, { collisionWorld: this.collisionWorld, interactionSystem: this.interactionSystem, logger: this.logger, quality: this.quality }).build();
    this.logger?.info('village', 'Devgaon village chapter generated.', { houses: 5, npcs: this.npcs.length, interactions: this.interactionSystem?.diagnostics().registered ?? 0 });
    return this;
  }

  sampleGroundHeight(x, z) { return this.currentLayer === 'underground' ? -40 : sampleDevgaonElevation(x, z); }
  getWorldSnapshot() { return getDevgaonWorldSnapshot(this.player?.position.x ?? 0, this.player?.position.z ?? 0, this.currentLayer); }
  findRouteToRegion(targetRegionId) {
    if (!this.expansion?.navigation || !this.player) return null;
    return this.expansion.navigation.findRouteFromPosition(this.player.position.x, this.player.position.z, targetRegionId);
  }

  enterUnderground() {
    if (this.currentLayer === 'underground' || !this.expansion || !this.player) return 'The stair is already below the surface.';
    this.surfaceReturn = { x: this.player.position.x, z: this.player.position.z, rotation: this.player.rotation.y };
    this.player.removeFromParent(); this.expansion.undergroundRoot.add(this.player);
    this.player.position.set(this.expansion.undergroundEntry.x, -40, this.expansion.undergroundEntry.z + 6);
    this.player.rotation.y = 0; this.group.visible = false; this.currentLayer = 'underground'; this.expansion.setLayer('underground');
    this.cameraBlockers = this.expansion.undergroundCameraBlockers ?? [];
    if (this.playerController) { this.playerController.velocity.x = 0; this.playerController.velocity.z = 0; this.playerController.verticalVelocity = 0; this.playerController.grounded = true; }
    this.soundscape.setSpatialZone('underground');
    return { speaker: 'STONE STAIR', text: 'The stair descends beneath the temple. The air grows cold, and water moves somewhere beyond the carved pillars.' };
  }

  exitUnderground() {
    if (this.currentLayer !== 'underground' || !this.player || !this.expansion) return 'You are already outside.';
    this.player.removeFromParent(); this.group.add(this.player); this.group.visible = true;
    const x = this.expansion.undergroundEntry.x; const z = this.expansion.undergroundEntry.z + 8;
    this.player.position.set(x, sampleDevgaonElevation(x, z), z); this.player.rotation.y = Math.PI;
    this.currentLayer = 'surface'; this.expansion.setLayer('surface'); this.cameraBlockers = this.surfaceCameraBlockers ?? [];
    if (this.playerController) { this.playerController.velocity.x = 0; this.playerController.velocity.z = 0; this.playerController.verticalVelocity = 0; this.playerController.grounded = true; }
    this.soundscape.setSpatialZone('temple');
    return { speaker: 'TEMPLE STAIR', text: 'You climb back into the open air. The old temple stands silent above you.' };
  }
  add(mesh, parent = this.group, name = '') { if (name) mesh.name = name; parent.add(mesh); this.stats.objects += 1; return mesh; }
  box(parent, name, size, position, material, rotationY = 0, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material); mesh.position.set(...position); mesh.rotation.y = rotationY; mesh.castShadow = castShadow; mesh.receiveShadow = true; return this.add(mesh, parent, name);
  }
  addCollider(mesh, { minX, maxX, minZ, maxZ, minY = 0, maxY = 3, id }) {
    this.cameraBlockers.push(mesh); this.colliders.push({ minX, maxX, minZ, maxZ, minY, maxY, id });
  }

  addTerrainAndRoad() {
    const geometry = new THREE.PlaneGeometry(100, 110, this.quality.terrainSegments ?? 100, this.quality.terrainSegments ?? 100);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 1) pos.setZ(i, this.sampleGroundHeight(pos.getX(i), -pos.getY(i)));
    geometry.computeVertexNormals(); this.materials?.applyGeometryPBR(geometry);
    const ground = this.add(new THREE.Mesh(geometry, this.materials?.createTerrainMaterial() ?? MAT.earth), this.group, 'Laterite earth and grass terrain');
    this.localGround ??= []; this.localGround.push(ground);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    const roadGeo = new THREE.PlaneGeometry(5.8, 83, 14, 100);
    const roadPositions = roadGeo.attributes.position;
    for (let i = 0; i < roadPositions.count; i += 1) roadPositions.setZ(i, this.sampleGroundHeight(roadPositions.getX(i), -14 - roadPositions.getY(i)) + 0.065);
    roadPositions.needsUpdate = true; roadGeo.computeVertexNormals(); this.materials?.applyGeometryPBR(roadGeo);
    const roadMat = this.materials?.createWetMaterial({ color: 0x66533f, roughness: 0.76, metalness: 0.02, wetness: 0.12 }) ?? MAT.road;
    const road = this.add(new THREE.Mesh(roadGeo, roadMat), this.group, 'Devgaon main laterite village road'); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -14); road.receiveShadow = true; this.wetMaterials.push(roadMat);
    // Wheel ruts and roadside mud margins.
    for (const x of [-1.45, 1.45]) {
      const rutGeo = new THREE.PlaneGeometry(0.13, 77, 1, 60); const rutPos = rutGeo.attributes.position;
      for (let i = 0; i < rutPos.count; i += 1) rutPos.setZ(i, this.sampleGroundHeight(x + rutPos.getX(i), -14 - rutPos.getY(i)) + 0.085);
      rutPos.needsUpdate = true; rutGeo.computeVertexNormals();
      const rut = this.add(new THREE.Mesh(rutGeo, new THREE.MeshStandardMaterial({ color: 0x40372e, roughness: 1, transparent: true, opacity: 0.45 })), this.group, 'Cart wheel rut');
      rut.rotation.x = -Math.PI / 2; rut.position.set(x, 0, -14);
    }
    const vergeGeo = new THREE.PlaneGeometry(30, 83, 40, 100); const vergePos = vergeGeo.attributes.position;
    for (let i = 0; i < vergePos.count; i += 1) vergePos.setZ(i, this.sampleGroundHeight(vergePos.getX(i), -14 - vergePos.getY(i)) - 0.018);
    vergePos.needsUpdate = true; vergeGeo.computeVertexNormals();
    const verge = new THREE.Mesh(vergeGeo, MAT.earth); this.localGround.push(verge); verge.rotation.x = -Math.PI / 2; verge.position.set(0, 0, -14); this.add(verge);
    this.addPuddles();
  }

  addPuddles() {
    const wet = this.materials?.createWetMaterial({ color: 0x43515a, roughness: 0.12, metalness: 0.14, wetness: 1, transparent: true, opacity: 0.88, clearcoat: 1 }) ?? new THREE.MeshPhysicalMaterial({ color: 0x43515a, roughness: 0.12, metalness: 0.12, transparent: true, opacity: 0.86, clearcoat: 1 });
    this.wetMaterials.push(wet);
    const coords = [[-1.2, -9, 0.8], [1.3, -17, 0.64], [-0.7, -26, 0.9], [1.1, -36, 0.7], [-2.0, -42, 0.55], [2.0, -4, 0.55]];
    for (const [x, z, scale] of coords) {
      const puddle = this.add(new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), wet), this.group, 'Rain puddle — reflective wet surface');
      puddle.rotation.x = -Math.PI / 2; puddle.position.set(x, this.sampleGroundHeight(x, z) + 0.075, z); puddle.scale.set(scale * 1.45, scale * 0.72, 1); puddle.visible = false; this.puddles.push(puddle);
      const ring = this.add(new THREE.Mesh(new THREE.RingGeometry(0.08, 0.12, 28), new THREE.MeshBasicMaterial({ color: 0xc5d3dc, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })), this.group, 'Puddle ripple');
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, this.sampleGroundHeight(x, z) + 0.084, z); ring.visible = false; this.ripples.push({ mesh: ring, age: 0, duration: 1.9 + scale });
    }
  }

  addVillageHouses() {
    const homes = [
      { x: -8.0, z: -5.5, color: 'plaster', id: 'front-west' },
      { x: 8.0, z: -11, color: 'ochre', id: 'front-east' },
      { x: -8.2, z: -21, color: 'brick', id: 'middle-west' },
      { x: 8.0, z: -27, color: 'plaster', id: 'middle-east' },
      { x: -7.8, z: -35, color: 'ochre', id: 'old-west' },
    ];
    homes.forEach((home, index) => this.createHouse(home, index));
  }

  createHouse(home, index) {
    const root = new THREE.Group(); root.position.set(home.x, this.sampleGroundHeight(home.x, home.z), home.z); root.name = `Indian village house — ${home.id}`; this.add(root);
    const front = home.x < 0 ? 1 : -1; const wallMat = MAT[home.color]; const w = 4.8; const d = 4.5; const h = 2.7;
    this.box(root, 'House back wall', [0.22, h, d], [-front * 2.28, h / 2, 0], wallMat);
    this.box(root, 'House side wall left', [w, h, 0.22], [0, h / 2, -d / 2], wallMat);
    this.box(root, 'House side wall right', [w, h, 0.22], [0, h / 2, d / 2], wallMat);
    this.box(root, 'Front wall left pier', [0.22, h, 1.42], [front * 2.28, h / 2, -1.54], wallMat);
    this.box(root, 'Front wall right pier', [0.22, h, 1.42], [front * 2.28, h / 2, 1.54], wallMat);
    this.box(root, 'Front lintel', [0.24, 0.35, 1.72], [front * 2.28, 2.52, 0], wallMat);
    const floor = this.box(root, 'Interior stone and cow-dung floor', [4.3, 0.12, 4.05], [0, 0.06, 0], new THREE.MeshStandardMaterial({ color: 0x71634f, roughness: 1 }), 0, false);
    const door = this.box(root, 'Weathered wooden door', [0.12, 2.05, 1.0], [front * 2.17, 1.08, 0], MAT.wood); door.visible = true;
    const doorCollider = { minX: home.x + front * 2.10 - 0.12, maxX: home.x + front * 2.10 + 0.12, minZ: home.z - 0.52, maxZ: home.z + 0.52, minY: 0, maxY: 2.1, id: `${home.id}-door` };
    this.colliders.push(doorCollider);
    let houseRecord = null;
    const doorId = `door-${home.id}`;
    this.interactionSystem.register({ id: doorId, type: 'door', label: `${home.id} house door`, prompt: 'E  OPEN HOUSE DOOR', object: door, position: () => door.getWorldPosition(new THREE.Vector3()), range: 2.5, interact: () => {
      const record = this.interactionSystem.records.get(doorId);
      if (houseRecord?.doorOpening) return { speaker: 'YOU', text: 'The door is slowly moving by itself.' };
      if (!houseRecord?.doorOpen) { this.collisionWorld?.removeBox(doorCollider.id); if (houseRecord) houseRecord.doorOpen = true; door.rotation.y = front * 1.08; if (record) record.prompt = 'E  CLOSE HOUSE DOOR'; return { speaker: 'YOU', text: 'The wooden door creaks open.' }; }
      const nearDoorway = this.player && Math.abs(this.player.position.x - (home.x + front * 2.15)) < 0.85 && Math.abs(this.player.position.z - home.z) < 0.9;
      if (nearDoorway) return { speaker: 'YOU', text: 'Step clear of the doorway before closing it.' };
      if (this.collisionWorld) this.collisionWorld.addBox(doorCollider); if (houseRecord) houseRecord.doorOpen = false; door.rotation.y = 0; if (record) record.prompt = 'E  OPEN HOUSE DOOR'; return { speaker: 'YOU', text: 'You close the wooden door.' };
    } });
    // Clay-tiled pitched roof with individually readable tile courses.
    const roofL = this.box(root, 'Clay roof west slope', [2.85, 0.2, 5.15], [-0.98, 2.78, 0], MAT.tile, -0.43);
    const roofR = this.box(root, 'Clay roof east slope', [2.85, 0.2, 5.15], [0.98, 2.78, 0], MAT.tile, 0.43);
    roofL.rotation.z = 0.43; roofR.rotation.z = -0.43;
    for (const side of [-1, 1]) {
      for (let row = 0; row < 5; row += 1) {
        const tile = this.box(root, 'Terracotta roof tile course', [0.56, 0.055, 0.84], [side * (0.28 + row * 0.48), 3.23 - row * 0.19, -1.75], MAT.ochre, 0, false);
        tile.rotation.z = side * 0.43;
      }
    }
    this.box(root, 'Ridge cap', [0.24, 0.22, 5.3], [0, 3.48, 0], MAT.ochre);
    // Interior: charpai, trunk, brass pot and wall lamp.
    this.box(root, 'Rope charpai frame', [1.75, 0.18, 0.92], [-0.65, 0.48, -1.25], MAT.wood);
    this.box(root, 'Charpai woven rope', [1.67, 0.045, 0.84], [-0.65, 0.59, -1.25], new THREE.MeshStandardMaterial({ color: 0xa78f69, roughness: 1 }), 0, false);
    this.box(root, 'Low wooden trunk', [0.78, 0.55, 0.55], [0.85, 0.34, -1.4], MAT.darkWood);
    const pot = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), new THREE.MeshStandardMaterial({ color: 0x977347, metalness: 0.48, roughness: 0.48 })), root, 'Brass water pot'); pot.position.set(0.72, 0.34, 1.32); pot.scale.y = 0.78;
    const lamp = new THREE.PointLight(0xffa85f, 0.0, 7, 2); lamp.position.set(front * 1.6, 2.05, 1.25); root.add(lamp);
    this.interiorLamps ??= []; this.interiorLamps.push(lamp);
    // Window shutters and a small verandah.
    for (const z of [-1.65, 1.65]) {
      this.box(root, 'Timber window frame', [0.15, 0.9, 0.78], [front * 2.25, 1.55, z], MAT.darkWood);
      this.box(root, 'Window shutter', [0.06, 0.74, 0.62], [front * 2.17, 1.55, z], MAT.wood);
    }
    this.box(root, 'Verandah step', [0.75, 0.22, 2.4], [front * 2.68, 0.11, 0], MAT.stone);
    // Collider walls; interior is open and traversable through the front doorway.
    const gx = home.x; const gz = home.z; const t = 0.25;
    const frontX = gx + front * 2.28; const backX = gx - front * 2.28;
    this.colliders.push({ minX: backX - 0.16, maxX: backX + 0.16, minZ: gz - 2.2, maxZ: gz + 2.2, minY: 0, maxY: h, id: `${home.id}-back` });
    this.colliders.push({ minX: gx - 2.25, maxX: gx + 2.25, minZ: gz - 2.3, maxZ: gz - 2.12, minY: 0, maxY: h, id: `${home.id}-side-a` });
    this.colliders.push({ minX: gx - 2.25, maxX: gx + 2.25, minZ: gz + 2.12, maxZ: gz + 2.3, minY: 0, maxY: h, id: `${home.id}-side-b` });
    this.colliders.push({ minX: frontX - 0.16, maxX: frontX + 0.16, minZ: gz - 2.2, maxZ: gz - 0.83, minY: 0, maxY: h, id: `${home.id}-front-left` });
    this.colliders.push({ minX: frontX - 0.16, maxX: frontX + 0.16, minZ: gz + 0.83, maxZ: gz + 2.2, minY: 0, maxY: h, id: `${home.id}-front-right` });
    // The wall meshes also act as camera/monster line-of-sight occluders.
    root.traverse((object) => { if (object.isMesh && /wall|pier|lintel/i.test(object.name)) this.cameraBlockers.push(object); });
    this.cameraBlockers.push(door);
    this.houses ??= []; houseRecord = { root, lamp, door, doorCollider, front, home, doorOpen: false, doorOpening: false }; this.houses.push(houseRecord);
    if (index === 0 || index === 2) {
      const cupboard = this.box(root, 'Tall teak cupboard hiding place', [0.92, 1.86, 0.58], [-0.92, 0.94, 1.18], MAT.darkWood);
      const hidePoint = root.localToWorld(new THREE.Vector3(-0.72, 0, 1.48));
      const exitPoint = root.localToWorld(new THREE.Vector3(0.72, 0, 1.48));
      this.registerHidingSpot({ id: `house-cupboard-${index}`, label: 'Cupboard', object: cupboard, position: hidePoint, exit: exitPoint, concealment: 0.93 });
    }
    if (index === 0) this.registerInteriorClue(root, home);
  }

  registerInteriorClue(root, home) {
    const photo = this.add(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.035), new THREE.MeshStandardMaterial({ color: 0x92785d, roughness: 0.85 })), root, 'Family photograph dated 1998');
    photo.position.set(0.9, 1.62, 0.08); photo.rotation.y = Math.PI / 2;
    this.interactionSystem.register({ id: 'village-family-photo', type: 'inspectable', label: 'Family photograph', prompt: 'E  EXAMINE PHOTOGRAPH', object: photo, position: () => photo.getWorldPosition(new THREE.Vector3()), range: 2.4, interact: () => { const clue = this.chapter.inspectOptionalClue('family-photo'); return { speaker: 'OLD HOUSE', text: clue.text, notebookEntries: [{ id: 'family-photo', title: 'Family photograph · July 1998', description: clue.text, type: 'photograph', source: 'Old west house' }] }; } });
    const letter = this.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.24), new THREE.MeshStandardMaterial({ color: 0xd9c8a5, roughness: 0.98 })), root, 'Water-stained sealed letter');
    letter.position.set(0.72, 1.28, 0.12); letter.rotation.y = 0.12; this.letterObject = letter;
    this.interactionSystem.register({ id: 'village-sealed-letter', type: 'inspectable', label: 'Water-stained letter', prompt: 'E  READ THE LETTER', object: letter, position: () => letter.getWorldPosition(new THREE.Vector3()), range: 2.4, visible: () => !this.collectedWorldItems?.has('sealed-letter'), interact: () => { this.collectedWorldItems?.add('sealed-letter'); letter.visible = false; return { speaker: 'OLD HOUSE · LETTER', text: 'The letter is dated 17 July 1998: “Do not let them open the well again. The passenger list is not a list of the living.” The signature has washed away.', itemPickup: 'sealed-letter', notebookEntries: [{ id: 'sealed-letter', title: 'Water-stained letter', description: 'Dated 17 July 1998: “Do not let them open the well again. The passenger list is not a list of the living.” The signature has washed away.', type: 'document', source: 'Old west house' }] }; } });
  }

  addShops() {
    this.teaStall = this.createStall({ x: -4.15, z: -7.2, name: 'Kamala’s tea stall', awning: 0x7c463b, type: 'tea' });
    this.samosaStall = this.createStall({ x: 4.15, z: -15.2, name: 'Raghu’s samosa cart', awning: 0x8c6939, type: 'samosa' });
    // Tea stove, aluminium kettle, glasses and a bench.
    this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.55, 16), MAT.metal), this.teaStall, 'Tea stove');
    const kettle = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: 0x777e80, metalness: 0.72, roughness: 0.3 })), this.teaStall, 'Aluminium kettle'); kettle.position.set(0.55, 1.18, 0.12); kettle.scale.y = 0.72;
    for (let i = 0; i < 3; i += 1) { const cup = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.15, 12), new THREE.MeshStandardMaterial({ color: 0xc6bba7, roughness: 0.32 })), this.teaStall, 'Cutting chai glass'); cup.position.set(-0.45 + i * 0.24, 1.15, 0.1); }
    this.box(this.samosaStall, 'Iron kadai', [0.9, 0.16, 0.72], [0.1, 1.08, 0.05], MAT.metal);
    const samosaMat = new THREE.MeshStandardMaterial({ color: 0xb87832, roughness: 0.8 });
    for (let i = 0; i < 5; i += 1) { const samosa = this.add(new THREE.Mesh(new THREE.TetrahedronGeometry(0.15), samosaMat), this.samosaStall, 'Fresh samosa'); samosa.position.set(-0.45 + (i % 3) * 0.3, 1.23, -0.18 + Math.floor(i / 3) * 0.3); }
    const storeroom = new THREE.Group(); storeroom.position.set(-6.2, this.sampleGroundHeight(-6.2, -6.1), -6.1); this.add(storeroom, this.group, 'Tea stall storeroom and hiding place');
    this.box(storeroom, 'Storeroom wall', [2.4, 2.5, 0.18], [0, 1.25, -1.0], MAT.brick);
    this.box(storeroom, 'Storeroom side wall', [0.18, 2.5, 2.1], [-1.1, 1.25, 0], MAT.brick);
    this.box(storeroom, 'Storeroom side wall', [0.18, 2.5, 2.1], [1.1, 1.25, 0], MAT.brick);
    this.box(storeroom, 'Rice sacks', [0.7, 0.65, 0.6], [-0.55, 0.34, 0.35], new THREE.MeshStandardMaterial({ color: 0x9a8867, roughness: 1 }));
    this.hideObject = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.2), MAT.darkWood); this.hideObject.position.set(-6.2, this.sampleGroundHeight(-6.2, -6.1) + 0.8, -5.15); this.add(this.hideObject, this.group, 'Hide behind tea stall storeroom shutter');
    this.cameraBlockers.push(this.hideObject);
    this.colliders.push({ minX: -7.4, maxX: -5.0, minZ: -7.2, maxZ: -7.0, minY: 0, maxY: 2.5, id: 'tea-store-back-wall' });
    this.colliders.push({ minX: -7.4, maxX: -7.2, minZ: -7.1, maxZ: -5.05, minY: 0, maxY: 2.5, id: 'tea-store-left-wall' });
    this.colliders.push({ minX: -5.2, maxX: -5.0, minZ: -7.1, maxZ: -5.05, minY: 0, maxY: 2.5, id: 'tea-store-right-wall' });
    this.collectedWorldItems = new Set();
    const lantern = new THREE.Group(); lantern.position.set(1.65, this.sampleGroundHeight(1.65, 12.5), 12.5); this.add(lantern, this.group, 'Oil lantern pickup');
    const lanternBody = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.34, 10), MAT.metal), lantern, 'Brass oil lantern'); lanternBody.position.y = 0.24;
    const lanternGlass = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), MAT.warm), lantern, 'Lantern glass'); lanternGlass.position.y = 0.28;
    this.worldPickups = new Map([['oil-lantern', lantern], ['sealed-letter', this.letterObject]]);
    this.interactionSystem.register({ id: 'pickup-oil-lantern', type: 'pickup', label: 'Oil lantern', prompt: 'E  PICK UP OIL LANTERN', object: lantern, range: 2.5, visible: () => !this.collectedWorldItems.has('oil-lantern'), interact: () => { this.collectedWorldItems.add('oil-lantern'); lantern.visible = false; return { speaker: 'YOU', text: 'You pick up the oil lantern. Press I to open your bag and use it when the path gets dark.', itemPickup: 'oil-lantern' }; } });
  }

  createStall({ x, z, name, awning, type }) {
    const root = new THREE.Group(); root.position.set(x, this.sampleGroundHeight(x, z), z); root.name = name; this.add(root);
    const awningMat = new THREE.MeshStandardMaterial({ color: awning, roughness: 0.88 });
    for (const px of [-1.2, 1.2]) for (const pz of [-0.82, 0.82]) this.box(root, `${type} stall timber post`, [0.11, 2.3, 0.11], [px, 1.15, pz], MAT.wood);
    const counter = this.box(root, `${type} stall counter`, [2.75, 0.92, 1.05], [0, 0.62, 0.05], MAT.wood);
    this.cameraBlockers.push(counter);
    this.colliders.push({ minX: x - 1.48, maxX: x + 1.48, minZ: z - 0.62, maxZ: z + 0.72, minY: root.position.y, maxY: root.position.y + 1.22, id: `${type}-stall-counter` });
    this.box(root, `${type} stall counter top`, [2.95, 0.12, 1.2], [0, 1.14, 0.05], MAT.darkWood);
    const canopy = this.box(root, `${type} stall fabric awning`, [3.15, 0.12, 2.4], [0, 2.38, 0], awningMat); canopy.rotation.z = 0.035;
    this.box(root, `${type} stall rear shelf`, [2.2, 0.12, 0.35], [0, 1.72, -0.62], MAT.wood);
    return root;
  }

  addTreesAndStreetProps() {
    const treeSpecs = [[-13, -2], [13, -5], [-13, -14], [14, -20], [-13, -29], [13, -34], [3, -38], [-12, -40], [11, 8]];
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 4.6, 8); const canopyGeo = new THREE.SphereGeometry(2.35, 9, 7);
    const trunks = new THREE.InstancedMesh(trunkGeo, MAT.wood, treeSpecs.length); const crowns = new THREE.InstancedMesh(canopyGeo, MAT.leaf, treeSpecs.length);
    const dummy = new THREE.Object3D();
    treeSpecs.forEach(([x, z], index) => {
      const y = this.sampleGroundHeight(x, z); dummy.position.set(x, y + 2.25, z); dummy.updateMatrix(); trunks.setMatrixAt(index, dummy.matrix);
      dummy.position.set(x, y + 5.0, z); dummy.scale.set(1.05, 0.88, 1.15); dummy.updateMatrix(); crowns.setMatrixAt(index, dummy.matrix);
    });
    trunks.instanceMatrix.needsUpdate = true; crowns.instanceMatrix.needsUpdate = true; trunks.castShadow = true; crowns.castShadow = true;
    this.add(trunks, this.group, 'Instanced village tree trunks'); this.add(crowns, this.group, 'Instanced village tree canopy'); this.stats.instances += treeSpecs.length * 2;
    // Banyan roots and shrine tree anchor.
    const banyan = new THREE.Group(); banyan.position.set(0.8, this.sampleGroundHeight(0.8, -39), -39); this.add(banyan, this.group, 'Old banyan at sealed well');
    const main = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 6.5, 10), MAT.wood), banyan, 'Banyan trunk'); main.position.y = 3.2;
    for (let i = 0; i < 8; i += 1) { const root = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, 4.8, 6), MAT.wood), banyan, 'Banyan hanging root'); root.position.set(Math.cos(i * Math.PI / 4) * 2.4, 2.5, Math.sin(i * Math.PI / 4) * 2.4); root.rotation.z = Math.cos(i * Math.PI / 4) * 0.22; root.rotation.x = Math.sin(i * Math.PI / 4) * 0.22; }
    const crown = this.add(new THREE.Mesh(new THREE.SphereGeometry(5.2, 12, 9), MAT.leafDark), banyan, 'Banyan crown'); crown.position.y = 6.6; crown.scale.set(1.4, 0.65, 1.25);
    // Hand-pump, bicycle, grain sacks, clay pots, benches and power poles.
    const pump = new THREE.Group(); pump.position.set(2.4, this.sampleGroundHeight(2.4, -23), -23); this.add(pump, this.group, 'Village hand pump');
    this.box(pump, 'Hand pump pedestal', [0.38, 0.9, 0.38], [0, 0.45, 0], MAT.stone); this.box(pump, 'Hand pump spout', [0.8, 0.08, 0.1], [0.35, 0.84, 0], MAT.metal);
    const bicycle = new THREE.Group(); bicycle.position.set(-3.0, this.sampleGroundHeight(-3, -20), -20); this.add(bicycle, this.group, 'Leant village bicycle');
    for (const z of [-0.55, 0.55]) { const wheel = this.add(new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 7, 18), MAT.metal), bicycle, 'Bicycle wheel'); wheel.position.set(0, 0.45, z); }
    this.box(bicycle, 'Bicycle frame top tube', [0.9, 0.045, 0.05], [0, 0.7, 0], MAT.metal);
    for (const [x, z] of [[-2.7, -4], [2.8, -19], [-3.1, -31], [2.9, -35]]) {
      const pot = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x9c5839, roughness: 0.95 })), this.group, 'Clay water pot'); pot.position.set(x, this.sampleGroundHeight(x, z) + 0.25, z);
    }
    for (const z of [-4, -25, -43]) this.createStreetLamp(z);
  }

  createStreetLamp(z) {
    const x = z % 2 ? 2.45 : -2.45; const root = new THREE.Group(); root.position.set(x, this.sampleGroundHeight(x, z), z); this.add(root, this.group, 'Village street lamp');
    this.box(root, 'Street lamp pole', [0.09, 4.6, 0.09], [0, 2.3, 0], MAT.metal);
    const globe = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), MAT.warm), root, 'Street lamp glass'); globe.position.y = 4.48;
    const light = new THREE.PointLight(0xffad64, 0, 11, 2); light.position.y = 4.5; root.add(light); this.lamps.push(light);
  }

  addLightingProps() {
    this.shopLights = [];
    for (const shop of [this.teaStall, this.samosaStall]) { const light = new THREE.PointLight(0xff9e5d, 0.7, 10, 2); light.position.set(0, 2.3, 0); shop.add(light); this.shopLights.push(light); }
    this.stormFlash = new THREE.PointLight(0xc5ddff, 0, 75, 1.2); this.stormFlash.position.set(0, 24, -26); this.group.add(this.stormFlash);
  }

  makeVillager(profile) {
    const { id, name, appearance } = profile;
    const x = profile.work.x; const z = profile.work.z;
    const root = new THREE.Group(); root.position.set(x, this.sampleGroundHeight(x, z), z); root.name = `${name} — ${profile.title}`; this.add(root);
    const cloth = new THREE.MeshStandardMaterial({ color: appearance.color, roughness: 0.98 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x986f58, roughness: 0.9 });
    const accent = new THREE.MeshStandardMaterial({ color: appearance.accent, roughness: 0.92 });
    const body = this.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.78, 4, 9), cloth), root, `${name} body`); body.position.y = 0.88; body.castShadow = true;
    const head = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), skin), root, `${name} head`); head.position.y = 1.55;
    const hair = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 8), accent), root, `${name} ${appearance.accessory}`); hair.position.y = 1.72; hair.scale.set(1.08, 0.48, 1.08);
    if (appearance.accessory === 'straw-hat' || appearance.accessory === 'cap') {
      const brim = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.055, 12), accent), root, `${name} hat brim`); brim.position.y = 1.72;
    }
    if (appearance.accessory === 'braid') {
      const braid = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.55, 7), accent), root, `${name} braid`); braid.position.set(0, 1.28, -0.2); braid.rotation.x = -0.25;
    }
    const npc = { id, name, root, home: { ...profile.home }, start: root.position.clone(), profile, bob: Math.random() * 6 };
    this.npcs.push(npc); return npc;
  }

  addNPCs() {
    for (const profile of DEVGAON_NPCS) {
      const npc = this.makeVillager(profile);
      const legacyId = profile.legacyId;
      this.interactionSystem.register({
        id: `talk-${profile.id}`, type: 'npc', label: `${profile.name} · ${profile.title}`,
        prompt: profile.shop ? `E  TALK / SHOP · ${profile.name.toUpperCase()}` : `E  TALK TO ${profile.name.toUpperCase()}`, object: npc.root,
        position: () => { npc.interactionPoint ??= new THREE.Vector3(); npc.interactionOffset ??= new THREE.Vector3(0, 1.18, 0); return npc.root.getWorldPosition(npc.interactionPoint).add(npc.interactionOffset); },
        range: 3.5,
        interact: () => {
          const previousVisits = this.population.get(profile.id)?.visits ?? 0;
          const chapterResponse = legacyId && this.chapter && ['day', 'sunset'].includes(this.phase) ? this.chapter.talkTo(legacyId) : null;
          const response = this.population.talk(profile.id, { phase: this.phase, protagonistId: this.population.protagonistId });
          let text = response.text;
          if (chapterResponse?.text && previousVisits === 0) text += ` ${chapterResponse.text}`;
          if (profile.id === 'raghunath' && previousVisits === 0 && this.campaign) text += ` ${this.campaign.introForCharacter(this.population.protagonistId, this.population.language)}`;
          const campaignLine = this.campaign?.dialogueFor(profile.id, this.population.language);
          if (campaignLine) text += ` ${campaignLine}`;
          const sideQuestLine = this.phase11Director?.dialogueForNpc(profile.id, this.population.language);
          if (sideQuestLine) text += ` ${sideQuestLine}`;
          if (profile.shop && previousVisits > 0) {
            const purchase = this.population.purchase(profile.id);
            text += ` ${purchase.text}`;
            if (purchase.ok && this.chapter?.inventory) this.chapter.inventory.add(profile.shop.item);
          }
          const tracked = this.campaign?.trackedEvents?.().includes(`npc:${profile.id}`);
          return { speaker: response.speaker, text, npcInteraction: profile.id, objective: this.chapter?.objective, economy: this.population.snapshot(), knowledge: response.knowledge, trust: response.trust, suspicion: response.suspicion, storyEvent: tracked ? `npc:${profile.id}` : null };
        },
      });
    }
  }

  addWellAndEvidence() {
    const well = new THREE.Group(); well.position.set(0.2, this.sampleGroundHeight(0.2, -42), -42); this.add(well, this.group, 'Sealed village well');
    const stone = new THREE.MeshStandardMaterial({ color: 0x77746b, roughness: 0.96 });
    for (let i = 0; i < 12; i += 1) { const angle = i * Math.PI / 6; const block = this.add(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.78, 0.34), stone), well, 'Old well cut-stone ring'); block.position.set(Math.cos(angle) * 1.08, 0.39, Math.sin(angle) * 1.08); block.rotation.y = -angle; }
    const cover = this.add(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.22, 12), MAT.darkWood), well, 'Old well timber seal'); cover.position.y = 0.83;
    const bellBeam = this.box(well, 'Old bell cross beam', [3.6, 0.14, 0.16], [0, 3.0, 0], MAT.wood);
    const rope = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 7), MAT.darkWood), well, 'Bell rope'); rope.position.set(0, 2.0, 0.12);
    const bell = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), MAT.metal), well, 'Iron bell'); bell.position.set(0, 2.35, 0.12);
    this.bellMesh = bell; this.bellRoot = well; this.bellRopeObject = rope;
    this.evidenceMesh = this.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshStandardMaterial({ color: 0xd3a65c, emissive: 0x7b4318, emissiveIntensity: 0.55, metalness: 0.72, roughness: 0.24 })), well, 'Brass anklet evidence');
    this.evidenceMesh.position.set(1.75, 0.48, 0.1); this.evidenceMesh.visible = false;
    this.interactionSystem.register({ id: 'sealed-well-evidence', type: 'inspectable', label: 'The loose stone at the well', prompt: 'E  SEARCH BENEATH THE LOOSE STONE', object: well, range: 3.3, visible: () => this.chapter.canInspectEvidence(), interact: () => {
      const result = this.chapter.findEvidence(); if (result.ok) { this.evidenceMesh.visible = true; this.stormQueued = true; }
      return { speaker: result.speaker ?? 'OLD WELL', text: result.text, objective: result.objective, itemPickup: result.ok ? 'brass-anklet' : null, notebookEntries: result.ok ? [{ id: 'well-anklet', title: 'Brass anklet beneath the well', description: result.text, type: 'evidence', source: 'Sealed village well' }, { id: 'well-photograph', title: 'Photograph dated 17 July 1998', description: 'The photograph shows the selected protagonist standing beside the well in the same clothes worn now.', type: 'photograph', source: 'Sealed village well' }] : [] , storyEvent: result.ok ? 'clue:well-anklet' : null };
    } });
    this.interactionSystem.register({ id: 'sealed-well-final-encounter', type: 'environment', label: 'Sealed well', prompt: 'E  CALL THE PRESENCE BACK', object: well, range: 3.3, visible: () => Boolean(this.campaign?.isMissionActive('the-47th-night') && !this.campaign.has('final:started') && ['storm', 'night'].includes(this.chapter?.phase)), interact: () => ({ speaker: 'SEALED WELL', text: 'The brass anklet grows cold. Somewhere below the stones, something answers. There is no going back now.', storyEvent: 'final:started' }) });
    this.interactionSystem.register({ id: 'village-bell-rope', type: 'inspectable', label: 'Bell rope', prompt: 'E  EXAMINE THE BELL ROPE', object: rope, position: () => rope.getWorldPosition(new THREE.Vector3()), range: 2.8, visible: () => this.phase !== 'day', interact: () => { const clue = this.chapter.inspectOptionalClue('bell-rope'); this.ringWellBell(true); return { speaker: 'OLD WELL', text: clue.text, notebookEntries: [{ id: 'bell-rope', title: 'The tied bell rope', description: clue.text, type: 'clue', source: 'Sealed village well' }] }; } });
    this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0x8f6a43, roughness: 1 })), well, 'Offering bowl').position.set(-1.3, 0.08, 0.3);
  }

  addHidingPlace() {
    this.hidePosition = { x: -6.35, y: this.sampleGroundHeight(-6.35, -6.1), z: -6.1 };
    const shutter = this.hideObject;
    this.registerHidingSpot({ id: 'tea-stall-storeroom', label: 'Storeroom', object: shutter, position: this.hidePosition, exit: { x: -4.55, y: this.sampleGroundHeight(-4.55, -6.2), z: -6.2 }, concealment: 0.62 });
  }

  registerHidingSpot({ id, label, object, position, exit, concealment = 0.85 }) {
    const spot = { id, label, object, position: { x: position.x, y: position.y ?? this.sampleGroundHeight(position.x, position.z), z: position.z }, exit: { x: exit.x, y: exit.y ?? this.sampleGroundHeight(exit.x, exit.z), z: exit.z }, concealment };
    this.hideSpots.push(spot);
    this.interactionSystem.register({ id: `hide-${id}`, type: 'environment', label, prompt: `E  HIDE IN ${label.toUpperCase()}`, object, position: () => object.getWorldPosition(new THREE.Vector3()), range: 2.65, interact: () => {
      this.enterHiding(spot);
      return { speaker: 'YOU', text: `You slip into the ${label.toLowerCase()} and hold still. Rain ticks against the wood outside.` };
    } });
    return spot;
  }

  enterHiding(spot = this.hideSpots[0]) {
    if (this.playerHidden || !this.player || !spot) return false;
    this.activeHideSpot = spot;
    this.player.position.set(spot.position.x, spot.position.y, spot.position.z);
    this.player.visible = false; this.playerHidden = true; this.hiddenElapsed = 0; this.chapter.setHidden(true); return true;
  }
  exitHiding() {
    if (!this.playerHidden || !this.player) return false;
    const spot = this.activeHideSpot;
    const exit = spot?.exit ?? { x: -4.55, y: this.sampleGroundHeight(-4.55, -6.2), z: -6.2 };
    this.player.visible = true; this.player.position.set(exit.x, exit.y, exit.z);
    this.playerHidden = false; this.hiddenElapsed = 0; this.activeHideSpot = null; this.chapter.setHidden(false); return true;
  }

  addVillageGate() {
    const gate = new THREE.Group(); gate.position.set(0, 0, 17.5); this.add(gate, this.group, 'Village exit gate and bus stop');
    for (const x of [-3.3, 3.3]) this.box(gate, 'Gate masonry pillar', [0.55, 3.4, 0.55], [x, 1.7, 0], MAT.brick);
    this.box(gate, 'Bus stop lintel', [7.1, 0.35, 0.48], [0, 3.3, 0], MAT.wood);
    const sign = this.box(gate, 'Devgaon bus stop sign', [1.9, 0.7, 0.12], [0, 3.0, 0.34], MAT.plaster); sign.rotation.z = 0;
    const timetable = this.box(gate, 'Cracked bus timetable board', [1.15, 0.8, 0.08], [-1.9, 1.25, 0.35], MAT.wood, 0, false);
    this.interactionSystem.register({ id: 'village-bus-ledger', type: 'inspectable', label: 'Old bus ledger', prompt: 'E  READ THE BUS LEDGER', object: timetable, position: () => timetable.getWorldPosition(new THREE.Vector3()), range: 2.8, interact: () => { const clue = this.chapter.inspectOptionalClue('bus-ledger'); return { speaker: 'BUS STOP', text: clue.text, notebookEntries: [{ id: 'bus-ledger', title: 'Old bus ledger', description: clue.text, type: 'document', source: 'Village bus stop' }] }; } });
    this.interactionSystem.register({ id: 'village-exit-gate', type: 'environment', label: 'Village bus stop', prompt: 'E  LEAVE DEVGAON', object: gate, range: 3.3, interact: () => {
      if (this.campaign && !this.campaign.canCompleteAtGate()) return { speaker: 'BUS STOP', text: 'The road is not ready to let you go. The sealed well is still waiting for the last part of this night.' };
      const result = this.chapter.completeAtVillageGate();
      return { ...result, storyEvent: result.ok ? 'chapter:completed' : null };
    } });
  }

  addArrivalSetpieces() {
    // Original low-poly vehicle/driver set-piece for the in-engine arrival sequence.
    const vehicle = new THREE.Group(); vehicle.position.set(4.2, this.sampleGroundHeight(4.2, this.arrivalVehicleStartZ), this.arrivalVehicleStartZ); vehicle.rotation.y = Math.PI; vehicle.name = 'Devgaon arrival auto-rickshaw';
    const yellow = new THREE.MeshStandardMaterial({ color: 0xb98a37, roughness: 0.78, metalness: 0.12 });
    const black = new THREE.MeshStandardMaterial({ color: 0x191b1b, roughness: 0.86 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x53727a, roughness: 0.24, metalness: 0.05, transparent: true, opacity: 0.48 });
    this.add(new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.72, 3.05), black), vehicle, 'Auto-rickshaw chassis').position.set(0, 0.64, 0);
    this.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 2.55), yellow), vehicle, 'Auto-rickshaw yellow canopy').position.set(0, 1.58, -0.12);
    this.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.08), glass), vehicle, 'Auto-rickshaw front windscreen').position.set(0, 1.2, 1.24);
    this.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 2.1), black), vehicle, 'Auto-rickshaw near side frame').position.set(-1.08, 1.18, -0.1);
    for (const x of [-1.08, 1.08]) for (const z of [-0.95, 1.0]) {
      const wheel = this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.18, 14), black), vehicle, 'Auto-rickshaw tyre');
      wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.42, z); this.arrivalVehicleWheels.push(wheel);
    }
    const driver = new THREE.Group(); driver.position.set(0, 0.95, 0.58); vehicle.add(driver);
    this.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), MAT.ochre), driver, 'Driver head').position.y = 0.74;
    this.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.72, 10), MAT.darkWood), driver, 'Driver torso').position.y = 0.22;
    this.group.add(vehicle); this.arrivalVehicle = vehicle;

    const warning = new THREE.Group(); warning.position.set(4.15, this.sampleGroundHeight(4.15, 21.95) + 1.05, 21.95); warning.rotation.y = 0.16;
    const card = this.add(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.035), new THREE.MeshStandardMaterial({ color: 0xcbbd9c, roughness: 0.92 })), warning, 'Folded warning note');
    card.rotation.z = -0.12; this.group.add(warning); this.warningNote = warning;
    this.interactionSystem.register({ id: 'arrival-warning-note', type: 'inspectable', label: 'Folded warning note', prompt: 'E  READ THE WARNING NOTE', object: warning, range: 2.8, visible: () => !this.campaign?.has('clue:ghar-mat-aana'), interact: () => ({ speaker: 'WARNING NOTE', text: 'The damp paper carries only three words, written in hurried block letters: GHAR MAT AANA — DO NOT COME HOME.', notebookEntries: [{ id: 'ghar-mat-aana', title: 'GHAR MAT AANA', description: 'A damp note left on the auto-rickshaw: “GHAR MAT AANA” — “DO NOT COME HOME.” The handwriting is unfamiliar.', type: 'document', source: 'Devgaon arrival road' }], storyEvent: 'clue:ghar-mat-aana' }) });

    const silhouette = new THREE.Group(); silhouette.name = 'Cinematic unidentified silhouette';
    const shade = new THREE.MeshStandardMaterial({ color: 0x030608, roughness: 1, transparent: true, opacity: 0.94 });
    this.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), shade), silhouette, 'Silhouette head').position.y = 1.72;
    this.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 4, 8), shade), silhouette, 'Silhouette body').position.y = 0.72;
    silhouette.position.set(0.7, this.sampleGroundHeight(0.7, -40), -40); silhouette.visible = false; this.group.add(silhouette); this.cinematicSilhouette = silhouette;
    const mansionShadow = new THREE.Group(); mansionShadow.name = 'Cinematic ancestral mansion silhouette';
    this.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), shade), mansionShadow, 'Mansion silhouette head').position.y = 1.7;
    this.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.25, 4, 8), shade), mansionShadow, 'Mansion silhouette body').position.y = 0.68;
    mansionShadow.position.set(-580, this.sampleGroundHeight(-580, -368), -368); mansionShadow.visible = false; this.group.add(mansionShadow); this.mansionSilhouette = mansionShadow;
  }

  setCinematicAction(action = null) {
    if (action === 'rain-black') this.soundscape.setPhase('storm');
    else this.soundscape.setPhase(this.chapter?.phase ?? this.phase);
    if (this.cinematicSilhouette) this.cinematicSilhouette.visible = action === 'silhouette';
    if (this.mansionSilhouette) this.mansionSilhouette.visible = action === 'mansion-silhouette';
    if (action === 'bell') this.ringWellBell(false);
    if (action === 'arrival-drive' && this.arrivalVehicle) { this.arrivalVehicleDriving = true; this.arrivalVehicle.position.z = this.arrivalVehicleStartZ; this.arrivalVehicle.position.y = this.sampleGroundHeight(4.2, this.arrivalVehicleStartZ); }
    if (action !== 'arrival-drive' && this.arrivalVehicleDriving) { this.arrivalVehicleDriving = false; this.arrivalVehicle.position.z = this.arrivalVehicleStopZ; this.arrivalVehicle.position.y = this.sampleGroundHeight(4.2, this.arrivalVehicleStopZ); }
    if (action === 'warning-note' && this.warningNote) this.warningNote.rotation.z = Math.sin(this.clock * 2.2) * 0.08;
    else if (this.warningNote) this.warningNote.rotation.z = 0;
  }

  updateCinematicSetpiece(delta, shot) {
    if (!this.arrivalVehicleDriving || shot?.action !== 'arrival-drive' || !Number.isFinite(delta) || delta <= 0) return;
    const nextZ = Math.max(this.arrivalVehicleStopZ, this.arrivalVehicle.position.z - 2.8 * Math.min(delta, 0.1));
    const travelled = this.arrivalVehicle.position.z - nextZ;
    this.arrivalVehicle.position.z = nextZ;
    this.arrivalVehicle.position.y = this.sampleGroundHeight(4.2, nextZ);
    for (const wheel of this.arrivalVehicleWheels) wheel.rotation.x += travelled / 0.43;
    if (nextZ <= this.arrivalVehicleStopZ) this.arrivalVehicleDriving = false;
  }

  addPlayer() {
    const rig = createProceduralCharacter(); rig.root.position.set(0, this.sampleGroundHeight(0, 15), 15); rig.root.rotation.y = Math.PI;
    this.add(rig.root, this.group, 'Temporary playable character — village slice'); this.player = rig.root; this.placeholderPlayer = rig.root; this.characterAnimator = new ProceduralCharacterAnimator(rig);
  }

  addWeather() {
    const count = this.quality.rainCount ?? 620; const positions = new Float32Array(count * 3); let seed = 0x7a31;
    for (let i = 0; i < count; i += 1) { seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3] = this.player.position.x + ((seed / 4294967296) - 0.5) * 54; seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3 + 1] = (seed / 4294967296) * 22; seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3 + 2] = this.player.position.z + ((seed / 4294967296) - 0.5) * 76; }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const rainMat = new THREE.PointsMaterial({ color: 0xaec4d4, size: 0.055, transparent: true, opacity: 0.38, depthWrite: false });
    this.rain = this.add(new THREE.Points(geometry, rainMat), this.group, 'Supernatural storm rain field'); this.rain.visible = false;
    const splashCount = Math.max(70, Math.floor(count * 0.16)); const splashPositions = new Float32Array(splashCount * 3);
    for (let i = 0; i < splashCount; i += 1) splashPositions[i * 3 + 1] = -100;
    const splashGeom = new THREE.BufferGeometry(); splashGeom.setAttribute('position', new THREE.BufferAttribute(splashPositions, 3));
    this.splashes = this.add(new THREE.Points(splashGeom, new THREE.PointsMaterial({ color: 0xd0dde5, size: 0.07, transparent: true, opacity: 0.5, depthWrite: false })), this.group, 'Rain splash particles'); this.splashes.visible = false;
    this.splashAges = new Float32Array(splashCount); this.splashAges.fill(999); this.weatherAnchor = { x: this.player.position.x, z: this.player.position.z };
  }

  addMonster() {
    const rig = createDevgaonMonster(THREE);
    const root = rig.root; root.position.set(this.monsterOrigin.x, this.sampleGroundHeight(this.monsterOrigin.x, this.monsterOrigin.z), this.monsterOrigin.z);
    this.add(root, this.group, 'The Rain-Bound — original Devgaon supernatural entity');
    this.monsterRoot = root; this.monsterAnimator = rig.animator;
    this.monsterRoot.userData.aiState = 'dormant';
    this.monsterFootstepTimer = 0.2; this.monsterBreathTimer = 2.5;
  }

  addHorrorEventProps() {
    const figure = new THREE.Group(); figure.name = 'Distant road shadow event';
    const silhouette = new THREE.MeshStandardMaterial({ color: 0x050708, roughness: 1, transparent: true, opacity: 0.92, depthWrite: false });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.42, 4, 7), silhouette); body.position.y = 1.12; figure.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), silhouette); head.position.y = 2.05; head.scale.set(0.82, 1.18, 0.82); figure.add(head);
    const armGeo = new THREE.CapsuleGeometry(0.055, 0.72, 3, 6);
    for (const side of [-1, 1]) { const arm = new THREE.Mesh(armGeo, silhouette); arm.position.set(side * 0.28, 1.1, 0.02); arm.rotation.z = side * -0.16; figure.add(arm); }
    figure.visible = false; this.add(figure, this.group, 'Roadside silhouette — one-shot horror event'); this.shadowFigure = figure;
    this.footprintMeshes = [];
    const footprintMat = new THREE.MeshBasicMaterial({ color: 0x1a2429, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
    for (let index = 0; index < 6; index += 1) {
      const mark = new THREE.Mesh(new THREE.CircleGeometry(0.105, 9), footprintMat); mark.rotation.x = -Math.PI / 2; mark.visible = false;
      mark.scale.set(index % 2 ? 0.72 : 1, 1.45, 1); this.add(mark, this.group, 'Unexplained wet footprint'); this.footprintMeshes.push(mark);
    }
  }

  hasMonsterLineOfSight(playerPosition) {
    const origin = new THREE.Vector3(this.monsterRoot.position.x, this.monsterRoot.position.y + 2.45, this.monsterRoot.position.z);
    const target = new THREE.Vector3(playerPosition.x, playerPosition.y + 1.2, playerPosition.z);
    const direction = target.clone().sub(origin); const distance = direction.length(); if (distance < 0.001) return true;
    this.monsterRaycaster ??= new THREE.Raycaster(); this.monsterRaycaster.set(origin, direction.normalize()); this.monsterRaycaster.far = Math.max(0, distance - 0.25);
    const hits = this.monsterRaycaster.intersectObjects(this.cameraBlockers, false);
    return hits.length === 0;
  }

  setPhase(phase) {
    if (this.phase === phase) return; this.phase = phase;
    const isStorm = phase === 'storm' || phase === 'night';
    this.rain.visible = isStorm; this.splashes.visible = isStorm; this.puddles.forEach((puddle) => { puddle.visible = isStorm; });
    const daylight = phase === 'day' || phase === 'ending';
    this.lamps.forEach((lamp) => { lamp.intensity = daylight ? 0 : 2.1; });
    this.shopLights?.forEach((light) => { light.intensity = phase === 'day' ? 0.7 : phase === 'ending' ? 0.9 : phase === 'sunset' ? 1.6 : 2.4; });
    this.interiorLamps?.forEach((light) => { light.intensity = daylight ? 0.0 : 0.8; });
    this.population.setPhase(phase);
    if (this.monsterRoot) this.monsterRoot.visible = phase === 'night' && this.monsterReleased;
    if (phase === 'ending') this.monsterRoot.visible = false;
    this.soundscape.setPhase(phase);
  }

  update(delta, camera, chapter = this.chapter, playerController = null) {
    if (!Number.isFinite(delta) || delta <= 0) return { caught: false, monster: this.monsterBrain.snapshot() };
    this.playerController = playerController ?? this.playerController;
    this.clock += delta; this.soundscape.setListenerPose(this.player.position, this.player.rotation.y); this.soundscape.update(delta);
    if (this.currentLayer === 'underground') {
      this.expansion?.update(camera, this.player.position, delta);
      return { caught: false, monster: this.monsterBrain.snapshot() };
    }
    if (chapter && chapter.phase !== this.phase) this.setPhase(chapter.phase);
    if (chapter?.completed) { this.expansion?.update(camera, this.player.position, delta); return { caught: false, monster: this.monsterBrain.snapshot() }; }
    // Population schedules, relationship state and movement are simulated from authored resident profiles.
    this.population.update(delta, chapter?.phase ?? this.phase, this.expansion?.navigation, (x, z) => this.sampleGroundHeight(x, z), this.collisionWorld);
    for (const npc of this.npcs) {
      npc.bob += delta * 2.2;
      const state = this.population.get(npc.id);
      if (!state) continue;
      const dx = state.position.x - npc.root.position.x; const dz = state.position.z - npc.root.position.z;
      if (Math.hypot(dx, dz) > 0.04) npc.root.rotation.y = Math.atan2(dx, dz);
      npc.root.position.set(state.position.x, state.position.y + Math.sin(npc.bob) * 0.018, state.position.z);
      npc.root.userData.aiState = state.state;
    }
    // Wind reacts to rain and time. Wind uses gentle yaw/scale sway on the instanced crown group.
    if (this.group.children.length) {
      for (const object of this.group.children) if (object.name === 'Instanced village tree canopy') { object.rotation.z = Math.sin(this.clock * 0.55) * (chapter?.phase === 'storm' || chapter?.phase === 'night' ? 0.035 : 0.008); }
    }
    const storm = chapter?.phase === 'storm' || chapter?.phase === 'night';
    if (storm && this.rain) {
      const anchorDx = this.player.position.x - this.weatherAnchor.x; const anchorDz = this.player.position.z - this.weatherAnchor.z;
      if (Math.hypot(anchorDx, anchorDz) > 6) {
        const rainPositions = this.rain.geometry.attributes.position; const splashPositions = this.splashes.geometry.attributes.position;
        for (let i = 0; i < rainPositions.count; i += 1) { rainPositions.setX(i, rainPositions.getX(i) + anchorDx); rainPositions.setZ(i, rainPositions.getZ(i) + anchorDz); }
        for (let i = 0; i < splashPositions.count; i += 1) { splashPositions.setX(i, splashPositions.getX(i) + anchorDx); splashPositions.setZ(i, splashPositions.getZ(i) + anchorDz); }
        rainPositions.needsUpdate = true; splashPositions.needsUpdate = true; this.weatherAnchor = { x: this.player.position.x, z: this.player.position.z };
      }
      const positions = this.rain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        let y = positions.getY(i) - delta * 15.5; let x = positions.getX(i) + delta * 1.7; let z = positions.getZ(i) + delta * 0.55;
        if (y < 0) { y = 21 + (i % 13) * 0.08; const idx = i % this.splashAges.length; this.splashAges[idx] = 0; const splash = this.splashes.geometry.attributes.position; splash.setXYZ(idx, x, this.sampleGroundHeight(x, z) + 0.07, z); }
        if (x > this.player.position.x + 28) x = this.player.position.x - 28; if (x < this.player.position.x - 28) x = this.player.position.x + 28;
        if (z > this.player.position.z + 38) z = this.player.position.z - 38; if (z < this.player.position.z - 38) z = this.player.position.z + 38;
        positions.setXYZ(i, x, y, z);
      }
      positions.needsUpdate = true; const splashes = this.splashes.geometry.attributes.position;
      for (let i = 0; i < this.splashAges.length; i += 1) {
        this.splashAges[i] += delta;
        if (this.splashAges[i] >= 0.22) splashes.setY(i, -100);
      }
      this.splashes.visible = this.splashAges.some((age) => age < 0.22); splashes.needsUpdate = true;
      for (const puddle of this.puddles) { const material = puddle.material; material.opacity = 0.78 + Math.sin(this.clock * 2 + puddle.position.x) * 0.08; }
      for (const ripple of this.ripples) { ripple.age += delta; if (ripple.age > ripple.duration) { ripple.age = 0; ripple.mesh.visible = true; } const t = ripple.age / ripple.duration; ripple.mesh.visible = t < 1; ripple.mesh.scale.setScalar(0.5 + t * 4.5); ripple.mesh.material.opacity = (1 - t) * 0.28; }
      this.stormFlashTimer = (this.stormFlashTimer ?? 4) - delta;
      if (this.stormFlashTimer <= 0) { this.stormFlashTimer = 8 + Math.random() * 10; this.stormFlash.intensity = 8 + Math.random() * 9; this.soundscape.thunder(); }
      else this.stormFlash.intensity = Math.max(0, this.stormFlash.intensity - delta * 35);
      for (const material of this.wetMaterials) { material.userData.setTime?.(this.clock); material.userData.setWetness?.(0.98); }
    } else {
      this.stormFlash.intensity = 0;
      for (const material of this.wetMaterials) material.userData.setWetness?.(chapter?.phase === 'sunset' ? 0.4 : 0.12);
    }

    const monsterEncounter = chapter?.monsterReleased && this.monsterRoot ? this.updateMonster(delta, chapter, playerController) : { damage: 0, monster: this.monsterBrain.snapshot() };
    for (const event of this.horrorDirector.update(delta, { phase: chapter?.phase ?? this.phase, playerPosition: this.player.position, completed: chapter?.completed })) this.triggerHorrorEvent(event);
    this.updateHorrorPresentation(delta, camera);
    this.expansion?.update(camera, this.player.position, delta);
    this.stats.terrainTiles = this.expansion?.stats.terrainTiles ?? 0; this.stats.spatialCells = this.expansion?.stats.spatialCells ?? 0; this.stats.visibleCells = this.expansion?.stats.visibleCells ?? 0; this.stats.occludedCells = this.expansion?.stats.occludedCells ?? 0;
    this.stats.regions = this.expansion?.stats.regions ?? 1; this.stats.roads = this.expansion?.stats.roads ?? 0; this.stats.buildings = this.expansion?.stats.buildings ?? 0; this.stats.vehicleCount = this.expansion?.stats.vehicleCount ?? 0;
    return { caught: false, damage: monsterEncounter?.damage ?? 0, monster: monsterEncounter?.monster ?? this.monsterBrain.snapshot() };
  }

  updateMonster(delta, chapter, playerController) {
    if (!this.monsterReleased) {
      this.monsterReleased = true; this.monsterRoot.visible = true;
      this.monsterBrain.release(this.monsterRoot.position, this.monsterPatrolRoute);
      this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0;
      this.soundscape.playMonsterCue('growl', { distance: 18, pan: 0.15, position: this.monsterRoot.position });
    }
    const player = this.player.position; const before = { x: this.monsterRoot.position.x, y: this.monsterRoot.position.y, z: this.monsterRoot.position.z };
    const motor = { x: before.x, z: before.z, yaw: this.monsterRoot.rotation.y };
    const playerMotion = playerController?.snapshot?.() ?? { speed: 0, noiseLevel: 0, noiseMultiplier: 1, perceptionMultiplier: 1 };
    this.monsterPerceptionTimer -= delta;
    if (this.monsterPerceptionTimer <= 0) {
      this.monsterPerceptionTimer = 0.14;
      this.monsterLosCache = this.hasMonsterLineOfSight(player);
    }
    if (this.activeNoiseEvent) {
      this.activeNoiseEvent.age += delta;
      if (this.activeNoiseEvent.age >= this.activeNoiseEvent.duration) this.activeNoiseEvent = null;
    }
    this.hiddenElapsed = this.playerHidden ? (this.hiddenElapsed ?? 0) + delta : 0;
    const visibilityByPhase = { storm: 0.72, night: 0.58 };
    const result = this.monsterBrain.update(delta, motor, player, {
      active: true, phase: chapter?.phase ?? this.phase, hidden: this.playerHidden,
      hidingPosition: this.activeHideSpot?.position, hidingConcealment: this.activeHideSpot?.concealment ?? 1,
      hiddenForSeconds: this.hiddenElapsed ?? 0, playerSpeed: playerMotion.speed,
      noiseLevel: playerMotion.noiseLevel, noiseMultiplier: playerController?.noiseMultiplier ?? 1, perceptionMultiplier: playerController?.perceptionMultiplier ?? 1,
      visibilityFactor: visibilityByPhase[chapter?.phase ?? this.phase] ?? 0.65,
      playerLight: Boolean(this.playerLantern?.visible), rainMuffle: chapter?.phase === 'storm' || chapter?.phase === 'night' ? 0.82 : 1,
      lineOfSight: this.monsterLosCache, noiseEvent: this.activeNoiseEvent,
    });

    const target = result.target;
    if (target && result.moveSpeed > 0.01) {
      this.monsterPathTimer -= delta;
      const targetMoved = !this.monsterPathTarget || Math.hypot(target.x - this.monsterPathTarget.x, target.z - this.monsterPathTarget.z) > 1.45;
      if (this.monsterPathTimer <= 0 || targetMoved || this.monsterBlockedTime > 0.55) {
        const current = { x: before.x, z: before.z };
        const end = { x: target.x, z: target.z };
        if (this.monsterNavigation.segmentClear(current, end, this.collisionWorld, (x, z) => this.sampleGroundHeight(x, z))) this.monsterPath = [end];
        else this.monsterPath = this.monsterNavigation.findPath(current, end, this.collisionWorld, (x, z) => this.sampleGroundHeight(x, z));
        this.monsterPathTarget = end; this.monsterPathTimer = 1.15; this.monsterBlockedTime = 0;
      }
      while (this.monsterPath.length && Math.hypot(this.monsterPath[0].x - before.x, this.monsterPath[0].z - before.z) < 0.72) this.monsterPath.shift();
      const waypoint = this.monsterPath[0] ?? target;
      const dx = waypoint.x - before.x; const dz = waypoint.z - before.z; const distance = Math.hypot(dx, dz);
      if (distance > 0.04) {
        const step = Math.min(distance, result.moveSpeed * delta);
        const moved = this.collisionWorld.moveCapsule(before, (dx / distance) * step, (dz / distance) * step, 2.8, 0.48);
        const travelled = Math.hypot(moved.x - before.x, moved.z - before.z);
        if (travelled < step * 0.2) { this.monsterBlockedTime += delta; this.monsterPathTimer = 0; }
        else { this.monsterBlockedTime = 0; this.monsterRoot.position.x = moved.x; this.monsterRoot.position.z = moved.z; motor.yaw = Math.atan2(moved.x - before.x, moved.z - before.z); }
      }
    }
    this.monsterRoot.position.y = this.sampleGroundHeight(this.monsterRoot.position.x, this.monsterRoot.position.z);
    this.monsterRoot.rotation.y = motor.yaw ?? this.monsterRoot.rotation.y;
    this.monsterRoot.userData.aiState = result.state;
    const actualSpeed = Math.hypot(this.monsterRoot.position.x - before.x, this.monsterRoot.position.z - before.z) / Math.max(delta, 0.001);
    this.monsterAnimator?.update(result.state, actualSpeed, delta);

    const distance = Math.hypot(player.x - this.monsterRoot.position.x, player.z - this.monsterRoot.position.z);
    const side = (this.monsterRoot.position.x - player.x) / Math.max(1, distance);
    if (result.stateChanged?.to) {
      const cue = { listening: 'breath', investigate: 'detection', stalk: 'breath', chase: 'chase', search: 'growl', attack: 'attack', recover: 'growl', patrol: 'footsteps', return: 'footsteps' }[result.stateChanged.to];
      if (cue) this.soundscape.playMonsterCue(cue, { distance, pan: side, position: this.monsterRoot.position });
    }
    if (result.moveSpeed > 0.1) {
      this.monsterFootstepTimer -= delta;
      if (this.monsterFootstepTimer <= 0 && distance < 34) { this.soundscape.playMonsterCue('footsteps', { distance, pan: side, position: this.monsterRoot.position }); this.monsterFootstepTimer = result.state === 'chase' ? 0.48 : 0.82; }
    }
    this.monsterBreathTimer -= delta;
    if (distance < 24 && this.monsterBreathTimer <= 0) { this.soundscape.playMonsterCue('breath', { distance, pan: side, position: this.monsterRoot.position }); this.monsterBreathTimer = 5.2; }
    if (result.seenPlayer) chapter.markMonsterSeen();
    if (result.escaped) chapter.markMonsterEscaped();
    if (this.finalEncounterActive && (result.seenPlayer || result.heardPlayer)) this.finalEncounterSawPlayer = true;
    if (this.finalEncounterActive && this.finalEncounterSawPlayer && result.escaped && ['return', 'patrol', 'listening'].includes(result.state)) {
      this.finalEncounterActive = false; this.finalEncounterEscaped = true;
    }
    return { caught: false, damage: result.damage, monster: result, finalEscaped: Boolean(this.finalEncounterEscaped) };
  }

  prepareMonsterReveal() {
    if (!this.monsterRoot) return false;
    if (!this.monsterReleased) {
      this.monsterReleased = true;
      this.monsterBrain.release(this.monsterRoot.position, this.monsterPatrolRoute);
      this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0;
      this.soundscape.playMonsterCue('growl', { distance: 18, pan: 0.15, position: this.monsterRoot.position });
    }
    this.monsterRoot.visible = true;
    this.monsterRoot.userData.aiState = this.monsterBrain.state;
    return true;
  }

  beginFinalEncounter() {
    if (!this.monsterRoot || !this.campaign?.isMissionActive('the-47th-night') || !['storm', 'night'].includes(this.chapter?.phase)) return false;
    this.finalEncounterActive = true; this.finalEncounterSawPlayer = false; this.finalEncounterEscaped = false;
    this.monsterRoot.position.set(this.monsterOrigin.x, this.sampleGroundHeight(this.monsterOrigin.x, this.monsterOrigin.z), this.monsterOrigin.z);
    this.monsterRoot.visible = true; this.monsterReleased = true;
    this.monsterBrain.release(this.monsterRoot.position, this.monsterPatrolRoute);
    this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0; this.monsterBlockedTime = 0;
    this.soundscape.playMonsterCue('growl', { distance: 16, pan: 0, position: this.monsterRoot.position });
    return true;
  }

  emitNoise({ position = this.player?.position, intensity = 0.7, duration = 4 } = {}) {
    if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.z)) return false;
    this.activeNoiseEvent = { position: { x: position.x, z: position.z }, intensity: Math.max(0, Math.min(1.5, intensity)), duration: Math.max(0.2, duration), age: 0 };
    return true;
  }

  ringWellBell(distraction = false) {
    if (this.bellMesh) this.bellEventTimer = 1.4;
    const position = this.bellRoot?.position ?? { x: 0.2, z: -42 };
    this.soundscape.playHorrorCue('bell', { distance: this.player ? Math.hypot(this.player.position.x - position.x, this.player.position.z - position.z) : 12, pan: this.player ? (position.x - this.player.position.x) / 12 : 0, position });
    if (distraction) this.emitNoise({ position, intensity: 1.2, duration: 5.5 });
  }

  triggerHorrorEvent(event) {
    if (event.id === 'distant-footsteps') {
      this.followingFootstepsTimer = 2.6;
      const forward = { x: Math.sin(this.player.rotation.y), z: Math.cos(this.player.rotation.y) };
      this.followingFootstepsSource = { x: this.player.position.x - forward.x * 9, z: this.player.position.z - forward.z * 9 };
      this.soundscape.playHorrorCue('footsteps', { distance: 9, pan: -0.65, position: this.followingFootstepsSource });
      this.logger?.info('horror-event', 'Distant footsteps pace the player from behind.');
    } else if (event.id === 'familiar-door') {
      const nearest = (this.houses ?? []).reduce((best, house) => {
        const distance = Math.hypot(house.root.position.x - this.player.position.x, house.root.position.z - this.player.position.z);
        return !best || distance < best.distance ? { house, distance } : best;
      }, null);
      if (nearest && nearest.distance < 34 && !nearest.house.doorOpen) {
        this.familiarDoorEvent = { house: nearest.house, start: nearest.house.door.rotation.y, target: nearest.house.front * 1.08, elapsed: 0, duration: 2.4 };
        nearest.house.doorOpening = true; this.collisionWorld?.removeBox(nearest.house.doorCollider.id);
        this.soundscape.playHorrorCue('growl', { distance: nearest.distance, pan: 0.3, position: nearest.house.root.position });
      }
    } else if (event.id === 'road-silhouette' && this.shadowFigure) {
      const forward = { x: Math.sin(this.player.rotation.y), z: Math.cos(this.player.rotation.y) };
      const x = Math.max(-42, Math.min(42, this.player.position.x + forward.x * 23));
      const z = Math.max(-49, Math.min(39, this.player.position.z + forward.z * 23));
      this.shadowFigure.position.set(x, this.sampleGroundHeight(x, z), z); this.shadowFigure.lookAt(this.player.position.x, this.player.position.y + 1, this.player.position.z);
      this.shadowFigure.visible = true; this.shadowFigureTimer = 2.8;
      this.soundscape.playHorrorCue('whisper', { distance: 21, pan: (x - this.player.position.x) / 24, position: this.shadowFigure.position });
    } else if (event.id === 'temple-bell') this.ringWellBell(false);
    else if (event.id === 'wet-footprints') {
      const backward = { x: -Math.sin(this.player.rotation.y), z: -Math.cos(this.player.rotation.y) };
      for (let index = 0; index < this.footprintMeshes.length; index += 1) {
        const mark = this.footprintMeshes[index]; const offset = (index + 1) * 0.48;
        const side = index % 2 ? 0.17 : -0.17; const x = this.player.position.x + backward.x * offset + side; const z = this.player.position.z + backward.z * offset;
        mark.position.set(x, this.sampleGroundHeight(x, z) + 0.035, z); mark.rotation.z = this.player.rotation.y + Math.PI / 2; mark.visible = true;
      }
      this.footprintsTimer = 7; this.soundscape.playHorrorCue('breath', { distance: 4, pan: -0.2 });
    }
  }

  updateHorrorPresentation(delta, camera = null) {
    if (this.shadowFigureTimer > 0) { this.shadowFigureTimer = Math.max(0, this.shadowFigureTimer - delta); if (!this.shadowFigureTimer && this.shadowFigure) this.shadowFigure.visible = false; }
    if (this.followingFootstepsTimer > 0) {
      this.followingFootstepsTimer = Math.max(0, this.followingFootstepsTimer - delta);
      if (this.followingFootstepsTimer > 0 && Math.floor(this.followingFootstepsTimer * 3) !== Math.floor((this.followingFootstepsTimer + delta) * 3)) {
        const source = this.followingFootstepsSource ?? { x: this.player.position.x, z: this.player.position.z - 9 };
        const dx = source.x - this.player.position.x; const dz = source.z - this.player.position.z;
        const distance = Math.hypot(dx, dz);
        const view = camera?.getWorldDirection ? camera.getWorldDirection(this.horrorViewDirection) : this.horrorViewDirection.set(Math.sin(this.player.rotation.y), 0, Math.cos(this.player.rotation.y));
        const inView = distance > 0.001 && (dx * view.x + dz * view.z) / distance > 0.72;
        if (inView) this.followingFootstepsTimer = 0;
        else this.soundscape.playHorrorCue('footsteps', { distance, pan: dx / Math.max(1, distance), position: source });
      }
    }
    if (this.footprintsTimer > 0) { this.footprintsTimer = Math.max(0, this.footprintsTimer - delta); if (!this.footprintsTimer) this.footprintMeshes?.forEach((mark) => { mark.visible = false; }); }
    if (this.familiarDoorEvent) {
      const event = this.familiarDoorEvent; event.elapsed += delta; const t = Math.min(1, event.elapsed / event.duration);
      event.house.door.rotation.y = event.start + (event.target - event.start) * (t * t * (3 - 2 * t));
      if (t >= 1) { event.house.doorOpen = true; event.house.doorOpening = false; const record = this.interactionSystem.records.get(`door-${event.house.home.id}`); if (record) record.prompt = 'E  CLOSE HOUSE DOOR'; this.familiarDoorEvent = null; }
    }
    if (this.bellEventTimer > 0 && this.bellMesh) { this.bellEventTimer = Math.max(0, this.bellEventTimer - delta); this.bellMesh.rotation.z = Math.sin((1.4 - this.bellEventTimer) * 22) * 0.18 * this.bellEventTimer; }
  }

  snapshotMonsterState() {
    if (!this.monsterRoot) return null;
    return {
      version: 1, released: this.monsterReleased, finalEncounterActive: Boolean(this.finalEncounterActive), finalEncounterSawPlayer: Boolean(this.finalEncounterSawPlayer), finalEncounterEscaped: Boolean(this.finalEncounterEscaped),
      position: { x: this.monsterRoot.position.x, y: this.monsterRoot.position.y, z: this.monsterRoot.position.z, yaw: this.monsterRoot.rotation.y },
      brain: this.monsterBrain.snapshot(), horrorEvents: this.horrorDirector.snapshot(),
    };
  }

  restoreMonsterState(data) {
    if (!data || data.version !== 1 || !data.position || ![data.position.x, data.position.z, data.position.yaw].every(Number.isFinite)) return false;
    if (Math.abs(data.position.x) > 1249 || Math.abs(data.position.z) > 1249) return false;
    if (!this.monsterRoot) return false;
    const position = { x: data.position.x, z: data.position.z };
    this.monsterReleased = Boolean(data.released);
    this.finalEncounterActive = Boolean(data.finalEncounterActive); this.finalEncounterSawPlayer = Boolean(data.finalEncounterSawPlayer); this.finalEncounterEscaped = Boolean(data.finalEncounterEscaped);
    if (this.monsterReleased) this.monsterBrain.release(position, this.monsterPatrolRoute);
    else this.monsterBrain.reset(this.monsterOrigin);
    const brainRestored = data.brain ? this.monsterBrain.restore(data.brain) : !this.monsterReleased;
    if (!brainRestored && this.monsterReleased) this.monsterBrain.release(position, this.monsterPatrolRoute);
    this.monsterRoot.position.set(position.x, this.sampleGroundHeight(position.x, position.z), position.z);
    this.monsterRoot.rotation.y = data.position.yaw;
    this.monsterRoot.visible = this.monsterReleased && (this.chapter?.phase ?? this.phase) === 'night';
    this.monsterRoot.userData.aiState = this.monsterBrain.state;
    this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0; this.monsterBlockedTime = 0;
    const horrorEventsRestored = data.horrorEvents ? this.horrorDirector.restore(data.horrorEvents) : true;
    return brainRestored && horrorEventsRestored;
  }

  resetMonster() {
    if (!this.monsterRoot) return;
    this.monsterRoot.position.set(this.monsterOrigin.x, this.sampleGroundHeight(this.monsterOrigin.x, this.monsterOrigin.z), this.monsterOrigin.z);
    this.monsterRoot.visible = this.phase === 'night'; this.monsterRoot.rotation.y = 0;
    this.monsterBrain.release(this.monsterOrigin, this.monsterPatrolRoute); this.monsterReleased = true;
    this.monsterPath = []; this.monsterPathTarget = null; this.monsterPathTimer = 0; this.monsterBlockedTime = 0;
  }
  applyQualityProfile(profile = {}) {
    this.quality = { ...this.quality, ...profile };
    const rainCount = Math.max(120, Math.min(2200, Math.floor(Number(profile.rainCount) || this.rain?.geometry?.attributes?.position?.count || 520)));
    if (this.rain && this.rain.geometry.attributes.position.count !== rainCount) {
      const positions = new Float32Array(rainCount * 3); let seed = 0x7a31;
      for (let i = 0; i < rainCount; i += 1) { seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3] = this.player.position.x + (seed / 4294967296 - 0.5) * 54; seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3 + 1] = (seed / 4294967296) * 22; seed = (seed * 1664525 + 1013904223) >>> 0; positions[i * 3 + 2] = this.player.position.z + (seed / 4294967296 - 0.5) * 76; }
      const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3)); this.rain.geometry.dispose(); this.rain.geometry = geometry;
      const splashCount = Math.max(70, Math.floor(rainCount * 0.16)); const splashPositions = new Float32Array(splashCount * 3);
      for (let i = 0; i < splashCount; i += 1) splashPositions[i * 3 + 1] = -100;
      const splashGeometry = new THREE.BufferGeometry(); splashGeometry.setAttribute('position', new THREE.BufferAttribute(splashPositions, 3)); this.splashes.geometry.dispose(); this.splashes.geometry = splashGeometry;
      this.splashAges = new Float32Array(splashCount); this.splashAges.fill(999);
    }
    this.expansion?.applyQualityProfile?.(profile);
    return { rainParticles: this.rain?.geometry?.attributes?.position?.count ?? 0, splashParticles: this.splashes?.geometry?.attributes?.position?.count ?? 0 };
  }
  async enableAudio(audioManager) { const unlocked = await audioManager.unlock(); if (!unlocked) return false; this.soundscape.connect(audioManager.context, audioManager.getBus('ambience'), audioManager.getBus('sfx')); return true; }
  dispose() { this.interactionSystem?.clear(); this.expansion?.dispose(); this.soundscape.dispose(); this.group.traverse((object) => { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose()); else object.material?.dispose?.(); }); this.scene.remove(this.group); }
}
