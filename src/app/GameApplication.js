import * as THREE from 'three';
import { EventBus } from '../core/EventBus.js';
import { GameState } from '../core/GameState.js';
import { SceneFlow } from '../core/SceneFlow.js';
import { Diagnostics } from '../core/Diagnostics.js';
import { RenderLoop } from '../rendering/RenderLoop.js';
import { createRenderer } from '../rendering/RendererFactory.js';
import { CameraDirector } from '../rendering/CameraDirector.js';
import { createLightingRig } from '../rendering/LightingRig.js';
import { resolveQualityProfile } from '../rendering/QualityProfiles.js';
import { PostProcessingPipeline } from '../rendering/PostProcessingPipeline.js';
import { createSceneEnvironmentProbe } from '../rendering/EnvironmentProbe.js';
import { MaterialFactory } from '../rendering/MaterialFactory.js';
import { InputRouter } from '../input/InputRouter.js';
import { SettingsManager } from '../settings/SettingsManager.js';
import { AssetManager } from '../assets/AssetManager.js';
import { validateAssetCatalog } from '../assets/assetCatalog.js';
import { AudioManager } from '../audio/AudioManager.js';
import { VillageSliceWorld } from '../world/VillageSliceWorld.js';
import { VillageChapterDirector } from '../story/VillageChapterDirector.js';
import { CollisionWorld } from '../world/CollisionWorld.js';
import { PlayerController } from '../player/PlayerController.js';
import { CharacterModelLoader } from '../characters/CharacterModelLoader.js';
import { createProceduralCharacter, ProceduralCharacterAnimator } from '../characters/ProceduralCharacter.js';
import { getCharacterById } from '../characters/CharacterRoster.js';
import { CharacterSaveManager } from '../characters/CharacterSaveManager.js';
import { CharacterAbilitySystem } from '../characters/CharacterAbilitySystem.js';
import { CharacterSelectionController } from '../ui/CharacterSelectionController.js';
import { InteractionSystem } from '../interactions/InteractionSystem.js';
import { HUDController } from '../ui/HUDController.js';

export class GameApplication {
  constructor({ canvas, uiRoot, logger }) {
    this.canvas = canvas; this.uiRoot = uiRoot; this.logger = logger;
    this.events = new EventBus(); this.state = new GameState(this.events); this.sceneFlow = new SceneFlow(this.events);
    this.settings = new SettingsManager(); this.diagnostics = new Diagnostics(); this.qualityProfile = resolveQualityProfile(this.settings.get('quality'));
    this.pipeline = null; this.environmentProbe = null; this.materials = null;
    this.input = new InputRouter(window); this.assets = new AssetManager({ logger }); this.characterLoader = new CharacterModelLoader({ assetManager: this.assets, logger }); this.audio = new AudioManager(this.settings, logger);
    this.saveManager = new CharacterSaveManager(); this.selection = null; this.abilitySystem = null; this.selectedCharacterId = null; this.activeProceduralAnimator = null; this.chapterProgressRecorded = false;
    this.renderer = null; this.scene = null; this.camera = null; this.cameraDirector = null; this.world = null; this.lighting = null; this.hud = null; this.loop = null;
    this.playerController = null; this.interactions = null; this.collisionWorld = null; this.chapter = new VillageChapterDirector(); this.visualHour = 14.8;
    this.interactionRaycaster = new THREE.Raycaster(); this.interactionRayDirection = new THREE.Vector3(); this.interactionTargetPoint = new THREE.Vector3();
    this.disposed = false; this.paused = false; this._resize = this.resize.bind(this); this._keyDown = this.handleKeyDown.bind(this);
    this._runtimeError = (event) => { this.state.set('error', { message: event.detail?.message }); this.logger.error('runtime', event.detail); };
  }

  async start() {
    this.state.set('loading'); this.logger.info('bootstrap', 'Starting THE LAST MONSOON runtime.');
    this.renderer = createRenderer(this.canvas, this.qualityProfile.name); this.diagnostics.attachRenderer(this.renderer);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x0b1119); this.scene.fog = new THREE.FogExp2(0x111923, 0.012);
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 900);
    this.lighting = createLightingRig(this.scene, { shadowMapSize: this.qualityProfile.shadowMapSize, shadows: this.qualityProfile.shadows });
    this.materials = new MaterialFactory({ assetManager: this.assets, logger: this.logger });
    this.interactions = new InteractionSystem({ defaultRange: 3.25, minFacingDot: 0.28, logger: this.logger });
    this.collisionWorld = new CollisionWorld({ bounds: 1250, radius: 0.38, height: 1.9 });
    this.world = await new VillageSliceWorld(this.scene, this.logger, this.interactions, this.collisionWorld, { quality: this.qualityProfile, materials: this.materials, chapter: this.chapter }).build();
    try { this.environmentProbe = createSceneEnvironmentProbe(this.renderer, this.scene, this.logger); this.scene.environmentIntensity = 0.42; }
    catch (error) { this.logger.warn('environment', `Reflection probe unavailable: ${error.message}`); }
    for (const collider of this.world.colliders) this.collisionWorld.addBox(collider);
    this.playerController = new PlayerController({
      player: this.world.player, collisionWorld: this.collisionWorld,
      sampleGroundHeight: (x, z) => this.world.sampleGroundHeight(x, z),
      animator: this.world.characterAnimator, logger: this.logger,
      spawn: { x: this.world.player.position.x, y: this.world.player.position.y, z: this.world.player.position.z },
    });
    this.cameraDirector = new CameraDirector(this.camera, this.settings);
    this.pipeline = new PostProcessingPipeline(this.renderer, this.scene, this.camera, this.qualityProfile.name, this.logger);
    this.cameraDirector.update(this.world.player.position, this.input, 0.016, this.world.cameraBlockers, this.playerController.cameraFocusHeight);
    this.debugVisible = Boolean(this.settings.get('showDebug'));
    this.hud = new HUDController(this.uiRoot, {
      audioManager: this.audio, settings: this.settings,
      onReset: () => this.resetPlayer(), onToggleDebug: () => this.toggleDebug(), onPause: (force) => this.togglePause(force),
      onAudioUnlocked: () => this.world.enableAudio(this.audio).catch((error) => this.logger.warn('audio', error)),
    });
    this.resize(); window.addEventListener('resize', this._resize); window.addEventListener('keydown', this._keyDown);
    window.addEventListener('tlm:runtime-error', this._runtimeError);
    this.canvas.addEventListener('click', this.capturePointer = () => {
      if (this.state.is('playing') && !this.paused && document.pointerLockElement !== this.canvas) this.canvas.requestPointerLock?.();
    });
    document.addEventListener('pointerlockchange', this.pointerLockChange = () => this.logger.info('input', document.pointerLockElement === this.canvas ? 'Pointer captured.' : 'Pointer released.'));
    const manifest = validateAssetCatalog();
    if (!manifest.valid) throw new Error(`Asset catalog invalid: ${manifest.errors.join('; ')}`);
    this.sceneFlow.transition('menu'); this.state.set('menu');
    this.selection = new CharacterSelectionController(this.uiRoot, {
      saveManager: this.saveManager, logger: this.logger,
      onConfirm: (characterId, slotId) => this.enterVillageWithCharacter(characterId, slotId),
    });
    this.loop = new RenderLoop({
      fixedUpdate: (stepDelta) => this.fixedUpdate(stepDelta),
      update: (timing) => this.update(timing),
      render: (timing) => this.pipeline.render(timing.delta),
      diagnostics: this.diagnostics, logger: this.logger, renderer: this.renderer,
    });
    this.loop.start();
    this.logger.info('bootstrap', 'Runtime started.', { assetCatalogEntries: manifest.count, renderer: this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'unknown', interactables: this.interactions.diagnostics().registered });
    this.hud.toggleDebug(this.settings.get('showDebug'));
    this.hud.updateChapter(this.chapter.phase, this.chapter.objective);
    this.hud.updateEconomy(this.world.population.snapshot());
    this.logger.info('characters', 'Character selection ready.', { roster: 8, saveSlots: 3, prototypeModels: true });
    return this;
  }

  fixedUpdate(stepDelta) {
    if (this.paused || !this.state.is('playing')) return;
    if (this.input.consumePressed('KeyQ')) this.abilitySystem?.activate();
    if (this.world.playerHidden) {
      if (this.input.consumePressed('KeyE')) { this.world.exitHiding(); this.hud.showMessage('You ease the storeroom shutter open.'); }
      return;
    }
    this.playerController.update(stepDelta, this.input, this.cameraDirector.yaw);
    if (this.input.consumePressed('KeyE')) {
      const result = this.interactions.interact();
      if (result.ok) {
        this.activeCharacterModel?.triggerInteraction?.();
        const value = result.result;
        if (result.target.id === 'village-hide-spot') { this.playerController.velocity.x = 0; this.playerController.velocity.z = 0; this.playerController.verticalVelocity = 0; }
        if (value && typeof value === 'object' && value.text) {
          this.hud.showDialogue(value.speaker ?? result.target.label, value.text);
          if (value.economy) this.hud.updateEconomy(value.economy);
          this.hud.updateChapter(this.chapter.phase, value.objective ?? this.chapter.objective);
          if (this.chapter.completed) {
            this.hud.showEnding(value.text);
            if (!this.chapterProgressRecorded) {
              this.saveManager.recordChapterComplete(this.selectedCharacterId);
              this.chapterProgressRecorded = true;
            }
          }
        } else this.hud.showMessage(typeof value === 'string' ? value : `${result.target.label} interacted.`);
      } else if (result.reason === 'no-target') this.hud.showMessage('Nothing close enough to interact with.');
    }
  }

  update({ delta }) {
    if (this.state.is('menu')) { this.selection?.update(delta); return; }
    // Pause freezes story time, NPC routines, weather, the monster and lighting simulation.
    const simulationDelta = this.paused ? 0 : delta;
    if (simulationDelta > 0) this.abilitySystem?.update(simulationDelta, this.world.player.position, this.cameraDirector.yaw);
    const chapterEvents = simulationDelta > 0 ? this.chapter.update(simulationDelta) : [];
    for (const event of chapterEvents) if (event.type === 'phase') this.hud.showPhaseBanner(event.message);
    this.cameraDirector.update(this.world.player.position, this.input, delta, this.world.cameraBlockers, this.playerController.cameraFocusHeight);
    const encounter = this.world.update(simulationDelta, this.camera, this.chapter, this.playerController);
    if (encounter?.caught) {
      this.chapter.recordCaught(); this.playerController.reset(); this.world.player.visible = true; this.world.playerHidden = false; this.world.resetMonster();
      this.hud.showDialogue('THE FIGURE', 'A cold hand closes around your shoulder. You wake at the village entrance, rain in your mouth. It has gone back to the well.');
    }
    const targetHour = this.chapter.phase === 'day' ? 14.8 : this.chapter.phase === 'sunset' ? 18.1 : this.chapter.phase === 'storm' ? 20.5 : 22.1;
    this.visualHour += (targetHour - this.visualHour) * Math.min(1, simulationDelta * 0.12);
    this.lighting.setTimeOfDay(this.visualHour);
    const atmosphere = { day: { sky: 0x9baeb2, fog: 0.007 }, sunset: { sky: 0x806a70, fog: 0.012 }, storm: { sky: 0x263743, fog: 0.023 }, night: { sky: 0x080f19, fog: 0.031 }, ending: { sky: 0x111827, fog: 0.02 } }[this.chapter.phase] ?? { sky: 0x080f19, fog: 0.03 };
    this.scene.background.lerp(new THREE.Color(atmosphere.sky), 1 - Math.exp(-Math.max(simulationDelta, 0) * 0.16));
    if (this.scene.fog?.isFogExp2) this.scene.fog.density += (atmosphere.fog - this.scene.fog.density) * (1 - Math.exp(-Math.max(simulationDelta, 0) * 0.12));
    this.lighting.update(simulationDelta, { rainIntensity: this.chapter.phase === 'storm' || this.chapter.phase === 'night' ? 0.92 : 0.02, cycleTime: 0 });
    this.hud.updateChapter(this.chapter.phase, this.chapter.objective);
    this.hud.updateWorldMap(this.world.getWorldSnapshot());
    const focused = this.world.playerHidden ? null : this.interactions.update(this.world.player.position, this.cameraDirector.getViewDirection(), (item, point) => {
      if (!item.object?.getWorldPosition) return true;
      item.object.getWorldPosition(this.interactionTargetPoint);
      this.interactionRayDirection.copy(this.interactionTargetPoint).sub(this.camera.position);
      const distance = this.interactionRayDirection.length();
      if (distance < 0.25) return true;
      this.interactionRaycaster.set(this.camera.position, this.interactionRayDirection.normalize());
      this.interactionRaycaster.near = 0.05; this.interactionRaycaster.far = Math.max(0.05, distance - 0.2);
      const blockers = this.interactionRaycaster.intersectObjects(this.world.cameraBlockers, false);
      return !blockers.some((hit) => !isDescendantOf(hit.object, item.object));
    });
    this.hud.setInteractionPrompt(this.world.playerHidden ? { prompt: 'E  LEAVE THE STOREROOM' } : focused);
    if (this.debugVisible) {
      const snapshot = this.diagnostics.snapshot(this.renderer, { ...this.world.stats, quality: this.qualityProfile.name, postFX: this.pipeline?.diagnostics().passes.join(', ') || 'Off', shadows: this.renderer.shadowMap.enabled ? 'On' : 'Off', lightning: this.lighting.snapshot().lightningActive ? 'Flash' : '—', chapter: this.chapter.phase, monster: encounter?.monster?.state ?? 'dormant' });
      const entries = this.logger.snapshot();
      this.hud.updateDiagnostics(snapshot, this.assets.diagnostics(), entries.at(-1), this.playerController.snapshot(), this.interactions.diagnostics());
    }
  }

  async enterVillageWithCharacter(characterId, slotId = this.saveManager.activeSlotId) {
    const character = getCharacterById(characterId);
    if (!character) throw new RangeError(`Unknown playable character: ${characterId}`);
    if (!this.state.is('menu')) throw new Error('Character selection is not currently active.');
    this.saveManager.selectSlot(slotId);
    this.saveManager.saveSelection(characterId, slotId);
    this.world.population.protagonistId = characterId;
    this.world.population.restore(this.saveManager.getVillageState(slotId));
    this.world.population.setPersistenceHandler((villageState, reason) => {
      const saved = this.saveManager.saveVillageState(villageState, slotId);
      if (!saved) this.logger.warn('save', `Village autosave failed (${reason}).`, { slotId });
    });
    this.hud.updateEconomy(this.world.population.snapshot());
    this.input.clear();
    await this.loadPlayableCharacter(characterId, character.modelAsset);
    this.selectedCharacterId = characterId;
    this.chapterProgressRecorded = false;
    this.abilitySystem?.dispose();
    this.abilitySystem = new CharacterAbilitySystem({
      characterId, playerController: this.playerController, interactions: this.interactions,
      scene: this.scene, world: this.world, chapter: this.chapter, hud: this.hud,
      saveManager: this.saveManager, logger: this.logger,
    });
    this.abilitySystem.update(0, this.world.player.position, this.cameraDirector.yaw);
    this.hud.showMessage(`${character.displayName} enters Devgaon. Press Q to use ${character.ability.name}.`);
    this.sceneFlow.transition('village-chapter', { characterId, saveSlotId: slotId });
    this.state.set('playing', { characterId, saveSlotId: slotId });
    this.logger.info('characters', `Selected ${character.displayName} from ${slotId}.`);
  }

  async loadPlayableCharacter(characterId, url = null) {
    if (!this.world || !this.playerController) throw new Error('Game runtime must be started before loading a playable character.');
    const character = getCharacterById(characterId);
    if (!character) throw new RangeError(`Unknown playable character: ${characterId}`);
    let loaded;
    if (url && character.authorization === 'approved-creator-asset') {
      loaded = await this.characterLoader.load(characterId, url);
      loaded.update = loaded.update.bind(loaded);
      this.activeProceduralAnimator = null;
    } else {
      const rig = createProceduralCharacter(character);
      const animator = new ProceduralCharacterAnimator(rig);
      loaded = {
        slotId: characterId, root: rig.root, clips: ['procedural-idle', 'procedural-walk', 'procedural-run', 'procedural-sprint', 'procedural-crouch', 'procedural-jump', 'procedural-fall', 'procedural-land', 'procedural-interact'],
        update: (delta, state) => animator.update(state ?? 'idle', 0, delta),
        triggerInteraction: () => animator.triggerInteraction(),
        dispose: () => {
          rig.root.traverse((object) => {
            if (!object.isMesh) return;
            object.geometry?.dispose?.();
          });
          rig.materials.forEach((material) => material.dispose());
        },
      };
      this.activeProceduralAnimator = animator;
    }
    const previous = this.world.player;
    loaded.root.position.copy(previous.position); loaded.root.rotation.y = previous.rotation.y;
    this.world.group.add(loaded.root); this.world.group.remove(previous);
    if (previous === this.world.placeholderPlayer) previous.traverse?.((object) => { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose()); else object.material?.dispose?.(); });
    this.activeCharacterModel?.dispose?.();
    this.world.player = loaded.root; this.playerController.player = loaded.root;
    this.playerController.animator = { update: (state, _speed, delta) => loaded.update(delta, state) };
    this.activeCharacterModel = loaded;
    this.logger.info('characters', `Loaded ${character.displayName} model.`, { source: url ? 'approved GLB' : 'temporary procedural prototype', clips: loaded.clips ?? [] });
    return loaded;
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, window.innerWidth); const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height; this.camera.updateProjectionMatrix(); this.renderer.setSize(width, height, false); this.pipeline?.resize(width, height);
  }
  handleKeyDown(event) {
    if (event.code === 'KeyL' && this.state.is('playing') && !event.repeat) { const next = this.world.population.language === 'en' ? 'hi' : 'en'; this.world.population.setLanguage(next); this.hud.showMessage(`Dialogue language: ${next === 'hi' ? 'हिन्दी' : 'English'}`); }
    if (event.code === 'KeyM' && this.state.is('playing') && !event.repeat) { event.preventDefault(); this.hud?.toggleWorldMap(); if (document.pointerLockElement === this.canvas) document.exitPointerLock(); }
    if (event.code === 'F3') { event.preventDefault(); this.toggleDebug(); }
    if (event.code === 'Escape' && (this.state.is('playing') || this.state.is('paused'))) this.togglePause();
    if (event.code === 'KeyR' && this.state.is('playing') && !this.paused && !event.repeat) this.resetPlayer();
  }
  toggleDebug(force) {
    this.debugVisible = force === undefined ? !this.debugVisible : Boolean(force);
    this.hud?.toggleDebug(this.debugVisible); this.settings.set('showDebug', this.debugVisible);
  }
  togglePause(force) {
    const paused = force === undefined ? !this.paused : Boolean(force); this.paused = paused;
    if (paused) {
      this.state.set('paused'); if (this.sceneFlow.current === 'village-chapter' || this.sceneFlow.current === 'test-world') this.sceneFlow.transition('paused');
      if (document.pointerLockElement === this.canvas) document.exitPointerLock(); this.input.clear();
    } else { this.state.set('playing'); if (this.sceneFlow.current === 'paused') this.sceneFlow.transition('village-chapter'); }
    this.hud?.setPaused(paused); this.logger.info('state', paused ? 'Game paused.' : 'Game resumed.');
  }
  resetPlayer() {
    if (!this.playerController) return;
    if (this.world?.currentLayer === 'underground') this.world.exitUnderground();
    if (this.world?.playerHidden) this.world.exitHiding();
    this.playerController.reset(); this.cameraDirector.yaw = Math.PI * 0.18; this.cameraDirector.pitch = 0.16;
    this.logger.info('gameplay', 'Player position and movement state reset.');
  }
  async dispose() {
    if (this.disposed) return; this.disposed = true;
    this.loop?.dispose(); this.input.dispose(); await this.audio.dispose(); this.selection?.dispose(); this.abilitySystem?.dispose(); this.activeCharacterModel?.dispose?.(); this.world?.dispose(); this.pipeline?.dispose(); this.environmentProbe?.dispose(); this.materials?.dispose(); this.diagnostics.dispose(this.renderer); this.assets.clear(); this.hud?.dispose();
    window.removeEventListener('resize', this._resize); window.removeEventListener('keydown', this._keyDown); window.removeEventListener('tlm:runtime-error', this._runtimeError);
    this.canvas.removeEventListener('click', this.capturePointer); document.removeEventListener('pointerlockchange', this.pointerLockChange);
    this.renderer?.dispose(); this.state.set('shutdown'); this.events.clear();
  }
}

function isDescendantOf(object, ancestor) {
  let current = object;
  while (current) { if (current === ancestor) return true; current = current.parent; }
  return false;
}
