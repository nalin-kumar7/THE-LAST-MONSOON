const clone = (value) => JSON.parse(JSON.stringify(value));

/** Append-only evidence notebook with duplicate protection and safe save restoration. */
export class InvestigationNotebook {
  constructor() { this.entries = new Map(); }
  discover({ id, title, description, type = 'clue', source = 'Devgaon', image = null }) {
    if (!id || typeof title !== 'string' || typeof description !== 'string') throw new TypeError('Notebook entry requires an id, title and description.');
    if (this.entries.has(id)) return { added: false, entry: clone(this.entries.get(id)) };
    const entry = { id, title, description, type, source, image, discoveredAt: new Date().toISOString() };
    this.entries.set(id, entry);
    return { added: true, entry: clone(entry) };
  }
  has(id) { return this.entries.has(id); }
  get(id) { const entry = this.entries.get(id); return entry ? clone(entry) : null; }
  list() { return [...this.entries.values()].map(clone); }
  snapshot() { return { version: 1, entries: this.list() }; }
  restore(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.entries)) return false;
    const next = new Map();
    for (const entry of data.entries) {
      if (!entry || typeof entry.id !== 'string' || !entry.id || typeof entry.title !== 'string' || typeof entry.description !== 'string') continue;
      if (next.has(entry.id)) continue;
      next.set(entry.id, {
        id: entry.id, title: entry.title.slice(0, 120), description: entry.description.slice(0, 4000),
        type: typeof entry.type === 'string' ? entry.type.slice(0, 32) : 'clue',
        source: typeof entry.source === 'string' ? entry.source.slice(0, 120) : 'Devgaon',
        image: typeof entry.image === 'string' ? entry.image : null,
        discoveredAt: typeof entry.discoveredAt === 'string' ? entry.discoveredAt : null,
      });
    }
    this.entries = next;
    return true;
  }
}
