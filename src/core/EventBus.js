/** Minimal event bus. Listeners are isolated so one failing subscriber cannot block others. */
export class EventBus {
  #listeners = new Map();

  on(type, listener) {
    if (typeof listener !== 'function') throw new TypeError('Event listener must be a function.');
    const bucket = this.#listeners.get(type) ?? new Set();
    bucket.add(listener);
    this.#listeners.set(type, bucket);
    return () => this.off(type, listener);
  }

  once(type, listener) {
    let unsubscribe;
    unsubscribe = this.on(type, (payload) => {
      unsubscribe();
      listener(payload);
    });
    return unsubscribe;
  }

  off(type, listener) {
    const bucket = this.#listeners.get(type);
    if (!bucket) return false;
    const removed = bucket.delete(listener);
    if (bucket.size === 0) this.#listeners.delete(type);
    return removed;
  }

  emit(type, payload) {
    for (const listener of [...(this.#listeners.get(type) ?? [])]) {
      try { listener(payload); } catch (error) { console.error(`[EventBus:${type}] listener failed`, error); }
    }
  }

  clear() { this.#listeners.clear(); }
  listenerCount(type) { return this.#listeners.get(type)?.size ?? 0; }
}
