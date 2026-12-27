import { DEFAULT_CHARACTER_ID, validateCharacterSlot } from './CharacterRoster.js';

const SAVE_KEY = 'tlm.character-saves.v1';
const makeSlot = (index) => ({
  id: `slot-${index + 1}`, label: `SAVE SLOT ${index + 1}`, selectedCharacterId: null,
  createdAt: null, updatedAt: null, progression: {}, villageState: null, gameplayState: null,
});
const clone = (value) => JSON.parse(JSON.stringify(value));

/** Three independent local save slots with per-character progression. */
export class CharacterSaveManager {
  constructor(storage = resolveStorage()) {
    this.storage = storage;
    this.slots = [0, 1, 2].map(makeSlot);
    this.activeSlotId = 'slot-1';
    this.reload();
  }
  reload() {
    try {
      const data = JSON.parse(this.storage?.getItem(SAVE_KEY) ?? 'null');
      if (data?.version !== 1 || !Array.isArray(data.slots)) return this.slots;
      this.slots = [0, 1, 2].map((index) => {
        const fallback = makeSlot(index); const stored = data.slots.find((item) => item?.id === fallback.id);
        const villageState = stored?.villageState?.version === 1 && typeof stored.villageState === 'object' ? clone(stored.villageState) : null;
        const gameplayState = stored?.gameplayState?.version === 1 && typeof stored.gameplayState === 'object' ? clone(stored.gameplayState) : null;
        return stored ? { ...fallback, ...stored, progression: stored.progression && typeof stored.progression === 'object' ? stored.progression : {}, villageState, gameplayState } : fallback;
      });
      if (this.slots.some((slot) => slot.selectedCharacterId && !validateCharacterSlot(slot.selectedCharacterId))) {
        this.slots = this.slots.map((slot) => ({ ...slot, selectedCharacterId: validateCharacterSlot(slot.selectedCharacterId) ? slot.selectedCharacterId : null }));
      }
    } catch { /* Corrupt or unavailable browser storage falls back to clean in-memory slots. */ }
    return this.slots;
  }
  persist() {
    if (!this.storage || typeof this.storage.setItem !== 'function') return false;
    try { this.storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, slots: this.slots })); return true; }
    catch { return false; }
  }
  listSlots() { return clone(this.slots); }
  getActiveSlot() { return this.getSlot(this.activeSlotId); }
  getSlot(slotId) { const slot = this.slots.find((item) => item.id === slotId); return slot ? clone(slot) : null; }
  selectSlot(slotId) {
    if (!this.slots.some((slot) => slot.id === slotId)) throw new RangeError(`Unknown save slot: ${slotId}`);
    this.activeSlotId = slotId; return this.getActiveSlot();
  }
  saveSelection(characterId, slotId = this.activeSlotId) {
    if (!validateCharacterSlot(characterId)) throw new RangeError(`Unknown playable character: ${characterId}`);
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot) throw new RangeError(`Unknown save slot: ${slotId}`);
    const now = new Date().toISOString();
    slot.selectedCharacterId = characterId; slot.createdAt ??= now; slot.updatedAt = now;
    slot.progression[characterId] ??= { level: 1, xp: 0, abilityUses: 0, chaptersCompleted: 0 };
    this.persist(); return this.getSlot(slotId);
  }
  getVillageState(slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    return slot?.villageState ? clone(slot.villageState) : null;
  }
  saveVillageState(villageState, slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot) throw new RangeError(`Unknown save slot: ${slotId}`);
    if (!villageState || villageState.version !== 1 || typeof villageState !== 'object') throw new TypeError('Village save must use version 1.');
    slot.villageState = clone(villageState);
    slot.updatedAt = new Date().toISOString();
    return this.persist();
  }
  clearVillageState(slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot) throw new RangeError(`Unknown save slot: ${slotId}`);
    slot.villageState = null; slot.updatedAt = new Date().toISOString();
    return this.persist();
  }
  getGameplayState(slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    return slot?.gameplayState ? clone(slot.gameplayState) : null;
  }
  saveGameplayState(gameplayState, slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot) throw new RangeError(`Unknown save slot: ${slotId}`);
    if (!gameplayState || gameplayState.version !== 1 || typeof gameplayState !== 'object') throw new TypeError('Gameplay save must use version 1.');
    slot.gameplayState = clone(gameplayState);
    slot.updatedAt = new Date().toISOString();
    return this.persist();
  }
  recordAbilityUse(characterId, slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot || !validateCharacterSlot(characterId)) return null;
    const progress = slot.progression[characterId] ??= { level: 1, xp: 0, abilityUses: 0, chaptersCompleted: 0 };
    progress.abilityUses += 1; progress.xp += 5; progress.level = 1 + Math.floor(progress.xp / 100);
    slot.updatedAt = new Date().toISOString(); this.persist(); return clone(progress);
  }
  recordChapterComplete(characterId, slotId = this.activeSlotId) {
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot || !validateCharacterSlot(characterId)) return null;
    const progress = slot.progression[characterId] ??= { level: 1, xp: 0, abilityUses: 0, chaptersCompleted: 0 };
    progress.chaptersCompleted += 1; progress.xp += 100; progress.level = 1 + Math.floor(progress.xp / 100);
    slot.updatedAt = new Date().toISOString(); this.persist(); return clone(progress);
  }
}

function resolveStorage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; }
  catch { return null; }
}
export { SAVE_KEY };
