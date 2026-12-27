import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { CHARACTER_SLOTS, validateCharacterSlot } from './CharacterRoster.js';

const STATE_TOKENS = {
  idle: ['idle', 'stand'], walk: ['walk', 'walking'], run: ['run', 'jog'], sprint: ['sprint', 'fast_run'],
  'crouch-idle': ['crouch_idle', 'crouch'], 'crouch-walk': ['crouch_walk', 'sneak'],
  jump: ['jump'], fall: ['fall', 'air'], land: ['land', 'landing'], interact: ['interact', 'use', 'reach'],
};

/** Loads any of the eight character-slot GLBs and crossfades clips by semantic state. */
export class CharacterModelLoader {
  constructor({ assetManager, logger } = {}) {
    if (!assetManager?.loadGLTF) throw new TypeError('CharacterModelLoader requires an AssetManager.');
    this.assetManager = assetManager; this.logger = logger;
  }
  async load(slotId, url) {
    if (!validateCharacterSlot(slotId)) throw new RangeError(`Unknown playable character slot: ${slotId}`);
    if (!url) throw new TypeError('A GLB URL is required to load a playable character.');
    const gltf = await this.assetManager.loadGLTF(url);
    if (!gltf?.scene) throw new Error(`Character GLB for ${slotId} contains no default scene.`);
    const root = cloneSkeleton(gltf.scene);
    root.name ||= `${slotId} playable model`;
    root.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = true; object.receiveShadow = true;
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) material.needsUpdate = true;
      }
    });
    const mixer = gltf.animations?.length ? new THREE.AnimationMixer(root) : null;
    const actions = new Map();
    for (const clip of gltf.animations ?? []) actions.set(clip.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), mixer.clipAction(clip));
    let activeAction = null; let activeState = null; let interactionRemaining = 0;
    const playState = (state, fadeSeconds = 0.18) => {
      if (!mixer || activeState === state) return false;
      const tokens = STATE_TOKENS[state] ?? [state];
      const match = [...actions.entries()].find(([name]) => tokens.some((token) => name.includes(token)));
      const next = match?.[1] ?? (state === 'idle' ? actions.values().next().value : null);
      if (!next) { activeState = state; return false; }
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fadeSeconds).play();
      if (activeAction && activeAction !== next) activeAction.fadeOut(fadeSeconds);
      activeAction = next; activeState = state; return true;
    };
    if (actions.size) playState('idle', 0);
    const expressionAliases = { neutral: ['neutral', 'default'], smile: ['smile', 'happy'], blink: ['blink', 'close_eyes'], frown: ['frown', 'sad'], surprise: ['surprise', 'wide_eyes'] };
    const setExpression = (expression, weight = 1) => {
      const aliases = expressionAliases[expression]; if (!aliases) return false; let applied = false;
      root.traverse((object) => {
        if (!object.isMesh || !object.morphTargetDictionary || !object.morphTargetInfluences) return;
        for (const [name, index] of Object.entries(object.morphTargetDictionary)) {
          const normalized = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
          if (aliases.some((alias) => normalized.includes(alias))) { object.morphTargetInfluences[index] = Math.max(0, Math.min(1, weight)); applied = true; }
        }
      });
      return applied;
    };
    this.logger?.info('characters', `Loaded playable model for ${slotId}.`, { clips: gltf.animations?.map((clip) => clip.name) ?? [], slotCount: CHARACTER_SLOTS.length });
    return {
      slotId, root, mixer, actions, clips: gltf.animations ?? [],
      setState: playState,
      triggerInteraction: () => { interactionRemaining = 0.72; playState('interact', 0.08); },
      setExpression,
      update: (delta, state) => {
        if (interactionRemaining > 0) { interactionRemaining = Math.max(0, interactionRemaining - delta); playState('interact', 0.08); }
        else if (state) playState(state);
        mixer?.update(delta);
      },
      // GLTF geometry/material resources may be shared by the AssetManager cache; stop mixer only.
      dispose: () => { mixer?.stopAllAction(); },
    };
  }
}
