import * as THREE from 'three';

const COLORS = { earth: 0x252b2b, grass: 0x263d35, bark: 0x292326, leaf: 0x152e2b, stone: 0x51545b, warm: 0xff784f };

export class TestWorld {
  constructor(scene, logger) { this.scene = scene; this.logger = logger; this.group = new THREE.Group(); this.group.name = 'Monsoon Test Ground'; this.player = null; this.clock = 0; this.stats = { instances: 0, objects: 0 }; this.colliders = []; this.cameraBlockers = []; }
  async build() {
    this.addGround(); this.addPath(); this.addRuinedStructures(); this.addVegetation(); this.addPlayerPlaceholder(); this.addRainMist();
    this.scene.add(this.group);
    this.logger?.info('world', 'Monsoon Test Ground generated.', this.stats);
    return this;
  }
  addGround() {
    const geometry = new THREE.PlaneGeometry(180, 180, 80, 80);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i); const y = positions.getY(i);
      const wave = Math.sin(x * 0.11) * 0.055 + Math.cos(y * 0.08) * 0.06 + Math.sin((x + y) * 0.045) * 0.08;
      positions.setZ(i, wave);
    }
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({ color: COLORS.earth, roughness: 0.95, metalness: 0.02 });
    const ground = new THREE.Mesh(geometry, material); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'Terrain / placeholder';
    this.group.add(ground); this.stats.objects += 1;
    const grid = new THREE.GridHelper(180, 90, 0x59666a, 0x394246); grid.position.y = 0.012; grid.material.transparent = true; grid.material.opacity = 0.12;
    this.group.add(grid);
  }
  addPath() {
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 70), new THREE.MeshStandardMaterial({ color: 0x353438, roughness: 0.32, metalness: 0.18 }));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.04, -9); path.receiveShadow = true; path.name = 'Wet stone path / placeholder';
    this.group.add(path);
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
      wall.position.set(side * (7 + (i % 2)), height / 2, z); wall.rotation.y = side * (0.04 + i * 0.015); wall.castShadow = true; wall.receiveShadow = true;
      wall.name = `Ruined wall placeholder ${i + 1}`; this.group.add(wall); this.cameraBlockers.push(wall);
      const halfW = width * 0.5 + 0.35; this.colliders.push({ minX: wall.position.x - halfW, maxX: wall.position.x + halfW, minZ: z - 0.55, maxZ: z + 0.55, id: wall.name });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.25, 0.18, 0.62), trimMaterial);
      lintel.position.set(wall.position.x, height + 0.08, z); lintel.rotation.copy(wall.rotation); lintel.castShadow = true; this.group.add(lintel);
    }
  }
  addVegetation() {
    const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.22, 3.8, 7);
    const leafGeometry = new THREE.ConeGeometry(1.15, 3.4, 7);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: COLORS.bark, roughness: 1 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: COLORS.leaf, roughness: 0.98 });
    const trunkInstances = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, 48);
    const leafInstances = new THREE.InstancedMesh(leafGeometry, leafMaterial, 48);
    const dummy = new THREE.Object3D(); let count = 0;
    for (let i = 0; i < 48; i += 1) {
      const angle = i * 2.399963; const radius = 13 + ((i * 17) % 27); const x = Math.cos(angle) * radius; const z = Math.sin(angle) * radius - 10;
      if (Math.abs(x) < 4.5 && z > -42 && z < 24) continue;
      const scale = 0.72 + ((i * 13) % 10) / 20;
      dummy.position.set(x, 1.9 * scale, z); dummy.scale.set(scale, scale, scale); dummy.rotation.y = angle; dummy.updateMatrix(); trunkInstances.setMatrixAt(count, dummy.matrix);
      dummy.position.y = 4.9 * scale; dummy.scale.set(1.15 * scale, scale, 1.15 * scale); dummy.updateMatrix(); leafInstances.setMatrixAt(count, dummy.matrix); count += 1;
    }
    trunkInstances.count = count; leafInstances.count = count; trunkInstances.castShadow = true; leafInstances.castShadow = true;
    this.group.add(trunkInstances, leafInstances); this.stats.instances = count * 2; this.stats.objects += 2;
  }
  addPlayerPlaceholder() {
    const root = new THREE.Group(); root.name = 'Player placeholder — capsule proxy';
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.85, 4, 8), new THREE.MeshStandardMaterial({ color: 0x8d4241, roughness: 0.82 }));
    body.position.y = 1.05; body.castShadow = true; body.name = 'Player body placeholder'; root.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc18b73, roughness: 0.72 }));
    head.position.y = 1.95; head.castShadow = true; root.add(head);
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: COLORS.warm })); marker.position.set(0, 2.03, -0.25); root.add(marker);
    root.position.set(0, 0, 2); this.group.add(root); this.player = root; this.stats.objects += 1;
  }
  addRainMist() {
    const count = 800; const positions = new Float32Array(count * 3); let seed = 0x51a7;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < count; i += 1) { positions[i * 3] = (random() - 0.5) * 70; positions[i * 3 + 1] = random() * 22; positions[i * 3 + 2] = (random() - 0.5) * 70; }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x9cb6cc, size: 0.055, transparent: true, opacity: 0.42, depthWrite: false });
    const rain = new THREE.Points(geometry, material); rain.name = 'Rain particles / prototype'; this.group.add(rain); this.rain = rain;
  }
  update(delta) {
    this.clock += delta;
    if (this.rain) {
      const positions = this.rain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        let y = positions.getY(i) - delta * 13;
        if (y < 0) y = 20 + (i % 17) * 0.1;
        positions.setY(i, y);
      }
      positions.needsUpdate = true;
    }
  }
  dispose() {
    this.group.traverse((object) => { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose()); else object.material?.dispose?.(); });
    this.scene.remove(this.group);
  }
}
