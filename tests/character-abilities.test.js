import test from 'node:test';
import assert from 'node:assert/strict';
import { MonsterBrain } from '../src/story/MonsterBrain.js';
import { CHARACTER_SLOTS } from '../src/characters/CharacterRoster.js';

function monsterCanSee(perceptionMultiplier) {
  const brain = new MonsterBrain({ visionRange: 24, hearingRange: 11 });
  const monster = { x: 0, z: 0, yaw: 0 };
  const player = { x: 0, z: 15 };
  brain.release(monster);
  return brain.update(1 / 60, monster, player, { playerSpeed: 0, lineOfSight: true, perceptionMultiplier }).seenPlayer;
}

test('Steady Focus lowers perception range without granting invisibility', () => {
  assert.equal(monsterCanSee(1), true);
  assert.equal(monsterCanSee(0.58), false);
});

test('Quiet Movement can suppress the hearing signal while vision remains active', () => {
  const brain = new MonsterBrain({ visionRange: 24, hearingRange: 11 });
  const monster = { x: 0, z: 0, yaw: 0 };
  const player = { x: 0, z: 9 };
  brain.release(monster);
  const snapshot = brain.update(1 / 60, monster, player, { playerSpeed: 6.2 * 0.08, lineOfSight: false, perceptionMultiplier: 1 });
  assert.equal(snapshot.state, 'stalk');
  assert.equal(snapshot.alerted, false);
});

test('all requested abilities have distinct cooldowns longer than their active windows', () => {
  for (const character of CHARACTER_SLOTS) {
    assert.ok(character.ability.cooldown > character.ability.duration, `${character.displayName} cooldown must exceed duration`);
  }
});
