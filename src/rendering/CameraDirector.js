import * as THREE from 'three';

export class CameraDirector {
  constructor(camera, settings) {
    this.camera = camera;
    this.settings = settings;
    this.yaw = Math.PI * 0.18;
    this.pitch = -0.12;
    this.minPitch = -0.55;
    this.maxPitch = 0.42;
    this.target = new THREE.Vector3();
    this.desired = new THREE.Vector3();
    this.distance = settings.get('cameraDistance');
    this.lookHeight = settings.get('cameraHeight');
    this.raycaster = new THREE.Raycaster();
    this.collisionOffset = 0.28;
  }
  update(target, input, delta, collisionTargets = []) {
    const pointer = input.consumePointerDelta();
    if (document.pointerLockElement) {
      this.yaw -= pointer.dx * this.settings.get('mouseSensitivity');
      this.pitch = THREE.MathUtils.clamp(this.pitch - pointer.dy * this.settings.get('mouseSensitivity'), this.minPitch, this.maxPitch);
    }
    this.distance = THREE.MathUtils.damp(this.distance, this.settings.get('cameraDistance'), 5, delta);
    this.target.copy(target).add(new THREE.Vector3(0, this.lookHeight, 0));
    const horizontal = Math.cos(this.pitch) * this.distance;
    this.desired.set(
      this.target.x + Math.sin(this.yaw) * horizontal,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * horizontal,
    );
    let cameraDestination = this.desired;
    const direction = this.desired.clone().sub(this.target);
    const desiredDistance = direction.length();
    direction.normalize();
    if (collisionTargets.length > 0) {
      this.raycaster.set(this.target, direction);
      this.raycaster.far = desiredDistance;
      const hit = this.raycaster.intersectObjects(collisionTargets, false)[0];
      if (hit) cameraDestination = this.target.clone().addScaledVector(direction, Math.max(0.65, hit.distance - this.collisionOffset));
    }
    this.camera.position.lerp(cameraDestination, 1 - Math.exp(-10 * delta));
    this.camera.lookAt(this.target);
  }
  getForwardXZ() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize(); }
  getRightXZ() { return new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize(); }
}
