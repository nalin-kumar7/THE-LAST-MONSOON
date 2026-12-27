/** Web Audio mixer. AudioContext is created only after an explicit user gesture. */
const BUS_DEFAULTS = Object.freeze({ music: 'musicVolume', ambience: 'ambienceVolume', sfx: 'sfxVolume', dialogue: 'dialogueVolume' });
const MUSIC_PATTERNS = Object.freeze({
  menu: [164.81, 196, 220, 196, 146.83], village: [261.63, 293.66, 329.63, 293.66, 220], exploration: [220, 246.94, 293.66, 246.94, 196], sunset: [233.08, 261.63, 293.66, 261.63, 174.61], night: [110, 130.81, 146.83, 130.81, 98], encounter: [98, 110, 130.81, 110, 82.41], temple: [130.81, 146.83, 164.81, 146.83, 110], emotional: [174.61, 196, 220, 196, 146.83], ending: [146.83, 164.81, 196, 164.81, 123.47], credits: [196, 220, 246.94, 220, 164.81],
});
const MUSIC_THEMES = Object.freeze({
  menu: [82.41, 123.47, 164.81],
  village: [130.81, 196, 261.63],
  exploration: [110, 164.81, 220],
  sunset: [116.54, 174.61, 233.08],
  night: [55, 82.41, 110],
  encounter: [49, 73.42, 98],
  temple: [65.41, 98, 130.81],
  emotional: [87.31, 130.81, 174.61],
  ending: [73.42, 110, 146.83],
  credits: [98, 146.83, 196],
});

export class AudioManager {
  constructor(settings, logger) {
    this.settings = settings; this.logger = logger;
    this.context = null; this.master = null; this.buses = {}; this.musicCue = 'menu';
    this.musicLayer = null; this.transients = new Set(); this.musicStepTimer = 1.2; this.musicStepIndex = 0;
  }

  async unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') await this.context.resume();
      return true;
    }
    const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext ?? globalThis.window?.AudioContext ?? globalThis.window?.webkitAudioContext;
    if (!AudioContextClass) { this.logger?.warn('audio', 'Web Audio API is unavailable.'); return false; }
    try {
      this.context = new AudioContextClass();
      this.master = this.context.createGain(); this.master.gain.value = this.settings.get('masterVolume'); this.master.connect(this.context.destination);
      for (const [name, settingKey] of Object.entries(BUS_DEFAULTS)) {
        const gain = this.context.createGain(); gain.gain.value = this.settings.get(settingKey); gain.connect(this.master); this.buses[name] = gain;
      }
      if (this.context.state === 'suspended') await this.context.resume();
      if (this.musicCue && this.musicCue !== 'silent') this.setMusicCue(this.musicCue, 0.9);
      this.logger?.info('audio', 'Audio mixer unlocked with independent music, ambience, effects and dialogue buses.');
      return true;
    } catch (error) {
      this.logger?.warn('audio', `Audio could not be initialized: ${error.message}`);
      const failedContext = this.context; this.context = null; this.master = null; this.buses = {};
      try { await failedContext?.close?.(); } catch {}
      return false;
    }
  }

  getBus(name = 'sfx') { return this.buses[name] ?? this.master; }
  get enabled() { return Boolean(this.context && this.master); }

  setMasterVolume(value) {
    const next = clamp(value, 0, 1, 0.35);
    this.settings.set('masterVolume', next);
    if (this.master && this.context) ramp(this.master.gain, next, this.context, 0.045);
    return next;
  }

  setBusVolume(name, value) {
    const settingKey = BUS_DEFAULTS[name];
    if (!settingKey) throw new RangeError(`Unknown audio bus: ${name}`);
    const next = clamp(value, 0, 1, this.settings.get(settingKey));
    this.settings.set(settingKey, next);
    const bus = this.buses[name]; if (bus && this.context) ramp(bus.gain, next, this.context, 0.06);
    return next;
  }

  fadeBus(name, value, duration = 1.2) {
    const bus = this.buses[name]; if (!bus || !this.context) return false;
    const next = clamp(value, 0, 1, 0); ramp(bus.gain, next, this.context, Math.max(0.02, duration / 3));
    return true;
  }

  setMusicCue(name, fadeSeconds = 2.4) {
    const cue = MUSIC_THEMES[name] ? name : 'silent';
    if (cue === this.musicCue && this.musicLayer) return false;
    this.musicCue = cue; this.musicStepTimer = 1.15; this.musicStepIndex = 0;
    if (!this.context || !this.buses.music) return true;
    const now = this.context.currentTime;
    if (this.musicLayer) {
      const previous = this.musicLayer; previous.gain.gain.cancelScheduledValues(now);
      previous.gain.gain.setTargetAtTime(0.0001, now, Math.max(0.04, fadeSeconds / 3));
      for (const oscillator of previous.oscillators) { try { oscillator.stop(now + fadeSeconds + 0.12); } catch {} }
      this.trackTransient(previous.oscillators[0], [...previous.oscillators, ...previous.nodes, previous.gain]);
      this.musicLayer = null;
    }
    if (cue === 'silent') return true;

    const groupGain = this.context.createGain(); groupGain.gain.value = 0.0001; groupGain.connect(this.buses.music);
    const oscillators = []; const nodes = [];
    const frequencies = MUSIC_THEMES[cue];
    frequencies.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator(); const filter = this.context.createBiquadFilter(); const voiceGain = this.context.createGain();
      oscillator.type = index === 0 ? 'sine' : 'triangle'; oscillator.frequency.value = frequency; oscillator.detune.value = index === 2 ? -4 : index * 2;
      filter.type = 'lowpass'; filter.frequency.value = index === 0 ? 330 : 520;
      voiceGain.gain.value = [0.34, 0.16, 0.09][index]; oscillator.connect(filter); filter.connect(voiceGain); voiceGain.connect(groupGain); oscillator.start();
      oscillators.push(oscillator); nodes.push(filter, voiceGain);
    });
    groupGain.gain.setTargetAtTime(0.045, now, Math.max(0.04, fadeSeconds / 3));
    this.musicLayer = { cue, gain: groupGain, oscillators, nodes };
    return true;
  }


  update(delta = 0) {
    if (!this.enabled || !Number.isFinite(delta) || delta <= 0 || !MUSIC_PATTERNS[this.musicCue]) return;
    this.musicStepTimer -= delta;
    if (this.musicStepTimer > 0) return;
    const pattern = MUSIC_PATTERNS[this.musicCue]; const frequency = pattern[this.musicStepIndex % pattern.length];
    this.musicStepIndex += 1; this.musicStepTimer = 2.3 + (this.musicStepIndex % 3) * 0.55;
    this.playMusicNote(frequency, 1.7);
  }

  playMusicNote(frequency, duration = 1.5) {
    if (!this.context || !this.buses.music || !Number.isFinite(frequency)) return false;
    const now = this.context.currentTime; const oscillator = this.context.createOscillator(); const filter = this.context.createBiquadFilter(); const gain = this.context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency; filter.type = 'lowpass'; filter.frequency.value = 760;
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.009, now + 0.16); gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(filter); filter.connect(gain); gain.connect(this.buses.music); oscillator.start(now); oscillator.stop(now + duration + 0.04);
    this.trackTransient(oscillator, [oscillator, filter, gain]); return true;
  }

  playUiTone(frequency = 440, duration = 0.075) {
    if (!this.context || !this.master) return false;
    const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, this.context.currentTime); gain.gain.exponentialRampToValueAtTime(0.035, this.context.currentTime + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain); gain.connect(this.getBus('sfx')); oscillator.start(); oscillator.stop(this.context.currentTime + duration + 0.01);
    this.trackTransient(oscillator, [oscillator, gain]); return true;
  }

  trackTransient(source, nodes) {
    const tracked = nodes.filter(Boolean); for (const node of tracked) this.transients.add(node);
    const cleanup = () => { for (const node of tracked) { try { node.disconnect?.(); } catch {} this.transients.delete(node); } };
    if (source?.addEventListener) source.addEventListener('ended', cleanup, { once: true });
    else if (source) source.onended = cleanup;
  }

  async dispose() {
    for (const node of this.transients) { try { node.stop?.(); } catch {} try { node.disconnect?.(); } catch {} }
    this.transients.clear();
    if (this.musicLayer) for (const oscillator of this.musicLayer.oscillators) { try { oscillator.stop(); } catch {} }
    this.musicLayer = null;
    if (this.context && this.context.state !== 'closed') await this.context.close();
    this.context = null; this.master = null; this.buses = {};
  }
}

function clamp(value, min, max, fallback = min) { const number = Number(value); return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback; }
function ramp(parameter, value, context, timeConstant) {
  const now = context.currentTime; parameter.cancelScheduledValues?.(now);
  parameter.setTargetAtTime(value, now, timeConstant);
}
