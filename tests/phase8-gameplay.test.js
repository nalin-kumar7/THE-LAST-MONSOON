import test from 'node:test';
import assert from 'node:assert/strict';
import { InventorySystem } from '../src/gameplay/InventorySystem.js';
import { InvestigationNotebook } from '../src/gameplay/InvestigationNotebook.js';
import { MissionSystem } from '../src/gameplay/MissionSystem.js';
import { CharacterSaveManager, SAVE_KEY } from '../src/characters/CharacterSaveManager.js';
import { VillageChapterDirector } from '../src/story/VillageChapterDirector.js';
import { resolveSavedPlayerTransform } from '../src/gameplay/PlayerSaveTransform.js';

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
}

test('inventory collects known objects, rejects unknown objects and safely removes quantities', () => {
  const inventory = new InventorySystem();
  assert.equal(inventory.add('oil-lantern').ok, true);
  assert.equal(inventory.has('oil-lantern'), true);
  assert.equal(inventory.add('not-a-real-item').reason, 'unknown-item');
  assert.equal(inventory.remove('oil-lantern'), true);
  assert.equal(inventory.has('oil-lantern'), false);
  assert.equal(inventory.remove('oil-lantern'), false);
});

test('important oil lantern item toggles the attached player light', () => {
  const inventory = new InventorySystem();
  const toggles = [];
  const world = { setPlayerLanternEnabled: (enabled) => toggles.push(enabled) };
  assert.equal(inventory.use('oil-lantern', { world }).reason, 'not-owned');
  inventory.add('oil-lantern');
  assert.equal(inventory.use('oil-lantern', { world }).enabled, true);
  assert.equal(inventory.use('oil-lantern', { world }).enabled, false);
  assert.deepEqual(toggles, [true, false]);
});

test('inventory mirrors shop purchases while preserving collected story items', () => {
  const inventory = new InventorySystem();
  inventory.add('brass-anklet');
  inventory.syncEconomy({ inventory: { 'cutting-chai': 2, samosa: 1 } });
  assert.equal(inventory.get('cutting-chai').quantity, 2);
  assert.equal(inventory.get('samosa').quantity, 1);
  assert.equal(inventory.has('brass-anklet'), true);
  inventory.syncEconomy({ inventory: {} });
  assert.equal(inventory.has('cutting-chai'), false);
  assert.equal(inventory.has('brass-anklet'), true);
});

test('inventory save data round-trips and ignores malformed entries', () => {
  const original = new InventorySystem();
  original.add('oil-lantern'); original.add('sealed-letter');
  original.use('oil-lantern');
  const restored = new InventorySystem();
  assert.equal(restored.restore(original.snapshot()), true);
  assert.equal(restored.has('sealed-letter'), true);
  assert.equal(restored.lanternEnabled, true);
  assert.equal(restored.restore({ version: 1, items: [{ id: 'samosa', quantity: -4 }, { id: 'bad', quantity: 2 }] }), true);
  assert.deepEqual(restored.list(), []);
});

test('notebook stores readable evidence once and restores validated entries', () => {
  const notebook = new InvestigationNotebook();
  const entry = { id: 'old-letter', title: 'Old letter', description: 'A warning from 1998.', type: 'document', source: 'Old house' };
  assert.equal(notebook.discover(entry).added, true);
  assert.equal(notebook.discover(entry).added, false);
  const restored = new InvestigationNotebook();
  assert.equal(restored.restore(notebook.snapshot()), true);
  assert.equal(restored.get('old-letter').description, 'A warning from 1998.');
  assert.equal(restored.restore({ version: 1, entries: [{ id: 'broken' }, entry, entry] }), true);
  assert.equal(restored.list().length, 1);
});

test('mission objectives follow the existing chapter state and survive reload', () => {
  const chapter = new VillageChapterDirector();
  const missions = new MissionSystem();
  chapter.talked.add('teaOwner'); chapter.talked.add('samosaSeller'); chapter.optionalClues.add('family-photo');
  missions.syncFromChapter(chapter);
  assert.equal(missions.mission.objectives.find((item) => item.id === 'talk-kamala').complete, true);
  assert.equal(missions.mission.objectives.find((item) => item.id === 'talk-shankar').complete, false);
  assert.equal(missions.mission.objectives.find((item) => item.id === 'family-photo').complete, true);
  const restored = new MissionSystem();
  assert.equal(restored.restore(missions.snapshot()), true);
  assert.equal(restored.mission.objectives.find((item) => item.id === 'family-photo').complete, true);
  assert.equal(restored.mission.objectives.find((item) => item.id === 'talk-shankar').complete, false);
});

test('chapter save/restore preserves phase, dialogue, discoveries and encounter state', () => {
  const source = new VillageChapterDirector();
  source.elapsed = 602; source.phaseElapsed = 43; source.phase = 'night';
  source.talked.add('teaOwner'); source.dialogueCounts.set('teaOwner', 2);
  source.evidenceFound = true; source.optionalClues.add('bell-rope'); source.monsterReleased = true; source.monsterSeen = true;
  const restored = new VillageChapterDirector();
  assert.equal(restored.restore(source.snapshot()), true);
  assert.equal(restored.phase, 'night');
  assert.equal(restored.talked.has('teaOwner'), true);
  assert.equal(restored.dialogueCounts.get('teaOwner'), 2);
  assert.equal(restored.evidenceFound, true);
  assert.equal(restored.optionalClues.has('bell-rope'), true);
  assert.equal(restored.monsterSeen, true);
});

test('character save slots persist complete Phase 8 gameplay state without breaking old slot data', () => {
  const storage = new MemoryStorage();
  const manager = new CharacterSaveManager(storage);
  manager.saveSelection('CHAR-CARRY');
  const state = { version: 1, inventory: { version: 1, items: [{ id: 'oil-lantern', quantity: 1 }] }, notebook: { version: 1, entries: [] }, missions: { version: 1, mission: { id: 'devgaon-investigation' } }, chapter: { version: 1, phase: 'day' }, player: { x: 1, y: 0, z: 2, rotationY: 0 } };
  assert.equal(manager.saveGameplayState(state), true);
  const reloaded = new CharacterSaveManager(storage);
  assert.deepEqual(reloaded.getGameplayState(), state);
  assert.equal(reloaded.getSlot('slot-1').selectedCharacterId, 'CHAR-CARRY');
  assert.equal(storage.getItem(SAVE_KEY) !== null, true);
});


test('saved player transform restores within world bounds and never below sampled ground', () => {
  const restored = resolveSavedPlayerTransform({ x: 12, y: -2, z: 8, rotationY: 1.25 }, () => 0.5);
  assert.deepEqual(restored, { x: 12, y: 0.5, z: 8, rotationY: 1.25 });
});

test('saved player transform rejects non-finite, out-of-bounds and unresolvable positions', () => {
  assert.equal(resolveSavedPlayerTransform({ x: 1300, y: 0, z: 0 }, () => 0), null);
  assert.equal(resolveSavedPlayerTransform({ x: 0, y: NaN, z: 0 }, () => 0), null);
  assert.equal(resolveSavedPlayerTransform({ x: 0, y: 0, z: 0 }, () => Number.NaN), null);
});
