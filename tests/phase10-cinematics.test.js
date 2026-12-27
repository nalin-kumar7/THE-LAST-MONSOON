import test from 'node:test';
import assert from 'node:assert/strict';
import { CINEMATIC_SEQUENCES, cinematicDuration } from '../src/story/CinematicSequences.js';

test('Phase 10 story cinematics remain registered alongside Phase 11 optional-story and ending rails', () => {
  const phase10 = [
    'opening', 'first-supernatural-incident', 'first-monster-reveal', 'temple-discovery',
    'meera-revelation', 'final-confrontation', 'ending',
  ];
  const phase11 = ['sidequest-resolution', 'sidequest-discovery', 'ending-forgotten', 'ending-truth', 'ending-revelation'];
  for (const id of [...phase10, ...phase11]) assert.ok(CINEMATIC_SEQUENCES[id], `missing cinematic ${id}`);
  assert.equal(Object.keys(CINEMATIC_SEQUENCES).length, phase10.length + phase11.length);
  for (const [id, sequence] of Object.entries(CINEMATIC_SEQUENCES)) {
    assert.ok(sequence.shots.length >= 2, `${id} needs multiple camera shots`);
    for (const shot of sequence.shots) {
      assert.ok(Number.isFinite(shot.duration) && shot.duration > 0);
      assert.equal(shot.from.length, 3); assert.equal(shot.to.length, 3);
      assert.equal(shot.lookFrom.length, 3); assert.equal(shot.lookTo.length, 3);
      assert.ok(shot.hi?.length > 0 && shot.en?.length > 0, `${id} needs bilingual captions`);
    }
  }
});

test('opening includes a five-second black rain hold and lasts 110 seconds with the selected-character beat', () => {
  const opening = CINEMATIC_SEQUENCES.opening;
  assert.equal(opening.shots[0].black, true);
  assert.equal(opening.shots[0].action, 'rain-black');
  assert.equal(cinematicDuration('opening', false), 105);
  assert.equal(cinematicDuration('opening', true), 110);
  assert.equal(opening.shots.at(-1).title, 'THE LAST MONSOON');
  assert.match(opening.shots.at(-1).en, /Some secrets should remain buried/i);
});

test('opening contains the driver, vehicle arrival, warning note, bell and mansion silhouette beats', () => {
  const actions = CINEMATIC_SEQUENCES.opening.shots.map((shot) => shot.action).filter(Boolean);
  for (const expected of ['arrival-drive', 'warning-note', 'bell', 'silhouette', 'mansion-silhouette']) assert.ok(actions.includes(expected), `missing ${expected}`);
  assert.ok(CINEMATIC_SEQUENCES.opening.shots.some((shot) => shot.speaker === 'DRIVER'));
});

test('cinematic catalogue durations remain finite and unknown sequences fail closed', () => {
  for (const id of Object.keys(CINEMATIC_SEQUENCES)) assert.ok(cinematicDuration(id) > 0);
  assert.equal(cinematicDuration('unregistered-ending'), null);
  assert.ok(cinematicDuration('first-monster-reveal') < 12);
  assert.ok(cinematicDuration('ending') >= 12);
});
