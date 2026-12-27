const DEFAULTS = Object.freeze({ mouseSensitivity: 0.0022, cameraDistance: 7.5, cameraHeight: 2.2, masterVolume: 0.35, showDebug: import.meta.env?.DEV ?? false, quality: 'medium' });

export class SettingsManager {
  constructor(storage = globalThis.localStorage) { this.storage = storage; this.values = { ...DEFAULTS }; this.load(); }
  load() {
    try { const raw = this.storage?.getItem('tlm.settings'); if (raw) this.values = { ...DEFAULTS, ...JSON.parse(raw) }; }
    catch (error) { console.warn('Settings could not be loaded; defaults are active.', error); }
    return this.values;
  }
  get(key) { return this.values[key]; }
  set(key, value) {
    if (!(key in DEFAULTS)) throw new RangeError(`Unknown setting: ${key}`);
    this.values[key] = value;
    try { this.storage?.setItem('tlm.settings', JSON.stringify(this.values)); } catch (error) { console.warn('Settings could not be persisted.', error); }
  }
  snapshot() { return { ...this.values }; }
}
