import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/EventBus.js';
import { GameClock } from '../src/core/GameClock.js';
import { GameState } from '../src/core/GameState.js';
import { SceneFlow } from '../src/core/SceneFlow.js';
import { CollisionWorld } from '../src/world/CollisionWorld.js';
import { ASSET_CATALOG, validateAssetCatalog } from '../src/assets/assetCatalog.js';
import { SettingsManager } from '../src/settings/SettingsManager.js';
import { Diagnostics } from '../src/core/Diagnostics.js';

test('EventBus emits payloads and unsubscribes cleanly', () => {
  const bus = new EventBus(); let received = null;
  const unsubscribe = bus.on('ready', (payload) => { received = payload; });
  bus.emit('ready', { ok: true });
  assert.deepEqual(received, { ok: true });
  assert.equal(bus.listenerCount('ready'), 1);
  assert.equal(unsubscribe(), true);
  bus.emit('ready', { ok: false });
  assert.deepEqual(received, { ok: true });
  assert.equal(bus.listenerCount('ready'), 0);
});

test('EventBus once listener executes a single time', () => {
  const bus = new EventBus(); let calls = 0;
  bus.once('complete', () => { calls += 1; });
  bus.emit('complete'); bus.emit('complete');
  assert.equal(calls, 1);
});

test('GameClock handles first frame and computes fixed steps', () => {
  const clock = new GameClock({ fixedStep: 1 / 60, maxFrameDelta: 0.1, maxSubSteps: 5 });
  assert.equal(clock.tick(10).fixedSteps, 0);
  const frame = clock.tick(10 + 2 / 60);
  assert.equal(frame.fixedSteps, 2);
  assert.ok(frame.alpha >= 0 && frame.alpha < 1);
});

test('GameClock caps large frame deltas and catches up without unbounded loops', () => {
  const clock = new GameClock({ fixedStep: 1 / 60, maxFrameDelta: 0.1, maxSubSteps: 3 });
  clock.tick(0);
  const frame = clock.tick(2);
  assert.equal(frame.delta, 0.1);
  assert.equal(frame.fixedSteps, 3);
  assert.ok(frame.alpha < 1);
});

test('GameClock rejects invalid timing inputs', () => {
  assert.throws(() => new GameClock({ fixedStep: 0 }), /Invalid/);
  const clock = new GameClock();
  assert.throws(() => clock.tick(Number.NaN), /finite/);
});

test('GameState emits transitions and rejects unknown states', () => {
  const bus = new EventBus(); const transitions = [];
  bus.on('game:state', (event) => transitions.push(event));
  const state = new GameState(bus);
  state.set('playing');
  assert.equal(state.current, 'playing');
  assert.equal(transitions[0].previous, 'booting');
  assert.throws(() => state.set('flying'), /Unknown game state/);
});

test('SceneFlow supports the actual Devgaon village chapter and pause loop', () => {
  const flow = new SceneFlow(new EventBus());
  flow.transition('village-chapter');
  flow.transition('paused');
  flow.transition('village-chapter');
  assert.equal(flow.current, 'village-chapter');
});

test('SceneFlow allows the test-world and pause loop and rejects illegal transitions', () => {
  const flow = new SceneFlow(new EventBus());
  flow.transition('test-world');
  flow.transition('paused');
  flow.transition('test-world');
  assert.equal(flow.current, 'test-world');
  assert.throws(() => flow.transition('settings'), /Invalid scene transition/);
});

test('CollisionWorld blocks the player proxy against an AABB', () => {
  const world = new CollisionWorld({ bounds: 10, radius: 0.42 });
  world.addBox({ minX: 1, maxX: 2, minZ: -1, maxZ: 1, id: 'wall' });
  const result = world.move({ x: 0, z: 0 }, 1.2, 0);
  assert.ok(result.x <= 0.56 && result.x >= 0.48);
  assert.equal(result.collidedX, true);
  assert.deepEqual(result.blockers, ['wall']);
});

test('CollisionWorld permits sliding along a wall and enforces world bounds', () => {
  const world = new CollisionWorld({ bounds: 3, radius: 0.42 });
  world.addBox({ minX: 1, maxX: 2, minZ: -0.5, maxZ: 0.5, id: 'wall' });
  const slideWorld = new CollisionWorld({ bounds: 3, radius: 0.42 });
  slideWorld.addBox({ minX: 1, maxX: 2, minZ: -2, maxZ: 2, id: 'wall' });
  const slide = slideWorld.move({ x: 0, z: 0 }, 1.2, 0.8);
  assert.ok(slide.x <= 0.47 && slide.x >= 0.42);
  assert.ok(slide.z > 0.7);
  const edge = world.move({ x: 2.5, z: 0 }, 1, 0);
  assert.equal(edge.x, 2.58);
  assert.equal(edge.collidedX, true);
});

test('Asset catalog includes source, rights and status metadata', () => {
  const result = validateAssetCatalog();
  assert.equal(result.valid, true);
  assert.equal(result.count, Object.keys(ASSET_CATALOG).length);
});

test('SettingsManager loads defaults, persists values and rejects unknown settings', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const settings = new SettingsManager(storage);
  settings.set('cameraDistance', 9);
  const second = new SettingsManager(storage);
  assert.equal(second.get('cameraDistance'), 9);
  assert.throws(() => settings.set('unknown', true), /Unknown setting/);
});

test('Diagnostics calculates a finite frame-rate sample', () => {
  const diagnostics = new Diagnostics();
  diagnostics.update(1 / 60, 600);
  diagnostics.update(1 / 60, 1200);
  assert.ok(diagnostics.fps > 0);
  assert.equal(diagnostics.frameTimeMs.toFixed(2), '16.67');
});
