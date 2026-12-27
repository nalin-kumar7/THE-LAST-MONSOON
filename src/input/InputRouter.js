const MOVEMENT_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export class InputRouter {
  constructor(target = window) {
    this.target = target;
    this.keys = new Set();
    this.pressed = new Set();
    this.pointer = { dx: 0, dy: 0, buttons: new Set() };
    this.enabled = true;
    this.onKeyDown = (event) => {
      if (!this.enabled || isTyping(event.target)) return;
      if (!this.keys.has(event.code)) this.pressed.add(event.code);
      this.keys.add(event.code);
      if (event.code === 'Space' || MOVEMENT_CODES.has(event.code)) event.preventDefault?.();
    };
    this.onKeyUp = (event) => { this.keys.delete(event.code); };
    this.onBlur = () => this.clear();
    this.onPointerMove = (event) => {
      if (!this.enabled || document.pointerLockElement == null) return;
      this.pointer.dx += event.movementX;
      this.pointer.dy += event.movementY;
    };
    this.onPointerDown = (event) => this.pointer.buttons.add(event.button);
    this.onPointerUp = (event) => this.pointer.buttons.delete(event.button);
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.onBlur);
    target.addEventListener('pointermove', this.onPointerMove);
    target.addEventListener('pointerdown', this.onPointerDown);
    target.addEventListener('pointerup', this.onPointerUp);
  }
  isDown(...codes) { return codes.some((code) => this.keys.has(code)); }
  wasPressed(code) { return this.pressed.has(code); }
  consumePressed(code) { const value = this.pressed.has(code); this.pressed.delete(code); return value; }
  consumePointerDelta() { const value = { ...this.pointer }; this.pointer.dx = 0; this.pointer.dy = 0; return value; }
  get movement() {
    return { x: (this.isDown('KeyD', 'ArrowRight') ? 1 : 0) - (this.isDown('KeyA', 'ArrowLeft') ? 1 : 0), z: (this.isDown('KeyS', 'ArrowDown') ? 1 : 0) - (this.isDown('KeyW', 'ArrowUp') ? 1 : 0) };
  }
  clear() { this.keys.clear(); this.pressed.clear(); this.pointer.buttons.clear(); this.pointer.dx = 0; this.pointer.dy = 0; }
  dispose() {
    this.target.removeEventListener('keydown', this.onKeyDown); this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.onBlur); this.target.removeEventListener('pointermove', this.onPointerMove);
    this.target.removeEventListener('pointerdown', this.onPointerDown); this.target.removeEventListener('pointerup', this.onPointerUp); this.clear();
  }
}
function isTyping(target) { return typeof HTMLElement !== 'undefined' && target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)); }
