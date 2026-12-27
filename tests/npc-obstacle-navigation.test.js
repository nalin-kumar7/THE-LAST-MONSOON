import test from 'node:test';
import assert from 'node:assert/strict';
import { CollisionWorld } from '../src/world/CollisionWorld.js';
import { NpcObstacleNavigation } from '../src/world/NpcObstacleNavigation.js';
import { VillagePopulationSystem } from '../src/world/VillagePopulation.js';

const flat = () => 0;

test('NPC local path planner routes around an obstructing wall with collision-free segments', () => {
  const collisions = new CollisionWorld({ bounds: 30, radius: 0.28, height: 1.72 });
  collisions.addBox({ minX: -1, maxX: 1, minZ: -5, maxZ: -3, minY: 0, maxY: 2.7, id: 'market-wall' });
  const planner = new NpcObstacleNavigation();
  const start = { x: 0, z: 0 }; const target = { x: 0, z: -8 };
  assert.equal(planner.segmentClear(start, target, collisions, flat), false);
  const path = planner.findPath(start, target, collisions, flat);
  assert.ok(path.length > 0, 'expected A* to find a detour around the wall');
  assert.ok(path.some((point) => Math.abs(point.x) > 1.25), 'detour should pass around one side of the wall');
  let previous = start;
  for (const point of path) {
    assert.equal(planner.segmentClear(previous, point, collisions, flat), true, `blocked segment ${JSON.stringify(previous)} -> ${JSON.stringify(point)}`);
    previous = point;
  }
});

test('NPC schedule movement uses obstacle-aware waypoints rather than crossing a wall', () => {
  const collisions = new CollisionWorld({ bounds: 30, radius: 0.28, height: 1.72 });
  collisions.addBox({ minX: -1, maxX: 1, minZ: -5, maxZ: -3, minY: 0, maxY: 2.7, id: 'market-wall' });
  const population = new VillagePopulationSystem();
  const mohan = population.npcs.get('mohan');
  mohan.position = { x: 0, z: 0, y: 0 }; mohan.target = { x: 0, z: -8 }; mohan.profile.schedule.day = 'work';
  let maximumSideOffset = 0;
  for (let frame = 0; frame < 500; frame += 1) {
    population.update(0.05, 'day', null, flat, collisions);
    const position = population.get('mohan').position;
    maximumSideOffset = Math.max(maximumSideOffset, Math.abs(position.x));
    assert.equal(collisions.canOccupy(position, 1.72, 0.28), true, `NPC overlapped a solid obstacle: ${JSON.stringify(position)}`);
  }
  const final = population.get('mohan').position;
  assert.ok(final.z < -6.0, `NPC failed to reach the scheduled target: ${JSON.stringify(final)}`);
  assert.ok(maximumSideOffset > 1.25, `NPC never deviated around the wall: max side offset ${maximumSideOffset}`);
});
