import test from 'node:test';
import assert from 'node:assert/strict';
import { PlayerController } from '../src/player/PlayerController.js';
import { CollisionWorld } from '../src/world/CollisionWorld.js';
import { InteractionSystem } from '../src/interactions/InteractionSystem.js';
import { CHARACTER_SLOTS, validateCharacterSlot } from '../src/characters/CharacterRoster.js';
import { CameraOrbitModel, resolveCameraBoomDistance } from '../src/rendering/CameraOrbitModel.js';

function createInput({ movement = { x: 0, z: 0 }, keys = [], pressed = [] } = {}) {
  const down = new Set(keys); const tapped = new Set(pressed);
  return { movement, isDown: (...codes) => codes.some((code) => down.has(code)), consumePressed: (code) => { const found = tapped.has(code); tapped.delete(code); return found; } };
}
function createPlayer() { return { position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, rotation: { y: 0 } }; }

 test('player accelerates smoothly into walking and transitions to idle', () => {
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: () => 0, spawn: { x: 0, y: 0, z: 0 } });
  motor.update(1 / 60, createInput({ movement: { x: 0, z: -1 } }), 0);
  assert.ok(player.position.z < 0);
  assert.ok(motor.snapshot().speed > 0 && motor.snapshot().speed < 2.65);
  for (let i = 0; i < 90; i += 1) motor.update(1 / 60, createInput(), 0);
  assert.equal(motor.state, 'idle');
  assert.ok(motor.snapshot().speed < 0.02);
});

test('player distinguishes running, sprinting and crouching states', () => {
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: () => 0, spawn: { x: 0, y: 0, z: 0 } });
  const run = createInput({ movement: { x: 0, z: -1 }, keys: ['ShiftLeft'] });
  for (let i = 0; i < 40; i += 1) motor.update(1 / 60, run, 0);
  assert.equal(motor.state, 'run');
  const sprint = createInput({ movement: { x: 0, z: -1 }, keys: ['ShiftLeft', 'AltLeft'] });
  for (let i = 0; i < 40; i += 1) motor.update(1 / 60, sprint, 0);
  assert.equal(motor.state, 'sprint');
  const crouch = createInput({ movement: { x: 0, z: -1 }, keys: ['KeyC'] });
  motor.update(1 / 60, crouch, 0);
  assert.equal(motor.state, 'crouch-walk');
  assert.equal(motor.height, 1.18);
});

test('player jumps, falls under gravity and regains ground contact', () => {
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: (x, z) => 0.1 * Math.sin(x), spawn: { x: 0, y: 0, z: 0 } });
  motor.update(1 / 60, createInput({ pressed: ['Space'] }), 0);
  assert.equal(motor.grounded, false);
  assert.ok(player.position.y > 0);
  for (let i = 0; i < 120; i += 1) motor.update(1 / 60, createInput(), 0);
  assert.equal(motor.grounded, true);
  assert.ok(Math.abs(player.position.y) < 1e-6);
  assert.equal(motor.verticalVelocity, 0);
});

test('player cannot pass through a wall and collision permits axis sliding', () => {
  const collisions = new CollisionWorld({ bounds: 10, radius: 0.38 });
  collisions.addBox({ minX: -2, maxX: 2, minZ: -2, maxZ: -1, minY: 0, maxY: 2.5, id: 'wall' });
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: collisions, sampleGroundHeight: () => 0, spawn: { x: 0, y: 0, z: 0 } });
  const forward = createInput({ movement: { x: 0, z: -1 } });
  for (let i = 0; i < 180; i += 1) motor.update(1 / 60, forward, 0);
  assert.ok(player.position.z >= -0.63, `player crossed wall: z=${player.position.z}`);
  assert.ok(Math.abs(player.position.x) < 0.001, 'straight movement should keep the player in the blocked corridor');
});

test('crouched capsule fits under a low obstacle but standing height does not', () => {
  const collisions = new CollisionWorld();
  collisions.addBox({ minX: -1, maxX: 1, minZ: -1, maxZ: 1, minY: 1.3, maxY: 1.8, id: 'low-beam' });
  assert.equal(collisions.canOccupy({ x: 0, y: 0, z: 0 }, 1.18, 0.38), true);
  assert.equal(collisions.canOccupy({ x: 0, y: 0, z: 0 }, 1.9, 0.38), false);
});

test('interaction focus selects a visible in-range target and calls its reusable handler', () => {
  const interaction = new InteractionSystem(); let calls = 0;
  interaction.register({ id: 'pickup', type: 'pickup', label: 'Charm', prompt: 'E PICK UP', position: { x: 0, y: 0, z: -2 }, interact: () => { calls += 1; return 'Collected'; } });
  const focus = interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 });
  assert.equal(focus.id, 'pickup');
  const result = interaction.interact();
  assert.equal(result.ok, true); assert.equal(result.result, 'Collected'); assert.equal(calls, 1);
});

test('interaction refuses targets behind the player or disabled targets', () => {
  const interaction = new InteractionSystem();
  interaction.register({ id: 'behind', position: { x: 0, y: 0, z: 2 }, interact: () => true });
  assert.equal(interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }), null);
  interaction.records.get('behind').position = { x: 0, y: 0, z: -2 };
  interaction.records.get('behind').enabled = false;
  assert.equal(interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }), null);
});

test('interaction registry rejects duplicate IDs and unregisters cleanly', () => {
  const interaction = new InteractionSystem();
  const unregister = interaction.register({ id: 'switch', interact: () => null });
  assert.throws(() => interaction.register({ id: 'switch', interact: () => null }), /Duplicate/);
  assert.equal(unregister(), true); assert.equal(interaction.diagnostics().registered, 0);
});

test('playable roster is exactly the eight owner-authorized names in the required order', () => {
  assert.deepEqual(CHARACTER_SLOTS.map((slot) => slot.displayName), ['Carry', 'Techno', 'Fleet', 'Mytho', 'BBS', 'Ajju Bhai', 'Live Insaan', 'Smarty']);
  assert.equal(CHARACTER_SLOTS.length, 8);
  assert.equal(CHARACTER_SLOTS[3].id, 'CHAR-MYTHO');
  assert.equal(validateCharacterSlot('CHAR-MYTHO'), true);
  assert.equal(validateCharacterSlot('CHAR-UNASSIGNED-08'), false);
  assert.equal(validateCharacterSlot('CHAR-UNKNOWN'), false);
  assert.equal(new Set(CHARACTER_SLOTS.map((slot) => slot.id)).size, 8);
});

test('every survivor has a unique, timed ability with authored trade-offs', () => {
  assert.equal(new Set(CHARACTER_SLOTS.map((slot) => slot.ability.id)).size, 8);
  for (const slot of CHARACTER_SLOTS) {
    assert.ok(slot.ability.duration > 0 && slot.ability.cooldown > slot.ability.duration);
    assert.ok(slot.strengths.length >= 2 && slot.weaknesses.length >= 2);
    assert.equal(slot.authorization, 'temporary-prototype');
    assert.equal(slot.modelAsset, null);
  }
});

test('interaction focus respects line-of-sight blockers', () => {
  const interaction = new InteractionSystem();
  interaction.register({ id: 'behind-wall', position: { x: 0, y: 0, z: -2 }, interact: () => true });
  const blocked = interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, () => false);
  assert.equal(blocked, null);
  const visible = interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, () => true);
  assert.equal(visible.id, 'behind-wall');
});

test('player turns smoothly toward travel direction instead of snapping instantly', () => {
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: () => 0, spawn: { x: 0, y: 0, z: 0 } });
  motor.update(1 / 60, createInput({ movement: { x: 1, z: 0 } }), 0);
  assert.ok(player.rotation.y > 0 && player.rotation.y < Math.PI / 2);
});

test('player motor refuses movement beyond its maximum terrain slope', () => {
  const player = createPlayer();
  const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: (x) => 2 * x, spawn: { x: 0, y: 0, z: 0 } });
  for (let i = 0; i < 30; i += 1) motor.update(1 / 60, createInput({ movement: { x: 0, z: -1 } }), -Math.PI / 2);
  assert.ok(Math.abs(player.position.x) < 1e-6);
});

test('camera orbit rotation respects pitch limits and mouse sensitivity', () => {
  const orbit = new CameraOrbitModel({ yaw: 0, pitch: 0, minPitch: -0.2, maxPitch: 0.4 });
  orbit.rotate(100, 1000, 0.002);
  assert.equal(orbit.yaw, -0.2);
  assert.equal(orbit.pitch, 0.4);
  orbit.rotate(-50, -1000, 0.002);
  assert.equal(orbit.yaw, -0.1);
  assert.equal(orbit.pitch, -0.2);
});

test('camera view basis is normalized and camera boom shortens safely before a wall', () => {
  const orbit = new CameraOrbitModel({ yaw: 0, pitch: 0.25 });
  const view = orbit.getViewDirection();
  assert.ok(Math.abs(Math.hypot(view.x, view.y, view.z) - 1) < 1e-9);
  assert.ok(orbit.getForwardXZ().z < -0.99);
  assert.ok(orbit.getRightXZ().x > 0.99);
  assert.ok(Math.abs(resolveCameraBoomDistance(8, 4, 0.4, 0.3) - 3.3) < 1e-9);
  assert.equal(resolveCameraBoomDistance(8, null), 8);
  assert.equal(resolveCameraBoomDistance(8, 0.3, 0.4, 0.3), 0.2);
});

test('collision layers ignore obstacles when the full player capsule is above them', () => {
  const collisions = new CollisionWorld();
  collisions.addBox({ minX: -1, maxX: 1, minZ: -1, maxZ: 1, minY: 0, maxY: 2.5, id: 'low-wall' });
  assert.equal(collisions.canOccupy({ x: 0, y: 2.6, z: 0 }, 1.9, 0.38), true);
  const moved = collisions.moveCapsule({ x: 0, y: 2.6, z: 0 }, 0, 0.5, 1.9, 0.38);
  assert.ok(moved.z > 0.49);
});

test('dynamic collision registration can be removed when a door is opened', () => {
  const collisions = new CollisionWorld();
  collisions.addBox({ minX: -1, maxX: 1, minZ: -0.2, maxZ: 0.2, id: 'door-panel' });
  const blocked = collisions.moveCapsule({ x: 0, y: 0, z: 0.8 }, 0, -0.8, 1.9, 0.38);
  assert.equal(blocked.collidedZ, true);
  assert.equal(collisions.removeBox('door-panel'), true);
  const open = collisions.moveCapsule({ x: 0, y: 0, z: 0.8 }, 0, -0.8, 1.9, 0.38);
  assert.ok(open.z < 0.1);
});


test('interaction type modifiers extend only matching record classes', () => {
  const interaction = new InteractionSystem({ defaultRange: 2.5, minFacingDot: 0 });
  interaction.register({ id: 'npc-near', type: 'npc', position: { x: 0, y: 0, z: -3 }, interact: () => true });
  interaction.register({ id: 'inspectable-near', type: 'inspectable', position: { x: 0, y: 0, z: -3 }, interact: () => true });
  interaction.rangeMultiplierByType.set('npc', 1.5);
  const focus = interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 });
  assert.equal(focus.id, 'npc-near');
  interaction.rangeMultiplierByType.clear();
  assert.equal(interaction.update({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }), null);
});

test('player movement multiplier changes speed while noise multiplier remains a separate signal', () => {
  const player = createPlayer(); const motor = new PlayerController({ player, collisionWorld: new CollisionWorld(), sampleGroundHeight: () => 0, spawn: { x: 0, y: 0, z: 0 } });
  motor.speedMultiplier = 1.4; motor.noiseMultiplier = 0.1;
  const forward = createInput({ movement: { x: 0, z: -1 } });
  for (let i = 0; i < 80; i += 1) motor.update(1 / 60, forward, 0);
  assert.ok(motor.snapshot().speed > 3.5);
  assert.equal(motor.snapshot().noiseMultiplier, 0.1);
});
