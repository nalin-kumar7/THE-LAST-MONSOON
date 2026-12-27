const ITEM_CATALOG = Object.freeze({
  'cutting-chai': { id: 'cutting-chai', name: 'Cutting chai', description: 'A small glass of strong, sweet tea from Mohan’s stall.', category: 'food' },
  samosa: { id: 'samosa', name: 'Hot samosa', description: 'A crisp samosa wrapped in yesterday’s newspaper.', category: 'food' },
  'jaggery-chai': { id: 'jaggery-chai', name: 'Jaggery chai', description: 'Pappu’s earthy, sweet tea.', category: 'food' },
  'vegetable-bundle': { id: 'vegetable-bundle', name: 'Vegetable bundle', description: 'A small bundle of fresh vegetables from Kamla.', category: 'trade' },
  'grooming-kit': { id: 'grooming-kit', name: 'Grooming kit', description: 'A simple kit bought from Chhotu’s barber shop.', category: 'trade' },
  'oil-lantern': { id: 'oil-lantern', name: 'Oil lantern', description: 'A battered brass lantern. Use it to carry a small pool of light.', category: 'tool', usable: true },
  'brass-anklet': { id: 'brass-anklet', name: 'Brass anklet', description: 'The anklet recovered from beneath the sealed well. Its metal is cold despite the humid air.', category: 'evidence', questItem: true },
  'sealed-letter': { id: 'sealed-letter', name: 'Sealed letter', description: 'A water-stained letter addressed to someone who supposedly left Devgaon in 1998.', category: 'document', questItem: true },
});

const clone = (value) => JSON.parse(JSON.stringify(value));

/** Small data-driven player inventory. Population shop stock remains the economy source of truth. */
export class InventorySystem {
  constructor({ catalog = ITEM_CATALOG } = {}) {
    this.catalog = catalog;
    this.items = new Map();
    this.lanternEnabled = false;
  }
  add(id, quantity = 1) {
    const item = this.catalog[id];
    if (!item) return { ok: false, reason: 'unknown-item' };
    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError('Inventory quantity must be a positive integer.');
    const next = Math.min(9999, (this.items.get(id) ?? 0) + quantity);
    this.items.set(id, next);
    return { ok: true, item: clone(item), quantity: next };
  }
  remove(id, quantity = 1) {
    const current = this.items.get(id) ?? 0;
    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError('Inventory quantity must be a positive integer.');
    if (current < quantity) return false;
    if (current === quantity) this.items.delete(id); else this.items.set(id, current - quantity);
    return true;
  }
  has(id, quantity = 1) { return (this.items.get(id) ?? 0) >= quantity; }
  get(id) { const item = this.catalog[id]; return item && this.has(id) ? { ...clone(item), quantity: this.items.get(id) } : null; }
  use(id, { world } = {}) {
    const item = this.catalog[id];
    if (!item || !this.has(id)) return { ok: false, reason: 'not-owned', message: 'You do not have that item.' };
    if (!item.usable) return { ok: false, reason: 'not-usable', message: `${item.name} cannot be used right now.` };
    if (id === 'oil-lantern') {
      this.lanternEnabled = !this.lanternEnabled;
      world?.setPlayerLanternEnabled?.(this.lanternEnabled);
      return { ok: true, enabled: this.lanternEnabled, message: this.lanternEnabled ? 'You light the oil lantern.' : 'You cover the lantern and extinguish its flame.' };
    }
    return { ok: false, reason: 'unsupported-use', message: 'This item has no use in the current chapter.' };
  }
  /** Mirrors shop purchases without overwriting story pickups. */
  syncEconomy(economy) {
    const knownShopItems = Object.keys(this.catalog).filter((id) => ['cutting-chai', 'samosa', 'jaggery-chai', 'vegetable-bundle', 'grooming-kit'].includes(id));
    for (const id of knownShopItems) {
      const quantity = Math.floor(Number(economy?.inventory?.[id] ?? 0));
      if (quantity > 0) this.items.set(id, Math.min(9999, quantity)); else this.items.delete(id);
    }
    return this.snapshot();
  }
  snapshot() {
    return { version: 1, lanternEnabled: this.lanternEnabled, items: [...this.items].map(([id, quantity]) => ({ id, quantity })) };
  }
  restore(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.items)) return false;
    const restored = new Map();
    for (const entry of data.items) {
      if (!entry || !this.catalog[entry.id] || !Number.isInteger(entry.quantity) || entry.quantity < 1) continue;
      restored.set(entry.id, Math.min(9999, entry.quantity));
    }
    this.items = restored;
    this.lanternEnabled = Boolean(data.lanternEnabled && restored.has('oil-lantern'));
    return true;
  }
  list() {
    return [...this.items].map(([id, quantity]) => ({ ...clone(this.catalog[id]), quantity }));
  }
}

export { ITEM_CATALOG };
