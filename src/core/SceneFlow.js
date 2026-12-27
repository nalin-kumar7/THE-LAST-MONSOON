/** Validates high-level application scene transitions independently of Three.js. */
const TRANSITIONS = {
  boot: new Set(['menu', 'test-world', 'error']),
  menu: new Set(['test-world', 'settings', 'error']),
  settings: new Set(['menu']),
  'test-world': new Set(['menu', 'paused', 'error']),
  paused: new Set(['test-world', 'menu']),
  error: new Set(['menu']),
};

export class SceneFlow {
  constructor(eventBus) { this.eventBus = eventBus; this.current = 'boot'; }
  transition(next, metadata = {}) {
    if (!TRANSITIONS[this.current]?.has(next)) {
      throw new Error(`Invalid scene transition: ${this.current} -> ${next}`);
    }
    const previous = this.current;
    this.current = next;
    this.eventBus?.emit('scene:changed', { previous, current: next, metadata });
  }
}
