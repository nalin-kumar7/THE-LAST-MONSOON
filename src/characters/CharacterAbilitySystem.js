import * as THREE from 'three';
import { getCharacterById } from './CharacterRoster.js';

const CLUE_IDS = new Set(['village-family-photo', 'village-bell-rope', 'village-bus-ledger', 'sealed-well-evidence']);

/** One balanced, cooldown-limited gameplay ability for the currently selected survivor. */
export class CharacterAbilitySystem {
  constructor({ characterId, playerController, interactions, scene, world, chapter, hud, saveManager, logger } = {}) {
    const character = getCharacterById(characterId);
    if (!character) throw new RangeError(`Unknown playable character: ${characterId}`);
    this.character = character; this.playerController = playerController; this.interactions = interactions;
    this.scene = scene; this.world = world; this.chapter = chapter; this.hud = hud; this.saveManager = saveManager; this.logger = logger;
    this.cooldownRemaining = 0; this.activeRemaining = 0; this.active = false; this.markers = []; this.routeTarget = null;
    this.cooldownSeconds = character.ability.cooldown; this.durationSeconds = character.ability.duration;
  }

  activate() {
    if (this.cooldownRemaining > 0) {
      this.hud?.showMessage(`${this.character.ability.name} recharging · ${this.cooldownRemaining.toFixed(1)}s`);
      return { ok: false, reason: 'cooldown', remaining: this.cooldownRemaining };
    }
    if (this.active) return { ok: false, reason: 'already-active' };
    const abilityId = this.character.ability.id;
    let result;
    switch (abilityId) {
      case 'pressure-break': result = this.activatePressureBreak(); break;
      case 'technical-instinct': result = this.activateTechnicalInstinct(); break;
      case 'route-sense': result = this.activateRouteSense(); break;
      case 'lucky-find': result = this.activateLuckyFind(); break;
      case 'quiet-movement': result = this.activateQuietMovement(); break;
      case 'steady-focus': result = this.activateSteadyFocus(); break;
      case 'social-connection': result = this.activateSocialConnection(); break;
      case 'sharp-observation': result = this.activateSharpObservation(); break;
      default: result = { ok: false, reason: 'unsupported-ability' };
    }
    if (!result?.ok) {
      if (result?.message) this.hud?.showMessage(result.message);
      return result ?? { ok: false, reason: 'activation-failed' };
    }
    this.active = true; this.activeRemaining = this.durationSeconds; this.cooldownRemaining = this.cooldownSeconds;
    this.saveManager?.recordAbilityUse(this.character.id);
    this.logger?.info('ability', `${this.character.displayName} activated ${this.character.ability.name}.`, { duration: this.durationSeconds, cooldown: this.cooldownSeconds });
    this.hud?.showMessage(`${this.character.ability.name} · ${result.message}`);
    this.updateHudStatus();
    return { ok: true, ability: abilityId, duration: this.durationSeconds, cooldown: this.cooldownSeconds };
  }

  activatePressureBreak() {
    this.playerController.speedMultiplier = 1.38;
    return { ok: true, message: 'movement speed and acceleration increased for a short burst.' };
  }
  activateTechnicalInstinct() {
    for (const type of ['npc', 'inspectable', 'pickup', 'container', 'environment']) this.interactions.rangeMultiplierByType.set(type, 1.42);
    this.createMarkers(this.availableRecords().filter((record) => this.distanceTo(record) <= 14), 1.42);
    return { ok: true, message: 'nearby interactable objects are highlighted and easier to reach.' };
  }
  activateRouteSense() {
    this.routeTarget = this.getRouteTarget();
    if (!this.routeTarget) return { ok: false, message: 'No route target is available right now.' };
    return { ok: true, message: `route bearing acquired · ${this.routeTarget.label}.` };
  }
  activateLuckyFind() {
    const candidates = this.availableRecords().filter((record) => CLUE_IDS.has(record.id) && this.isUncollectedClue(record));
    candidates.sort((a, b) => this.distanceTo(a) - this.distanceTo(b));
    const target = candidates[0];
    if (!target) return { ok: false, message: 'No available clue can be found at this stage.' };
    this.createMarkers([target], 1);
    this.routeTarget = { label: target.label, record: target };
    return { ok: true, message: `a nearby clue is marked · ${target.label}.` };
  }
  activateQuietMovement() {
    this.playerController.noiseMultiplier = 0.08;
    return { ok: true, message: 'footstep noise is heavily suppressed; line of sight still matters.' };
  }
  activateSteadyFocus() {
    this.playerController.perceptionMultiplier = 0.58;
    return { ok: true, message: 'the monster’s visual and hearing range are reduced. You are not invisible.' };
  }
  activateSocialConnection() {
    this.interactions.rangeMultiplierByType.set('npc', 1.8);
    return { ok: true, message: 'villagers can be approached from farther away for conversations.' };
  }
  activateSharpObservation() {
    const records = this.availableRecords().filter((record) => record.type === 'inspectable' && this.isUncollectedClue(record));
    if (!records.length) return { ok: false, message: 'No inspectable clues are currently available to scan.' };
    this.interactions.rangeMultiplierByType.set('inspectable', 1.55);
    this.interactions.facingThresholdByType.set('inspectable', 0.04);
    this.createMarkers(records, 1.55);
    return { ok: true, message: `${records.length} available clue${records.length === 1 ? '' : 's'} highlighted.` };
  }

  update(delta, playerPosition, cameraYaw = 0) {
    if (!Number.isFinite(delta) || delta < 0) return;
    this.cooldownRemaining = Math.max(0, this.cooldownRemaining - delta);
    if (this.active) {
      this.activeRemaining = Math.max(0, this.activeRemaining - delta);
      this.updateMarkers(delta);
      if (this.activeRemaining <= 0) this.endActiveAbility();
    }
    this.updateHudStatus();
    if (this.active && this.routeTarget && (this.character.ability.id === 'route-sense' || this.character.ability.id === 'lucky-find')) this.updateRouteBearing(playerPosition, cameraYaw);
  }

  updateRouteBearing(playerPosition, cameraYaw) {
    if (!this.routeTarget) return;
    const point = this.resolveRecordPosition(this.routeTarget.record) ?? this.routeTarget.position;
    if (!point) return;
    const dx = point.x - playerPosition.x; const dz = point.z - playerPosition.z;
    const distance = Math.hypot(dx, dz);
    const relative = Math.atan2(dx, dz) - cameraYaw;
    const normalized = Math.atan2(Math.sin(relative), Math.cos(relative));
    const direction = directionLabel(normalized);
    this.hud?.setAbilityStatus?.({
      title: this.character.ability.name,
      detail: `${direction}  ${this.routeTarget.label.toUpperCase()}  ·  ${Math.round(distance)}M`,
      remaining: this.activeRemaining, duration: this.durationSeconds, cooldown: this.cooldownRemaining, active: true,
    });
  }

  getRouteTarget() {
    if (this.chapter.phase === 'day') {
      const routes = [
        ['teaOwner', 'Kamala · tea stall', { x: -2.35, z: -7.15 }],
        ['samosaSeller', 'Raghu · samosa cart', { x: 2.35, z: -15.15 }],
        ['villager', 'Shankar · villager', { x: 2.6, z: -28.1 }],
      ];
      const next = routes.find(([id]) => !this.chapter.talked.has(id));
      if (next) return { label: next[1], position: next[2] };
    }
    if (this.chapter.phase === 'sunset' || this.chapter.phase === 'day') return { label: 'the sealed well', position: { x: 0.2, z: -42 } };
    if (this.chapter.phase === 'storm' || (this.chapter.phase === 'night' && !this.chapter.monsterEscaped)) return { label: 'the storeroom', position: { x: -6.35, z: -6.1 } };
    return { label: 'the village bus stop', position: { x: 0, z: 17.5 } };
  }

  availableRecords() {
    return [...this.interactions.records.values()].filter((record) => record.enabled && record.visible());
  }
  isUncollectedClue(record) {
    const id = record.metadata?.clueId ?? ({ 'village-family-photo': 'family-photo', 'village-bell-rope': 'bell-rope', 'village-bus-ledger': 'bus-ledger' }[record.id]);
    if (record.id === 'sealed-well-evidence') return this.chapter.canInspectEvidence();
    return !id || !this.chapter.optionalClues.has(id);
  }
  resolveRecordPosition(record) {
    if (!record) return null;
    const position = typeof record.position === 'function' ? record.position() : record.position;
    if (position && Number.isFinite(position.x) && Number.isFinite(position.z)) return position;
    if (record.object?.getWorldPosition) return record.object.getWorldPosition(new THREE.Vector3());
    return null;
  }
  distanceTo(record) {
    const position = this.resolveRecordPosition(record); if (!position) return Infinity;
    const player = this.playerController.player.position;
    return Math.hypot(position.x - player.x, position.z - player.z);
  }

  createMarkers(records, scale = 1) {
    for (const record of records) {
      const position = this.resolveRecordPosition(record); if (!position) continue;
      const marker = new THREE.Group(); marker.name = `Ability clue marker · ${record.id}`;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42 * Math.min(1.5, scale), 0.035, 8, 28), new THREE.MeshBasicMaterial({ color: 0xe6b46e, transparent: true, opacity: 0.92 }));
      ring.rotation.x = Math.PI / 2; marker.add(ring);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.12, 1.5, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xe6b46e, transparent: true, opacity: 0.28, depthWrite: false }));
      beam.position.y = 0.83; marker.add(beam);
      marker.position.set(position.x, position.y + 0.12, position.z); this.scene.add(marker);
      this.markers.push({ marker, record, elapsed: 0 });
    }
  }
  updateMarkers(delta) {
    for (const entry of this.markers) {
      entry.elapsed += delta;
      const position = this.resolveRecordPosition(entry.record);
      if (position) entry.marker.position.set(position.x, position.y + 0.12 + Math.sin(entry.elapsed * 3) * 0.08, position.z);
      const pulse = 0.86 + Math.sin(entry.elapsed * 5) * 0.14;
      entry.marker.scale.setScalar(pulse);
    }
  }
  clearMarkers() {
    for (const { marker } of this.markers) {
      marker.traverse((object) => { if (object.isMesh) { object.geometry.dispose(); object.material.dispose(); } });
      this.scene.remove(marker);
    }
    this.markers.length = 0;
  }

  endActiveAbility() {
    this.active = false; this.activeRemaining = 0; this.routeTarget = null;
    this.playerController.speedMultiplier = 1; this.playerController.noiseMultiplier = 1; this.playerController.perceptionMultiplier = 1;
    this.interactions.rangeMultiplierByType.clear(); this.interactions.facingThresholdByType.clear();
    this.clearMarkers();
    this.hud?.showMessage(`${this.character.ability.name} has ended.`);
  }

  updateHudStatus() {
    const remaining = this.cooldownRemaining;
    if (this.active) {
      this.hud?.setAbilityStatus?.({ title: this.character.ability.name, detail: `ACTIVE  ·  ${this.activeRemaining.toFixed(1)}S`, remaining: this.activeRemaining, duration: this.durationSeconds, cooldown: remaining, active: true });
    } else {
      this.hud?.setAbilityStatus?.({ title: this.character.ability.name, detail: remaining > 0 ? `RECHARGING  ·  ${remaining.toFixed(1)}S` : 'READY  ·  PRESS Q', remaining, duration: this.cooldownSeconds, cooldown: remaining, active: false });
    }
  }

  dispose() { this.playerController.speedMultiplier = 1; this.playerController.noiseMultiplier = 1; this.playerController.perceptionMultiplier = 1; this.interactions.rangeMultiplierByType.clear(); this.interactions.facingThresholdByType.clear(); this.clearMarkers(); }
}

function directionLabel(radians) {
  const labels = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  const index = (Math.round(radians / (Math.PI / 4)) + 8) % 8;
  return labels[index];
}
