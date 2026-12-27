const DEFAULTS = Object.freeze({ mouseSensitivity: 0.0022, cameraDistance: 7.5, cameraHeight: 2.2, masterVolume: 0.35, showDebug: import.meta.env?.DEV ?? false, quality: 'medium' });

export class SettingsManager {
  constructor(storage = globalThis.localStorage) { this.storage = storage; this.values = { ...DEFAULTS }; this.load(); }
  load() {
    try {
      const raw = this.storage?.getItem('tlm.settings');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.values = { ...DEFAULTS, ...parsed };
        this.values.mouseSensitivity = clamp(this.values.mouseSensitivity, 0.0002, 0.01);
        this.values.cameraDistance = clamp(this.values.cameraDistance, 3.5, 13);
        this.values.cameraHeight = clamp(this.values.cameraHeight, 1.2, 3.2);
        if (!['low', 'medium', 'high', 'ultra'].includes(String(this.values.quality).toLowerCase())) this.values.quality = 'medium';
      }
    } catch (error) { console.warn('Settings could not be loaded; defaults are active.', error); }
    return this.values;
  }
  get(key) { return this.values[key]; }
  set(key, value) {
    if (!(key in DEFAULTS)) throw new RangeError(`Unknown setting: ${key}`);
    if (key === 'mouseSensitivity') value = clamp(value, 0.0002, 0.01);
    if (key === 'cameraDistance') value = clamp(value, 3.5, 13);
    if (key === 'cameraHeight') value = clamp(value, 1.2, 3.2);
    if (key === 'quality' && !['low', 'medium', 'high', 'ultra'].includes(String(value).toLowerCase())) value = 'medium';
    this.values[key] = value;
    try { this.storage?.setItem('tlm.settings', JSON.stringify(this.values)); } catch (error) { console.warn('Settings could not be persisted.', error); }
  }
  snapshot() { return { ...this.values }; }
}
function clamp(value, min, max) { const number = Number(value); return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : min; }
