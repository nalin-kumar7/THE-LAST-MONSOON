/** Reusable proximity + view-cone interaction registry. Handlers remain game-content owned. */
export class InteractionSystem {
  constructor({ defaultRange = 3.25, minFacingDot = 0.28, logger } = {}) {
    this.defaultRange = defaultRange; this.minFacingDot = minFacingDot; this.logger = logger;
    this.records = new Map(); this.focused = null; this.lastInteractionAt = 0; this.rangeMultiplierByType = new Map(); this.facingThresholdByType = new Map();
  }
  register(definition) {
    const record = {
      id: definition.id, type: definition.type ?? 'environment', label: definition.label ?? 'Object',
      prompt: definition.prompt ?? `Interact with ${definition.label ?? 'object'}`,
      description: definition.description ?? '', object: definition.object,
      position: definition.position ?? (() => definition.object?.position ?? { x: 0, y: 0, z: 0 }),
      range: definition.range ?? this.defaultRange, enabled: definition.enabled !== false,
      visible: definition.visible ?? (() => definition.object?.visible !== false),
      interact: definition.interact ?? (() => {}), metadata: definition.metadata ?? {},
    };
    if (!record.id || typeof record.interact !== 'function') throw new TypeError('Interactable requires an id and interaction callback.');
    if (this.records.has(record.id)) throw new Error(`Duplicate interactable id: ${record.id}`);
    this.records.set(record.id, record);
    return () => this.unregister(record.id);
  }
  unregister(id) { if (this.focused?.id === id) this.focused = null; return this.records.delete(id); }
  update(playerPosition, viewDirection, lineOfSight = () => true) {
    let best = null; let bestScore = Infinity;
    const directionLength = Math.hypot(viewDirection.x, viewDirection.y ?? 0, viewDirection.z) || 1;
    const view = { x: viewDirection.x / directionLength, y: (viewDirection.y ?? 0) / directionLength, z: viewDirection.z / directionLength };
    for (const item of this.records.values()) {
      if (!item.enabled || !item.visible()) continue;
      const point = typeof item.position === 'function' ? item.position() : item.position;
      if (!point) continue;
      const dx = point.x - playerPosition.x; const dy = point.y - (playerPosition.y + 1.1); const dz = point.z - playerPosition.z;
      const distance = Math.hypot(dx, dy, dz);
      const effectiveRange = item.range * (this.rangeMultiplierByType.get(item.type) ?? 1);
      if (distance > effectiveRange || distance < 0.001) continue;
      const dot = (dx * view.x + dy * view.y + dz * view.z) / distance;
      if (dot < (this.facingThresholdByType.get(item.type) ?? this.minFacingDot) || !lineOfSight(item, point)) continue;
      const score = distance + (1 - dot) * 1.4;
      if (score < bestScore) { best = { ...item, distance, facing: dot }; bestScore = score; }
    }
    this.focused = best;
    return this.focused;
  }
  interact() {
    if (!this.focused || !this.focused.enabled) return { ok: false, reason: 'no-target' };
    const target = this.records.get(this.focused.id);
    if (!target?.enabled || !target.visible()) return { ok: false, reason: 'unavailable' };
    try {
      const result = target.interact(target);
      this.logger?.info('interaction', `Interacted: ${target.id}`, { type: target.type });
      return { ok: true, target, result };
    } catch (error) {
      this.logger?.error('interaction', error, { id: target.id, type: target.type });
      return { ok: false, reason: 'handler-error', error };
    }
  }
  clear() { this.records.clear(); this.focused = null; this.rangeMultiplierByType.clear(); this.facingThresholdByType.clear(); }
  diagnostics() { return { registered: this.records.size, focused: this.focused?.id ?? null }; }
}
