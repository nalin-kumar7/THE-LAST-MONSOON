import test from 'node:test';
import assert from 'node:assert/strict';
import { DevgaonNavigation } from '../src/world/DevgaonNavigation.js';
import {
  DEVGAON_WORLD,
  getDevgaonRegion,
  getDevgaonRegionAt,
  getDevgaonWorldSnapshot,
  isInsideDevgaonBounds,
  sampleDevgaonElevation,
} from '../src/world/DevgaonWorldMap.js';

function reachableRegionIds() {
  const graph = new Map(DEVGAON_WORLD.regions.map((region) => [region.id, []]));
  for (const route of DEVGAON_WORLD.routes) {
    graph.get(route.from)?.push(route.to);
    graph.get(route.to)?.push(route.from);
  }
  const seen = new Set(['village-centre']); const queue = ['village-centre'];
  while (queue.length) for (const next of graph.get(queue.shift()) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
  return seen;
}

test('Devgaon world map contains exactly the ten requested regions and uses 2.5 km bounds', () => {
  assert.equal(DEVGAON_WORLD.regions.length, 10);
  assert.equal(DEVGAON_WORLD.width, 2500);
  assert.equal(DEVGAON_WORLD.depth, 2500);
  assert.equal(DEVGAON_WORLD.halfExtent, 1250);
  assert.deepEqual(DEVGAON_WORLD.regions.map((region) => region.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('all ten regions are connected to the main village by the road and trail graph', () => {
  assert.equal(reachableRegionIds().size, 10);
  assert.ok(DEVGAON_WORLD.routes.length >= DEVGAON_WORLD.regions.length - 1);
  for (const route of DEVGAON_WORLD.routes) {
    assert.ok(route.points.length >= 2);
    assert.ok(route.width >= 2.5 && route.width <= 7);
    assert.ok(getDevgaonRegion(route.from));
    assert.ok(getDevgaonRegion(route.to));
  }
});

test('region lookup resolves each surface region and excludes the underground layer on the surface', () => {
  for (const region of DEVGAON_WORLD.regions.filter((item) => item.layer !== 'underground')) {
    assert.equal(getDevgaonRegionAt(region.x, region.z)?.id, region.id);
  }
  assert.equal(getDevgaonRegionAt(870, -760), null);
  assert.equal(getDevgaonRegionAt(870, -760, { includeUnderground: true })?.id, 'underground-temples');
  assert.equal(getDevgaonWorldSnapshot(870, -760, 'underground').regionId, 'underground-temples');
});

test('terrain elevation is continuous, deterministic and finite over the full world extent', () => {
  for (const [x, z] of [[0, 0], [1249, -1249], [-1249, 1249], [870, -760], [-930, 440], [-700, 900]]) {
    const height = sampleDevgaonElevation(x, z);
    assert.ok(Number.isFinite(height));
    assert.equal(sampleDevgaonElevation(x, z), height);
    assert.ok(Math.abs(sampleDevgaonElevation(x + 0.5, z) - height) < 0.1);
    assert.ok(Math.abs(sampleDevgaonElevation(x, z + 0.5) - height) < 0.1);
  }
});

test('world boundaries allow the 2.5 km map but reject positions beyond the playable edge', () => {
  assert.equal(isInsideDevgaonBounds(0, 0), true);
  assert.equal(isInsideDevgaonBounds(1249, -1249), true);
  assert.equal(isInsideDevgaonBounds(1251, 0), false);
  assert.equal(isInsideDevgaonBounds(0, -1251), false);
  assert.equal(isInsideDevgaonBounds(Number.NaN, 0), false);
});

test('navigation returns a connected shortest route with ordered region waypoints', () => {
  const navigation = new DevgaonNavigation();
  const route = navigation.findRoute('village-centre', 'flooded-outskirts');
  assert.ok(route);
  assert.equal(route.regionIds[0], 'village-centre');
  assert.equal(route.regionIds.at(-1), 'flooded-outskirts');
  assert.ok(route.routes.length >= 1);
  assert.ok(route.points.length >= 2);
  assert.ok(route.distanceMeters > 0);
  assert.equal(navigation.findRoute('rice-fields', 'rice-fields').distanceMeters, 0);
  assert.equal(navigation.nearestRegion(0, -18).id, 'village-centre');
});


test('every named region can route back to the village centre and route endpoints match their region nodes', () => {
  const navigation = new DevgaonNavigation();
  for (const region of DEVGAON_WORLD.regions) {
    const route = navigation.findRoute(region.id, 'village-centre');
    assert.ok(route, `${region.id} should connect to the village centre`);
    assert.equal(route.regionIds[0], region.id);
    assert.equal(route.regionIds.at(-1), 'village-centre');
    if (route.points.length) {
      const start = route.points[0];
      const end = route.points.at(-1);
      assert.ok(Math.hypot(start[0] - region.x, start[1] - region.z) <= region.radius, `${region.id} route should begin within its region`);
      assert.ok(Math.hypot(end[0], end[1] + 18) < 2 || route.routes.at(-1).to === 'village-centre');
    }
  }
});
