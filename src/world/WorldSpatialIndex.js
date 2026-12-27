import * as THREE from 'three';
import { DEVGAON_WORLD } from './DevgaonWorldMap.js';

/** Cell-based draw-distance, view-frustum and coarse static-occlusion culling. */
export class WorldSpatialIndex {
  constructor({ cellSize = DEVGAON_WORLD.cellSize, viewDistance = 560, occlusionDistance = 90 } = {}) {
    this.cellSize = cellSize; this.viewDistance = viewDistance; this.occlusionDistance = occlusionDistance;
    this.cells = new Map(); this.occluders = []; this.frustum = new THREE.Frustum(); this.viewProjection = new THREE.Matrix4();
    this.ray = new THREE.Ray(); this.lastVisibleCells = 0; this.lastOccludedCells = 0;
  }
  getCellKey(x, z) { return `${Math.floor(x / this.cellSize)}:${Math.floor(z / this.cellSize)}`; }
  ensureCell(x, z, parent) {
    const coordinateKey = this.getCellKey(x, z);
    const key = `${parent.uuid}:${coordinateKey}`;
    if (this.cells.has(key)) return this.cells.get(key);
    const [cellX, cellZ] = coordinateKey.split(':').map(Number);
    const root = new THREE.Group(); root.name = `Devgaon spatial cell ${key}`;
    root.position.set((cellX + 0.5) * this.cellSize, 0, (cellZ + 0.5) * this.cellSize);
    parent.add(root);
    const cell = { key, cellX, cellZ, center: new THREE.Vector3(root.position.x, 2.5, root.position.z), root, sphere: new THREE.Sphere(new THREE.Vector3(0, 3, 0), this.cellSize * 0.88), boundsRadius: this.cellSize * 0.88, count: 0 };
    this.cells.set(key, cell); return cell;
  }
  add(object, worldX, worldZ, parent, extentRadius = 0) {
    const cell = this.ensureCell(worldX, worldZ, parent);
    cell.boundsRadius = Math.max(cell.boundsRadius, Math.hypot(worldX - cell.center.x, worldZ - cell.center.z) + Math.max(0, extentRadius));
    object.position.x -= cell.root.position.x; object.position.z -= cell.root.position.z;
    cell.root.add(object); cell.count += 1;
    cell.sphere.center.set(0, 4, 0);
    return cell;
  }
  addOccluder({ minX, maxX, minY = -100, maxY = 100, minZ, maxZ, id = 'occluder' }) {
    if (![minX, maxX, minY, maxY, minZ, maxZ].every(Number.isFinite) || minX > maxX || minY > maxY || minZ > maxZ) throw new TypeError('Invalid occlusion bounds.');
    this.occluders.push({ minX, maxX, minY, maxY, minZ, maxZ, id });
  }
  update(camera, cameraPosition, { layer = 'surface' } = {}) {
    camera.updateMatrixWorld();
    this.viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.viewProjection);
    let visible = 0; let occluded = 0;
    for (const cell of this.cells.values()) {
      const distance = Math.hypot(cell.center.x - cameraPosition.x, cell.center.z - cameraPosition.z);
      cell.sphere.center.copy(cell.center); cell.sphere.radius = cell.boundsRadius;
      let show = distance <= this.viewDistance && this.frustum.intersectsSphere(cell.sphere);
      if (show && layer !== 'underground' && distance > this.occlusionDistance && this.isOccluded(cameraPosition, cell.center)) { show = false; occluded += 1; }
      cell.root.visible = show;
      if (show) visible += 1;
    }
    this.lastVisibleCells = visible; this.lastOccludedCells = occluded;
    return { visibleCells: visible, occludedCells: occluded, totalCells: this.cells.size };
  }
  isOccluded(origin, target) {
    const dx = target.x - origin.x; const dy = target.y - origin.y; const dz = target.z - origin.z;
    const distanceSq = dx * dx + dy * dy + dz * dz;
    if (distanceSq < 1) return false;
    for (const box of this.occluders) {
      const bx = (box.minX + box.maxX) * 0.5; const bz = (box.minZ + box.maxZ) * 0.5;
      if (Math.hypot(bx - target.x, bz - target.z) < this.cellSize * 0.42) continue;
      if (segmentIntersectsAabb(origin, target, box, 0.08)) return true;
    }
    return false;
  }
  diagnostics() { return { cells: this.cells.size, visibleCells: this.lastVisibleCells, occludedCells: this.lastOccludedCells, occluders: this.occluders.length }; }
  dispose() {
    for (const cell of this.cells.values()) {
      cell.root.traverse((object) => { if (object.isInstancedMesh || object.isMesh) object.geometry?.dispose?.(); });
      cell.root.removeFromParent();
    }
    this.cells.clear(); this.occluders.length = 0;
  }
}

/** Slab test for a finite segment against an axis-aligned occluder volume. */
export function segmentIntersectsAabb(start, end, box, padding = 0) {
  let tMin = 0; let tMax = 1;
  for (const axis of ['x', 'y', 'z']) {
    const origin = start[axis]; const delta = end[axis] - origin;
    const min = box[`min${axis.toUpperCase()}`] - padding; const max = box[`max${axis.toUpperCase()}`] + padding;
    if (Math.abs(delta) < 1e-9) { if (origin < min || origin > max) return false; continue; }
    let t1 = (min - origin) / delta; let t2 = (max - origin) / delta;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  return tMax > 0 && tMin < 0.985;
}
