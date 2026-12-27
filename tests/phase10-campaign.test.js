import test from 'node:test';
import assert from 'node:assert/strict';
import { MainCampaignDirector } from '../src/story/MainCampaignDirector.js';

const MISSION_IDS = [
  'return-to-devgaon', 'the-quiet-village', 'after-sunset', 'the-first-disappearance',
  'the-forgotten-path', 'beneath-the-temple', 'the-truth-of-46-nights', 'the-47th-night',
];
const MISSION_EVENTS = [
  ['opening-complete', 'clue:ghar-mat-aana'],
  ['npc:raghunath', 'npc:mohan', 'npc:ramesh', 'npc:shankar'],
  ['phase:sunset', 'phase:night', 'horror:first-sign'],
  ['clue:well-anklet', 'monster:seen', 'monster:escaped'],
  ['region:forbidden-forest', 'clue:forest-trace'],
  ['region:ancient-temple', 'layer:underground', 'clue:temple-inscription'],
  ['clue:46-night-register', 'clue:47th-night-message', 'npc:meera'],
  ['final:started', 'final:escaped', 'chapter:completed'],
];

function recordMission(campaign, missionIndex) {
  for (const event of MISSION_EVENTS[missionIndex]) campaign.recordEvent(event);
}

function completeCampaign(campaign) {
  for (let index = 0; index < MISSION_EVENTS.length; index += 1) recordMission(campaign, index);
}

test('main campaign has the eight owner-requested missions in order', () => {
  const catalog = MainCampaignDirector.catalog();
  assert.deepEqual(catalog.map((mission) => mission.id), MISSION_IDS);
  assert.deepEqual(catalog.map((mission) => mission.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.match(catalog[6].description, /forty-six/i);
  assert.equal(catalog[7].title, 'The 47th Night');
});

test('opening and warning-note events unlock the village introduction mission', () => {
  const campaign = new MainCampaignDirector();
  assert.equal(campaign.currentMissionId, 'return-to-devgaon');
  assert.equal(campaign.recordEvent('opening-complete').missionChanged, false);
  assert.equal(campaign.recordEvent('clue:ghar-mat-aana').missionChanged, true);
  assert.equal(campaign.currentMissionId, 'the-quiet-village');
  assert.equal(campaign.snapshot().mission.number, 2);
});

test('NPC conversations, sunset, clues, temple evidence and finale unlock missions sequentially', () => {
  const campaign = new MainCampaignDirector();
  for (let index = 0; index < MISSION_EVENTS.length; index += 1) {
    recordMission(campaign, index);
    assert.equal(campaign.currentMissionId, MISSION_IDS[index + 1] ?? null);
  }
  assert.equal(campaign.isComplete, true);
  assert.equal(campaign.snapshot().completedCount, 8);
});

test('campaign rejects unregistered events and safely handles duplicates', () => {
  const campaign = new MainCampaignDirector();
  assert.equal(campaign.recordEvent('ending:secret-origin').accepted, false);
  assert.equal(campaign.currentMissionId, MISSION_IDS[0]);
  assert.equal(campaign.recordEvent('opening-complete').changed, true);
  const repeated = campaign.recordEvent('opening-complete');
  assert.equal(repeated.accepted, true);
  assert.equal(repeated.changed, false);
});

test('final bus-stop gate remains locked until the final escape objective is recorded', () => {
  const campaign = new MainCampaignDirector();
  for (let index = 0; index < MISSION_EVENTS.length - 1; index += 1) recordMission(campaign, index);
  assert.equal(campaign.currentMissionId, 'the-47th-night');
  assert.equal(campaign.canCompleteAtGate(), false);
  campaign.recordEvent('final:started');
  assert.equal(campaign.canCompleteAtGate(), false);
  campaign.recordEvent('final:escaped');
  assert.equal(campaign.canCompleteAtGate(), true);
});

test('campaign and cinematic history restore from a validated save snapshot', () => {
  const campaign = new MainCampaignDirector();
  recordMission(campaign, 0);
  campaign.recordCinematicPlayed('opening');
  const restored = new MainCampaignDirector(campaign.serialize());
  assert.equal(restored.currentMissionId, 'the-quiet-village');
  assert.equal(restored.openingCompleted, true);
  assert.equal(restored.wasCinematicPlayed('opening'), true);
  assert.equal(restored.wasCinematicPlayed('not-a-cinematic'), false);
});

test('each selected protagonist gets a distinct authored bilingual opening line', () => {
  const campaign = new MainCampaignDirector();
  const ids = ['CHAR-CARRY', 'CHAR-TECHNO', 'CHAR-FLEET', 'CHAR-MYTHO', 'CHAR-BBS', 'CHAR-AJJU-BHAI', 'CHAR-LIVE-INSAAN', 'CHAR-SMARTY'];
  const english = ids.map((id) => campaign.introForCharacter(id, 'en'));
  const hindi = ids.map((id) => campaign.introForCharacter(id, 'hi'));
  assert.equal(new Set(english).size, 8);
  assert.equal(new Set(hindi).size, 8);
  assert.ok(english.every((line) => line.length > 12));
  assert.ok(hindi.every((line) => line.length > 12));
});

test('Meera dialogue reveals the count but does not assert the supernatural origin', () => {
  const campaign = new MainCampaignDirector();
  assert.equal(campaign.dialogueFor('meera', 'en'), null);
  campaign.recordEvent('clue:46-night-register');
  const line = campaign.dialogueFor('meera', 'en');
  assert.match(line, /forty-six/i);
  assert.doesNotMatch(line, /the rain is caused by/i);
});

test('campaign snapshot exposes mission number and validated event catalog', () => {
  const campaign = new MainCampaignDirector();
  assert.equal(campaign.snapshot().mission.number, 1);
  const events = campaign.trackedEvents();
  assert.ok(events.includes('final:started'));
  assert.ok(events.includes('chapter:completed'));
  assert.equal(new Set(events).size, events.length);
});

test('story-gated supporting NPC dialogue expands after the relevant discoveries', () => {
  const campaign = new MainCampaignDirector();
  const gates = [
    ['bhola', 'opening-complete'],
    ['pappu', 'phase:sunset'],
    ['sita', 'horror:first-sign'],
    ['shankar', 'phase:night'],
    ['gopal', 'clue:forest-trace'],
    ['kamla', 'clue:46-night-register'],
    ['chhotu', 'clue:temple-inscription'],
  ];
  for (const [npc, event] of gates) {
    assert.equal(campaign.dialogueFor(npc, 'en'), null, `${npc} must not reveal the line early`);
    campaign.recordEvent(event);
    assert.ok(campaign.dialogueFor(npc, 'en')?.length > 20, `${npc} should have an authored English story line`);
    assert.ok(campaign.dialogueFor(npc, 'hi')?.length > 20, `${npc} should have an authored Hindi story line`);
  }
});

test('supporting NPC dialogue never supplies an unregistered supernatural-origin reveal', () => {
  const campaign = new MainCampaignDirector();
  for (const event of MISSION_EVENTS.flat()) campaign.recordEvent(event);
  for (const npc of ['bhola', 'pappu', 'sita', 'shankar', 'gopal', 'kamla', 'chhotu', 'meera']) {
    const line = campaign.dialogueFor(npc, 'en');
    if (line) assert.doesNotMatch(line, /the rain was created by|the monster is actually/i);
  }
});
