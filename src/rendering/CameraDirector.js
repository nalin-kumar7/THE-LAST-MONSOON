import * as THREE from 'three';
import { CameraOrbitModel, resolveCameraBoomDistance } from './CameraOrbitModel.js';

export class CameraDirector {
  constructor(camera, settings) {
    this.camera = camera; this.settings = settings;
    this.orbit = new CameraOrbitModel();
    this.target = new THREE.Vector3(); this.desired = new THREE.Vector3();
    this.distance = settings.get('cameraDistance'); this.lookHeight = settings.get('cameraHeight');
    this.currentDistance = this.distance; this.raycaster = new THREE.Raycaster();
    this.collisionOffset = 0.42; this.cameraRadius = 0.28;
  }
  get yaw() { return this.orbit.yaw; }
  set yaw(value) { this.orbit.yaw = value; }
  get pitch() { return this.orbit.pitch; }
  set pitch(value) { this.orbit.pitch = THREE.MathUtils.clamp(value, this.orbit.minPitch, this.orbit.maxPitch); }
  update(target, input, delta, collisionTargets = [], targetHeight = this.lookHeight) {
    const pointer = input.consumePointerDelta();
    if (document.pointerLockElement) this.orbit.rotate(pointer.dx, pointer.dy, this.settings.get('mouseSensitivity'));
    this.distance = THREE.MathUtils.damp(this.distance, this.settings.get('cameraDistance'), 5, delta);
    this.target.copy(target).add(new THREE.Vector3(0, targetHeight, 0));
    const offset = this.orbit.getBoomOffset(this.distance);
    this.desired.set(this.target.x + offset.x, this.target.y + offset.y, this.target.z + offset.z);
    const direction = this.desired.clone().sub(this.target);
    const desiredDistance = direction.length(); direction.normalize();
    let hitDistance = null;
    if (collisionTargets.length) {
      this.raycaster.set(this.target, direction); this.raycaster.near = 0.05; this.raycaster.far = desiredDistance;
      const hit = this.raycaster.intersectObjects(collisionTargets, false)[0];
      if (hit) hitDistance = hit.distance;
    }
    const targetDistance = resolveCameraBoomDistance(desiredDistance, hitDistance, this.collisionOffset, this.cameraRadius);
    // Pull in immediately to avoid clipping; recover smoothly when the obstruction clears.
    this.currentDistance = targetDistance < this.currentDistance ? targetDistance : THREE.MathUtils.damp(this.currentDistance, targetDistance, 7, delta);
    const destination = this.target.clone().addScaledVector(direction, this.currentDistance);
    this.camera.position.lerp(destination, 1 - Math.exp(-12 * delta)); this.camera.lookAt(this.target);
  }
  getForwardXZ() { return this.orbit.getForwardXZ(); }
  getRightXZ() { return this.orbit.getRightXZ(); }
  getViewDirection() { return this.orbit.getViewDirection(); }
}
