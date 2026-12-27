/** Procedural village ambience: generated with Web Audio to avoid placeholder stock loops. */
export class VillageSoundscape {
  constructor(logger = null) { this.logger = logger; this.context = null; this.master = null; this.sfxOutput = null; this.nodes = []; this.gains = {}; this.phase = 'day'; this.thunderCooldown = 0; this.chirpCooldown = 1.2; this.ambientCooldown = 3.5; this.listenerPose = { x: 0, y: 0, z: 0, yaw: 0 }; }
  trackTransient(source, nodes) {
    const tracked = nodes.filter(Boolean); this.nodes.push(...tracked);
    const cleanup = () => {
      for (const node of tracked) { try { node.disconnect?.(); } catch {} }
      const release = new Set(tracked); this.nodes = this.nodes.filter((node) => !release.has(node));
    };
    if (source?.addEventListener) source.addEventListener('ended', cleanup, { once: true });
    else if (source) source.onended = cleanup;
  }
  connect(context, master, sfxOutput = master) {
    if (this.context || !context || !master) return Boolean(this.context);
    this.context = context; this.master = master; this.sfxOutput = sfxOutput ?? master;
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
    this.chirpCooldown -= delta; this.ambientCooldown -= delta;
    if (this.context && this.phase === 'day' && this.chirpCooldown <= 0) { this.playBirdChirp(); this.chirpCooldown = 4.5 + Math.random() * 7.5; }
    if (this.context && this.ambientCooldown <= 0) {
      const cues = this.phase === 'day' ? ['market', 'children', 'traffic', 'animal', 'temple-bell']
        : this.phase === 'sunset' ? ['traffic', 'market', 'temple-bell', 'animal']
          : ['distant-steps', 'whisper', 'temple-bell', 'animal'];
      this.playAmbientCue(cues[Math.floor(Math.random() * cues.length)], { distance: 13 + Math.random() * 22, pan: Math.random() * 1.6 - 0.8 });
      this.ambientCooldown = this.phase === 'day' ? 9 + Math.random() * 15 : this.phase === 'sunset' ? 11 + Math.random() * 18 : 16 + Math.random() * 24;
    }
  }
  playBirdChirp() {
    const now = this.context.currentTime; const osc = this.context.createOscillator(); const gain = this.context.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(1450 + Math.random() * 350, now); osc.frequency.exponentialRampToValueAtTime(2250 + Math.random() * 500, now + 0.09); osc.frequency.exponentialRampToValueAtTime(1150 + Math.random() * 250, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.018, now + 0.025); gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
    osc.connect(gain); gain.connect(this.master); osc.start(now); osc.stop(now + 0.3); this.trackTransient(osc, [osc, gain]);
  }
  setListenerPose(position, yaw = 0) {
    if (position && [position.x, position.y, position.z, yaw].every(Number.isFinite)) this.listenerPose = { x: position.x, y: position.y, z: position.z, yaw };
    const listener = this.context?.listener; if (!listener) return;
    const now = this.context.currentTime; const pose = this.listenerPose;
    const set = (parameter, value) => parameter?.setTargetAtTime(value, now, 0.08);
    if (listener.positionX) { set(listener.positionX, pose.x); set(listener.positionY, pose.y + 1.55); set(listener.positionZ, pose.z); }
    else listener.setPosition?.(pose.x, pose.y + 1.55, pose.z);
    const forwardX = Math.sin(pose.yaw); const forwardZ = Math.cos(pose.yaw);
    if (listener.forwardX) {
      set(listener.forwardX, forwardX); set(listener.forwardY, 0); set(listener.forwardZ, forwardZ);
      set(listener.upX, 0); set(listener.upY, 1); set(listener.upZ, 0);
    } else listener.setOrientation?.(forwardX, 0, forwardZ, 0, 1, 0);
  }
  /** Procedural, distance-attenuated creature and supernatural one-shots. */
  playMonsterCue(kind, { distance = 8, pan = 0, position = null } = {}) {
    if (!this.context || !this.master) return false;
    const presets = {
      breath: { frequency: 48, end: 37, duration: 1.15, volume: 0.055, type: 'sawtooth', filter: 150 },
      growl: { frequency: 62, end: 29, duration: 1.6, volume: 0.11, type: 'sawtooth', filter: 220 },
      detection: { frequency: 88, end: 176, duration: 0.48, volume: 0.07, type: 'triangle', filter: 800 },
      chase: { frequency: 42, end: 57, duration: 0.76, volume: 0.08, type: 'triangle', filter: 130 },
      attack: { frequency: 92, end: 24, duration: 0.92, volume: 0.14, type: 'sawtooth', filter: 260 },
      footsteps: { frequency: 54, end: 37, duration: 0.22, volume: 0.065, type: 'triangle', filter: 180 },
      bell: { frequency: 472, end: 454, duration: 2.1, volume: 0.11, type: 'sine', filter: 1800 },
      whisper: { frequency: 310, end: 265, duration: 1.35, volume: 0.035, type: 'triangle', filter: 620 },
    };
    const preset = presets[kind]; if (!preset) return false;
    const now = this.context.currentTime; const oscillator = this.context.createOscillator();
    const filter = this.context.createBiquadFilter(); const gain = this.context.createGain();
    const panner = this.context.createPanner ? this.context.createPanner() : null;
    oscillator.type = preset.type; oscillator.frequency.setValueAtTime(preset.frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, preset.end), now + preset.duration);
    filter.type = 'lowpass'; filter.frequency.value = preset.filter; filter.Q.value = kind === 'bell' ? 1.4 : 0.8;
    const attenuation = 1 / (1 + Math.max(0, distance) * 0.11);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(preset.volume * attenuation, now + Math.min(0.045, preset.duration * 0.15));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration);
    oscillator.connect(filter); filter.connect(gain);
    if (panner) {
      panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse'; panner.refDistance = 2; panner.maxDistance = 42; panner.rolloffFactor = 1.2;
      const pose = this.listenerPose; const right = Math.max(-1, Math.min(1, pan)) * Math.max(1, distance * 0.45);
      const forwardDistance = Math.sqrt(Math.max(0, distance * distance - right * right));
      const source = position && [position.x, position.y, position.z].every(Number.isFinite) ? position : {
        x: pose.x + Math.cos(pose.yaw) * right + Math.sin(pose.yaw) * forwardDistance,
        y: pose.y + 1.1,
        z: pose.z - Math.sin(pose.yaw) * right + Math.cos(pose.yaw) * forwardDistance,
      };
      if (panner.positionX) { panner.positionX.setValueAtTime(source.x, now); panner.positionY.setValueAtTime(source.y, now); panner.positionZ.setValueAtTime(source.z, now); }
      else panner.setPosition?.(source.x, source.y, source.z);
      gain.connect(panner); panner.connect(this.sfxOutput ?? this.master);
    } else gain.connect(this.sfxOutput ?? this.master);
    oscillator.start(now); oscillator.stop(now + preset.duration + 0.04);
    this.trackTransient(oscillator, [oscillator, filter, gain, panner]);
    return true;
  }
  playHorrorCue(kind, options = {}) { return this.playMonsterCue(kind, options); }

  /** Low-level ambient one-shots are synthesized as original placeholder sound design. */
  playAmbientCue(kind, { distance = 16, pan = 0, position = null } = {}) {
    if (!this.context || !this.master) return false;
    const presets = {
      market: { frequency: 245, end: 180, duration: 0.72, volume: 0.018, type: 'triangle', filter: 720 },
      children: { frequency: 720, end: 980, duration: 0.52, volume: 0.012, type: 'sine', filter: 1800 },
      traffic: { frequency: 68, end: 42, duration: 1.45, volume: 0.026, type: 'sawtooth', filter: 190 },
      animal: { frequency: 118, end: 74, duration: 0.62, volume: 0.014, type: 'triangle', filter: 300 },
      'temple-bell': { frequency: 492, end: 480, duration: 1.85, volume: 0.024, type: 'sine', filter: 2100 },
      'distant-steps': { frequency: 58, end: 43, duration: 0.34, volume: 0.022, type: 'triangle', filter: 190 },
      whisper: { frequency: 282, end: 248, duration: 1.1, volume: 0.009, type: 'triangle', filter: 510 },
    };
    const preset = presets[kind]; if (!preset) return false;
    const now = this.context.currentTime; const oscillator = this.context.createOscillator(); const filter = this.context.createBiquadFilter(); const gain = this.context.createGain();
    oscillator.type = preset.type; oscillator.frequency.setValueAtTime(preset.frequency, now); oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, preset.end), now + preset.duration);
    filter.type = 'lowpass'; filter.frequency.value = preset.filter; filter.Q.value = 0.6;
    const attenuation = 1 / (1 + Math.max(0, distance) * 0.17);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(preset.volume * attenuation, now + 0.06); gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration);
    oscillator.connect(filter); filter.connect(gain);
    const panner = this.context.createPanner?.() ?? null;
    if (panner) {
      panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse'; panner.refDistance = 3; panner.maxDistance = 55; panner.rolloffFactor = 1.25;
      const pose = this.listenerPose; const lateral = Math.max(-1, Math.min(1, pan)) * Math.max(1, distance * 0.4);
      const depth = Math.sqrt(Math.max(0, distance * distance - lateral * lateral));
      const source = position && [position.x, position.y, position.z].every(Number.isFinite) ? position : { x: pose.x + Math.cos(pose.yaw) * lateral + Math.sin(pose.yaw) * depth, y: pose.y + 1, z: pose.z - Math.sin(pose.yaw) * lateral + Math.cos(pose.yaw) * depth };
      if (panner.positionX) { panner.positionX.setValueAtTime(source.x, now); panner.positionY.setValueAtTime(source.y, now); panner.positionZ.setValueAtTime(source.z, now); } else panner.setPosition?.(source.x, source.y, source.z);
      gain.connect(panner); panner.connect(this.master);
    } else gain.connect(this.master);
    oscillator.start(now); oscillator.stop(now + preset.duration + 0.04); this.trackTransient(oscillator, [oscillator, filter, gain, panner]); return true;
  }

  thunder() {
    if (!this.context || this.thunderCooldown > 0) return;
    this.thunderCooldown = 8 + Math.random() * 7; const now = this.context.currentTime;
    const osc = this.context.createOscillator(); const gain = this.context.createGain(); const filter = this.context.createBiquadFilter();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(74, now); osc.frequency.exponentialRampToValueAtTime(31, now + 1.6);
    filter.type = 'lowpass'; filter.frequency.value = 170; gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.12, now + 0.08); gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(filter); filter.connect(gain); gain.connect(this.master); osc.start(now); osc.stop(now + 2.9);
    this.trackTransient(osc, [osc, filter, gain]);
  }
  dispose() { for (const node of this.nodes) { try { node.stop?.(); } catch {} try { node.disconnect?.(); } catch {} } this.nodes = []; this.context = null; this.master = null; this.sfxOutput = null; }
}
