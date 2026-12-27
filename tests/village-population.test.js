import test from 'node:test';
import assert from 'node:assert/strict';
import { DEVGAON_NPCS, VillagePopulationSystem, validateVillagePopulation } from '../src/world/VillagePopulation.js';

const named = ['Raghunath Kaka', 'Mohan', 'Ramesh', 'Bhola', 'Pappu', 'Sita', 'Shankar', 'Meera', 'Gopal Kaka', 'Kamla', 'Chhotu'];

test('population contains all eleven requested named residents and four ordinary villagers', () => {
  const result = validateVillagePopulation();
  assert.equal(result.count, 15);
  assert.equal(result.named, 11);
  for (const name of named) assert.ok(DEVGAON_NPCS.some((npc) => npc.name === name), `missing ${name}`);
});

test('every resident has a unique identity, appearance, occupation, home, work, schedule and bilingual dialogue', () => {
  validateVillagePopulation();
  assert.equal(new Set(DEVGAON_NPCS.map((npc) => npc.id)).size, DEVGAON_NPCS.length);
  for (const npc of DEVGAON_NPCS) {
    assert.ok(npc.appearance.color);
    assert.ok(npc.occupation);
    assert.ok(npc.personality.length >= 2);
    assert.ok(npc.relationships);
    assert.ok(npc.knowledge.length >= 1);
    for (const language of ['en', 'hi']) for (const topic of ['greeting', 'ordinary', 'joke', 'gossip', 'directions', 'investigation', 'story']) assert.ok(npc.dialogue[language][topic]?.length);
  }
});

test('dialogue memory and trust update after meaningful conversations', () => {
  const population = new VillagePopulationSystem();
  const first = population.talk('mohan', { topic: 'greeting' });
  const second = population.talk('mohan', { topic: 'ordinary' });
  const state = population.get('mohan');
  assert.equal(first.speaker, 'MOHAN');
  assert.equal(state.visits, 2);
  assert.equal(state.trust, 2);
  assert.equal(state.memory.length, 2);
  assert.equal(second.topic, 'ordinary');
});

test('Hindi and English are selectable and return authored lines', () => {
  const population = new VillagePopulationSystem();
  population.setLanguage('hi');
  const hindi = population.talk('ramesh', { topic: 'greeting' });
  assert.match(hindi.text, /समोसे/);
  population.setLanguage('en');
  const english = population.talk('ramesh', { topic: 'greeting' });
  assert.match(english.text, /walked a long way/i);
  assert.throws(() => population.setLanguage('fr'), /Language/);
});

test('residents have authored daily and night routines', () => {
  const population = new VillagePopulationSystem();
  population.update(1, 'day');
  assert.equal(population.get('gopal').state, 'working');
  population.update(1, 'sunset');
  assert.equal(population.get('sita').state, 'returning-home');
  population.update(1, 'night');
  assert.equal(population.get('sita').state, 'sleeping');
  assert.deepEqual(population.get('sita').target, { x: -322, z: -60 });
});

test('night-averse residents warn the player and gain suspicion for probing after dark', () => {
  const population = new VillagePopulationSystem();
  population.setPhase('night');
  const result = population.talk('sita', { topic: 'investigation', phase: 'night' });
  assert.equal(result.topic, 'warning');
  assert.equal(result.suspicion, 2);
  assert.equal(population.get('sita').state, 'working');
});

test('shop purchases deduct rupees and add items to player inventory', () => {
  const population = new VillagePopulationSystem({ startingRupees: 100 });
  const result = population.purchase('mohan');
  assert.equal(result.ok, true);
  assert.equal(result.balance, 85);
  assert.deepEqual(population.snapshot().inventory, { 'cutting-chai': 1 });
});

test('shop stock is independent per game population instance', () => {
  const a = new VillagePopulationSystem({ startingRupees: 500 }); const b = new VillagePopulationSystem({ startingRupees: 500 });
  for (let i = 0; i < 8; i += 1) assert.equal(a.purchase('ramesh').ok, true);
  assert.equal(a.purchase('ramesh').ok, false);
  assert.equal(b.purchase('ramesh').ok, true);
});

test('purchases fail safely for insufficient funds, closed shops and non-shopkeepers', () => {
  const poor = new VillagePopulationSystem({ startingRupees: 2 });
  assert.equal(poor.purchase('mohan').ok, false);
  const night = new VillagePopulationSystem(); night.setPhase('night');
  assert.equal(night.purchase('mohan').ok, false);
  assert.equal(night.purchase('sita').ok, false);
});

test('NPC dialogue acknowledges the selected protagonist on first contact', () => {
  const population = new VillagePopulationSystem({ protagonistId: 'CHAR-SMARTY' });
  const result = population.talk('meera', { topic: 'greeting', protagonistId: 'CHAR-SMARTY' });
  assert.match(result.text, /notice details the other visitors miss/i);
});

test('dialogue progression cycles through authored conversation topics', () => {
  const population = new VillagePopulationSystem();
  const topics = Array.from({ length: 7 }, () => population.talk('bhola').topic);
  assert.deepEqual(topics, ['greeting', 'ordinary', 'joke', 'gossip', 'directions', 'investigation', 'story']);
});

test('resident records preserve knowledge, relationships and bounded interaction memories', () => {
  const population = new VillagePopulationSystem();
  for (let i = 0; i < 20; i += 1) population.talk('raghunath', { topic: 'ordinary' });
  const state = population.get('raghunath');
  assert.ok(state.knowledge.has('1998'));
  assert.ok(state.relationship.some((relation) => relation.includes('Meera')));
  assert.equal(state.memory.length, 12);
});

test('unknown residents and unsupported dialogue topics are rejected', () => {
  const population = new VillagePopulationSystem();
  assert.throws(() => population.talk('unknown'), /Unknown Devgaon resident/);
  assert.throws(() => population.talk('mohan', { topic: 'invented' }), /Unknown dialogue topic/);
});


test('all eight selected protagonists receive distinct authored village reactions', () => {
  const ids = ['CHAR-CARRY', 'CHAR-TECHNO', 'CHAR-FLEET', 'CHAR-MYTHO', 'CHAR-BBS', 'CHAR-AJJU-BHAI', 'CHAR-LIVE-INSAAN', 'CHAR-SMARTY'];
  const reactions = ids.map((id) => new VillagePopulationSystem({ protagonistId: id }).talk('raghunath', { topic: 'greeting', protagonistId: id }).text);
  assert.equal(new Set(reactions).size, 8);
});


test('resident routine movement updates the world position toward the scheduled target', () => {
  const population = new VillagePopulationSystem();
  population.update(1, 'sunset');
  const resident = population.get('raghunath');
  assert.ok(resident.position.x < -1.5);
  assert.ok(resident.position.z < -24);
});

test('Hindi first-contact reaction is localized for the selected survivor', () => {
  const population = new VillagePopulationSystem({ protagonistId: 'CHAR-SMARTY' });
  population.setLanguage('hi');
  const response = population.talk('sita', { topic: 'greeting', language: 'hi', protagonistId: 'CHAR-SMARTY' });
  assert.match(response.text, /सीता/);
});
