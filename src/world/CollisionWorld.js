/** Lightweight axis-separated AABB collision for the Phase 1 greybox. Replace behind this API with Rapier in the physics phase. */
export class CollisionWorld {
  constructor({ bounds = 80, radius = 0.42 } = {}) { this.bounds = bounds; this.radius = radius; this.boxes = []; }
  addBox({ minX, maxX, minZ, maxZ, id = 'unnamed-collider' }) {
    if (![minX, maxX, minZ, maxZ].every(Number.isFinite) || minX > maxX || minZ > maxZ) throw new TypeError('Invalid AABB collision box.');
    this.boxes.push({ minX, maxX, minZ, maxZ, id });
  }
  move(position, deltaX, deltaZ) {
    const result = { x: position.x, z: position.z, collidedX: false, collidedZ: false, blockers: [] };
    const nextX = clamp(result.x + deltaX, -this.bounds + this.radius, this.bounds - this.radius);
    if (nextX !== result.x + deltaX) result.collidedX = true;
    for (const box of this.boxes) {
      if (circleOverlapsAabb(nextX, result.z, this.radius, box)) {
        result.collidedX = true; result.blockers.push(box.id); break;
      }
    }
    if (!result.collidedX || !this.boxes.some((box) => circleOverlapsAabb(nextX, result.z, this.radius, box))) result.x = nextX;
    const nextZ = clamp(result.z + deltaZ, -this.bounds + this.radius, this.bounds - this.radius);
    if (nextZ !== result.z + deltaZ) result.collidedZ = true;
    for (const box of this.boxes) {
      if (circleOverlapsAabb(result.x, nextZ, this.radius, box)) {
        result.collidedZ = true; if (!result.blockers.includes(box.id)) result.blockers.push(box.id); break;
      }
    }
    if (!result.collidedZ || !this.boxes.some((box) => circleOverlapsAabb(result.x, nextZ, this.radius, box))) result.z = nextZ;
    return result;
  }
}
function circleOverlapsAabb(x, z, radius, box) {
  const closestX = clamp(x, box.minX, box.maxX); const closestZ = clamp(z, box.minZ, box.maxZ);
  return (x - closestX) ** 2 + (z - closestZ) ** 2 < radius ** 2;
}
function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
