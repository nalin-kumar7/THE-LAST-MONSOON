/** Procedural village ambience: generated with Web Audio to avoid placeholder stock loops. */
export class VillageSoundscape {
  constructor(logger = null) { this.logger = logger; this.context = null; this.master = null; this.nodes = []; this.gains = {}; this.phase = 'day'; this.thunderCooldown = 0; this.chirpCooldown = 1.2; }
  connect(context, master) {
    if (this.context || !context || !master) return Boolean(this.context);
    this.context = context; this.master = master;
    this.gains.day = this.makeDrone({ type: 'sine', frequency: 520, detune: 5, volume: 0.0001 });
    this.gains.insects = this.makeNoise({ lowpass: 4300, highpass: 1700, volume: 0.0001 });
    this.gains.wind = this.makeNoise({ lowpass: 390, highpass: 40, volume: 0.0001 });
    this.gains.rain = this.makeNoise({ lowpass: 7200, highpass: 500, volume: 0.0001 });
    this.gains.night = this.makeDrone({ type: 'triangle', frequency: 62, detune: -4, volume: 0.0001 });
    this.zoneGains = {
      village: this.makeNoise({ lowpass: 3000, highpass: 350, volume: 0.0001 }),
      residential: this.makeNoise({ lowpass: 2200, highpass: 250, volume: 0.0001 }),
      fields: this.makeNoise({ lowpass: 5600, highpass: 1100, volume: 0.0001 }),
      forest: this.makeNoise({ lowpass: 4200, highpass: 850, volume: 0.0001 }),
      temple: this.makeDrone({ type: 'sine', frequency: 84, detune: -7, volume: 0.0001 }),
      river: this.makeNoise({ lowpass: 2100, highpass: 90, volume: 0.0001 }),
      ruins: this.makeNoise({ lowpass: 1000, highpass: 70, volume: 0.0001 }),
      underground: this.makeDrone({ type: 'triangle', frequency: 46, detune: -12, volume: 0.0001 }),
      hills: this.makeNoise({ lowpass: 1800, highpass: 180, volume: 0.0001 }),
      wetlands: this.makeNoise({ lowpass: 3600, highpass: 250, volume: 0.0001 }),
    };
    this.setPhase(this.phase); this.setSpatialZone('village');
    this.logger?.info('audio', 'Procedural village soundscape connected.');
    return true;
  }
  makeDrone({ type, frequency, detune, volume }) {
    const oscillator = this.context.createOscillator(); const lfo = this.context.createOscillator(); const lfoGain = this.context.createGain(); const gain = this.context.createGain();
    oscillator.type = type; oscillator.frequency.value = frequency; oscillator.detune.value = detune;
    lfo.frequency.value = 0.17; lfoGain.gain.value = frequency * 0.025; lfo.connect(lfoGain); lfoGain.connect(oscillator.frequency);
    gain.gain.value = volume; oscillator.connect(gain); gain.connect(this.master); oscillator.start(); lfo.start(); this.nodes.push(oscillator, lfo, lfoGain, gain); return gain;
  }
  makeNoise({ lowpass, highpass, volume }) {
    const length = Math.max(1, Math.floor(this.context.sampleRate * 2)); const buffer = this.context.createBuffer(1, length, this.context.sampleRate); const data = buffer.getChannelData(0);
    let state = 0x12345678; for (let i = 0; i < length; i += 1) { state = (state * 1664525 + 1013904223) >>> 0; data[i] = (state / 4294967296 - 0.5) * 2; }
    const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = true;
    const high = this.context.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = highpass;
    const low = this.context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = lowpass;
    const gain = this.context.createGain(); gain.gain.value = volume; source.connect(high); high.connect(low); low.connect(gain); gain.connect(this.master); source.start(); this.nodes.push(source, high, low, gain); return gain;
  }
  setPhase(phase) {
    this.phase = phase; if (!this.context) return;
    const now = this.context.currentTime; const fade = (node, value) => node?.gain.setTargetAtTime(value, now, 1.8);
    fade(this.gains.day, phase === 'day' ? 0.018 : phase === 'sunset' ? 0.009 : 0.001);
    fade(this.gains.insects, phase === 'sunset' ? 0.012 : phase === 'storm' || phase === 'night' ? 0.018 : 0.002);
    fade(this.gains.wind, phase === 'storm' || phase === 'night' ? 0.045 : phase === 'sunset' ? 0.012 : 0.002);
    fade(this.gains.rain, phase === 'storm' || phase === 'night' ? 0.052 : 0.0001);
    fade(this.gains.night, phase === 'night' ? 0.012 : 0.0001);
  }
  setSpatialZone(zone) {
    this.spatialZone = zone; if (!this.context || !this.zoneGains) return;
    const now = this.context.currentTime;
    for (const [name, gain] of Object.entries(this.zoneGains)) {
      const target = name === zone ? (name === 'underground' ? 0.016 : name === 'river' || name === 'forest' || name === 'wetlands' ? 0.012 : 0.0075) : 0.0001;
      gain.gain.setTargetAtTime(target, now, 2.2);
    }
  }
  update(delta) {
    this.thunderCooldown = Math.max(0, this.thunderCooldown - delta);
    this.chirpCooldown -= delta;
    if (this.context && this.phase === 'day' && this.chirpCooldown <= 0) { this.playBirdChirp(); this.chirpCooldown = 2.8 + Math.random() * 4.5; }
  }
  playBirdChirp() {
    const now = this.context.currentTime; const osc = this.context.createOscillator(); const gain = this.context.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(1450 + Math.random() * 350, now); osc.frequency.exponentialRampToValueAtTime(2250 + Math.random() * 500, now + 0.09); osc.frequency.exponentialRampToValueAtTime(1150 + Math.random() * 250, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.018, now + 0.025); gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
    osc.connect(gain); gain.connect(this.master); osc.start(now); osc.stop(now + 0.3); this.nodes.push(osc, gain);
  }
  thunder() {
    if (!this.context || this.thunderCooldown > 0) return;
    this.thunderCooldown = 8 + Math.random() * 7; const now = this.context.currentTime;
    const osc = this.context.createOscillator(); const gain = this.context.createGain(); const filter = this.context.createBiquadFilter();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(74, now); osc.frequency.exponentialRampToValueAtTime(31, now + 1.6);
    filter.type = 'lowpass'; filter.frequency.value = 170; gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.12, now + 0.08); gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(filter); filter.connect(gain); gain.connect(this.master); osc.start(now); osc.stop(now + 2.9);
  }
  dispose() { for (const node of this.nodes) { try { node.stop?.(); } catch {} try { node.disconnect?.(); } catch {} } this.nodes = []; this.context = null; this.master = null; }
}
