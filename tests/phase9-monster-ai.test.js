import test from 'node:test';
import assert from 'node:assert/strict';
import { MonsterBrain, resolveMonsterMotion } from '../src/story/MonsterBrain.js';
import { HorrorEventDirector } from '../src/story/HorrorEventDirector.js';
import { PlayerVitals } from '../src/gameplay/PlayerVitals.js';
import { CollisionWorld } from '../src/world/CollisionWorld.js';
import { NpcObstacleNavigation } from '../src/world/NpcObstacleNavigation.js';
import { PlayerController } from '../src/player/PlayerController.js';
import { VillageSoundscape } from '../src/audio/VillageSoundscape.js';

const flat = () => 0;
const farPlayer = { x: 35, z: 35 };

test('patrol pauses to listen at a waypoint before resuming its route', () => {
  const brain = new MonsterBrain({ random: () => 0 });
  const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 0, z: 0 }, { x: 0, z: 6 }]);
  const stopped = brain.update(0.1, monster, farPlayer, { lineOfSight: false });
  assert.equal(stopped.state, 'listening');
  const resumed = brain.update(1.5, monster, farPlayer, { lineOfSight: false });
  assert.equal(resumed.state, 'patrol');
  assert.deepEqual(resumed.target, { x: 0, z: 6 });
});

test('sight detection respects facing, range, perception multiplier and line of sight', () => {
  const monster = { x: 0, z: 0, yaw: 0 };
  const brain = new MonsterBrain({ visionRange: 24 });
  brain.release(monster);
  assert.equal(brain.update(0.1, monster, { x: 0, z: 12 }, { lineOfSight: false }).seenPlayer, false);
  assert.equal(brain.update(0.1, monster, { x: 0, z: -8 }, { lineOfSight: true }).seenPlayer, false);
  assert.equal(brain.update(0.1, monster, { x: 0, z: 15 }, { lineOfSight: true, perceptionMultiplier: 0.58 }).seenPlayer, false);
  assert.equal(brain.update(0.1, monster, { x: 0, z: 15 }, { lineOfSight: true }).seenPlayer, true);
  assert.equal(brain.snapshot().detection, 'sight');
});

test('monster investigates a sound event at its source instead of reading the player position', () => {
  const brain = new MonsterBrain(); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 0, z: 0 }, { x: 2, z: 0 }]);
  const heard = brain.update(0.1, monster, { x: 18, z: 18 }, {
    lineOfSight: false, noiseEvent: { position: { x: 4, z: 1 }, intensity: 1.1 },
  });
  assert.equal(heard.state, 'investigate');
  assert.deepEqual(heard.target, { x: 4, z: 1 });
  assert.equal(heard.detection, 'distraction');
  assert.equal(heard.heardPlayer, false, 'an environmental noise must not count as hearing the player');
});

test('environmental distractions remain audible when the player is concealed', () => {
  const brain = new MonsterBrain(); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 0, z: 0 }, { x: 4, z: 0 }]);
  const heard = brain.update(0.1, monster, { x: 1, z: 0 }, {
    hidden: true, lineOfSight: false, noiseEvent: { position: { x: 3, z: 1 }, intensity: 1.2 },
  });
  assert.equal(heard.state, 'investigate');
  assert.deepEqual(heard.target, { x: 3, z: 1 });
  assert.equal(heard.heardPlayer, false);
  brain.beginReturn();
  assert.equal(brain.escaped, false, 'investigating a bell must not satisfy the chapter escape condition');
});

test('quiet movement suppresses hearing and proximity alone does not start a chase', () => {
  const brain = new MonsterBrain({ hearingRange: 11 }); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster);
  const quiet = brain.update(0.1, monster, { x: 0, z: 9 }, { playerSpeed: 0.45, noiseMultiplier: 0.08, lineOfSight: false });
  assert.equal(quiet.state, 'stalk');
  assert.equal(quiet.alerted, false);
  assert.equal(brain.lastKnown, null);
});

test('chase uses the last known position and enters search after sensory memory expires', () => {
  const brain = new MonsterBrain({ memorySeconds: 0.5, searchSeconds: 4 });
  const monster = { x: 0, z: 0, yaw: 0 }; brain.release(monster);
  const seen = brain.update(0.1, monster, { x: 0, z: 10 }, { lineOfSight: true });
  assert.equal(seen.state, 'chase');
  const lastKnown = { ...seen.target };
  const lost = brain.update(0.6, monster, { x: 20, z: 20 }, { lineOfSight: false });
  assert.equal(lost.state, 'search');
  assert.deepEqual(brain.lastKnown, lastKnown);
  assert.notDeepEqual(lost.target, { x: 20, z: 20 });
});

test('monster search returns to its patrol route after its search timer', () => {
  const brain = new MonsterBrain({ searchSeconds: 0.5, random: () => 0 });
  const monster = { x: 13, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 10, z: 0 }, { x: 10, z: 5 }]);
  brain.lastKnown = { x: 10, z: 0 }; brain.alerted = true; brain.heardPlayer = true; brain.beginSearch();
  const returning = brain.update(0.6, monster, farPlayer, { lineOfSight: false });
  assert.equal(returning.state, 'return');
  assert.equal(returning.escaped, true);
  monster.x = returning.target.x; monster.z = returning.target.z;
  const patrol = brain.update(0.1, monster, farPlayer, { lineOfSight: false });
  assert.equal(patrol.state, 'patrol');
});

test('attack requires visible contact, a wind-up and a valid final range check', () => {
  const brain = new MonsterBrain({ attackWindup: 0.2, contactDistance: 1.4 });
  const monster = { x: 0, z: 0, yaw: 0 }; brain.release(monster);
  const windup = brain.update(0.1, monster, { x: 0, z: 1 }, { lineOfSight: true });
  assert.equal(windup.state, 'attack'); assert.equal(windup.damage, 0);
  const hit = brain.update(0.11, monster, { x: 0, z: 1 }, { lineOfSight: true });
  assert.equal(hit.state, 'recover'); assert.equal(hit.damage, 32);
  const blockedBrain = new MonsterBrain({ attackWindup: 0.1 }); blockedBrain.release(monster);
  const blocked = blockedBrain.update(0.5, monster, { x: 0, z: 1 }, { lineOfSight: false });
  assert.equal(blocked.damage, 0);
});

test('hiding prevents sight, hearing and an attack from automatically hitting the player', () => {
  const brain = new MonsterBrain({ attackWindup: 0.1 }); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster);
  brain.update(0.05, monster, { x: 0, z: 1 }, { lineOfSight: true });
  const hidden = brain.update(0.2, monster, { x: 0, z: 1 }, { hidden: true, lineOfSight: false, playerSpeed: 0 });
  assert.equal(hidden.damage, 0);
  assert.notEqual(hidden.state, 'attack');
});

test('low-concealment hiding spots can be discovered, while well-concealed cupboards stay hidden', () => {
  const monster = { x: 0, z: 0, yaw: 0 }; const player = { x: 0, z: 0 };
  const exposed = new MonsterBrain({ random: () => 0 }); exposed.release(monster, [{ x: 0, z: 0 }]); exposed.beginSearch();
  const discovered = exposed.update(1.2, monster, player, { hidden: true, hidingPosition: player, hidingConcealment: 0.55, hiddenForSeconds: 4 });
  assert.equal(discovered.state, 'investigate');
  const safe = new MonsterBrain({ random: () => 0 }); safe.release(monster, [{ x: 0, z: 0 }]); safe.beginSearch();
  const concealed = safe.update(2, monster, player, { hidden: true, hidingPosition: player, hidingConcealment: 0.95, hiddenForSeconds: 6 });
  assert.equal(concealed.state, 'search');
});

test('local A* routes the monster around a wall and capsule movement still resolves collisions', () => {
  const collisions = new CollisionWorld({ bounds: 30, radius: 0.48, height: 2.8 });
  collisions.addBox({ minX: -1, maxX: 1, minZ: -5, maxZ: -3, minY: 0, maxY: 3, id: 'temple-wall' });
  const planner = new NpcObstacleNavigation({ cellSize: 1.25, radius: 0.48, height: 2.8 });
  const start = { x: 0, z: 0 }; const target = { x: 0, z: -8 };
  assert.equal(planner.segmentClear(start, target, collisions, flat), false);
  const path = planner.findPath(start, target, collisions, flat);
  assert.ok(path.length > 0); assert.ok(path.some((point) => Math.abs(point.x) > 1.25));
  let previous = start;
  for (const waypoint of path) { assert.equal(planner.segmentClear(previous, waypoint, collisions, flat), true); previous = waypoint; }
  const movement = resolveMonsterMotion(start, { x: 0, z: -5 }, collisions);
  assert.ok(movement.collided);
});

test('dormant/daytime phases do not perceive or pursue the player', () => {
  const brain = new MonsterBrain(); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 0, z: 0 }, { x: 0, z: 5 }]);
  const day = brain.update(30, monster, { x: 0, z: 5 }, { active: false, phase: 'day', lineOfSight: true, playerSpeed: 6.5 });
  assert.equal(day.state, 'patrol'); assert.equal(day.seenPlayer, false); assert.equal(day.alerted, false);
  const sunset = brain.update(30, monster, { x: 0, z: 5 }, { phase: 'sunset', lineOfSight: true, playerSpeed: 6.5 });
  assert.equal(sunset.state, 'patrol'); assert.equal(sunset.seenPlayer, false);
});

test('horror events are phase-gated, delayed, randomized, and fire only once', () => {
  const director = new HorrorEventDirector({ random: () => 0, minimumCooldown: 18 });
  assert.deepEqual(director.update(1, { phase: 'day' }), []);
  director.update(0.1, { phase: 'sunset' });
  assert.deepEqual(director.update(12, { phase: 'sunset' }).map((event) => event.id), ['distant-footsteps']);
  assert.deepEqual(director.update(18, { phase: 'sunset' }).map((event) => event.id), ['familiar-door']);
  director.update(0.1, { phase: 'night' });
  assert.deepEqual(director.update(17.9, { phase: 'night' }).map((event) => event.id), ['temple-bell']);
  director.update(17, { phase: 'night' });
  assert.deepEqual(director.update(1, { phase: 'night' }).map((event) => event.id), ['wet-footprints']);
  assert.equal(director.snapshot().fired.length, 4);
});

test('player vitality applies damage, grants brief invulnerability and restores safely', () => {
  const vitals = new PlayerVitals({ maximum: 100, health: 75, invulnerabilitySeconds: 1 });
  const hit = vitals.applyDamage(32);
  assert.equal(hit.applied, true); assert.equal(hit.health, 43);
  assert.equal(vitals.applyDamage(32).reason, 'invulnerable');
  vitals.update(1.1); assert.equal(vitals.applyDamage(50).defeated, true); assert.equal(vitals.health, 0);
  const restored = new PlayerVitals({ invulnerabilitySeconds: 1 });
  assert.equal(restored.restore({ version: 1, maximum: 100, health: 43, invulnerabilityRemaining: 0.6 }), true);
  assert.equal(restored.health, 43); assert.equal(restored.snapshot().invulnerabilityRemaining, 0.6);
  assert.equal(restored.restore({ version: 77 }), false);
});

test('player movement snapshot exposes quiet crouch, walk, run and sprint noise levels', () => {
  const player = { position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, rotation: { y: 0 } };
  const collisions = new CollisionWorld({ bounds: 30, radius: 0.38, height: 1.9 });
  const controller = new PlayerController({ player, collisionWorld: collisions, sampleGroundHeight: flat });
  const apply = (keys) => controller.update(0.1, {
    movement: { x: 0, z: 1 },
    isDown: (...codes) => codes.some((code) => keys.has(code)),
    consumePressed: () => false,
  });
  apply(new Set(['KeyC'])); assert.equal(controller.snapshot().noiseLevel, 0.1);
  apply(new Set()); assert.equal(controller.snapshot().noiseLevel, 0.32);
  apply(new Set(['ShiftLeft'])); assert.equal(controller.snapshot().noiseLevel, 0.68);
  apply(new Set(['ShiftLeft', 'AltLeft'])); assert.equal(controller.snapshot().noiseLevel, 1);
});

test('monster chase memory and horror-event cooldown survive a save/restore round trip', () => {
  const brain = new MonsterBrain({ memorySeconds: 5, random: () => 0 }); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster, [{ x: 0, z: 0 }, { x: 0, z: 5 }]);
  brain.update(0.1, monster, { x: 0, z: 8 }, { lineOfSight: true });
  const restoredBrain = new MonsterBrain({ random: () => 0 });
  restoredBrain.release(monster, [{ x: 0, z: 0 }, { x: 0, z: 5 }]);
  assert.equal(restoredBrain.restore(brain.snapshot()), true);
  assert.equal(restoredBrain.state, 'chase');
  assert.deepEqual(restoredBrain.lastKnown, { x: 0, z: 8 });

  const director = new HorrorEventDirector({ random: () => 0 });
  director.update(0.1, { phase: 'sunset' }); director.update(12, { phase: 'sunset' });
  const restoredDirector = new HorrorEventDirector({ random: () => 0.5 });
  assert.equal(restoredDirector.restore(director.snapshot()), true);
  assert.deepEqual(restoredDirector.snapshot().fired, ['distant-footsteps']);
  assert.equal(restoredDirector.snapshot().offsets.footsteps, 0);
  assert.equal(restoredDirector.restore({ version: 99 }), false);
});


test('completed one-shot audio cues release transient Web Audio nodes', () => {
  const soundscape = new VillageSoundscape(); const released = [];
  const source = { addEventListener(type, callback, options) { this.callback = callback; this.once = options?.once; } };
  const nodes = [0, 1, 2].map((id) => ({ id, disconnect() { released.push(id); } }));
  soundscape.trackTransient(source, nodes);
  assert.equal(soundscape.nodes.length, 3); assert.equal(source.once, true);
  source.callback();
  assert.deepEqual(released, [0, 1, 2]); assert.equal(soundscape.nodes.length, 0);
});
