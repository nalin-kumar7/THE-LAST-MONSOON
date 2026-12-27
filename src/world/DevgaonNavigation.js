import { DEVGAON_WORLD, getDevgaonRegion, getDevgaonRegionAt } from './DevgaonWorldMap.js';

const routeLength = (route) => route.points.slice(1).reduce((sum, point, index) => sum + Math.hypot(point[0] - route.points[index][0], point[1] - route.points[index][1]), 0);

/** Region graph navigation with shortest-path routing over the authored road/trail network. */
export class DevgaonNavigation {
  constructor(world = DEVGAON_WORLD) {
    this.world = world; this.graph = new Map(world.regions.map((region) => [region.id, []]));
    for (const route of world.routes) {
      const distance = routeLength(route);
      this.graph.get(route.from)?.push({ regionId: route.to, route, distance });
      this.graph.get(route.to)?.push({ regionId: route.from, route, distance });
    }
  }
  nearestRegion(x, z) { return getDevgaonRegionAt(x, z) ?? this.world.regions.filter((region) => region.layer !== 'underground').reduce((best, region) => !best || Math.hypot(x - region.x, z - region.z) < Math.hypot(x - best.x, z - best.z) ? region : best, null); }
  findRoute(fromRegionId, toRegionId) {
    if (!getDevgaonRegion(fromRegionId) || !getDevgaonRegion(toRegionId)) throw new RangeError('Unknown Devgaon region in route request.');
    if (fromRegionId === toRegionId) return { from: fromRegionId, to: toRegionId, regionIds: [fromRegionId], routes: [], points: [], distanceMeters: 0 };
    const distances = new Map([[fromRegionId, 0]]); const previous = new Map(); const pending = new Set(this.graph.keys());
    while (pending.size) {
      let current = null; let cost = Infinity;
      for (const id of pending) { const candidate = distances.get(id) ?? Infinity; if (candidate < cost) { current = id; cost = candidate; } }
      if (current === null || !Number.isFinite(cost) || current === toRegionId) break;
      pending.delete(current);
      for (const edge of this.graph.get(current) ?? []) {
        if (!pending.has(edge.regionId)) continue;
        const nextCost = cost + edge.distance;
        if (nextCost < (distances.get(edge.regionId) ?? Infinity)) { distances.set(edge.regionId, nextCost); previous.set(edge.regionId, { from: current, edge }); }
      }
    }
    if (!previous.has(toRegionId)) return null;
    const routes = []; const regionIds = [toRegionId]; let cursor = toRegionId;
    while (cursor !== fromRegionId) { const step = previous.get(cursor); if (!step) return null; routes.unshift(step.edge.route); cursor = step.from; regionIds.unshift(cursor); }
    const points = [];
    for (let index = 0; index < routes.length; index += 1) {
      const route = routes[index];
      const ordered = route.from === regionIds[index] ? route.points : [...route.points].reverse();
      for (const [x, z] of ordered) if (!points.length || Math.hypot(points.at(-1)[0] - x, points.at(-1)[1] - z) > 0.1) points.push([x, z]);
    }
    return { from: fromRegionId, to: toRegionId, regionIds, routes, points, distanceMeters: distances.get(toRegionId) ?? 0 };
  }
  findRouteFromPosition(x, z, targetRegionId) {
    const origin = this.nearestRegion(x, z);
    return this.findRoute(origin.id, targetRegionId);
  }
}
