/** Deterministic kinematic capsule-vs-AABB broadphase with axis sliding and bounded substeps. */
export class CollisionWorld {
  constructor({ bounds = 80, radius = 0.42, height = 1.9 } = {}) {
    this.bounds = bounds; this.radius = radius; this.height = height; this.boxes = [];
  }
  addBox({ minX, maxX, minZ, maxZ, minY = 0, maxY = 100, id = 'unnamed-collider' }) {
    if (![minX, maxX, minZ, maxZ, minY, maxY].every(Number.isFinite) || minX > maxX || minZ > maxZ || minY > maxY) {
      throw new TypeError('Invalid 3D AABB collision box.');
    }
    const box = { minX, maxX, minZ, maxZ, minY, maxY, id };
    this.boxes.push(box);
    return box;
  }
  removeBox(id) {
    const index = this.boxes.findIndex((box) => box.id === id);
    if (index < 0) return false;
    this.boxes.splice(index, 1);
    return true;
  }
  canOccupy(position, height = this.height, radius = this.radius) {
    if (position.x - radius < -this.bounds || position.x + radius > this.bounds || position.z - radius < -this.bounds || position.z + radius > this.bounds) return false;
    const feetY = Number.isFinite(position.y) ? position.y : 0;
    return !this.boxes.some((box) => verticallyOverlaps(feetY, height, box) && circleOverlapsAabb(position.x, position.z, radius, box));
  }
  move(position, deltaX, deltaZ) { return this.moveCapsule(position, deltaX, deltaZ, this.height, this.radius); }
  moveCapsule(position, deltaX, deltaZ, height = this.height, radius = this.radius) {
    const feetY = Number.isFinite(position.y) ? position.y : 0;
    const steps = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaZ) / Math.max(radius * 0.45, 0.08)));
    const stepX = deltaX / steps; const stepZ = deltaZ / steps;
    const result = { x: position.x, z: position.z, collidedX: false, collidedZ: false, blockers: [] };
    const active = (x, z) => this.boxes.filter((box) => verticallyOverlaps(feetY, height, box) && circleOverlapsAabb(x, z, radius, box));
    for (let i = 0; i < steps; i += 1) {
      const desiredX = clamp(result.x + stepX, -this.bounds + radius, this.bounds - radius);
      if (desiredX !== result.x + stepX) result.collidedX = true;
      const xHits = active(desiredX, result.z);
      if (xHits.length) { result.collidedX = true; addBlockers(result.blockers, xHits); } else result.x = desiredX;
      const desiredZ = clamp(result.z + stepZ, -this.bounds + radius, this.bounds - radius);
      if (desiredZ !== result.z + stepZ) result.collidedZ = true;
      const zHits = active(result.x, desiredZ);
      if (zHits.length) { result.collidedZ = true; addBlockers(result.blockers, zHits); } else result.z = desiredZ;
    }
    return result;
  }
}
function verticallyOverlaps(feetY, height, box) { return feetY < box.maxY && feetY + height > box.minY; }
function circleOverlapsAabb(x, z, radius, box) {
  const closestX = clamp(x, box.minX, box.maxX); const closestZ = clamp(z, box.minZ, box.maxZ);
  return (x - closestX) ** 2 + (z - closestZ) ** 2 < radius ** 2;
}
function addBlockers(target, boxes) { for (const box of boxes) if (!target.includes(box.id)) target.push(box.id); }
function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
