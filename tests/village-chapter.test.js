import test from 'node:test';
import assert from 'node:assert/strict';
import { VillageChapterDirector } from '../src/story/VillageChapterDirector.js';
import { MonsterBrain, resolveMonsterMotion } from '../src/story/MonsterBrain.js';
import { CollisionWorld } from '../src/world/CollisionWorld.js';

test('village chapter begins peacefully and moves to sunset after trader conversations and time', () => {
  const chapter = new VillageChapterDirector({ sunsetAfter: 150, fallbackSunsetAfter: 300 });
  assert.equal(chapter.phase, 'day');
  chapter.talkTo('teaOwner'); chapter.talkTo('samosaSeller'); chapter.talkTo('villager');
  chapter.update(149);
  assert.equal(chapter.phase, 'day');
  chapter.update(1);
  assert.equal(chapter.phase, 'sunset');
  assert.equal(chapter.objective.includes('well'), true);
});

test('evidence is gated until sunset, then triggers the supernatural storm and night reveal', () => {
  const chapter = new VillageChapterDirector({ sunsetAfter: 150, fallbackSunsetAfter: 300, sunsetHold: 95, nightRevealAfter: 16 });
  chapter.talkTo('teaOwner'); chapter.talkTo('samosaSeller'); chapter.talkTo('villager');
  assert.equal(chapter.findEvidence().ok, false);
  chapter.update(150);
  assert.equal(chapter.canInspectEvidence(), true);
  assert.equal(chapter.findEvidence().ok, true);
  chapter.update(94);
  assert.equal(chapter.phase, 'sunset');
  chapter.update(1);
  assert.equal(chapter.phase, 'storm');
  chapter.update(16);
  assert.equal(chapter.phase, 'night');
  assert.equal(chapter.monsterReleased, true);
});

test('NPC dialogue, optional clue inspection and shop purchases are stateful', () => {
  const chapter = new VillageChapterDirector();
  assert.match(chapter.talkTo('villager').text, /dogs|sunset/i);
  assert.equal(chapter.purchase('cutting-chai').ok, true);
  assert.equal(chapter.purchase('cutting-chai').ok, false);
  const first = chapter.inspectOptionalClue('family-photo');
  const repeat = chapter.inspectOptionalClue('family-photo');
  assert.match(first.text, /1998/);
  assert.match(repeat.text, /already examined/);
  assert.deepEqual(chapter.snapshot().inventory, ['cutting-chai']);
});

test('chapter ending requires evidence, monster encounter and a successful escape', () => {
  const chapter = new VillageChapterDirector({ sunsetAfter: 150, fallbackSunsetAfter: 300 });
  assert.equal(chapter.completeAtVillageGate().ok, false);
  chapter.talkTo('teaOwner'); chapter.talkTo('samosaSeller'); chapter.talkTo('villager'); chapter.update(150);
  chapter.findEvidence(); chapter.markMonsterSeen();
  assert.equal(chapter.completeAtVillageGate().ok, false);
  chapter.markMonsterEscaped();
  const ending = chapter.completeAtVillageGate();
  assert.equal(ending.ok, true);
  assert.equal(chapter.completed, true);
  assert.match(ending.text, /17 July 1998|photograph|bus/i);
});

test('monster uses facing, range and line of sight for detection rather than proximity alone', () => {
  const brain = new MonsterBrain(); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster);
  const hiddenFromSight = brain.update(0.1, monster, { x: 0, z: -8 }, { lineOfSight: true, playerSpeed: 0 });
  assert.equal(hiddenFromSight.seenPlayer, false);
  const blocked = brain.update(0.1, monster, { x: 0, z: 8 }, { lineOfSight: false, playerSpeed: 0 });
  assert.equal(blocked.seenPlayer, false);
  const seen = brain.update(0.1, monster, { x: 0, z: 8 }, { lineOfSight: true, playerSpeed: 0 });
  assert.equal(seen.state, 'chase');
  assert.equal(seen.seenPlayer, true);
});

test('monster hears sprinting, pursues last known position and can be escaped by hiding', () => {
  const brain = new MonsterBrain(); const monster = { x: 0, z: 0, yaw: 0 };
  brain.release(monster);
  const heard = brain.update(0.1, monster, { x: 0, z: 15 }, { lineOfSight: false, playerSpeed: 6.2 });
  assert.equal(heard.state, 'chase');
  const hidden = brain.update(8, monster, { x: 0, z: 15 }, { hidden: true, playerSpeed: 0, lineOfSight: false });
  assert.equal(hidden.escaped, false, 'the creature should search briefly rather than instantly abandoning the trail');
  const recovered = brain.update(5, monster, { x: 0, z: 15 }, { hidden: true, playerSpeed: 0, lineOfSight: false });
  assert.equal(recovered.escaped, true);
  assert.notEqual(recovered.state, 'attack');
});

test('monster movement is resolved against the same static collision world as the player', () => {
  const collisionWorld = new CollisionWorld({ bounds: 20 });
  collisionWorld.addBox({ minX: 1, maxX: 2, minZ: -2, maxZ: 2, minY: 0, maxY: 4, id: 'house-wall' });
  const current = { x: 0, y: 0, z: 0 };
  const resolved = resolveMonsterMotion(current, { x: 3, z: 0 }, collisionWorld);
  assert.equal(resolved.collided, true);
  assert.deepEqual(resolved.blockers, ['house-wall']);
  assert.ok(resolved.x <= 0.55);
});

test('default chapter pacing supports a long-form playable village slice', () => {
  const chapter = new VillageChapterDirector();
  assert.equal(chapter.timings.sunsetAfter, 540);
  assert.equal(chapter.timings.fallbackSunsetAfter, 600);
  assert.equal(chapter.timings.sunsetHold, 240);
  assert.equal(chapter.timings.nightRevealAfter, 22);
});

test('sunset investigation timer starts when the well evidence is found, not when sunset begins', () => {
  const chapter = new VillageChapterDirector({ sunsetAfter: 10, fallbackSunsetAfter: 20, sunsetHold: 30, nightRevealAfter: 5 });
  chapter.talkTo('teaOwner'); chapter.talkTo('samosaSeller'); chapter.talkTo('villager');
  chapter.update(10);
  assert.equal(chapter.phase, 'sunset');
  chapter.update(24);
  assert.equal(chapter.findEvidence().ok, true);
  chapter.update(29);
  assert.equal(chapter.phase, 'sunset');
  chapter.update(1);
  assert.equal(chapter.phase, 'storm');
});
