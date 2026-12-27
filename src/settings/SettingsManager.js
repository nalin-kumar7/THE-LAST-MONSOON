const DEFAULTS = Object.freeze({
  mouseSensitivity: 0.0022,
  cameraDistance: 7.5,
  cameraHeight: 2.2,
  masterVolume: 0.35,
  musicVolume: 0.22,
  ambienceVolume: 0.62,
  sfxVolume: 0.72,
  dialogueVolume: 0.9,
  showDebug: import.meta.env?.DEV ?? false,
  quality: 'medium',
  renderScale: 1,
  fpsLimit: 60,
  subtitlesEnabled: true,
  subtitleSize: 'medium',
  subtitleBackground: true,
  screenShake: 0.45,
});

const QUALITY = new Set(['low', 'medium', 'high', 'ultra']);
const SUBTITLE_SIZES = new Set(['small', 'medium', 'large']);
const FPS_LIMITS = new Set([30, 60, 120, 0]);
const VOLUME_KEYS = new Set(['masterVolume', 'musicVolume', 'ambienceVolume', 'sfxVolume', 'dialogueVolume']);

export class SettingsManager {
  constructor(storage = safeLocalStorage()) {
    this.storage = storage;
    this.values = { ...DEFAULTS };
    this.load();
  }

  load() {
    try {
      const raw = this.storage?.getItem('tlm.settings');
      if (raw) this.values = normalizeSettings(JSON.parse(raw));
    } catch (error) {
      this.values = { ...DEFAULTS };
      console.warn('Settings could not be loaded; defaults are active.', error);
    }
    return this.values;
  }

  get(key) { return this.values[key]; }

  set(key, value) {
    if (!(key in DEFAULTS)) throw new RangeError(`Unknown setting: ${key}`);
    this.values[key] = normalizeValue(key, value);
    try { this.storage?.setItem('tlm.settings', JSON.stringify(this.values)); }
    catch (error) { console.warn('Settings could not be persisted.', error); }
    return this.values[key];
  }

  setMany(values = {}) {
    for (const [key, value] of Object.entries(values)) if (key in DEFAULTS) this.values[key] = normalizeValue(key, value);
    try { this.storage?.setItem('tlm.settings', JSON.stringify(this.values)); }
    catch (error) { console.warn('Settings could not be persisted.', error); }
    return this.snapshot();
  }

  snapshot() { return { ...this.values }; }
}

function safeLocalStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function normalizeSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULTS };
  const next = { ...DEFAULTS };
  for (const [key, item] of Object.entries(value)) if (key in DEFAULTS) next[key] = normalizeValue(key, item);
  return next;
}

function normalizeValue(key, value) {
  if (VOLUME_KEYS.has(key)) return clamp(value, 0, 1, DEFAULTS[key]);
  if (key === 'mouseSensitivity') return clamp(value, 0.0002, 0.01, DEFAULTS[key]);
  if (key === 'cameraDistance') return clamp(value, 3.5, 13, DEFAULTS[key]);
  if (key === 'cameraHeight') return clamp(value, 1.2, 3.2, DEFAULTS[key]);
  if (key === 'renderScale') return clamp(value, 0.65, 1.15, DEFAULTS[key]);
  if (key === 'screenShake') return clamp(value, 0, 1, DEFAULTS[key]);
  if (key === 'fpsLimit') { const number = Number(value); return FPS_LIMITS.has(number) ? number : DEFAULTS.fpsLimit; }
  if (key === 'quality') { const quality = String(value).toLowerCase(); return QUALITY.has(quality) ? quality : DEFAULTS.quality; }
  if (key === 'subtitleSize') { const size = String(value).toLowerCase(); return SUBTITLE_SIZES.has(size) ? size : DEFAULTS.subtitleSize; }
  if (key === 'subtitlesEnabled' || key === 'subtitleBackground' || key === 'showDebug') return value === true;
  return value;
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}
