import * as THREE from 'three';
import { DEVGAON_WORLD, getDevgaonRegion, getDevgaonRegionAt, sampleDevgaonElevation } from './DevgaonWorldMap.js';
import { WorldSpatialIndex } from './WorldSpatialIndex.js';
import { DevgaonNavigation } from './DevgaonNavigation.js';

const M = {
  soil: new THREE.MeshStandardMaterial({ color: 0x796246, roughness: 0.99 }),
  road: new THREE.MeshStandardMaterial({ color: 0x62513f, roughness: 0.98 }),
  path: new THREE.MeshStandardMaterial({ color: 0x88745a, roughness: 1 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xc4ad88, roughness: 0.96 }),
  ochre: new THREE.MeshStandardMaterial({ color: 0xa96d47, roughness: 0.96 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x79493b, roughness: 0.97 }),
  tile: new THREE.MeshStandardMaterial({ color: 0x713d2d, roughness: 0.92 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x493327, roughness: 0.95 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x241a16, roughness: 0.98 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x77766f, roughness: 0.98 }),
  darkStone: new THREE.MeshStandardMaterial({ color: 0x34383a, roughness: 0.98 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x36563a, roughness: 0.98 }),
  leafDark: new THREE.MeshStandardMaterial({ color: 0x1c382c, roughness: 1 }),
  rice: new THREE.MeshStandardMaterial({ color: 0x78934a, roughness: 0.92 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x536d70, roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.78, clearcoat: 0.95 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x525957, roughness: 0.46, metalness: 0.58 }),
  warm: new THREE.MeshStandardMaterial({ color: 0xffc078, emissive: 0x9b4d16, emissiveIntensity: 0.34 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x6b9696, roughness: 0.22, metalness: 0.1, transparent: true, opacity: 0.38 }),
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hash01 = (n) => { const value = Math.sin(n * 127.1 + 19.19) * 43758.5453; return value - Math.floor(value); };
const ground = (x, z) => sampleDevgaonElevation(x, z);

/** World expansion: deterministic connected geography, streamed terrain and spatially culled regional content. */
export class DevgaonWorldExpansion {
  constructor(scene, world, { collisionWorld, interactionSystem, logger, quality = {} } = {}) {
    this.scene = scene; this.world = world; this.collisionWorld = collisionWorld; this.interactionSystem = interactionSystem; this.logger = logger; this.quality = quality;
    this.surfaceRoot = new THREE.Group(); this.surfaceRoot.name = 'Devgaon streamed world surface'; this.scene.add(this.surfaceRoot);
    this.undergroundRoot = new THREE.Group(); this.undergroundRoot.name = 'Devgaon underground temple network'; this.undergroundRoot.visible = false; this.scene.add(this.undergroundRoot);
    this.terrainRoot = new THREE.Group(); this.terrainRoot.name = 'Terrain streaming tiles'; this.surfaceRoot.add(this.terrainRoot);
    this.terrainTiles = new Map(); this.lastTerrainKey = null; this.terrainMaterial = new THREE.MeshStandardMaterial({ color: 0x6f684e, roughness: 0.99 });
    this.roadMaterial = M.road; this.pathMaterial = M.path;
    this.navigation = new DevgaonNavigation();
    this.spatial = new WorldSpatialIndex({ cellSize: DEVGAON_WORLD.cellSize, viewDistance: quality.viewDistance ? Math.max(480, quality.viewDistance * 4.8) : 520, occlusionDistance: 90 });
    this.lodClusters = []; this.regionRoots = new Map(); this.interactionUnregisters = []; this.undergroundColliders = [];
    this.stats = { regions: 10, terrainTiles: 0, spatialCells: 0, visibleCells: 0, occludedCells: 0, roads: 0, buildings: 0, instancedVegetation: 0, vehicleCount: 0, animalCount: 0 };
    this.currentAudioZone = null; this.cullCooldown = 0; this.lastCulling = null; this.layer = 'surface'; this.undergroundEntry = { x: 870, z: -760 };
  }

  build() {
    this.streamTerrain(this.world.player.position);
    this.createRoadNetwork();
    this.createRegionalContent();
    this.world.surfaceCameraBlockers = [...this.world.cameraBlockers];
    this.createUndergroundNetwork();
    this.undergroundCameraBlockers = this.world.cameraBlockers.filter((object) => !this.world.surfaceCameraBlockers.includes(object));
    this.world.cameraBlockers = this.world.surfaceCameraBlockers;
    this.world.localGround?.forEach((mesh) => { mesh.visible = false; });
    this.world.expansion = this;
    this.world.stats.regions = this.stats.regions;
    this.world.stats.spatialCells = this.spatial.cells.size;
    this.logger?.info('world', 'Expanded connected Devgaon world assembled.', { regions: this.stats.regions, routes: DEVGAON_WORLD.routes.length, worldMetres: `${DEVGAON_WORLD.width}x${DEVGAON_WORLD.depth}`, terrainTiles: this.terrainTiles.size });
    return this;
  }

  sampleGroundHeight(x, z) { return ground(x, z); }

  applyQualityProfile(profile = {}) {
    this.quality = { ...this.quality, ...profile };
    if (this.spatial && Number.isFinite(Number(profile.viewDistance))) this.spatial.viewDistance = Math.max(480, Number(profile.viewDistance) * 4.8);
    return { viewDistance: this.spatial?.viewDistance ?? 0, spatialCells: this.spatial?.cells.size ?? 0 };
  }

  streamTerrain(position) {
    const size = DEVGAON_WORLD.terrainTileSize;
    const centerX = Math.floor(position.x / size); const centerZ = Math.floor(position.z / size);
    const key = `${centerX}:${centerZ}`;
    if (key === this.lastTerrainKey) return;
    this.lastTerrainKey = key;
    const required = new Set();
    for (let dz = -DEVGAON_WORLD.terrainStreamRadius; dz <= DEVGAON_WORLD.terrainStreamRadius; dz += 1) {
      for (let dx = -DEVGAON_WORLD.terrainStreamRadius; dx <= DEVGAON_WORLD.terrainStreamRadius; dx += 1) {
        const tx = centerX + dx; const tz = centerZ + dz;
        if (Math.abs(tx * size) > DEVGAON_WORLD.halfExtent + size || Math.abs(tz * size) > DEVGAON_WORLD.halfExtent + size) continue;
        const tileKey = `${tx}:${tz}`; required.add(tileKey);
        if (!this.terrainTiles.has(tileKey)) this.terrainTiles.set(tileKey, this.createTerrainTile(tx, tz, Math.max(Math.abs(dx), Math.abs(dz))));
      }
    }
    for (const [tileKey, mesh] of this.terrainTiles) {
      if (required.has(tileKey)) continue;
      mesh.geometry.dispose(); mesh.removeFromParent(); this.terrainTiles.delete(tileKey);
    }
    this.stats.terrainTiles = this.terrainTiles.size;
  }

  createTerrainTile(tileX, tileZ, ring) {
    const size = DEVGAON_WORLD.terrainTileSize; const segments = ring <= 1 ? 32 : 14;
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments); const attr = geometry.attributes.position;
    const centerX = tileX * size; const centerZ = tileZ * size;
    for (let i = 0; i < attr.count; i += 1) attr.setZ(i, ground(centerX + attr.getX(i), centerZ - attr.getY(i)));
    attr.needsUpdate = true; geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, this.terrainMaterial); mesh.rotation.x = -Math.PI / 2; mesh.position.set(centerX, 0, centerZ);
    mesh.name = `Devgaon terrain tile ${tileX}:${tileZ}`; mesh.receiveShadow = true; this.terrainRoot.add(mesh); return mesh;
  }

  createRoadNetwork() {
    for (const route of DEVGAON_WORLD.routes) {
      const samples = [];
      for (let segment = 0; segment < route.points.length - 1; segment += 1) {
        const a = route.points[segment]; const b = route.points[segment + 1];
        const steps = Math.max(3, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 22));
        for (let i = segment === 0 ? 0 : 1; i <= steps; i += 1) {
          const t = i / steps; samples.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      const vertices = []; const indices = [];
      for (let i = 0; i < samples.length; i += 1) {
        const [x, z] = samples[i]; const prev = samples[Math.max(0, i - 1)]; const next = samples[Math.min(samples.length - 1, i + 1)];
        const dx = next[0] - prev[0]; const dz = next[1] - prev[1]; const len = Math.hypot(dx, dz) || 1;
        const nx = -dz / len; const nz = dx / len; const half = route.width * 0.5;
        vertices.push(x + nx * half, ground(x + nx * half, z + nz * half) + 0.105, z + nz * half);
        vertices.push(x - nx * half, ground(x - nx * half, z - nz * half) + 0.105, z - nz * half);
        if (i < samples.length - 1) { const n = i * 2; indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
      }
      const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
      const road = new THREE.Mesh(geometry, route.width <= 3.1 ? this.pathMaterial : this.roadMaterial);
      road.name = `Connected Devgaon ${route.kind === 'pilgrim-path' ? 'pilgrim path' : 'road'} — ${route.id}`; road.receiveShadow = true; this.surfaceRoot.add(road);
      this.stats.roads += 1;
    }
    this.createBridge(220, -820);
    this.createRoadsideMarkers();
  }

  createBridge(x, z) {
    const root = new THREE.Group(); root.position.set(x, ground(x, z), z); root.name = 'Stone and timber river crossing';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.55, 78), M.wood); deck.position.y = 0.4; deck.castShadow = true; deck.receiveShadow = true; root.add(deck);
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 78), M.stone); rail.position.set(side * 5.7, 1.0, 0); root.add(rail);
      for (let i = -7; i <= 7; i += 1) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.9, 0.24), M.darkWood); post.position.set(side * 5.7, 0.95, i * 2.6); root.add(post); }
    }
    this.surfaceRoot.add(root);
  }

  createRoadsideMarkers() {
    for (const route of DEVGAON_WORLD.routes) {
      const [x, z] = route.points[0];
      const marker = new THREE.Group(); marker.position.set(x, ground(x, z), z); marker.name = `Route marker ${route.id}`;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.0, 8), M.wood); post.position.y = 1; marker.add(post);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.12), M.plaster); board.position.set(0.55, 1.72, 0); marker.add(board);
      this.surfaceRoot.add(marker);
    }
  }

  regionRoot(regionId) {
    if (this.regionRoots.has(regionId)) return this.regionRoots.get(regionId);
    const root = new THREE.Group(); root.name = `Region ${regionId}`; this.surfaceRoot.add(root); this.regionRoots.set(regionId, root); return root;
  }

  addCellObject(region, object, x, z, extentRadius = 0) {
    object.traverse?.((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
    this.spatial.add(object, x, z, this.regionRoot(region.id), extentRadius);
    return object;
  }

  createRegionalContent() {
    for (const region of DEVGAON_WORLD.regions) {
      if (region.layer === 'underground') { this.createUndergroundSurfaceEntrance(region); continue; }
      const root = this.regionRoot(region.id);
      root.userData.regionId = region.id;
    }
    this.createOutskirts();
    this.createRiceFields();
    this.createForbiddenForest();
    this.createTempleComplex();
    this.createRiverside();
    this.createAncestralMansion();
    this.createHills();
    this.createFloodedSettlement();
    this.createVillageSatelliteAssets();
  }

  makeRegionalBuilding(region, id, label, x, z, options = {}) {
    const width = options.width ?? 8; const depth = options.depth ?? 7; const height = options.height ?? 3.6;
    const wall = options.wall ?? M.plaster; const roof = options.roof ?? M.tile; const root = new THREE.Group();
    root.position.set(x, ground(x, z), z); root.name = `${label} building`; const frontZ = depth / 2;
    const addBox = (name, size, pos, material) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material); mesh.name = name; mesh.position.set(...pos); mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); return mesh; };
    addBox(`${label} rear wall`, [width, height, 0.3], [0, height / 2, -depth / 2], wall);
    addBox(`${label} west wall`, [0.3, height, depth], [-width / 2, height / 2, 0], wall);
    addBox(`${label} east wall`, [0.3, height, depth], [width / 2, height / 2, 0], wall);
    const doorWidth = options.doorWidth ?? 1.35; const sideWidth = (width - doorWidth) / 2;
    addBox(`${label} front left wall`, [sideWidth, height, 0.3], [-(doorWidth + sideWidth) / 2, height / 2, frontZ], wall);
    addBox(`${label} front right wall`, [sideWidth, height, 0.3], [(doorWidth + sideWidth) / 2, height / 2, frontZ], wall);
    addBox(`${label} stone floor`, [width - 0.36, 0.18, depth - 0.36], [0, 0.09, 0], M.stone);
    const roofMesh = addBox(`${label} tiled roof`, [width + 0.9, 0.34, depth + 0.9], [0, height + 0.22, 0], roof); roofMesh.rotation.z = 0.025; root.userData.roofMesh = roofMesh;
    for (const side of [-1, 1]) {
      const window = addBox(`${label} timber window frame`, [0.12, 0.85, 1.15], [side * (width / 2 + 0.02), 1.75, -0.6], M.darkWood); window.rotation.y = Math.PI / 2;
      const glass = addBox(`${label} window glass`, [0.055, 0.58, 0.82], [side * (width / 2 + 0.095), 1.75, -0.6], M.glass); glass.rotation.y = Math.PI / 2;
    }
    const hinge = new THREE.Group(); hinge.position.set(-doorWidth / 2, 0, frontZ); root.add(hinge);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth - 0.08, height * 0.65, 0.16), M.wood); panel.position.set(doorWidth / 2, height * 0.325, 0); hinge.add(panel);
    const threshold = addBox(`${label} stone threshold`, [doorWidth, 0.18, 0.62], [0, 0.09, frontZ + 0.14], M.stone);
    const interiorLamp = new THREE.PointLight(0xffbd79, 0.35, 10, 2); interiorLamp.position.set(0, height - 0.45, 0); root.add(interiorLamp);
    // Distinct interior furnishing by building function.
    if (options.function === 'school') {
      for (let row = 0; row < 3; row += 1) for (let col = 0; col < 2; col += 1) addBox('School wooden student desk', [1.5, 0.55, 0.62], [-1.9 + col * 3.7, 0.75, -1.5 + row * 1.45], M.wood);
      addBox('Blackboard', [3.2, 1.4, 0.12], [0, 2.15, -depth / 2 + 0.22], M.darkWood);
    } else if (options.function === 'clinic') {
      addBox('Clinic examination cot', [2.4, 0.25, 0.9], [-1.3, 0.72, -1.1], M.plaster);
      addBox('Clinic medicine cabinet', [0.75, 1.5, 0.4], [2.7, 1.1, -1.8], M.wood);
    } else if (options.function === 'shop') {
      addBox('Kirana counter', [3.9, 1.05, 0.75], [0, 0.66, 1.35], M.wood);
      for (let i = 0; i < 4; i += 1) addBox('Kirana provision shelf', [0.28, 1.2, 0.32], [-2.6 + i * 1.7, 1.65, -2.4], M.wood);
    } else if (options.function === 'panchayat') {
      addBox('Panchayat meeting table', [3.8, 0.72, 1.3], [0, 0.55, -0.8], M.wood);
      for (let i = 0; i < 5; i += 1) addBox('Panchayat bench', [1.1, 0.42, 0.42], [-2.8 + i * 1.4, 0.35, 1.1], M.wood);
    } else if (options.function === 'mansion') {
      addBox('Mansion carved dining table', [5.8, 0.22, 1.8], [0, 0.92, -1.1], M.darkWood);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i += 1) addBox('Mansion dining chair', [0.72, 1.1, 0.72], [side * 3.25, 0.58, -2.2 + i * 1.75], M.wood);
      addBox('Mansion heirloom cabinet', [2.0, 2.2, 0.55], [width * 0.31, 1.2, -depth * 0.34], M.darkWood);
      addBox('Mansion travel trunk', [1.5, 0.72, 0.85], [-width * 0.3, 0.45, depth * 0.23], M.ochre);
    } else {
      addBox('Household charpai', [2.0, 0.35, 0.85], [-1.6, 0.55, -1.3], M.wood);
      addBox('Household trunk', [0.85, 0.65, 0.7], [2.2, 0.42, -1.2], M.darkWood);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.4, 12), M.ochre); pot.position.set(2.1, 0.3, 1.3); root.add(pot);
    }
    // Main wall AABBs; the doorway remains open when the hinged door is unlatched.
    const baseY = ground(x, z); const bounds = [
      { minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2 - 0.16, maxZ: z - depth / 2 + 0.16 },
      { minX: x - width / 2 - 0.16, maxX: x - width / 2 + 0.16, minZ: z - depth / 2, maxZ: z + depth / 2 },
      { minX: x + width / 2 - 0.16, maxX: x + width / 2 + 0.16, minZ: z - depth / 2, maxZ: z + depth / 2 },
      { minX: x - width / 2, maxX: x - doorWidth / 2, minZ: z + depth / 2 - 0.16, maxZ: z + depth / 2 + 0.16 },
      { minX: x + doorWidth / 2, maxX: x + width / 2, minZ: z + depth / 2 - 0.16, maxZ: z + depth / 2 + 0.16 },
    ].map((box, index) => ({ ...box, minY: baseY, maxY: baseY + height, id: `${id}-wall-${index}` }));
    this.world.colliders.push(...bounds);
    const initialDoorCollider = { minX: x - 0.48, maxX: x + 0.48, minZ: z + frontZ - 0.1, maxZ: z + frontZ + 0.12, minY: baseY, maxY: baseY + height * 0.68, id: `${id}-door-panel` };
    this.world.colliders.push(initialDoorCollider);
    for (const meshName of ['rear wall', 'west wall', 'east wall', 'front left wall', 'front right wall']) {
      root.traverse((obj) => { if (obj.isMesh && obj.name.includes(meshName)) this.world.cameraBlockers.push(obj); });
    }
    bounds.forEach((box) => this.spatial.addOccluder({ ...box, id: box.id }));
    this.makeInteraction({ id: `${id}-door`, label, prompt: `E  OPEN ${label.toUpperCase()}`, root, x, z: z + frontZ, interact: () => {
      const open = !root.userData.doorOpen; root.userData.doorOpen = open; hinge.rotation.y = open ? -1.28 : 0;
      if (root.userData.roofMesh) root.userData.roofMesh.visible = !open;
      const doorColliderId = `${id}-door-panel`;
      if (open) { this.collisionWorld.removeBox(doorColliderId); this.world.colliders = this.world.colliders.filter((box) => box.id !== doorColliderId); }
      else {
        const doorBox = { minX: x - 0.48, maxX: x + 0.48, minZ: z + frontZ - 0.1, maxZ: z + frontZ + 0.12, minY: baseY, maxY: baseY + height * 0.68, id: doorColliderId };
        this.world.colliders.push(doorBox); this.collisionWorld.addBox(doorBox);
      }
      return `${label}: ${open ? 'The door opens. The interior is accessible.' : 'The door closes.'}`;
    } });
    this.addCellObject(getDevgaonRegion(regionIdOf(region)) ?? region, root, x, z);
    this.stats.buildings += 1;
    return root;
  }

  makeInteraction({ id, label, prompt, root, x, z, y = ground(x, z) + 1, interact, visible = () => this.world.currentLayer !== 'underground', range = 4.2 }) {
    const unregister = this.interactionSystem.register({ id, type: 'environment', label, prompt, object: root, position: () => new THREE.Vector3(x, y, z), range, visible, interact });
    this.interactionUnregisters.push(unregister);
  }

  addWell(region, x, z, id = 'well') {
    const root = new THREE.Group(); root.position.set(x, ground(x, z), z);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.25, 0.55, 20, 1, true), M.stone); rim.position.y = 0.28; root.add(rim);
    const dark = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), M.darkStone); dark.rotation.x = -Math.PI / 2; dark.position.y = 0.57; root.add(dark);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 0.16), M.wood); beam.position.y = 2.5; root.add(beam);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.0, 4), M.tile); roof.position.y = 3.05; roof.rotation.y = Math.PI / 4; root.add(roof);
    this.addCellObject(region, root, x, z);
    return root;
  }

  addHandPump(region, x, z) {
    const root = new THREE.Group(); root.position.set(x, ground(x, z), z);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 1.5, 10), M.metal); pipe.position.y = 0.75; root.add(pipe);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.1), M.metal); arm.position.set(0.36, 1.45, 0); root.add(arm);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.55, 8), M.metal); spout.position.set(-0.32, 1.15, 0); spout.rotation.z = Math.PI / 2; root.add(spout);
    this.addCellObject(region, root, x, z);
  }

  createOutskirts() {
    const region = getDevgaonRegion('residential-outskirts');
    const homes = [[-400, -40], [-305, -5], [-245, -125], [-370, -150], [-215, -30], [-285, 65], [-445, 35], [-205, -180]];
    homes.forEach(([x, z], i) => this.makeRegionalBuilding(region, `outskirts-home-${i}`, `Residential home ${i + 1}`, x, z, { width: 7 + (i % 3), depth: 6.5, wall: i % 2 ? M.ochre : M.plaster }));
    this.makeRegionalBuilding(region, 'outskirts-kirana', 'Lakshmi Kirana shop', -285, -235, { width: 9.5, depth: 7, function: 'shop', wall: M.ochre });
    this.makeRegionalBuilding(region, 'outskirts-clinic', 'Devgaon primary health clinic', -455, -190, { width: 11, depth: 8, function: 'clinic', wall: M.plaster });
    this.makeRegionalBuilding(region, 'outskirts-school', 'Government primary school', -205, 100, { width: 15, depth: 10, function: 'school', wall: M.plaster });
    this.addWell(region, -365, 100, 'outskirts-well'); this.addHandPump(region, -260, 145);
    this.createFence(region, -325, 195, 120, 2.5);
    this.addStreetProp(region, 'Overhead water tank', -490, -12, 'tank');
    this.createVegetation(region, 44, 'neem', 145, 5);
    this.createGroundCover(region, 110, 'bush', 120, 12);
    this.createVehicles(region, [[-340, -18, 'scooter'], [-255, -178, 'motorcycle'], [-450, 5, 'auto'], [-240, 80, 'bicycle']]);
    this.createAnimals(region, [[-390, 75, 'cow'], [-350, 89, 'goat'], [-250, 18, 'dog']]);
  }

  createRiceFields() {
    const region = getDevgaonRegion('rice-fields');
    const irrigation = new THREE.Group(); irrigation.position.set(-180, ground(-180, 430), 430);
    const plots = [[-38, -72, 84, 58], [68, -55, 96, 64], [-56, 56, 110, 70], [73, 74, 82, 56]];
    for (let i = 0; i < plots.length; i += 1) {
      const [x, z, w, d] = plots[i];
      const water = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.water); water.rotation.x = -Math.PI / 2; water.position.set(x, 0.14, z); irrigation.add(water);
      const bund = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.55, 1.35), M.soil); bund.position.set(x, 0.14, z - d / 2); irrigation.add(bund);
      this.createRiceCropInstances(irrigation, x, z, w - 8, d - 8, i * 97 + 5);
    }
    this.addCellObject(region, irrigation, region.x, region.z, 175);
    this.makeRegionalBuilding(region, 'field-pump-shed', 'Irrigation pump shed', -80, 590, { width: 7, depth: 6, wall: M.brick });
    this.makeRegionalBuilding(region, 'field-grain-store', 'Rice cooperative store', -325, 285, { width: 10, depth: 8, function: 'shop', wall: M.ochre });
    this.createFence(region, -190, 610, 220, 2.6); this.addHandPump(region, -355, 480);
    this.createVehicles(region, [[-125, 520, 'tractor'], [-50, 270, 'bicycle'], [-330, 510, 'jeep']]);
    this.createAnimals(region, [[-90, 360, 'cow'], [-285, 360, 'goat'], [-215, 500, 'bird']]);
    this.createVegetation(region, 22, 'mango', 170, 5);
    this.createGroundCover(region, 520, 'grass', 205, 18);
  }

  createRiceCropInstances(parent, centerX, centerZ, width, depth, seed) {
    const count = Math.floor((width * depth) / 36); const geometry = new THREE.CylinderGeometry(0.018, 0.045, 0.62, 4); const cropMaterial = M.rice;
    const stems = new THREE.InstancedMesh(geometry, cropMaterial, count); const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const x = -width / 2 + hash01(seed + i * 3) * width; const z = -depth / 2 + hash01(seed + i * 3 + 1) * depth;
      dummy.position.set(centerX + x, 0.42, centerZ + z); dummy.rotation.y = hash01(seed + i * 3 + 2) * Math.PI; dummy.scale.setScalar(0.72 + hash01(seed + i + 30) * 0.58); dummy.updateMatrix(); stems.setMatrixAt(i, dummy.matrix);
    }
    stems.instanceMatrix.needsUpdate = true; stems.castShadow = true; parent.add(stems); this.stats.instancedVegetation += count;
  }

  createForbiddenForest() {
    const region = getDevgaonRegion('forbidden-forest');
    this.createVegetation(region, Math.round(220 * Math.max(0.35, this.quality.foliageDensity ?? 0.72)), 'banyan', 185, 7);
    this.createVegetation(region, 96, 'bamboo', 135, 4);
    this.createGroundCover(region, 230, 'bush', 165, 27);
    this.createFence(region, 420, 360, 110, 3.2, true);
    this.makeRegionalBuilding(region, 'forest-watch-house', 'Abandoned forest watch hut', 520, 315, { width: 6.5, depth: 5.5, wall: M.brick });
    this.addWell(region, 360, 70, 'forest-shrine-well');
    const shrine = new THREE.Group(); shrine.position.set(465, ground(465, 70), 70);
    const base = new THREE.Mesh(new THREE.BoxGeometry(7, 0.85, 6), M.darkStone); base.position.y = 0.42; shrine.add(base);
    const altar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 1.7), M.stone); altar.position.y = 2.1; shrine.add(altar);
    this.addCellObject(region, shrine, 465, 70);
    this.createAnimals(region, [[385, 220, 'deer'], [470, 250, 'dog'], [520, 95, 'bird'], [310, 320, 'deer']]);
    const trace = new THREE.Group(); trace.position.set(430, ground(430, 184), 184); trace.name = 'Weathered forest story marker';
    const markerStone = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.0, 0.34), M.darkStone); markerStone.position.y = 1; markerStone.rotation.z = -0.07; trace.add(markerStone);
    const cutMarks = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.06), M.ochre); cutMarks.position.set(0, 1.25, 0.19); trace.add(cutMarks);
    const offerings = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.43, 0.14, 9), M.ochre); offerings.position.set(0.92, 0.08, 0.2); trace.add(offerings);
    this.addCellObject(region, trace, 430, 184);
    this.makeInteraction({ id: 'forest-story-trace', label: 'Weathered forest marker', prompt: 'E  EXAMINE THE OLD FOREST MARKER', root: trace, x: 430, z: 184, y: ground(430, 184) + 1.1, range: 3.6, interact: () => ({ speaker: 'FOREST MARKER', text: 'The same three cuts appear on the temple stones and on the well cover. Beneath them, someone has scratched forty-six short lines. The last line is unfinished.', notebookEntries: [{ id: 'forest-trace', title: 'Three cuts in the forest stone', description: 'A forest marker carries the same three cuts found near the old well. Forty-six short tally marks sit beneath them; the final mark is unfinished.', type: 'clue', source: 'Forbidden forest shrine trail' }] }) });
  }

  createTempleComplex() {
    const region = getDevgaonRegion('ancient-temple');
    const x = region.x; const z = region.z; const root = new THREE.Group(); root.position.set(x, ground(x, z), z); root.name = 'Ancient laterite temple complex';
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(48, 0.4, 42), M.darkStone); plinth.position.y = 0.2; root.add(plinth);
    const sanctumWalls = [];
    const templeWall = (name, size, position) => { const wall = new THREE.Mesh(new THREE.BoxGeometry(...size), M.stone); wall.name = name; wall.position.set(...position); wall.castShadow = true; wall.receiveShadow = true; root.add(wall); sanctumWalls.push(wall); return wall; };
    templeWall('Temple sanctum rear wall', [15, 12, 0.8], [0, 6.4, -12.5]);
    templeWall('Temple sanctum west wall', [0.8, 12, 15], [-7.5, 6.4, -5]);
    templeWall('Temple sanctum east wall', [0.8, 12, 15], [7.5, 6.4, -5]);
    templeWall('Temple sanctum front left wall', [5.5, 12, 0.8], [-4.75, 6.4, 2.5]);
    templeWall('Temple sanctum front right wall', [5.5, 12, 0.8], [4.75, 6.4, 2.5]);
    const templeDoor = new THREE.Group(); templeDoor.position.set(-2, 0, 2.5); root.add(templeDoor);
    const templeDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(4, 7.0, 0.45), M.darkWood); templeDoorPanel.position.set(2, 3.9, 0); templeDoor.add(templeDoorPanel);
    const tower = new THREE.Mesh(new THREE.ConeGeometry(11, 17, 4), M.ochre); tower.position.set(0, 21.5, -5); tower.rotation.y = Math.PI / 4; root.add(tower);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(31, 0.9, 23), M.tile); roof.position.set(0, 7.8, 13); root.add(roof);
    for (let row = 0; row < 2; row += 1) for (let col = 0; col < 5; col += 1) {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 8.2, 8), M.stone); column.position.set(-12 + col * 6, 5.7, 4 + row * 13); root.add(column);
      const capital = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.7, 0.42, 8), M.ochre); capital.position.set(-12 + col * 6, 9.9, 4 + row * 13); root.add(capital);
    }
    const tank = new THREE.Mesh(new THREE.BoxGeometry(62, 1.4, 34), M.water); tank.position.set(50, 0.4, 14); root.add(tank);
    this.addCellObject(region, root, x, z);
    // Wall colliders preserve the central doorway, so the sanctum is actually enterable.
    const baseY = ground(x, z); const templeColliders = [
      { minX: x - 7.5, maxX: x + 7.5, minZ: z - 12.9, maxZ: z - 12.1, minY: baseY + 0.4, maxY: baseY + 12.4, id: 'temple-rear-wall' },
      { minX: x - 7.9, maxX: x - 7.1, minZ: z - 12.5, maxZ: z + 2.5, minY: baseY + 0.4, maxY: baseY + 12.4, id: 'temple-west-wall' },
      { minX: x + 7.1, maxX: x + 7.9, minZ: z - 12.5, maxZ: z + 2.5, minY: baseY + 0.4, maxY: baseY + 12.4, id: 'temple-east-wall' },
      { minX: x - 7.5, maxX: x - 2, minZ: z + 2.1, maxZ: z + 2.9, minY: baseY + 0.4, maxY: baseY + 12.4, id: 'temple-front-left' },
      { minX: x + 2, maxX: x + 7.5, minZ: z + 2.1, maxZ: z + 2.9, minY: baseY + 0.4, maxY: baseY + 12.4, id: 'temple-front-right' },
      { minX: x - 1.95, maxX: x + 1.95, minZ: z + 2.15, maxZ: z + 2.85, minY: baseY, maxY: baseY + 7.1, id: 'temple-seal-door' },
    ];
    this.world.colliders.push(...templeColliders);
    templeColliders.filter((box) => box.id !== 'temple-seal-door').forEach((box) => this.spatial.addOccluder(box));
    this.world.cameraBlockers.push(...sanctumWalls, templeDoorPanel);
    this.makeInteraction({ id: 'devgaon-temple-door', label: 'Temple sanctum door', prompt: 'E  OPEN THE TEMPLE SANCTUM', root, x, z: z + 8, range: 6, interact: () => {
      const open = !root.userData.sanctumOpen; root.userData.sanctumOpen = open; templeDoor.rotation.y = open ? -1.35 : 0;
      if (open) { this.collisionWorld.removeBox('temple-seal-door'); this.world.colliders = this.world.colliders.filter((box) => box.id !== 'temple-seal-door'); }
      else { const panel = templeColliders.find((box) => box.id === 'temple-seal-door'); this.world.colliders.push(panel); this.collisionWorld.addBox(panel); }
      return `The old sanctum door ${open ? 'swings inward.' : 'closes again.'}`;
    } });
    const steps = new THREE.Group(); steps.position.set(x, ground(x, z), z + 24);
    for (let i = 0; i < 3; i += 1) { const step = new THREE.Mesh(new THREE.BoxGeometry(13, 0.14, 2.3), M.stone); step.position.set(0, 0.07 + i * 0.14, (2 - i) * 2.05); steps.add(step); }
    this.addCellObject(region, steps, x, z + 24);
    this.createVegetation(region, 30, 'banyan', 130, 4);
  }

  createTempleInteraction(region, root, x, z) {
    this.makeInteraction({ id: 'devgaon-ancient-temple', label: 'Ancient temple entrance', prompt: 'E  EXAMINE TEMPLE INSCRIPTIONS', root, x, z, range: 6, interact: () => ({ speaker: 'TEMPLE COURT', text: 'The three cuts on the lintel match the forest marker. A line beneath them has been worn almost smooth: “Count what the rain remembers.” The sanctum stair descends behind the sealed door.', notebookEntries: [{ id: 'temple-inscription', title: 'The temple inscription', description: 'Three cut marks match the forbidden-forest marker. The worn line reads: “Count what the rain remembers.”', type: 'document', source: 'Ancient temple entrance' }] }) });
  }

  createRiverside() {
    const region = getDevgaonRegion('riverside-cremation'); const river = new THREE.Group(); river.position.set(region.x, ground(region.x, region.z) - 0.25, region.z);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(850, 76, 30, 10), M.water); water.rotation.x = -Math.PI / 2; water.position.y = 0.22; river.add(water);
    for (let side = -1; side <= 1; side += 2) {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(850, 1.8, 5), M.stone); bank.position.set(0, -0.1, side * 42); river.add(bank);
    }
    this.addCellObject(region, river, region.x, region.z, 430);
    const ghat = new THREE.Group(); ghat.position.set(110, ground(110, -760), -760);
    for (let i = 0; i < 7; i += 1) { const step = new THREE.Mesh(new THREE.BoxGeometry(32, 0.55, 2.5), M.stone); step.position.set(0, 0.22 + i * 0.34, i * 2.4); ghat.add(step); }
    this.addCellObject(region, ghat, 110, -760);
    // Quiet, unoccupied cremation platforms: architectural props only, no graphic content.
    for (let i = 0; i < 3; i += 1) {
      const platform = new THREE.Group(); platform.position.set(335 + i * 24, ground(335 + i * 24, -790), -790);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(7, 0.8, 4), M.darkStone); slab.position.y = 0.4; platform.add(slab);
      for (let j = 0; j < 4; j += 1) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5.4, 8), M.wood); log.position.set((j % 2) * 0.7 - 0.35, 1.0, Math.floor(j / 2) * 0.7 - 0.35); log.rotation.z = Math.PI / 2; platform.add(log); }
      this.addCellObject(region, platform, 335 + i * 24, -790);
    }
    this.createVegetation(region, 38, 'banyan', 160, 6);
    this.createAnimals(region, [[70, -820, 'bird'], [160, -760, 'dog'], [350, -860, 'bird']]);
  }

  createAncestralMansion() {
    const region = getDevgaonRegion('ancestral-mansion'); const x = region.x; const z = region.z;
    const mansion = this.makeRegionalBuilding(region, 'ancestral-mansion-main', 'Abandoned ancestral mansion', x, z, { width: 26, depth: 22, height: 6, wall: M.brick, roof: M.darkStone, function: 'mansion' });
    const courtyard = new THREE.Mesh(new THREE.PlaneGeometry(38, 30), M.soil); courtyard.rotation.x = -Math.PI / 2; courtyard.position.set(0, 0.16, 19); mansion.add(courtyard);
    this.makeRegionalBuilding(region, 'mansion-servants-wing', 'Mansion servants wing', -655, -390, { width: 12, depth: 8, wall: M.ochre });
    this.makeRegionalBuilding(region, 'mansion-stables', 'Mansion stable block', -515, -510, { width: 18, depth: 10, wall: M.brick });
    this.createFence(region, -600, -550, 145, 2.8);
    this.createVegetation(region, 68, 'mango', 130, 5);
    this.createVehicles(region, [[-490, -470, 'jeep'], [-690, -300, 'bicycle']]);
    this.createAnimals(region, [[-620, -245, 'dog'], [-540, -520, 'goat']]);
  }

  createHills() {
    const region = getDevgaonRegion('hills-pathways'); const root = new THREE.Group(); root.position.set(region.x, ground(region.x, region.z), region.z);
    for (let i = 0; i < 12; i += 1) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(12 + hash01(i + 17) * 25, 1), M.stone);
      rock.position.set((hash01(i + 21) - 0.5) * 280, 8 + hash01(i + 25) * 15, (hash01(i + 31) - 0.5) * 250); rock.scale.y = 0.65 + hash01(i + 39) * 0.4; rock.rotation.y = hash01(i + 45) * Math.PI; root.add(rock);
    }
    this.addCellObject(region, root, region.x, region.z, 165);
    // Switchback footpaths wind around the contours; these are walkable routes, not road vehicle lanes.
    const footpath = [[-1040, 80], [-1000, 130], [-910, 155], [-860, 220], [-890, 295], [-980, 360], [-940, 440]];
    this.createTrail(region, footpath, 2.5);
    this.makeRegionalBuilding(region, 'hill-watch-shelter', 'Hill watch shelter', -875, 380, { width: 6.5, depth: 5.5, wall: M.stone, roof: M.tile });
    this.createVegetation(region, 52, 'neem', 180, 5);
    this.createGroundCover(region, 420, 'grass', 175, 31);
    this.createAnimals(region, [[-980, 200, 'goat'], [-870, 300, 'deer'], [-1030, 390, 'bird']]);
  }

  createFloodedSettlement() {
    const region = getDevgaonRegion('flooded-outskirts'); const flood = new THREE.Group(); flood.position.set(region.x, ground(region.x, region.z) - 0.55, region.z);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(330, 270), M.water); water.rotation.x = -Math.PI / 2; water.position.y = 0.7; flood.add(water);
    this.addCellObject(region, flood, region.x, region.z, 215);
    this.makeRegionalBuilding(region, 'flooded-home-west', 'Abandoned flooded home', -810, 850, { width: 8, depth: 7, wall: M.brick });
    this.makeRegionalBuilding(region, 'flooded-home-east', 'Flooded settlement house', -615, 990, { width: 9, depth: 7, wall: M.ochre });
    this.makeRegionalBuilding(region, 'flooded-granary', 'Abandoned raised granary', -770, 1040, { width: 12, depth: 9, wall: M.plaster });
    this.createTrail(region, [[-900, 760], [-840, 800], [-780, 850], [-710, 905], [-640, 960], [-550, 1020]], 3.2);
    this.createFence(region, -900, 1030, 90, 2.4, true);
    this.createVegetation(region, 70, 'banana', 160, 4);
    this.createGroundCover(region, 220, 'bush', 145, 39);
    this.createAnimals(region, [[-735, 815, 'bird'], [-600, 880, 'dog'], [-825, 980, 'bird']]);
    this.createVehicles(region, [[-685, 1070, 'auto']]);
  }

  createVillageSatelliteAssets() {
    const region = getDevgaonRegion('village-centre');
    this.makeRegionalBuilding(region, 'village-panchayat', 'Devgaon panchayat hall', 35, -72, { width: 15, depth: 11, function: 'panchayat', wall: M.ochre });
    this.makeRegionalBuilding(region, 'village-vegetable-market', 'Vegetable market shed', -42, 70, { width: 17, depth: 10, function: 'shop', wall: M.plaster });
    this.createVegetation(region, 20, 'banyan', 80, 4);
    this.createVehicles(region, [[-30, 35, 'auto'], [30, -102, 'motorcycle'], [16, 42, 'scooter'], [-15, 112, 'bicycle'], [0, 28, 'bus']]);
    this.addStreetProp(region, 'Village water tower', 58, 76, 'tank');
    this.addWell(region, 58, -34, 'centre-well'); this.addHandPump(region, -58, -88);
  }

  createVegetation(region, count, species, spread, seed) {
    const root = new THREE.Group(); root.name = `${species} vegetation cluster`;
    const trunkGeo = species === 'bamboo' ? new THREE.CylinderGeometry(0.055, 0.075, 6, 6) : new THREE.CylinderGeometry(0.18, 0.3, species === 'banana' ? 3.2 : 4.6, 7);
    const crownGeo = species === 'bamboo' ? new THREE.ConeGeometry(0.42, 2.1, 6) : species === 'banana' ? new THREE.ConeGeometry(1.15, 3.4, 7) : species === 'banyan' ? new THREE.SphereGeometry(2.7, 8, 6) : species === 'mango' ? new THREE.SphereGeometry(2.2, 8, 6) : new THREE.ConeGeometry(2.0, 4.6, 7);
    const trunk = new THREE.InstancedMesh(trunkGeo, M.wood, count); const canopy = new THREE.InstancedMesh(crownGeo, species === 'bamboo' ? M.leafDark : M.leaf, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const angle = hash01(seed + i * 3) * Math.PI * 2; const r = Math.sqrt(hash01(seed + i * 3 + 1)) * spread;
      const dx = Math.cos(angle) * r; const dz = Math.sin(angle) * r; const x = region.x + dx; const z = region.z + dz; const y = ground(x, z); const scale = 0.7 + hash01(seed + i * 3 + 2) * 0.85;
      dummy.position.set(dx, y - ground(region.x, region.z) + (species === 'bamboo' ? 2.8 : 2.2) * scale, dz); dummy.scale.setScalar(scale); dummy.rotation.y = angle; dummy.updateMatrix(); trunk.setMatrixAt(i, dummy.matrix);
      dummy.position.y += species === 'bamboo' ? 2.7 * scale : 3.4 * scale; dummy.scale.set(species === 'banyan' ? 1.5 * scale : scale, scale, species === 'banyan' ? 1.5 * scale : scale); dummy.updateMatrix(); canopy.setMatrixAt(i, dummy.matrix);
    }
    trunk.instanceMatrix.needsUpdate = true; canopy.instanceMatrix.needsUpdate = true; root.add(trunk, canopy);
    root.position.set(region.x, ground(region.x, region.z), region.z);
    const low = new THREE.Group(); const lowMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.5, 3.2, 5), M.leafDark, count);
    for (let i = 0; i < count; i += 1) {
      const angle = hash01(seed + i * 3) * Math.PI * 2; const r = Math.sqrt(hash01(seed + i * 3 + 1)) * spread; const dx = Math.cos(angle) * r; const dz = Math.sin(angle) * r;
      dummy.position.set(dx, ground(region.x + dx, region.z + dz) - ground(region.x, region.z) + 2.1, dz); dummy.scale.setScalar(0.9 + hash01(seed + i) * 0.45); dummy.updateMatrix(); lowMesh.setMatrixAt(i, dummy.matrix);
    }
    lowMesh.instanceMatrix.needsUpdate = true; low.add(lowMesh); low.visible = false;
    root.add(low);
    root.userData.lod = { high: [trunk, canopy], low: [low], distance: 210 };
    this.addCellObject(region, root, region.x, region.z, spread + 6); this.lodClusters.push(root); this.stats.instancedVegetation += count * 3;
  }

  createGroundCover(region, count, species, spread, seed) {
    const geometry = species === 'grass' ? new THREE.ConeGeometry(0.12, 0.78, 4) : new THREE.SphereGeometry(0.62, 6, 5);
    const material = species === 'grass' ? M.rice : M.leafDark;
    const instances = new THREE.InstancedMesh(geometry, material, count); const dummy = new THREE.Object3D();
    const baseY = ground(region.x, region.z);
    for (let i = 0; i < count; i += 1) {
      const angle = hash01(seed + i * 3) * Math.PI * 2; const radius = Math.sqrt(hash01(seed + i * 3 + 1)) * spread;
      const dx = Math.cos(angle) * radius; const dz = Math.sin(angle) * radius; const x = region.x + dx; const z = region.z + dz;
      const height = species === 'grass' ? 0.55 + hash01(seed + i + 2) * 0.7 : 0.9 + hash01(seed + i + 2) * 1.4;
      dummy.position.set(dx, ground(x, z) - baseY + height * 0.5, dz);
      dummy.scale.set(species === 'grass' ? 0.75 + hash01(seed + i) * 0.8 : 1.0 + hash01(seed + i) * 1.2, height, species === 'grass' ? 0.75 + hash01(seed + i + 4) * 0.8 : 1.0 + hash01(seed + i + 5) * 1.2);
      dummy.rotation.y = angle; dummy.updateMatrix(); instances.setMatrixAt(i, dummy.matrix);
    }
    instances.instanceMatrix.needsUpdate = true; instances.castShadow = true; instances.receiveShadow = true;
    const root = new THREE.Group(); root.name = `${species} ground cover instances`; root.position.set(region.x, baseY, region.z); root.add(instances);
    this.addCellObject(region, root, region.x, region.z, spread + 4); this.stats.instancedVegetation += count;
  }

  createVehicles(region, items) {
    for (const [x, z, type] of items) {
      const vehicle = new THREE.Group(); vehicle.position.set(x, ground(x, z), z); vehicle.name = `${type} transportation prop`;
      const bodySize = type === 'bus' ? [7.5, 2.5, 2.4] : type === 'tractor' || type === 'jeep' ? [3.8, 1.25, 2.0] : type === 'auto' ? [2.25, 1.65, 1.55] : type === 'bicycle' ? [1.8, 0.9, 0.4] : [1.95, 0.8, 0.72];
      const bodyMaterial = type === 'bus' ? new THREE.MeshStandardMaterial({ color: 0x8e593e, roughness: 0.84 }) : type === 'tractor' ? new THREE.MeshStandardMaterial({ color: 0x64783b, roughness: 0.84 }) : M.ochre;
      const body = new THREE.Mesh(new THREE.BoxGeometry(...bodySize), bodyMaterial); body.position.y = bodySize[1] * 0.6; vehicle.add(body);
      if (['auto', 'jeep', 'bus', 'tractor'].includes(type)) {
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(bodySize[0] * 0.58, bodySize[1] * 0.75, bodySize[2] * 0.86), M.glass); cabin.position.set(-0.1, bodySize[1] * 1.28, 0); vehicle.add(cabin);
      }
      const wheels = type === 'bicycle' ? 2 : type === 'motorcycle' || type === 'scooter' ? 2 : 4;
      for (let i = 0; i < wheels; i += 1) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(type === 'bicycle' ? 0.55 : 0.42, type === 'bicycle' ? 0.55 : 0.42, 0.18, 12), M.darkStone); wheel.rotation.x = Math.PI / 2;
        const wheelX = wheels === 2 ? (i ? 0.73 : -0.73) : (i < 2 ? -bodySize[0] * 0.31 : bodySize[0] * 0.31);
        const wheelZ = wheels === 2 ? 0 : (i % 2 ? 0.76 : -0.76);
        wheel.position.set(wheelX, 0.42, wheelZ); vehicle.add(wheel);
      }
      if (type === 'tractor') { const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.45, 8), M.metal); exhaust.position.set(0.95, 1.9, -0.55); vehicle.add(exhaust); }
      this.addCellObject(region, vehicle, x, z); this.stats.vehicleCount += 1;
    }
  }

  createAnimals(region, items) {
    for (const [x, z, type] of items) {
      const animal = new THREE.Group(); animal.position.set(x, ground(x, z), z); animal.name = `Procedural ${type} wildlife prototype`;
      const coat = type === 'cow' ? new THREE.MeshStandardMaterial({ color: 0xc4b8a1, roughness: 0.98 }) : type === 'bird' ? new THREE.MeshStandardMaterial({ color: 0x323b38, roughness: 0.95 }) : M.ochre;
      if (type === 'bird') {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), coat); body.position.y = 0.8; animal.add(body);
        for (const side of [-1, 1]) { const wing = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 5), coat); wing.position.set(side * 0.2, 0.82, 0); wing.rotation.z = side * 0.8; animal.add(wing); }
      } else {
        const torso = new THREE.Mesh(new THREE.CapsuleGeometry(type === 'cow' ? 0.62 : 0.35, type === 'cow' ? 1.15 : 0.62, 3, 7), coat); torso.rotation.z = Math.PI / 2; torso.position.y = type === 'cow' ? 1.05 : 0.62; animal.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(type === 'cow' ? 0.38 : 0.24, 8, 6), coat); head.position.set(0.8, type === 'cow' ? 1.3 : 0.8, 0); animal.add(head);
        for (const side of [-1, 1]) for (const end of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, type === 'cow' ? 0.72 : 0.45, 6), M.darkWood); leg.position.set(end * 0.42, type === 'cow' ? 0.36 : 0.24, side * 0.24); animal.add(leg); }
      }
      this.addCellObject(region, animal, x, z); this.stats.animalCount += 1;
    }
  }

  createFence(region, x, z, length, height, broken = false) {
    const root = new THREE.Group(); const posts = Math.max(3, Math.floor(length / 7));
    for (let i = 0; i < posts; i += 1) {
      if (broken && (i % 5 === 2 || i % 7 === 1)) continue;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, height, 0.18), M.wood); post.position.set(-length / 2 + i * (length / (posts - 1)), height / 2, 0); root.add(post);
    }
    for (const y of [height * 0.35, height * 0.72]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.12, 0.13), M.wood); rail.position.y = y; root.add(rail);
    }
    root.position.set(x, ground(x, z), z); this.addCellObject(region, root, x, z, length * 0.5 + 2);
  }

  createTrail(region, points, width) {
    const vertices = []; const indices = [];
    for (let i = 0; i < points.length; i += 1) {
      const prev = points[Math.max(0, i - 1)]; const next = points[Math.min(points.length - 1, i + 1)];
      const dx = next[0] - prev[0]; const dz = next[1] - prev[1]; const len = Math.hypot(dx, dz) || 1; const nx = -dz / len; const nz = dx / len;
      const [x, z] = points[i]; const half = width / 2;
      vertices.push(x + nx * half, ground(x + nx * half, z + nz * half) + 0.12, z + nz * half, x - nx * half, ground(x - nx * half, z - nz * half) + 0.12, z - nz * half);
      if (i < points.length - 1) { const n = i * 2; indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
    }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
    const trail = new THREE.Mesh(geometry, M.path); trail.name = `Footpath ${region.id}`; trail.receiveShadow = true; this.surfaceRoot.add(trail);
  }

  addStreetProp(region, name, x, z, type) {
    const root = new THREE.Group(); root.position.set(x, ground(x, z), z); root.name = name;
    if (type === 'tank') {
      const legs = []; for (const dx of [-1.9, 1.9]) for (const dz of [-1.9, 1.9]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 7.5, 8), M.metal); leg.position.set(dx, 3.75, dz); root.add(leg); legs.push(leg); }
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 3.0, 16), M.metal); tank.position.y = 8.1; root.add(tank);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.35, 0.8, 16), M.metal); roof.position.y = 10.0; root.add(roof);
    }
    this.addCellObject(region, root, x, z);
  }

  createUndergroundSurfaceEntrance(region) {
    const x = region.x; const z = region.z; const root = new THREE.Group(); root.position.set(x, ground(x, z), z); root.name = 'Sealed underground temple stair entrance';
    const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5, 5), M.darkStone); leftJamb.position.set(-3.2, 2.5, 0); root.add(leftJamb);
    const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5, 5), M.darkStone); rightJamb.position.set(3.2, 2.5, 0); root.add(rightJamb);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(8, 1.15, 5), M.darkStone); lintel.position.set(0, 4.72, 0); root.add(lintel);
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 1.3), M.stone); threshold.position.set(0, 0.09, 0.65); root.add(threshold);
    const darkness = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 3.7), M.darkStone); darkness.position.set(0, 2.0, -2.42); root.add(darkness);
    const stairs = new THREE.Group(); stairs.position.set(0, 0, -3.4);
    for (let i = 0; i < 11; i += 1) { const step = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.28, 1.2), M.stone); step.position.set(0, -i * 0.62, -i * 1.0); stairs.add(step); }
    root.add(stairs);
    this.addCellObject(region, root, x, z);
    const trigger = new THREE.Object3D(); trigger.position.set(x, ground(x, z) + 1.2, z + 2);
    this.surfaceRoot.add(trigger);
    this.makeInteraction({ id: 'underground-temple-entry', label: 'Subterranean stair', prompt: 'E  DESCEND INTO THE UNDERGROUND TEMPLE', root: trigger, x, z: z + 2, range: 5.3, interact: () => this.world.enterUnderground() });
  }

  createUndergroundNetwork() {
    const x = this.undergroundEntry.x; const z = this.undergroundEntry.z; const floorY = -40;
    const rooms = [
      { x, z, w: 30, d: 26, label: 'Entry chamber' },
      { x: x - 36, z: z - 5, w: 25, d: 18, label: 'Pillar hall' },
      { x: x - 73, z: z + 12, w: 26, d: 20, label: 'Offering chamber' },
      { x: x + 40, z: z - 26, w: 27, d: 22, label: 'Flooded crypt' },
    ];
    const colliders = [];
    const makeWall = (cx, cz, width, height, depth, id) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), M.darkStone); mesh.position.set(cx, floorY + height / 2, cz); mesh.name = `Underground stone wall ${id}`; mesh.castShadow = true; mesh.receiveShadow = true; this.undergroundRoot.add(mesh); this.world.cameraBlockers.push(mesh);
      colliders.push({ minX: cx - width / 2, maxX: cx + width / 2, minZ: cz - depth / 2, maxZ: cz + depth / 2, minY: floorY, maxY: floorY + height, id: `underground-${id}` });
    };
    for (const [index, room] of rooms.entries()) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(room.w, 0.55, room.d), M.stone); slab.position.set(room.x, floorY - 0.28, room.z); this.undergroundRoot.add(slab);
      makeWall(room.x, room.z - room.d / 2, room.w, 5.5, 0.8, `room-${index}-north`);
      makeWall(room.x - room.w / 2, room.z, 0.8, 5.5, room.d, `room-${index}-west`);
      makeWall(room.x + room.w / 2, room.z, 0.8, 5.5, room.d, `room-${index}-east`);
      makeWall(room.x, room.z + room.d / 2, room.w * 0.38, 5.5, 0.8, `room-${index}-south-left`);
      makeWall(room.x + room.w * 0.31, room.z + room.d / 2, room.w * 0.38, 5.5, 0.8, `room-${index}-south-right`);
      const lantern = new THREE.PointLight(0xffa56b, 1.1, 26, 2); lantern.position.set(room.x, floorY + 4.1, room.z); this.undergroundRoot.add(lantern);
      const pillarCount = index === 1 ? 4 : 0;
      for (let i = 0; i < pillarCount; i += 1) { const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.96, 5.0, 8), M.stone); pillar.position.set(room.x + (i % 2 ? 5 : -5), floorY + 2.5, room.z + (i < 2 ? -4 : 4)); this.undergroundRoot.add(pillar); }
      const carving = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 0.16), M.ochre); carving.position.set(room.x, floorY + 2.6, room.z - room.d / 2 + 0.62); this.undergroundRoot.add(carving);
    }
    // Shared cross-corridor and branches align with each chamber's open southern doorway.
    const corridor = new THREE.Mesh(new THREE.BoxGeometry(128, 0.45, 6), M.darkStone); corridor.position.set(x - 18, floorY - 0.36, z + 32); this.undergroundRoot.add(corridor);
    const branchSpecs = [
      { bx: x, startZ: z + 13 },
      { bx: x - 36, startZ: z + 9 },
      { bx: x - 73, startZ: z + 10 },
      { bx: x + 40, startZ: z + 11 },
    ];
    for (const branch of branchSpecs) {
      const endZ = z + 29; const length = Math.max(4, endZ - branch.startZ);
      const connector = new THREE.Mesh(new THREE.BoxGeometry(7, 0.45, length), M.darkStone);
      connector.position.set(branch.bx, floorY - 0.36, (branch.startZ + endZ) * 0.5); this.undergroundRoot.add(connector);
    }
    this.undergroundColliders = colliders;
    this.world.colliders.push(...colliders);

    const register = new THREE.Group(); register.position.set(x - 73, floorY + 0.34, z + 12); register.name = 'Underground register of forty-six nights';
    const book = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.0), M.wood); book.rotation.x = -0.09; register.add(book);
    for (let i = 0; i < 7; i += 1) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.018, 0.025), M.ochre); line.position.set(0, 0.105 + i * 0.002, -0.34 + i * 0.1); register.add(line); }
    this.undergroundRoot.add(register);
    this.makeInteraction({ id: 'campaign-46-night-register', label: 'Temple night register', prompt: 'E  READ THE REGISTER OF 46 NIGHTS', root: register, x: x - 73, z: z + 12, y: floorY + 1.2, range: 3.8, visible: () => this.world.currentLayer === 'underground', interact: () => ({ speaker: 'TEMPLE REGISTER', text: 'Forty-six dates are marked in the same hand. Each entry begins at sunset and ends at sunrise. Beside the final date, the stone has been cut away as if someone tried to erase the next line.', notebookEntries: [{ id: '46-night-register', title: 'Register of 46 supernatural nights', description: 'Forty-six dated entries record a supernatural rain from sunset until sunrise. The space for the next entry has been deliberately scraped away.', type: 'document', source: 'Offering chamber beneath the ancient temple' }] }) });

    const unfinished = new THREE.Group(); unfinished.position.set(x + 40, floorY + 0.28, z - 26); unfinished.name = 'Unfinished forty-seventh entry';
    const slate = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.82), M.darkStone); unfinished.add(slate);
    const wetMark = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 20), M.water); wetMark.position.set(0.1, 0.1, 0); unfinished.add(wetMark);
    this.undergroundRoot.add(unfinished);
    this.makeInteraction({ id: 'campaign-47th-night-message', label: 'Unfinished stone entry', prompt: 'E  EXAMINE THE UNFINISHED 47TH ENTRY', root: unfinished, x: x + 40, z: z - 26, y: floorY + 1.1, range: 3.8, visible: () => this.world.currentLayer === 'underground', interact: () => ({ speaker: 'FLOODED CRYPT', text: 'The forty-seventh line is not a date. It is a message pressed into the stone: “The next name comes with the rain.” The final word has been cut into the shape of a doorway.', notebookEntries: [{ id: '47th-night-message', title: 'The unfinished forty-seventh entry', description: '“The next name comes with the rain.” The message is carved below the forty-six dated entries. It does not explain who wrote it or what the rain is.', type: 'document', source: 'Flooded crypt beneath the ancient temple' }] }) });

    this.makeInteraction({ id: 'underground-temple-exit', label: 'Stone stair to the surface', prompt: 'E  RETURN TO DEVGAON', root: this.undergroundRoot, x, z: z + 9, y: floorY + 1, range: 6, visible: () => this.world.currentLayer === 'underground', interact: () => this.world.exitUnderground() });
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(190, 1.2, 92), M.darkStone); ceiling.position.set(x - 20, floorY + 7.5, z); this.undergroundRoot.add(ceiling);
    this.undergroundRoot.traverse((object) => { if (object.isMesh) object.castShadow = true; });
  }

  update(camera, playerPosition, delta = 0) {
    if (!playerPosition) return;
    if (this.layer !== 'underground') this.streamTerrain(playerPosition);
    this.cullCooldown -= delta;
    if (!this.lastCulling || this.cullCooldown <= 0) { this.lastCulling = this.spatial.update(camera, camera.position, { layer: this.world.currentLayer }); this.cullCooldown = 0.12; }
    const culling = this.lastCulling;
    this.stats.visibleCells = culling.visibleCells; this.stats.occludedCells = culling.occludedCells; this.stats.spatialCells = culling.totalCells; this.stats.terrainTiles = this.terrainTiles.size;
    for (const cluster of this.lodClusters) {
      const p = new THREE.Vector3(); cluster.getWorldPosition(p); const distance = Math.hypot(p.x - camera.position.x, p.z - camera.position.z);
      const lod = cluster.userData.lod; if (!lod) continue;
      const useLow = distance > lod.distance; for (const object of lod.high) object.visible = !useLow; for (const object of lod.low) object.visible = useLow;
    }
    const region = this.world.currentLayer === 'underground' ? getDevgaonRegion('underground-temples') : getDevgaonRegionAt(playerPosition.x, playerPosition.z);
    const audioZone = region?.audioZone ?? 'fields';
    if (audioZone !== this.currentAudioZone) { this.currentAudioZone = audioZone; this.world.soundscape.setSpatialZone(audioZone); }
  }

  setLayer(layer) {
    this.layer = layer;
    const underground = layer === 'underground';
    this.surfaceRoot.visible = !underground; this.terrainRoot.visible = !underground; this.undergroundRoot.visible = underground;
    if (underground) this.terrainTiles.forEach((mesh) => { mesh.visible = false; });
    else this.terrainTiles.forEach((mesh) => { mesh.visible = true; });
  }

  diagnostics() { return { ...this.stats, ...this.spatial.diagnostics(), loadedTerrainTiles: this.terrainTiles.size, layer: this.layer }; }

  dispose() {
    for (const unregister of this.interactionUnregisters) unregister(); this.interactionUnregisters.length = 0;
    for (const mesh of this.terrainTiles.values()) mesh.geometry.dispose(); this.terrainTiles.clear();
    this.spatial.dispose();
    for (const root of [this.surfaceRoot, this.undergroundRoot]) {
      root.traverse((object) => { if (!object.isMesh && !object.isInstancedMesh) return; object.geometry?.dispose?.(); });
      root.removeFromParent();
    }
    this.terrainMaterial.dispose();
  }
}

function regionIdOf(region) { return region.id; }
