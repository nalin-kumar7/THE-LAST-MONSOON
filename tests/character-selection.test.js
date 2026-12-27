import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_SLOTS, DEFAULT_CHARACTER_ID, getCharacterById, validateCharacterSlot } from '../src/characters/CharacterRoster.js';
import { CharacterSaveManager, SAVE_KEY } from '../src/characters/CharacterSaveManager.js';
import { SceneFlow } from '../src/core/SceneFlow.js';

class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, String(value)); }
}

test('roster contract has exactly eight selectable survivors and the requested abilities', () => {
  const expected = [
    ['Carry', 'Pressure Break'], ['Techno', 'Technical Instinct'], ['Fleet', 'Route Sense'], ['Mytho', 'Lucky Find'],
    ['BBS', 'Quiet Movement'], ['Ajju Bhai', 'Steady Focus'], ['Live Insaan', 'Social Connection'], ['Smarty', 'Sharp Observation'],
  ];
  assert.equal(CHARACTER_SLOTS.length, 8);
  assert.deepEqual(CHARACTER_SLOTS.map(({ displayName, ability }) => [displayName, ability.name]), expected);
  assert.equal(DEFAULT_CHARACTER_ID, 'CHAR-MYTHO');
  assert.equal(getCharacterById('CHAR-AJJU-BHAI').displayName, 'Ajju Bhai');
  assert.equal(validateCharacterSlot('CHAR-UNASSIGNED-02'), false);
});

test('three save slots persist selected character and progression independently', () => {
  const storage = new MemoryStorage(); const saves = new CharacterSaveManager(storage);
  assert.deepEqual(saves.listSlots().map((slot) => slot.id), ['slot-1', 'slot-2', 'slot-3']);
  saves.saveSelection('CHAR-CARRY', 'slot-1');
  saves.recordAbilityUse('CHAR-CARRY', 'slot-1');
  saves.saveSelection('CHAR-MYTHO', 'slot-2');
  saves.recordChapterComplete('CHAR-MYTHO', 'slot-2');
  const reloaded = new CharacterSaveManager(storage);
  assert.equal(reloaded.getSlot('slot-1').selectedCharacterId, 'CHAR-CARRY');
  assert.equal(reloaded.getSlot('slot-1').progression['CHAR-CARRY'].abilityUses, 1);
  assert.equal(reloaded.getSlot('slot-1').progression['CHAR-CARRY'].xp, 5);
  assert.equal(reloaded.getSlot('slot-2').selectedCharacterId, 'CHAR-MYTHO');
  assert.equal(reloaded.getSlot('slot-2').progression['CHAR-MYTHO'].chaptersCompleted, 1);
  assert.equal(reloaded.getSlot('slot-3').selectedCharacterId, null);
  assert.ok(storage.getItem(SAVE_KEY));
});

test('save manager rejects unknown survivors and unknown save slots', () => {
  const saves = new CharacterSaveManager(new MemoryStorage());
  assert.throws(() => saves.saveSelection('CHAR-UNASSIGNED-02'), /Unknown playable character/);
  assert.throws(() => saves.selectSlot('slot-4'), /Unknown save slot/);
});

test('the boot sequence can enter the character menu before the village chapter', () => {
  const flow = new SceneFlow();
  flow.transition('menu');
  assert.equal(flow.current, 'menu');
  flow.transition('village-chapter', { characterId: 'CHAR-FLEET', saveSlotId: 'slot-3' });
  assert.equal(flow.current, 'village-chapter');
});

test('village economy and resident memory persist independently in each save slot', () => {
  const storage = new MemoryStorage();
  const saves = new CharacterSaveManager(storage);
  saves.saveSelection('CHAR-CARRY', 'slot-1');
  saves.saveSelection('CHAR-MYTHO', 'slot-2');
  const state = {
    version: 1, rupees: 65, inventory: { samosa: 1, 'cutting-chai': 2 }, phase: 'night', language: 'hi', elapsed: 725,
    residents: [{ id: 'mohan', visits: 3, trust: 2, suspicion: 1, memory: [{ topic: 'purchase', item: 'cutting-chai', at: 720 }], knowledge: ['old-well', 'weather'], relationship: ['Ramesh: friendly rival'], stockRemaining: 10 }],
  };
  saves.saveVillageState(state, 'slot-1');
  assert.throws(() => saves.saveVillageState(state, 'slot-9'), /Unknown save slot/);
  assert.throws(() => saves.saveVillageState({ version: 2 }, 'slot-1'), /version 1/);
  const reloaded = new CharacterSaveManager(storage);
  assert.deepEqual(reloaded.getVillageState('slot-1'), state);
  assert.equal(reloaded.getVillageState('slot-2'), null);
  reloaded.clearVillageState('slot-1');
  assert.equal(new CharacterSaveManager(storage).getVillageState('slot-1'), null);
});


test('save manager reports unavailable storage instead of claiming a durable save', () => {
  const saves = new CharacterSaveManager(null);
  assert.equal(saves.saveVillageState({ version: 1, rupees: 100, inventory: {}, residents: [] }), false);
});
