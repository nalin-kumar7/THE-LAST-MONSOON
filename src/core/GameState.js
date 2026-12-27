const VALID_STATES = new Set(['booting', 'menu', 'loading', 'playing', 'paused', 'error', 'shutdown']);

export class GameState {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.current = 'booting';
  }

  set(next, metadata = {}) {
    if (!VALID_STATES.has(next)) throw new RangeError(`Unknown game state: ${next}`);
    const previous = this.current;
    if (previous === next) return false;
    this.current = next;
    this.eventBus?.emit('game:state', { previous, current: next, metadata });
    return true;
  }

  is(...states) { return states.includes(this.current); }
  static get validStates() { return [...VALID_STATES]; }
}
