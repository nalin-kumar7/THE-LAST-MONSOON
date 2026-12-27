const approach = (current, target, rate, delta) => current + (target - current) * (1 - Math.exp(-rate * delta));
const dampAngle = (current, target, rate, delta) => {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + difference * (1 - Math.exp(-rate * delta));
};

/** Kinematic third-person motor. World position is the character's foot/root position. */
export class PlayerController {
  constructor({ player, collisionWorld, sampleGroundHeight, animator, logger, spawn = { x: 0, y: 0, z: 2 } }) {
    if (!player?.position || !collisionWorld || typeof sampleGroundHeight !== 'function') {
      throw new TypeError('PlayerController requires a player root, collision world and terrain sampler.');
    }
    this.player = player;
    this.collisionWorld = collisionWorld;
    this.sampleGroundHeight = sampleGroundHeight;
    this.animator = animator;
    this.logger = logger;
    this.spawn = { ...spawn };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.verticalVelocity = 0;
    this.grounded = true;
    this.crouched = false;
    this.height = 1.9;
    this.radius = 0.38;
    this.cameraFocusHeight = 1.48;
    this.state = 'idle';
    this.previousState = 'idle';
    this.landTime = 0;
    this.jumpSpeed = 6.25;
    this.gravity = 18.5;
    this.maxSlopeRadians = 0.72;
    this.maxStepHeight = 0.38;
    this.acceleration = 15;
    this.deceleration = 19;
    this.turnRate = 13;
    this.speedMultiplier = 1;
    this.noiseMultiplier = 1;
    this.perceptionMultiplier = 1;
    this.lastCollision = null;
    this.reset();
  }

  update(delta, input, cameraYaw = 0) {
    if (!Number.isFinite(delta) || delta <= 0 || delta > 0.1) return;
    const axes = input.movement;
    let moveX = Math.cos(cameraYaw) * axes.x + -Math.sin(cameraYaw) * -axes.z;
    let moveZ = -Math.sin(cameraYaw) * axes.x + -Math.cos(cameraYaw) * -axes.z;
    const magnitude = Math.hypot(moveX, moveZ);
    if (magnitude > 1) { moveX /= magnitude; moveZ /= magnitude; }

    const wantsCrouch = input.isDown('KeyC', 'ControlLeft', 'ControlRight');
    const nextHeight = wantsCrouch ? 1.18 : 1.9;
    if (nextHeight < this.height || this.collisionWorld.canOccupy(this.player.position, nextHeight, this.radius)) {
      this.crouched = wantsCrouch;
      this.height = nextHeight;
    }
    this.cameraFocusHeight = this.crouched ? 1.02 : 1.48;

    const moving = magnitude > 0.001;
    const running = input.isDown('ShiftLeft', 'ShiftRight');
    const sprinting = running && input.isDown('AltLeft', 'AltRight') && !this.crouched;
    const speed = (this.crouched ? 1.45 : sprinting ? 6.6 : running ? 4.35 : 2.65) * this.speedMultiplier;
    const targetX = moving ? moveX * speed : 0;
    const targetZ = moving ? moveZ * speed : 0;
    const response = moving ? this.acceleration : this.deceleration;
    this.velocity.x = approach(this.velocity.x, targetX, response, delta);
    this.velocity.z = approach(this.velocity.z, targetZ, response, delta);

    const currentGround = this.sampleGroundHeight(this.player.position.x, this.player.position.z);
    const deltaX = this.velocity.x * delta;
    const deltaZ = this.velocity.z * delta;
    const distance = Math.hypot(deltaX, deltaZ);
    if (distance > 0.00001) {
      const moved = this.collisionWorld.moveCapsule(this.player.position, deltaX, deltaZ, this.height, this.radius);
      const candidateGround = this.sampleGroundHeight(moved.x, moved.z);
      const slope = Math.atan2(Math.abs(candidateGround - currentGround), Math.max(distance, 0.0001));
      const step = candidateGround - currentGround;
      if (slope <= this.maxSlopeRadians && step <= this.maxStepHeight && step >= -this.maxStepHeight * 2) {
        this.player.position.x = moved.x;
        this.player.position.z = moved.z;
      } else {
        this.velocity.x = 0;
        this.velocity.z = 0;
      }
      this.lastCollision = moved.collidedX || moved.collidedZ ? moved : null;
    }

    const ground = this.sampleGroundHeight(this.player.position.x, this.player.position.z);
    const jumpPressed = input.consumePressed?.('Space') ?? false;
    if (jumpPressed && this.grounded && !this.crouched) {
      this.verticalVelocity = this.jumpSpeed;
      this.grounded = false;
      this.logger?.info('player', 'Jump initiated.');
    }

    if (!this.grounded) {
      this.verticalVelocity -= this.gravity * delta;
      this.player.position.y += this.verticalVelocity * delta;
      if (this.player.position.y <= ground && this.verticalVelocity <= 0) {
        this.player.position.y = ground;
        this.verticalVelocity = 0;
        this.grounded = true;
        this.landTime = 0.16;
      }
    } else {
      this.player.position.y = ground;
      this.verticalVelocity = 0;
    }

    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (moving && horizontalSpeed > 0.08) {
      const heading = Math.atan2(this.velocity.x, this.velocity.z);
      this.player.rotation.y = dampAngle(this.player.rotation.y, heading, this.turnRate, delta);
    }

    this.previousState = this.state;
    if (!this.grounded) this.state = this.verticalVelocity > 0 ? 'jump' : 'fall';
    else if (this.landTime > 0) { this.state = 'land'; this.landTime = Math.max(0, this.landTime - delta); }
    else if (this.crouched) this.state = horizontalSpeed > 0.12 ? 'crouch-walk' : 'crouch-idle';
    else if (horizontalSpeed < 0.12) this.state = 'idle';
    else if (sprinting) this.state = 'sprint';
    else if (running) this.state = 'run';
    else this.state = 'walk';

    this.animator?.update?.(this.state, horizontalSpeed, delta);
    this.noiseLevel = this.crouched ? (horizontalSpeed > 0.12 ? 0.1 : 0) : this.state === 'sprint' ? 1 : this.state === 'run' ? 0.68 : this.state === 'walk' ? 0.32 : ['jump', 'land'].includes(this.state) ? 0.74 : 0;
  }

  reset() {
    this.player.position.set?.(this.spawn.x, this.sampleGroundHeight(this.spawn.x, this.spawn.z), this.spawn.z);
    if (!this.player.position.set) Object.assign(this.player.position, this.spawn, { y: this.sampleGroundHeight(this.spawn.x, this.spawn.z) });
    this.player.rotation.y = 0;
    this.velocity = { x: 0, y: 0, z: 0 };
    this.verticalVelocity = 0;
    this.grounded = true;
    this.crouched = false;
    this.height = 1.9;
    this.state = 'idle';
    this.landTime = 0;
  }

  snapshot() {
    return { state: this.state, grounded: this.grounded, crouched: this.crouched, speed: Math.hypot(this.velocity.x, this.velocity.z), noiseLevel: this.noiseLevel ?? 0, height: this.height, noiseMultiplier: this.noiseMultiplier, perceptionMultiplier: this.perceptionMultiplier, collision: this.lastCollision?.blockers ?? [] };
  }
}
