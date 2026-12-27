/** Low-frequency, story-gated supernatural beats. The world owns their visual/audio presentation. */
export class HorrorEventDirector {
  constructor({ minimumCooldown = 18, random = Math.random } = {}) {
    this.minimumCooldown = minimumCooldown; this.random = random; this.phase = 'day'; this.phaseElapsed = 0; this.cooldown = 0;
    const jitter = (maximum) => Math.max(0, Math.min(maximum, Number(this.random()) || 0));
    this.offsets = { footsteps: jitter(2.5), door: jitter(4.5), silhouette: jitter(2), bell: jitter(3), footprints: jitter(5) };
    this.fired = new Set(); this.events = 0; this.lastEvent = null;
  }
  update(delta, { phase = 'day', playerPosition = { x: 0, z: 0 }, completed = false } = {}) {
    if (!Number.isFinite(delta) || delta <= 0 || completed) return [];
    if (phase !== this.phase) { this.phase = phase; this.phaseElapsed = 0; }
    else this.phaseElapsed += delta;
    this.cooldown = Math.max(0, this.cooldown - delta);
    if (this.cooldown > 0) return [];
    let event = null;
    if (phase === 'sunset' && this.phaseElapsed >= 12 + this.offsets.footsteps && !this.fired.has('distant-footsteps')) event = 'distant-footsteps';
    else if (phase === 'sunset' && this.phaseElapsed >= 29 + this.offsets.door && !this.fired.has('familiar-door')) event = 'familiar-door';
    else if (phase === 'storm' && this.phaseElapsed >= 7 + this.offsets.silhouette && !this.fired.has('road-silhouette')) event = 'road-silhouette';
    else if (phase === 'night' && this.phaseElapsed >= 11 + this.offsets.bell && !this.fired.has('temple-bell')) event = 'temple-bell';
    else if (phase === 'night' && this.phaseElapsed >= 31 + this.offsets.footprints && !this.fired.has('wet-footprints')) event = 'wet-footprints';
    if (!event) return [];
    this.fired.add(event); this.events += 1; this.lastEvent = event; this.cooldown = this.minimumCooldown;
    return [{ id: event, position: { x: playerPosition.x, z: playerPosition.z }, phase }];
  }
  snapshot() { return { version: 1, phase: this.phase, phaseElapsed: this.phaseElapsed, cooldown: this.cooldown, events: this.events, fired: [...this.fired], lastEvent: this.lastEvent, offsets: { ...this.offsets } }; }
  restore(data) {
    const phases = ['day', 'sunset', 'storm', 'night', 'ending'];
    const events = ['distant-footsteps', 'familiar-door', 'road-silhouette', 'temple-bell', 'wet-footprints'];
    if (!data || data.version !== 1 || !phases.includes(data.phase) || !Array.isArray(data.fired)) return false;
    const finite = (value) => Number.isFinite(value) && value >= 0;
    if (!finite(data.phaseElapsed) || !finite(data.cooldown)) return false;
    this.phase = data.phase; this.phaseElapsed = data.phaseElapsed; this.cooldown = data.cooldown;
    this.events = Math.max(0, Math.floor(Number(data.events) || 0)); this.fired = new Set(data.fired.filter((event) => events.includes(event)));
    this.lastEvent = events.includes(data.lastEvent) ? data.lastEvent : null;
    if (data.offsets && Object.keys(this.offsets).every((key) => finite(data.offsets[key]))) this.offsets = { ...this.offsets, ...data.offsets };
    return true;
  }
}
