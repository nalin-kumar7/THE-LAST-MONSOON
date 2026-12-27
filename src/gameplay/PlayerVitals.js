/** Small, saveable player health component used by the Devgaon creature encounter. */
export class PlayerVitals {
  constructor({ maximum = 100, health = maximum, invulnerabilitySeconds = 1.35 } = {}) {
    if (![maximum, health, invulnerabilitySeconds].every(Number.isFinite) || maximum <= 0 || health < 0 || health > maximum || invulnerabilitySeconds < 0) throw new TypeError('Invalid player vitals configuration.');
    this.maximum = maximum; this.health = health; this.invulnerabilitySeconds = invulnerabilitySeconds; this.invulnerabilityRemaining = 0;
  }
  update(delta) { if (Number.isFinite(delta) && delta > 0) this.invulnerabilityRemaining = Math.max(0, this.invulnerabilityRemaining - delta); return this.snapshot(); }
  applyDamage(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { applied: false, reason: 'invalid-damage', ...this.snapshot() };
    if (this.invulnerabilityRemaining > 0) return { applied: false, reason: 'invulnerable', ...this.snapshot() };
    const before = this.health; this.health = Math.max(0, this.health - amount); this.invulnerabilityRemaining = this.invulnerabilitySeconds;
    return { applied: true, damage: before - this.health, defeated: this.health <= 0, ...this.snapshot() };
  }
  restore(data) {
    if (!data || data.version !== 1 || !Number.isFinite(data.maximum) || !Number.isFinite(data.health) || data.maximum <= 0 || data.health < 0 || data.health > data.maximum) return false;
    this.maximum = data.maximum; this.health = data.health;
    this.invulnerabilityRemaining = Number.isFinite(data.invulnerabilityRemaining) && data.invulnerabilityRemaining > 0
      ? Math.min(this.invulnerabilitySeconds, data.invulnerabilityRemaining) : 0;
    return true;
  }
  snapshot() { return { version: 1, maximum: this.maximum, health: this.health, invulnerabilityRemaining: this.invulnerabilityRemaining }; }
  refill(value = this.maximum) { this.health = Math.max(1, Math.min(this.maximum, value)); this.invulnerabilityRemaining = this.invulnerabilitySeconds; return this.snapshot(); }
}
