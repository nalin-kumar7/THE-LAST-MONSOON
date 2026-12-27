const DIRECTIONS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
];

class MinHeap {
  constructor() { this.items = []; }
  push(item) {
    const items = this.items; items.push(item); let index = items.length - 1;
    while (index > 0) { const parent = (index - 1) >> 1; if (items[parent].score <= item.score) break; items[index] = items[parent]; index = parent; }
    items[index] = item;
  }
  pop() {
    const items = this.items; if (!items.length) return null;
    const first = items[0]; const last = items.pop();
    if (items.length) {
      let index = 0;
      while (true) {
        let child = index * 2 + 1; if (child >= items.length) break;
        if (child + 1 < items.length && items[child + 1].score < items[child].score) child += 1;
        if (items[child].score >= last.score) break;
        items[index] = items[child]; index = child;
      }
      items[index] = last;
    }
    return first;
  }
  get size() { return this.items.length; }
}

const keyOf = (x, z) => `${x},${z}`;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Local A* path planner for resident movement around authored collision boxes. */
export class NpcObstacleNavigation {
  constructor({ cellSize = 1.5, radius = 0.28, height = 1.72, maxNodes = 1400, searchMargin = 18, arrivalRadius = 1.6 } = {}) {
    if (![cellSize, radius, height, maxNodes, searchMargin, arrivalRadius].every(Number.isFinite) || cellSize <= 0 || maxNodes < 1) throw new TypeError('Invalid NPC pathfinder configuration.');
    this.cellSize = cellSize; this.radius = radius; this.height = height; this.maxNodes = Math.floor(maxNodes); this.searchMargin = searchMargin; this.arrivalRadius = arrivalRadius;
  }

  segmentClear(start, end, collisionWorld, sampleGroundHeight = () => 0) {
    if (!collisionWorld) return true;
    const length = distance(start, end); const steps = Math.max(1, Math.ceil(length / Math.max(this.cellSize * 0.35, 0.3)));
    for (let index = 1; index <= steps; index += 1) {
      const t = index / steps; const x = start.x + (end.x - start.x) * t; const z = start.z + (end.z - start.z) * t;
      if (!collisionWorld.canOccupy({ x, y: sampleGroundHeight(x, z), z }, this.height, this.radius)) return false;
    }
    return true;
  }

  findPath(start, target, collisionWorld, sampleGroundHeight = () => 0) {
    if (!collisionWorld) return [];
    const step = this.cellSize;
    const startCell = { x: Math.round(start.x / step), z: Math.round(start.z / step) };
    const targetCell = { x: Math.round(target.x / step), z: Math.round(target.z / step) };
    const startKey = keyOf(startCell.x, startCell.z);
    const worldBounds = collisionWorld.bounds - this.radius;
    const minX = Math.max(-worldBounds, Math.min(start.x, target.x) - this.searchMargin);
    const maxX = Math.min(worldBounds, Math.max(start.x, target.x) + this.searchMargin);
    const minZ = Math.max(-worldBounds, Math.min(start.z, target.z) - this.searchMargin);
    const maxZ = Math.min(worldBounds, Math.max(start.z, target.z) + this.searchMargin);
    const isWalkable = (cell) => {
      const x = cell.x * step; const z = cell.z * step;
      if (x < minX || x > maxX || z < minZ || z > maxZ) return false;
      return collisionWorld.canOccupy({ x, y: sampleGroundHeight(x, z), z }, this.height, this.radius);
    };

    // Homes/doorways can have a blocked authored centre. Find the nearest clear
    // destination cell, but never choose one farther than arrivalRadius+one cell.
    const goalCandidates = [];
    const maxRing = Math.ceil((this.arrivalRadius + step) / step);
    for (let dz = -maxRing; dz <= maxRing; dz += 1) for (let dx = -maxRing; dx <= maxRing; dx += 1) {
      const cell = { x: targetCell.x + dx, z: targetCell.z + dz };
      if (!isWalkable(cell)) continue;
      const point = { x: cell.x * step, z: cell.z * step };
      const remaining = distance(point, target);
      if (remaining <= this.arrivalRadius + step * 0.75) goalCandidates.push({ cell, remaining });
    }
    goalCandidates.sort((a, b) => a.remaining - b.remaining);
    if (!goalCandidates.length) return [];
    const goals = new Map(goalCandidates.map(({ cell }) => [keyOf(cell.x, cell.z), cell]));
    if (goals.has(startKey)) return [];

    const open = new MinHeap(); const cameFrom = new Map(); const costs = new Map([[startKey, 0]]);
    const startPoint = { x: startCell.x * step, z: startCell.z * step };
    const heuristic = (cell) => Math.min(...goalCandidates.map(({ cell: goal }) => Math.hypot(cell.x - goal.x, cell.z - goal.z)));
    open.push({ cell: startCell, key: startKey, score: heuristic(startCell) });
    const closed = new Set(); let reached = null; let visited = 0;
    while (open.size && visited < this.maxNodes) {
      const current = open.pop(); if (!current || closed.has(current.key)) continue;
      if (goals.has(current.key)) { reached = current.key; break; }
      closed.add(current.key); visited += 1;
      for (const [dx, dz, factor] of DIRECTIONS) {
        const next = { x: current.cell.x + dx, z: current.cell.z + dz };
        const nextKey = keyOf(next.x, next.z); if (closed.has(nextKey)) continue;
        if (!isWalkable(next)) continue;
        if (dx && dz && (!isWalkable({ x: current.cell.x + dx, z: current.cell.z }) || !isWalkable({ x: current.cell.x, z: current.cell.z + dz }))) continue;
        const nextCost = (costs.get(current.key) ?? Infinity) + factor;
        if (nextCost >= (costs.get(nextKey) ?? Infinity)) continue;
        costs.set(nextKey, nextCost); cameFrom.set(nextKey, current.key);
        open.push({ cell: next, key: nextKey, score: nextCost + heuristic(next) });
      }
    }
    if (!reached) return [];
    const reversed = []; let cursor = reached;
    while (cursor !== startKey) {
      const [x, z] = cursor.split(',').map(Number); reversed.push({ x: x * step, z: z * step });
      cursor = cameFrom.get(cursor); if (!cursor) return [];
    }
    reversed.reverse();
    // Keep the route compact while preserving obstacle-safe waypoints.
    const compact = [];
    let anchor = start;
    for (let index = 0; index < reversed.length; index += 1) {
      const candidate = reversed[index];
      if (index === reversed.length - 1 || !this.segmentClear(anchor, reversed[index + 1], collisionWorld, sampleGroundHeight)) {
        compact.push(candidate); anchor = candidate;
      }
    }
    return compact;
  }
}
