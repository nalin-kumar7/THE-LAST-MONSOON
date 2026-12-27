import test from 'node:test';
import assert from 'node:assert/strict';
import { Phase11Director } from '../src/story/Phase11Director.js';
import { InventorySystem } from '../src/gameplay/InventorySystem.js';
import { InvestigationNotebook } from '../src/gameplay/InvestigationNotebook.js';
import { VillagePopulationSystem } from '../src/world/VillagePopulation.js';
import { MainCampaignDirector } from '../src/story/MainCampaignDirector.js';
import { CharacterSaveManager } from '../src/characters/CharacterSaveManager.js';
import { CINEMATIC_SEQUENCES, cinematicDuration } from '../src/story/CinematicSequences.js';

class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, String(value)); }
}

const completeQuest = (director, questId) => {
  const definition = Phase11Director.questCatalog().find((quest) => quest.id === questId);
  assert.ok(definition, `Unknown quest ${questId}`);
  for (const event of definition.startEvents) director.recordEvent(event, { repeatable: event.startsWith('npc:') });
  const state = director.snapshot().quests.find((quest) => quest.id === questId);
  const current = state.objectives.filter((objective) => !objective.complete);
  for (const objective of current) director.recordEvent(definition.objectives.find((entry) => entry.id === objective.id).event, { repeatable: objective.id === 'report' });
};

test('Phase 11 defines exactly the eight requested optional stories', () => {
  const quests = Phase11Director.questCatalog();
  assert.equal(quests.length, 8);
  assert.deepEqual(quests.map((quest) => quest.title), [
    "Ramesh's Last Samosa", 'The Missing Child', 'The Abandoned Auto', 'The Forgotten Well',
    'The Silent School', 'The Midnight Photograph', "The Farmer's Warning", 'The Old Radio',
  ]);
  assert.ok(quests.every((quest) => quest.objectives.length >= 2 && quest.reward.rupees > 0 && quest.location.id));
});

test('Ramesh quest starts from his conversation and completes in authored objective order', () => {
  const director = new Phase11Director();
  const started = director.recordEvent('npc:ramesh', { repeatable: true });
  assert.equal(started.transitions[0].type, 'started');
  assert.equal(director.canTrigger('side:ramesh:route'), true);
  assert.equal(director.canTrigger('side:ramesh:parcel'), false);
  director.recordEvent('side:ramesh:route');
  assert.equal(director.canTrigger('side:ramesh:parcel'), true);
  director.recordEvent('side:ramesh:parcel');
  assert.equal(director.canTrigger('npc:ramesh'), true);
  const completed = director.recordEvent('npc:ramesh', { repeatable: true });
  assert.ok(completed.transitions.some((entry) => entry.type === 'completed' && entry.questId === 'rameshs-last-samosa'));
  assert.equal(completed.rewards[0].rupees, 35);
  assert.equal(director.snapshot().completedCount, 1);
});

test('Sita can start two independent stories and each concludes only after its own evidence', () => {
  const director = new Phase11Director();
  const result = director.recordEvent('npc:sita', { repeatable: true });
  assert.equal(result.transitions.filter((entry) => entry.type === 'started').length, 2);
  director.recordEvent('side:child:family');
  director.recordEvent('side:child:footprints');
  director.recordEvent('side:child:shelter');
  const child = director.recordEvent('npc:sita', { repeatable: true });
  assert.ok(child.transitions.some((entry) => entry.type === 'completed' && entry.questId === 'missing-child'));
  assert.equal(director.snapshot().quests.find((quest) => quest.id === 'silent-school').status, 'active');
  director.recordEvent('side:school:register');
  director.recordEvent('side:school:absence-list');
  const school = director.recordEvent('npc:sita', { repeatable: true });
  assert.ok(school.transitions.some((entry) => entry.type === 'completed' && entry.questId === 'silent-school'));
});

test('night-only investigation objectives cannot be progressed out of order', () => {
  const director = new Phase11Director();
  director.recordEvent('npc:bhola', { repeatable: true });
  assert.equal(director.canTrigger('side:auto:night-voice'), false);
  director.recordEvent('side:auto:inspect');
  assert.equal(director.canTrigger('side:auto:night-voice'), false);
  director.recordEvent('side:auto:route');
  assert.equal(director.canTrigger('side:auto:night-voice'), true);
});

test('photograph quest starts from the existing notebook clue and unlocks its hidden location', () => {
  const director = new Phase11Director();
  const result = director.recordEvent('clue:family-photo');
  assert.ok(result.transitions.some((entry) => entry.type === 'started' && entry.questId === 'midnight-photograph'));
  assert.ok(director.snapshot().discoveredLocations.some((location) => location.id === 'mansion-photo-location'));
  director.recordEvent('side:photo:site');
  assert.equal(director.canTrigger('side:photo:double-exposure'), true);
  const complete = director.recordEvent('side:photo:double-exposure');
  assert.ok(complete.transitions.some((entry) => entry.type === 'completed'));
});

test('radio investigation starts at the abandoned house and requires battery before tuning', () => {
  const director = new Phase11Director();
  director.recordEvent('side:radio:discover');
  assert.equal(director.canTrigger('side:radio:battery'), true);
  assert.equal(director.canTrigger('side:radio:tune'), false);
  director.recordEvent('side:radio:battery');
  assert.equal(director.canTrigger('side:radio:tune'), true);
  director.recordEvent('side:radio:tune');
  assert.equal(director.canTrigger('side:radio:transmission'), true);
  const result = director.recordEvent('side:radio:transmission');
  assert.ok(result.transitions.some((entry) => entry.type === 'completed'));
});

test('hidden locations are recorded only when discovered and reject unknown IDs', () => {
  const director = new Phase11Director();
  assert.equal(director.snapshot().discoveredLocations.length, 0);
  assert.equal(director.discoverLocation('not-a-location'), false);
  assert.equal(director.discoverLocation('mahadev-shrine'), true);
  assert.equal(director.discoverLocation('mahadev-shrine'), false);
  assert.ok(director.snapshot().discoveredLocations.some((location) => location.id === 'mahadev-shrine'));
});

test('side quest rewards update rupees and the real inventory catalogue', () => {
  const director = new Phase11Director();
  director.recordEvent('npc:ramesh', { repeatable: true });
  director.recordEvent('side:ramesh:route');
  director.recordEvent('side:ramesh:parcel');
  const { rewards } = director.recordEvent('npc:ramesh', { repeatable: true });
  const population = new VillagePopulationSystem({ startingRupees: 100 });
  const inventory = new InventorySystem();
  const notebook = new InvestigationNotebook();
  const reward = rewards[0];
  assert.equal(population.awardRupees(reward.rupees, reward.questId).balance, 135);
  for (const item of reward.items) assert.equal(inventory.add(item).ok, true);
  assert.equal(notebook.discover(reward.clue).added, true);
  assert.equal(inventory.has('sealed-parcel'), true);
  assert.equal(notebook.has('ramesh-supplier-note'), true);
});


test('every side-quest reward item is registered in the existing inventory catalogue', () => {
  const inventory = new InventorySystem();
  const rewards = Phase11Director.questCatalog().flatMap((quest) => quest.reward.items);
  assert.equal(new Set(rewards).size, rewards.length);
  for (const itemId of rewards) assert.equal(inventory.add(itemId).ok, true, `missing inventory item ${itemId}`);
});

test('quest completion adds bilingual NPC responses without changing the main campaign', () => {
  const director = new Phase11Director();
  director.recordEvent('npc:shankar', { repeatable: true });
  for (const event of ['side:well:folklore', 'side:well:offerings', 'side:well:inscription']) director.recordEvent(event);
  director.recordEvent('npc:shankar', { repeatable: true });
  assert.match(director.dialogueForNpc('shankar', 'en'), /respect/i);
  assert.match(director.dialogueForNpc('shankar', 'hi'), /सम्मान/);
  const main = new MainCampaignDirector();
  assert.equal(main.currentMissionId, 'return-to-devgaon');
  assert.equal(main.recordEvent('side:well:folklore').accepted, false);
  assert.equal(main.currentMissionId, 'return-to-devgaon');
});

test('three endings are selected from the main completion and optional evidence flags', () => {
  const director = new Phase11Director();
  assert.equal(director.selectEnding(false), null);
  assert.equal(director.selectEnding(true), 'forgotten');
  for (const id of ['forgotten-well', 'silent-school']) completeQuest(director, id);
  assert.equal(director.selectEnding(true), 'truth');
  for (const id of ['midnight-photograph', 'old-radio']) completeQuest(director, id);
  assert.equal(director.selectEnding(true), 'complete-revelation');
  for (const ending of ['forgotten', 'truth', 'complete-revelation']) {
    const text = director.endingText(ending);
    assert.match(text, /I came back to close it/i, `${ending} must preserve the Phase 10 photograph reveal`);
    assert.match(text, /YOUR HOME/, `${ending} must preserve the bus-stop destination beat`);
  }
  assert.equal(director.completeEnding('complete-revelation'), true);
  assert.deepEqual(director.snapshot().completedEndings, ['complete-revelation']);
});

test('ending selection, completion and quest progress survive save/restore', () => {
  const source = new Phase11Director();
  source.recordEvent('npc:gopal', { repeatable: true });
  source.recordEvent('side:farmer:prints');
  source.discoverLocation('hill-overlook');
  source.selectEnding(true);
  source.completeEnding('forgotten');
  const restored = new Phase11Director(source.serialize());
  assert.equal(restored.snapshot().quests.find((quest) => quest.id === 'farmers-warning').objectiveIndex, 1);
  assert.equal(restored.snapshot().quests.find((quest) => quest.id === 'farmers-warning').status, 'active');
  assert.ok(restored.snapshot().discoveredLocations.some((location) => location.id === 'hill-overlook'));
  assert.deepEqual(restored.snapshot().completedEndings, ['forgotten']);
  assert.equal(restored.snapshot().selectedEnding, 'forgotten');
});


test('optional quest, discovery and ending data persist through the existing character save slots', () => {
  const storage = new MemoryStorage();
  const saves = new CharacterSaveManager(storage);
  saves.saveSelection('CHAR-MYTHO', 'slot-2');
  const phase11 = new Phase11Director();
  phase11.recordEvent('npc:gopal', { repeatable: true });
  phase11.recordEvent('side:farmer:prints');
  phase11.discoverLocation('mahadev-shrine');
  phase11.selectEnding(true);
  phase11.completeEnding('forgotten');
  assert.equal(saves.saveGameplayState({ version: 1, phase11: phase11.serialize() }, 'slot-2'), true);
  const reloaded = new CharacterSaveManager(storage);
  const restored = new Phase11Director(reloaded.getGameplayState('slot-2').phase11);
  assert.equal(reloaded.getSlot('slot-2').selectedCharacterId, 'CHAR-MYTHO');
  assert.equal(restored.snapshot().quests.find((quest) => quest.id === 'farmers-warning').objectiveIndex, 1);
  assert.ok(restored.snapshot().discoveredLocations.some((location) => location.id === 'mahadev-shrine'));
  assert.deepEqual(restored.snapshot().completedEndings, ['forgotten']);
  assert.equal(reloaded.getGameplayState('slot-1'), null);
});

test('invalid or legacy missing Phase 11 save data can be ignored safely', () => {
  const director = new Phase11Director();
  assert.equal(director.restore({ version: 99, quests: [] }), false);
  assert.equal(director.restore({ version: 1, quests: [{ id: 'missing-child', status: 'active', objectiveIndex: 999 }], discoveredLocations: ['unknown'] }), true);
  const child = director.snapshot().quests.find((quest) => quest.id === 'missing-child');
  assert.equal(child.status, 'active');
  assert.equal(child.objectiveIndex, 3);
  assert.equal(director.snapshot().discoveredLocations.length, 0);
});

test('ending variants and optional side-quest cinematics have unique sequence data', () => {
  for (const id of ['sidequest-resolution', 'sidequest-discovery', 'ending-forgotten', 'ending-truth', 'ending-revelation']) {
    assert.ok(CINEMATIC_SEQUENCES[id]);
    assert.ok(cinematicDuration(id) >= 6);
  }
  const campaign = new MainCampaignDirector();
  assert.equal(campaign.recordCinematicPlayed('ending-revelation'), true);
  assert.equal(campaign.wasCinematicPlayed('ending-revelation'), true);
});
