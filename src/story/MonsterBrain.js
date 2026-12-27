const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const distance2D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Gameplay monster perception and pursuit. Uses supplied LOS, not proximity alone. */
export class MonsterBrain {
  constructor({ visionRange = 24, hearingRange = 11, fovDegrees = 145, chaseSpeed = 3.65, investigateSpeed = 2.0, contactDistance = 1.35, memorySeconds = 6 } = {}) {
    this.config = { visionRange, hearingRange, fovDegrees, chaseSpeed, investigateSpeed, contactDistance, memorySeconds };
    this.state = 'dormant'; this.lastKnown = null; this.memory = 0; this.seenPlayer = false; this.alerted = false;
    this.caught = false; this.escaped = false; this.hiddenTime = 0; this.alert = 0;
  }
  release(position) { this.state = 'stalk'; this.lastKnown = { x: position.x, z: position.z }; this.caught = false; this.escaped = false; }
  update(delta, monster, player, { active = true, hidden = false, playerSpeed = 0, lineOfSight = true, perceptionMultiplier = 1 } = {}) {
    if (!active || this.state === 'dormant' || this.caught || this.escaped) return this.snapshot(0);
    const distance = distance2D(monster, player);
    const dx = player.x - monster.x; const dz = player.z - monster.z;
    const len = Math.hypot(dx, dz) || 1;
    const forward = { x: Math.sin(monster.yaw ?? 0), z: Math.cos(monster.yaw ?? 0) };
    const facingDot = (dx * forward.x + dz * forward.z) / len;
    const inFov = facingDot >= Math.cos((this.config.fovDegrees * Math.PI / 180) / 2);
    const perception = clamp(perceptionMultiplier, 0.25, 1.5);
    const canSee = !hidden && distance <= this.config.visionRange * perception && inFov && lineOfSight;
    const canHear = !hidden && playerSpeed > 2.9 && distance <= this.config.hearingRange * perception * (playerSpeed > 5 ? 1.65 : 1);

    if (canSee || canHear) {
      this.state = 'chase'; this.lastKnown = { x: player.x, z: player.z }; this.memory = this.config.memorySeconds;
      this.seenPlayer = this.seenPlayer || canSee; this.alerted = true; this.alert = clamp(this.alert + delta * 2.5, 0, 1);
    } else if (this.state === 'chase') {
      this.memory = Math.max(0, this.memory - delta);
      if (this.memory <= 0) this.state = 'search';
    }
    if (hidden) this.hiddenTime += delta; else this.hiddenTime = 0;
    if (this.alerted && hidden && this.hiddenTime >= 7) { this.escaped = true; this.state = 'search'; }

    let target = this.lastKnown ?? { x: monster.x, z: monster.z };
    let speed = this.state === 'chase' ? this.config.chaseSpeed : this.config.investigateSpeed;
    if (this.state === 'search') speed = 1.1;
    const vx = target.x - monster.x; const vz = target.z - monster.z; const targetDistance = Math.hypot(vx, vz);
    if (targetDistance > 0.08) {
      const step = Math.min(targetDistance, speed * delta);
      monster.x += (vx / targetDistance) * step; monster.z += (vz / targetDistance) * step;
      monster.yaw = Math.atan2(vx, vz);
    }
    if (distance <= this.config.contactDistance && !hidden && canSee) { this.caught = true; this.state = 'attack'; }
    if (this.state === 'search' && !canSee && distance > 11 && this.seenPlayer) this.escaped = true;
    return this.snapshot(distance);
  }
  reset(position = { x: 0, z: -40 }) { this.state = 'stalk'; this.lastKnown = { x: position.x, z: position.z }; this.memory = 0; this.caught = false; this.escaped = false; this.hiddenTime = 0; this.alert = 0; this.seenPlayer = false; this.alerted = false; }
  snapshot(distance = 0) { return { state: this.state, distance, seenPlayer: this.seenPlayer, alerted: this.alerted, caught: this.caught, escaped: this.escaped, alert: this.alert }; }
}

/** Resolves the monster's proposed XZ movement through the same static capsule collision world as the player. */
export function resolveMonsterMotion(current, proposed, collisionWorld, { height = 2.8, radius = 0.5 } = {}) {
  if (!collisionWorld || typeof collisionWorld.moveCapsule !== 'function') throw new TypeError('Monster motion requires a compatible collision world.');
  const result = collisionWorld.moveCapsule(current, proposed.x - current.x, proposed.z - current.z, height, radius);
  return { x: result.x, z: result.z, collided: result.collidedX || result.collidedZ, blockers: result.blockers };
}
