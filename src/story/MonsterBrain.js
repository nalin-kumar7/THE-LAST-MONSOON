const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance2D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const point = (value) => value && Number.isFinite(value.x) && Number.isFinite(value.z) ? { x: value.x, z: value.z } : null;

/**
 * Finite-state controller for Devgaon's single well-bound creature.
 * Perception updates memory only when a real sight, sound, or distraction is detected.
 * Movement is deliberately external so the world can resolve every step through collision.
 */
export class MonsterBrain {
  constructor({
    visionRange = 22, hearingRange = 17, fovDegrees = 112,
    patrolSpeed = 0.9, stalkSpeed = 1.15, investigateSpeed = 1.8, chaseSpeed = 3.35,
    searchSpeed = 1.05, returnSpeed = 1.45, contactDistance = 1.42,
    memorySeconds = 4.8, investigateSeconds = 10, searchSeconds = 12, attackWindup = 0.62,
    attackCooldown = 2.5, attackDamage = 32, hiddenSpotDiscoveryChance = 0.22,
    random = Math.random,
  } = {}) {
    this.config = { visionRange, hearingRange, fovDegrees, patrolSpeed, stalkSpeed, investigateSpeed, chaseSpeed, searchSpeed, returnSpeed, contactDistance, memorySeconds, investigateSeconds, searchSeconds, attackWindup, attackCooldown, attackDamage, hiddenSpotDiscoveryChance };
    this.random = random;
    this.state = 'dormant'; this.stateTime = 0; this.target = null; this.lastKnown = null;
    this.memory = 0; this.investigateElapsed = 0; this.searchElapsed = 0; this.searchIndex = 0; this.searchClock = 0;
    this.patrolRoute = []; this.patrolIndex = 0; this.patrolPause = 0;
    this.attackClock = 0; this.attackCooldownClock = 0; this.attackIssued = false;
    this.hiddenTime = 0; this.hiddenSpotCheckTime = 0; this.hiddenSpotChecked = false;
    this.seenPlayer = false; this.heardPlayer = false; this.alerted = false; this.caught = false; this.escaped = false;
    this.alert = 0; this.lastDetection = null; this.stateChanged = null;
  }

  release(position, patrolRoute = []) {
    const origin = point(position) ?? { x: 0, z: 0 };
    this.state = patrolRoute.length ? 'patrol' : 'stalk';
    this.stateTime = 0; this.target = point(patrolRoute[0]) ?? origin;
    this.patrolRoute = patrolRoute.map(point).filter(Boolean); this.patrolIndex = 0;
    this.patrolPause = this.state === 'listening' ? 1.4 + this.random() * 2.2 : 0;
    this.lastKnown = null; this.memory = 0; this.investigateElapsed = 0; this.searchElapsed = 0; this.searchIndex = 0;
    this.attackClock = 0; this.attackCooldownClock = 0; this.attackIssued = false;
    this.hiddenTime = 0; this.hiddenSpotCheckTime = 0; this.hiddenSpotChecked = false;
    this.seenPlayer = false; this.heardPlayer = false; this.alerted = false; this.caught = false; this.escaped = false; this.alert = 0;
    return this.snapshot(0);
  }

  /** Compatibility alias retained for the Phase 4 chapter's original call site. */
  reset(position = { x: 0, z: -40 }) { this.release(position); }

  update(delta, monster, player, {
    active = true, phase = 'night', hidden = false, hidingPosition = null,
    hidingConcealment = 1, hiddenForSeconds = 0,
    playerSpeed = 0, noiseLevel = null, noiseMultiplier = 1, perceptionMultiplier = 1,
    visibilityFactor = 1, playerLight = false, rainMuffle = 1,
    lineOfSight = true, noiseEvent = null,
  } = {}) {
    if (!Number.isFinite(delta) || delta <= 0) return this.snapshot(distance2D(monster, player));
    if (!active || phase === 'day' || phase === 'sunset' || this.state === 'dormant') return this.snapshot(distance2D(monster, player));

    this.stateChanged = null; this.stateTime += delta;
    this.attackCooldownClock = Math.max(0, this.attackCooldownClock - delta);
    const distance = distance2D(monster, player);
    const dx = player.x - monster.x; const dz = player.z - monster.z;
    const length = Math.hypot(dx, dz) || 1;
    const forwardX = Math.sin(monster.yaw ?? 0); const forwardZ = Math.cos(monster.yaw ?? 0);
    const facingDot = (dx * forwardX + dz * forwardZ) / length;
    const inFov = facingDot >= Math.cos((this.config.fovDegrees * Math.PI / 180) / 2);
    const perception = clamp(perceptionMultiplier, 0.2, 1.25);
    const visibility = clamp(visibilityFactor, 0.2, 1.5) * perception * (playerLight ? 1.22 : 1);
    const canSee = !hidden && distance <= this.config.visionRange * visibility && inFov && lineOfSight;

    const normalizedNoise = noiseLevel === null
      ? clamp(playerSpeed / 6.5, 0, 1)
      : clamp(noiseLevel * noiseMultiplier, 0, 1.35);
    const noiseRange = this.config.hearingRange * perception * (0.3 + normalizedNoise * 0.9) * clamp(rainMuffle, 0.35, 1.2);
    const soundPoint = point(noiseEvent?.position);
    const soundDistance = soundPoint ? distance2D(monster, soundPoint) : distance;
    const eventIntensity = clamp(noiseEvent?.intensity ?? 0, 0, 1.5);
    const heardEvent = Boolean(soundPoint && eventIntensity > 0.18 && soundDistance <= this.config.hearingRange * perception * (0.4 + eventIntensity));
    // Environmental distractions (bell, thrown object) remain audible while the player is hidden.
    const canHear = heardEvent || (!hidden && normalizedNoise > 0.14 && distance <= noiseRange);

    if (hidden) this.hiddenTime += delta; else { this.hiddenTime = 0; this.hiddenSpotCheckTime = 0; this.hiddenSpotChecked = false; }
    if (canSee) {
      this.seenPlayer = true; this.alerted = true; this.alert = clamp(this.alert + delta * 1.4, 0, 1);
      this.lastKnown = { x: player.x, z: player.z }; this.memory = this.config.memorySeconds; this.lastDetection = 'sight';
      if (distance <= this.config.contactDistance && this.attackCooldownClock <= 0 && !['attack', 'recover'].includes(this.state)) this.transition('attack', this.lastKnown);
      else if (!['attack', 'recover'].includes(this.state)) this.transition(distance > 12 ? 'stalk' : 'chase', this.lastKnown);
    } else if (canHear) {
      // A world distraction must not be recorded as proof that the monster heard the player.
      if (!heardEvent) this.heardPlayer = true;
      this.alerted = true; this.alert = clamp(this.alert + delta * 0.85, 0, 1);
      const heardAt = heardEvent ? soundPoint : point(player);
      this.lastKnown = heardAt; this.memory = Math.max(this.memory, this.config.memorySeconds * 0.8); this.lastDetection = heardEvent ? 'distraction' : 'sound';
      if (normalizedNoise >= 0.9 && !['attack', 'recover'].includes(this.state)) this.transition('chase', heardAt);
      else if (!['attack', 'recover', 'chase', 'stalk'].includes(this.state)) this.transition('investigate', heardAt);
      else if (['chase', 'stalk'].includes(this.state)) this.target = heardAt;
    }

    let damage = 0;
    if (this.state === 'attack') {
      this.attackClock += delta;
      if (!this.attackIssued && this.attackClock >= this.config.attackWindup) {
        const stillValid = !hidden && distance <= this.config.contactDistance * 1.15 && lineOfSight;
        this.attackIssued = true;
        if (stillValid) { damage = this.config.attackDamage; this.caught = true; }
        this.attackCooldownClock = this.config.attackCooldown;
        this.transition('recover', this.lastKnown);
      }
      return this.snapshot(distance, damage);
    }
    if (this.state === 'recover') {
      if (this.stateTime >= 0.72) {
        if (canSee || (this.lastKnown && distance2D(monster, this.lastKnown) > 3)) this.transition('chase', this.lastKnown);
        else this.beginSearch();
      }
      return this.snapshot(distance, damage);
    }

    if (this.state === 'chase' || this.state === 'stalk') {
      if (this.lastKnown && !canSee && !canHear) {
        this.memory = Math.max(0, this.memory - delta);
        if (this.memory <= 0) this.beginSearch();
      }
    }

    if (this.state === 'investigate') {
      this.investigateElapsed += delta;
      if ((this.target && distance2D(monster, this.target) <= 1.15) || this.investigateElapsed >= this.config.investigateSeconds) this.beginSearch();
    }
    if (this.state === 'search') {
      this.searchElapsed += delta; this.searchClock += delta;
      this.inspectHiddenSpot(delta, hidden, hidingPosition, hidingConcealment, hiddenForSeconds, monster);
      if (this.searchElapsed >= this.config.searchSeconds) this.beginReturn();
      else if (this.searchClock >= 2.05) { this.searchClock = 0; this.searchIndex += 1; this.target = this.searchPoint(); }
    }
    if (this.state === 'return' && this.target && distance2D(monster, this.target) <= 1.2) this.transition('patrol', this.nextPatrolPoint());
    if (this.state === 'patrol' && this.target && distance2D(monster, this.target) <= 1.2) this.transition('listening', this.target);
    if (this.state === 'listening' && this.stateTime >= this.patrolPause) this.transition('patrol', this.nextPatrolPoint());

    if (this.state === 'chase' && canSee && distance <= this.config.contactDistance && this.attackCooldownClock <= 0) this.transition('attack', this.lastKnown);
    return this.snapshot(distance, damage);
  }

  inspectHiddenSpot(delta, hidden, hidingPosition, concealment, hiddenForSeconds, monster) {
    const spot = point(hidingPosition);
    if (!hidden || !spot || this.hiddenSpotChecked || concealment >= 0.7 || hiddenForSeconds < 3) return;
    if (distance2D(monster, spot) <= 1.4) {
      this.hiddenSpotCheckTime += delta;
      if (this.hiddenSpotCheckTime >= 1.1) {
        this.hiddenSpotChecked = true;
        if (this.random() < this.config.hiddenSpotDiscoveryChance) {
          this.lastKnown = spot; this.memory = 1.5; this.transition('investigate', spot);
        }
      }
    }
  }

  searchPoint() {
    const origin = this.lastKnown ?? { x: 0, z: 0 };
    const angle = this.searchIndex * 2.399963229728653;
    const radius = 1.8 + Math.min(7, this.searchIndex * 0.8);
    return { x: origin.x + Math.cos(angle) * radius, z: origin.z + Math.sin(angle) * radius };
  }

  beginSearch() {
    if (this.state === 'search') return;
    this.searchElapsed = 0; this.searchClock = 0; this.searchIndex = 0;
    this.transition('search', this.searchPoint());
  }
  beginReturn() {
    if (this.seenPlayer || this.heardPlayer) this.escaped = true;
    const origin = this.lastKnown ?? { x: 0, z: 0 };
    const nearest = this.patrolRoute.reduce((best, candidate, index) => !best || distance2D(origin, candidate) < best.distance ? { index, distance: distance2D(origin, candidate) } : best, null);
    if (nearest) this.patrolIndex = nearest.index;
    this.transition('return', nearest ? this.patrolRoute[nearest.index] : origin);
    this.alert = 0; this.memory = 0; this.hiddenSpotChecked = false;
  }
  nextPatrolPoint() {
    if (!this.patrolRoute.length) return this.lastKnown ?? { x: 0, z: 0 };
    this.patrolIndex = (this.patrolIndex + 1) % this.patrolRoute.length;
    return { ...this.patrolRoute[this.patrolIndex] };
  }
  transition(next, target = this.target) {
    if (this.state !== next) { this.stateChanged = { from: this.state, to: next }; this.state = next; this.stateTime = 0; }
    this.target = point(target) ?? this.target;
    if (next === 'attack') { this.attackClock = 0; this.attackIssued = false; }
    if (next === 'investigate' && this.stateChanged?.to === 'investigate') this.investigateElapsed = 0;
    if (next === 'listening') this.patrolPause = 1.4 + this.random() * 2.2;
  }
  get moveSpeed() {
    return ({ patrol: this.config.patrolSpeed, listening: 0, investigate: this.config.investigateSpeed, stalk: this.config.stalkSpeed, chase: this.config.chaseSpeed, search: this.config.searchSpeed, return: this.config.returnSpeed, attack: 0, recover: 0, dormant: 0 })[this.state] ?? 0;
  }
  restore(data) {
    const states = new Set(['dormant', 'patrol', 'listening', 'investigate', 'stalk', 'chase', 'search', 'attack', 'recover', 'return']);
    if (!data || data.version !== 1 || !states.has(data.state)) return false;
    const finite = (value, fallback = 0) => Number.isFinite(value) && value >= 0 ? value : fallback;
    this.state = data.state; this.stateTime = finite(data.stateTime);
    this.target = point(data.target); this.lastKnown = point(data.lastKnown);
    this.memory = finite(data.memory); this.investigateElapsed = finite(data.investigateElapsed); this.searchElapsed = finite(data.searchElapsed); this.searchIndex = Math.floor(finite(data.searchIndex)); this.searchClock = finite(data.searchClock);
    this.patrolIndex = this.patrolRoute.length ? Math.min(this.patrolRoute.length - 1, Math.floor(finite(data.patrolIndex))) : 0;
    this.patrolPause = finite(data.patrolPause);
    this.attackClock = finite(data.attackClock); this.attackCooldownClock = finite(data.attackCooldownClock); this.attackIssued = Boolean(data.attackIssued);
    this.hiddenTime = finite(data.hiddenTime); this.hiddenSpotCheckTime = finite(data.hiddenSpotCheckTime); this.hiddenSpotChecked = Boolean(data.hiddenSpotChecked);
    this.seenPlayer = Boolean(data.seenPlayer); this.heardPlayer = Boolean(data.heardPlayer); this.alerted = Boolean(data.alerted);
    this.caught = Boolean(data.caught); this.escaped = Boolean(data.escaped); this.alert = clamp(Number(data.alert) || 0, 0, 1);
    this.lastDetection = ['sight', 'sound', 'distraction', null].includes(data.detection) ? data.detection : null;
    this.stateChanged = null;
    return true;
  }

  snapshot(distance = 0, damage = 0) {
    return {
      version: 1, state: this.state, stateTime: this.stateTime, distance,
      seenPlayer: this.seenPlayer, heardPlayer: this.heardPlayer, alerted: this.alerted,
      caught: this.caught, escaped: this.escaped, alert: this.alert,
      target: this.target ? { ...this.target } : null, lastKnown: this.lastKnown ? { ...this.lastKnown } : null,
      memory: this.memory, investigateElapsed: this.investigateElapsed, searchElapsed: this.searchElapsed, searchIndex: this.searchIndex, searchClock: this.searchClock,
      patrolIndex: this.patrolIndex, patrolPause: this.patrolPause, attackClock: this.attackClock,
      attackCooldownClock: this.attackCooldownClock, attackIssued: this.attackIssued,
      hiddenTime: this.hiddenTime, hiddenSpotCheckTime: this.hiddenSpotCheckTime, hiddenSpotChecked: this.hiddenSpotChecked,
      moveSpeed: this.moveSpeed, damage, detection: this.lastDetection, stateChanged: this.stateChanged,
    };
  }
}

/** Resolves the monster's proposed XZ movement through the shared static capsule collision world. */
export function resolveMonsterMotion(current, proposed, collisionWorld, { height = 2.8, radius = 0.5 } = {}) {
  if (!collisionWorld || typeof collisionWorld.moveCapsule !== 'function') throw new TypeError('Monster motion requires a compatible collision world.');
  const result = collisionWorld.moveCapsule(current, proposed.x - current.x, proposed.z - current.z, height, radius);
  return { x: result.x, z: result.z, collided: result.collidedX || result.collidedZ, blockers: result.blockers };
}
