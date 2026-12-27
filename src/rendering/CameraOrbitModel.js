const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Dependency-free orbit math so rotation limits and boom collision can be unit-tested. */
export class CameraOrbitModel {
  constructor({ yaw = Math.PI * 0.18, pitch = 0.16, minPitch = -0.08, maxPitch = 0.78 } = {}) {
    this.yaw = yaw; this.pitch = pitch; this.minPitch = minPitch; this.maxPitch = maxPitch;
  }
  rotate(deltaX, deltaY, sensitivity) {
    this.yaw -= deltaX * sensitivity;
    this.pitch = clamp(this.pitch + deltaY * sensitivity, this.minPitch, this.maxPitch);
    return { yaw: this.yaw, pitch: this.pitch };
  }
  getBoomOffset(distance) {
    const horizontal = Math.cos(this.pitch) * distance;
    return { x: Math.sin(this.yaw) * horizontal, y: Math.sin(this.pitch) * distance, z: Math.cos(this.yaw) * horizontal };
  }
  getForwardXZ() { return normalizeXZ(-Math.sin(this.yaw), -Math.cos(this.yaw)); }
  getRightXZ() { return normalizeXZ(Math.cos(this.yaw), -Math.sin(this.yaw)); }
  getViewDirection() {
    const pitchCos = Math.cos(this.pitch);
    return { x: -Math.sin(this.yaw) * pitchCos, y: -Math.sin(this.pitch), z: -Math.cos(this.yaw) * pitchCos };
  }
}

export function resolveCameraBoomDistance(desiredDistance, nearestHitDistance, collisionOffset = 0.42, cameraRadius = 0.28, minimumDistance = 0.2) {
  if (!Number.isFinite(desiredDistance) || desiredDistance < 0) throw new TypeError('Camera distance must be a finite non-negative number.');
  if (nearestHitDistance == null || !Number.isFinite(nearestHitDistance)) return desiredDistance;
  return Math.min(desiredDistance, Math.max(minimumDistance, nearestHitDistance - collisionOffset - cameraRadius));
}

function normalizeXZ(x, z) { const length = Math.hypot(x, z) || 1; return { x: x / length, z: z / length }; }
