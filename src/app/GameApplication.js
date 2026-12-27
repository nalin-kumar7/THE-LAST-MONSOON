import * as THREE from 'three';
import { EventBus } from '../core/EventBus.js';
import { GameState } from '../core/GameState.js';
import { SceneFlow } from '../core/SceneFlow.js';
import { Diagnostics } from '../core/Diagnostics.js';
import { RenderLoop } from '../rendering/RenderLoop.js';
import { createRenderer, applyRendererQuality } from '../rendering/RendererFactory.js';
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
import { InventorySystem } from '../gameplay/InventorySystem.js';
import { InvestigationNotebook } from '../gameplay/InvestigationNotebook.js';
import { MissionSystem } from '../gameplay/MissionSystem.js';
import { resolveSavedPlayerTransform } from '../gameplay/PlayerSaveTransform.js';
import { PlayerVitals } from '../gameplay/PlayerVitals.js';
import { MainCampaignDirector } from '../story/MainCampaignDirector.js';
import { CinematicDirector } from '../story/CinematicDirector.js';
import { Phase11Director } from '../story/Phase11Director.js';

export class GameApplication {
  constructor({ canvas, uiRoot, logger }) {
    this.canvas = canvas; this.uiRoot = uiRoot; this.logger = logger;
    this.events = new EventBus(); this.state = new GameState(this.events); this.sceneFlow = new SceneFlow(this.events);
    this.settings = new SettingsManager(); this.diagnostics = new Diagnostics(); this.qualityProfile = resolveQualityProfile(this.settings.get('quality'));
    this.pipeline = null; this.environmentProbe = null; this.materials = null;
    this.input = new InputRouter(window); this.assets = new AssetManager({ logger }); this.characterLoader = new CharacterModelLoader({ assetManager: this.assets, logger }); this.audio = new AudioManager(this.settings, logger);
    this.saveManager = new CharacterSaveManager(); this.inventory = new InventorySystem(); this.notebook = new InvestigationNotebook(); this.missions = new MissionSystem(); this.playerVitals = new PlayerVitals(); this.activeSaveSlotId = this.saveManager.activeSlotId; this.autosaveElapsed = 0; this.overlayPaused = false; this.selection = null; this.abilitySystem = null; this.selectedCharacterId = null; this.activeProceduralAnimator = null; this.chapterProgressRecorded = false;
    this.renderer = null; this.scene = null; this.camera = null; this.cameraDirector = null; this.world = null; this.lighting = null; this.hud = null; this.loop = null;
    this.playerController = null; this.interactions = null; this.collisionWorld = null; this.chapter = new VillageChapterDirector(); this.campaign = new MainCampaignDirector(); this.phase11 = new Phase11Director(); this.cinematics = null; this.lastCampaignRegion = null; this.horrorEventCount = 0; this.visualHour = 14.8;
    this.interactionRaycaster = new THREE.Raycaster(); this.interactionRayDirection = new THREE.Vector3(); this.interactionTargetPoint = new THREE.Vector3();
    this.disposed = false; this.paused = false; this.currentMusicMood = null; this._resize = this.resize.bind(this); this._keyDown = this.handleKeyDown.bind(this);
    this._runtimeError = (event) => { this.state.set('error', { message: event.detail?.message }); this.logger.error('runtime', event.detail); };
  }

  async start() {
    this.state.set('loading'); this.logger.info('bootstrap', 'Starting THE LAST MONSOON runtime.');
    this.renderer = createRenderer(this.canvas, this.qualityProfile.name);
    applyRendererQuality(this.renderer, this.qualityProfile.name, { renderScale: this.settings.get('renderScale') });
    this.diagnostics.attachRenderer(this.renderer);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x0b1119); this.scene.fog = new THREE.FogExp2(0x111923, 0.012);
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 900);
    this.lighting = createLightingRig(this.scene, { shadowMapSize: this.qualityProfile.shadowMapSize, shadows: this.qualityProfile.shadows });
    this.materials = new MaterialFactory({ assetManager: this.assets, logger: this.logger });
    this.interactions = new InteractionSystem({ defaultRange: 3.25, minFacingDot: 0.28, logger: this.logger });
    this.collisionWorld = new CollisionWorld({ bounds: 1250, radius: 0.38, height: 1.9 });
    this.world = await new VillageSliceWorld(this.scene, this.logger, this.interactions, this.collisionWorld, { quality: this.qualityProfile, materials: this.materials, chapter: this.chapter, campaign: this.campaign }).build();
    this.world.phase11Director = this.phase11;
    this.registerPhase11Interactables();
    this.syncPhase11WorldState();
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
      onSaveGame: () => this.saveGame(), onLoadGame: () => this.loadGame(),
      onPanelToggle: (panel) => this.setGameplayPanelOpen(Boolean(panel)), onUseItem: (itemId) => this.useInventoryItem(itemId),
      onSkipCinematic: () => this.cinematics?.skip(),
      onReplayEnding: (endingId) => this.replayEnding(endingId),
      onGraphicsSettings: (key, value) => this.applyGraphicsSettings(key, value),
      onAccessibilityChange: () => this.applyAccessibilitySettings(),
      onToggleFullscreen: () => this.toggleFullscreen(),
    });
    this.cinematics = new CinematicDirector({ camera: this.camera, hud: this.hud, world: this.world,
      onShot: (shot) => { this.world.setCinematicAction(shot.action); if (shot.action === 'warning-note') this.discoverArrivalWarning(); },
      onComplete: (id, result) => this.onCinematicComplete(id, result),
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
      onReplayOpening: (characterId, slotId) => this.enterVillageWithCharacter(characterId, slotId, { replayOpening: true }),
    });
    this.loop = new RenderLoop({
      fixedUpdate: (stepDelta) => this.fixedUpdate(stepDelta),
      update: (timing) => this.update(timing),
      render: (timing) => this.pipeline.render(timing.delta),
      diagnostics: this.diagnostics, logger: this.logger, renderer: this.renderer,
    });
    this.loop.setFrameRateLimit(this.settings.get('fpsLimit'));
    this.audio.setMusicCue('menu');
    this.loop.start();
    this.logger.info('bootstrap', 'Runtime started.', { assetCatalogEntries: manifest.count, renderer: this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'unknown', interactables: this.interactions.diagnostics().registered });
    this.hud.toggleDebug(this.settings.get('showDebug')); this.applyAccessibilitySettings();
    this.hud.updateChapter(this.chapter.phase, this.chapter.objective);
    this.hud.updateEconomy(this.world.population.snapshot());
    this.hud.updateInventory(this.inventory.list()); this.hud.updateNotebook(this.notebook.list()); this.hud.updateMissions(this.campaign.snapshot());
    this.logger.info('characters', 'Character selection ready.', { roster: 8, saveSlots: 3, prototypeModels: true });
    return this;
  }

  fixedUpdate(stepDelta) {
    if (this.paused || this.overlayPaused || this.cinematics?.active || !this.state.is('playing')) return;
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
        if (String(result.target.id).startsWith('hide-')) { this.playerController.velocity.x = 0; this.playerController.velocity.z = 0; this.playerController.verticalVelocity = 0; }
        this.applyGameplayInteraction(value);
        if (value && typeof value === 'object' && value.text) {
          this.hud.showDialogue(value.speaker ?? result.target.label, value.text);
          if (value.economy) this.hud.updateEconomy(value.economy);
          this.hud.updateChapter(this.chapter.phase, value.objective ?? this.chapter.objective);
          if (this.chapter.completed) this.hud.showEnding(value.text);
        } else this.hud.showMessage(typeof value === 'string' ? value : `${result.target.label} interacted.`);
      } else if (result.reason === 'no-target') this.hud.showMessage('Nothing close enough to interact with.');
    }
  }

  update({ delta }) {
    this.audio.update(delta);
    if (this.state.is('menu')) { this.audio.setMusicCue('menu'); this.selection?.update(delta); return; }
    if (this.cinematics?.active) {
      this.cinematics.update(delta); this.activeCharacterModel?.update?.(delta, 'idle');
      if (this.chapter.phase === 'ending') {
        this.visualHour += (5.8 - this.visualHour) * Math.min(1, delta * 0.12);
        this.lighting.setTimeOfDay(this.visualHour);
        this.scene.background.lerp(new THREE.Color(0xb28a73), 1 - Math.exp(-Math.max(delta, 0) * 0.16));
        if (this.scene.fog?.isFogExp2) this.scene.fog.density += (0.008 - this.scene.fog.density) * (1 - Math.exp(-Math.max(delta, 0) * 0.12));
        this.lighting.update(delta, { rainIntensity: 0.02, cycleTime: 0 });
      }
      return;
    }
    // Pause freezes story time, NPC routines, weather, the monster and lighting simulation.
    const simulationDelta = this.paused || this.overlayPaused ? 0 : delta;
    if (simulationDelta > 0) { this.abilitySystem?.update(simulationDelta, this.world.player.position, this.cameraDirector.yaw); this.playerVitals.update(simulationDelta); }
    const chapterEvents = simulationDelta > 0 ? this.chapter.update(simulationDelta) : [];
    for (const event of chapterEvents) {
      if (event.type === 'phase') { this.hud.showPhaseBanner(event.message); this.recordStoryEvent(`phase:${event.phase}`); }
      if (event.type === 'monster-released' && !this.campaign.wasCinematicPlayed('first-monster-reveal')) {
        this.world.setPhase(this.chapter.phase);
        this.world.prepareMonsterReveal();
        this.startCinematic('first-monster-reveal'); this.cinematics.update(delta); return;
      }
    }
    this.cameraDirector.update(this.world.player.position, this.input, delta, this.world.cameraBlockers, this.playerController.cameraFocusHeight);
    const encounter = this.world.update(simulationDelta, this.camera, this.chapter, this.playerController);
    if (this.chapter.monsterSeen) this.recordStoryEvent('monster:seen');
    if (this.chapter.monsterEscaped) this.recordStoryEvent('monster:escaped');
    if (encounter?.finalEscaped) this.recordStoryEvent('final:escaped');
    const worldSnapshot = this.world.getWorldSnapshot();
    this.updateAudioMood(worldSnapshot, encounter?.monster);
    if (worldSnapshot.regionId && worldSnapshot.regionId !== this.lastCampaignRegion) {
      this.lastCampaignRegion = worldSnapshot.regionId;
      this.recordStoryEvent(`region:${worldSnapshot.regionId}`);
      if (worldSnapshot.regionId === 'ancient-temple' && !this.campaign.wasCinematicPlayed('temple-discovery')) this.startCinematic('temple-discovery');
    }
    if (worldSnapshot.layer === 'underground') this.recordStoryEvent('layer:underground');
    if (this.world.horrorDirector.events > this.horrorEventCount) {
      this.horrorEventCount = this.world.horrorDirector.events; this.recordStoryEvent('horror:first-sign');
      if (!this.campaign.wasCinematicPlayed('first-supernatural-incident')) this.startCinematic('first-supernatural-incident');
    }
    if (this.cinematics?.active) { this.cinematics.update(delta); return; }
    this.hud.updateVitals(this.playerVitals.snapshot()); this.hud.updateMonster(encounter?.monster);
    if (encounter?.damage > 0) {
      const hit = this.playerVitals.applyDamage(encounter.damage);
      if (hit.applied) {
        this.cameraDirector.triggerImpactShake(1, 0.34);
        this.hud.updateVitals(this.playerVitals.snapshot());
        this.hud.showMessage(hit.defeated ? 'THE RAIN-BOUND HAS TAKEN YOU. YOU WAKE AT THE VILLAGE GATE.' : `THE RAIN-BOUND STRIKES YOU · ${Math.ceil(hit.health)} VITALITY REMAINS`);
        if (hit.defeated) {
          this.chapter.recordCaught(); this.playerController.reset(); this.world.player.visible = true; this.world.playerHidden = false; this.chapter.setHidden(false);
          this.world.resetMonster(); this.playerVitals.refill(65); this.hud.updateVitals(this.playerVitals.snapshot());
        }
        this.saveGame({ silent: true });
      }
    }
    this.syncMissionProgress();
    if (simulationDelta > 0) { this.autosaveElapsed += simulationDelta; if (this.autosaveElapsed >= 25) { this.autosaveElapsed = 0; this.saveGame({ silent: true }); } }
    const targetHour = this.chapter.phase === 'day' ? 14.8 : this.chapter.phase === 'sunset' ? 18.1 : this.chapter.phase === 'storm' ? 20.5 : this.chapter.phase === 'ending' ? 5.8 : 22.1;
    this.visualHour += (targetHour - this.visualHour) * Math.min(1, simulationDelta * 0.12);
    this.lighting.setTimeOfDay(this.visualHour);
    const atmosphere = { day: { sky: 0x9baeb2, fog: 0.007 }, sunset: { sky: 0x806a70, fog: 0.012 }, storm: { sky: 0x263743, fog: 0.023 }, night: { sky: 0x080f19, fog: 0.031 }, ending: { sky: 0xb28a73, fog: 0.008 } }[this.chapter.phase] ?? { sky: 0x080f19, fog: 0.03 };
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
      const snapshot = this.diagnostics.snapshot(this.renderer, { ...this.world.stats, quality: this.qualityProfile.name, renderScale: this.settings.get('renderScale'), fpsLimit: this.settings.get('fpsLimit') || 'uncapped', postFX: this.pipeline?.diagnostics().passes.join(', ') || 'Off', shadows: this.renderer.shadowMap.enabled ? 'On' : 'Off', lightning: this.lighting.snapshot().lightningActive ? 'Flash' : '—', chapter: this.chapter.phase, monster: encounter?.monster?.state ?? 'dormant' });
      const entries = this.logger.snapshot();
      this.hud.updateDiagnostics(snapshot, this.assets.diagnostics(), entries.at(-1), this.playerController.snapshot(), this.interactions.diagnostics());
    }
  }

  async enterVillageWithCharacter(characterId, slotId = this.saveManager.activeSlotId, { replayOpening = false } = {}) {
    const character = getCharacterById(characterId);
    if (!character) throw new RangeError(`Unknown playable character: ${characterId}`);
    if (!this.state.is('menu')) throw new Error('Character selection is not currently active.');
    this.saveManager.selectSlot(slotId); this.activeSaveSlotId = slotId;
    this.saveManager.saveSelection(characterId, slotId);
    this.world.population.protagonistId = characterId;
    this.world.population.restore(this.saveManager.getVillageState(slotId));
    const savedGameplay = this.saveManager.getGameplayState(slotId);
    if (savedGameplay) {
      this.inventory.restore(savedGameplay.inventory); this.notebook.restore(savedGameplay.notebook); this.missions.restore(savedGameplay.missions);
      this.chapter.restore(savedGameplay.chapter); if (savedGameplay.vitals) this.playerVitals.restore(savedGameplay.vitals); else this.playerVitals = new PlayerVitals();
      if (!savedGameplay.campaign || !this.campaign.restore(savedGameplay.campaign)) this.campaign = new MainCampaignDirector();
      if (!savedGameplay.phase11 || !this.phase11.restore(savedGameplay.phase11)) this.phase11 = new Phase11Director();
      if (savedGameplay.monster) this.world.restoreMonsterState(savedGameplay.monster);
    } else { this.inventory = new InventorySystem(); this.notebook = new InvestigationNotebook(); this.missions = new MissionSystem(); this.playerVitals = new PlayerVitals(); this.campaign = new MainCampaignDirector(); this.phase11 = new Phase11Director(); }
    this.world.campaign = this.campaign; this.world.phase11Director = this.phase11;
    this.syncPhase11WorldState();
    this.inventory.syncEconomy(this.world.population.snapshot());
    this.world.population.setPersistenceHandler((villageState, reason) => {
      const saved = this.saveManager.saveVillageState(villageState, slotId);
      if (!saved) this.logger.warn('save', `Village autosave failed (${reason}).`, { slotId });
    });
    this.hud.updateEconomy(this.world.population.snapshot());
    this.input.clear();
    await this.loadPlayableCharacter(characterId, character.modelAsset);
    this.world.setPickupCollected('oil-lantern', this.inventory.has('oil-lantern'));
    this.world.setPickupCollected('sealed-letter', this.notebook.has('sealed-letter'));
    this.world.playerHidden = false; this.world.activeHideSpot = null; this.world.player.visible = true; this.chapter.setHidden(false);
    if (savedGameplay?.player) this.restoreSavedPlayerTransform(savedGameplay.player);
    this.world.setPlayerLanternEnabled(this.inventory.lanternEnabled, this.world.player);
    this.selectedCharacterId = characterId;
    this.chapterProgressRecorded = false;
    this.abilitySystem?.dispose();
    this.abilitySystem = new CharacterAbilitySystem({
      characterId, playerController: this.playerController, interactions: this.interactions,
      scene: this.scene, world: this.world, chapter: this.chapter, hud: this.hud,
      saveManager: this.saveManager, logger: this.logger,
    });
    this.abilitySystem.update(0, this.world.player.position, this.cameraDirector.yaw);
    this.syncMissionProgress(); this.refreshGameplayUI();
    this.hud.showMessage(`${character.displayName} enters Devgaon. Press Q to use ${character.ability.name}.`);
    this.sceneFlow.transition('village-chapter', { characterId, saveSlotId: slotId });
    this.state.set('playing', { characterId, saveSlotId: slotId });
    this.selection?.hide();
    this.lastCampaignRegion = this.world.getWorldSnapshot().regionId; this.horrorEventCount = this.world.horrorDirector.events;
    if (replayOpening || !this.campaign.openingCompleted) this.startCinematic('opening', { characterId, language: this.world.population.language });
    else { this.syncMissionProgress(); this.refreshGameplayUI(); }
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

  recordStoryEvent(eventId) {
    if (!this.campaign) return false;
    const result = this.campaign.recordEvent(eventId);
    if (!result.changed) return false;
    if (result.missionChanged) {
      const mission = this.campaign.currentMission;
      this.hud?.showMessage(mission ? `MISSION UNLOCKED · ${mission.number}. ${mission.title}` : 'MAIN CAMPAIGN COMPLETE');
    }
    this.refreshGameplayUI(); this.saveGame({ silent: true });
    return true;
  }

  discoverArrivalWarning() {
    const entry = { id: 'ghar-mat-aana', title: 'GHAR MAT AANA', description: 'A damp note left on the auto-rickshaw: “GHAR MAT AANA” — “DO NOT COME HOME.” The handwriting is unfamiliar.', type: 'document', source: 'Devgaon arrival road' };
    const result = this.notebook.discover(entry);
    if (result.added) this.hud?.showMessage('NOTEBOOK UPDATED · GHAR MAT AANA');
    this.recordStoryEvent('clue:ghar-mat-aana'); this.refreshGameplayUI();
  }

  startCinematic(id, options = {}) {
    if (!this.cinematics || this.cinematics.active) return false;
    if (id !== 'opening' && this.campaign.wasCinematicPlayed(id)) return false;
    const musicCue = id.startsWith('ending-') || id === 'ending' ? 'ending'
      : id.includes('monster') || id.includes('confrontation') ? 'encounter'
        : id.includes('temple') ? 'temple'
          : id.includes('meera') || id === 'opening' ? 'emotional' : null;
    if (musicCue) this.audio.setMusicCue(musicCue, 1.6);
    const started = this.cinematics.start(id, { characterId: this.selectedCharacterId ?? 'CHAR-CARRY', language: this.world?.population.language ?? 'hi', ...options });
    if (started && musicCue) this.currentMusicMood = `cinematic:${id}`;
    return started;
  }

  onCinematicComplete(id, { skipped = false } = {}) {
    this.world?.setCinematicAction(null);
    this.campaign?.recordCinematicPlayed(id);
    if (id === 'opening') {
      // The warning is part of the opening's authored reveal, even when the player skips the sequence.
      this.discoverArrivalWarning();
      this.recordStoryEvent('opening-complete');
    }
    if (id === 'first-monster-reveal') {
      this.chapter?.markMonsterSeen();
      this.recordStoryEvent('monster:seen');
    }
    if (id === 'ending') {
      const selected = this.phase11.selectEnding(Boolean(this.campaign?.isComplete));
      const sequenceId = this.phase11.endingCinematicId(selected);
      if (sequenceId && this.startCinematic(sequenceId)) {
        this.hud?.showMessage(`ENDING UNLOCKED · ${selected.replaceAll('-', ' ').toUpperCase()}`);
      } else {
        this.hud?.showEnding(this.phase11.endingText(selected), this.phase11.snapshot().completedEndings, selected);
      }
    } else if (id.startsWith('ending-')) {
      const selected = ({ 'ending-forgotten': 'forgotten', 'ending-truth': 'truth', 'ending-revelation': 'complete-revelation' })[id];
      this.phase11.completeEnding(selected);
      this.hud?.showEnding(this.phase11.endingText(selected), this.phase11.snapshot().completedEndings, selected);
      this.saveGame({ silent: true });
    }
    this.currentMusicMood = null;
    if (id.startsWith('ending-')) this.audio.setMusicCue('credits', 2.8);
    this.hud?.showMessage(skipped ? 'CINEMATIC SKIPPED' : `CINEMATIC COMPLETE · ${id.replaceAll('-', ' ').toUpperCase()}`);
    this.saveGame({ silent: true });
  }

  updateAudioMood(worldSnapshot, monster = null) {
    if (!this.audio) return;
    let cue = 'village';
    if (this.chapter.phase === 'ending') cue = 'ending';
    else if (worldSnapshot?.layer === 'underground' || worldSnapshot?.regionId === 'ancient-temple') cue = 'temple';
    else if (monster && ['chase', 'attack'].includes(monster.state)) cue = 'encounter';
    else if (this.chapter.phase === 'night' || this.chapter.phase === 'storm') cue = 'night';
    else if (this.chapter.phase === 'sunset') cue = 'sunset';
    else if (this.chapter.phase === 'day' && worldSnapshot?.regionId !== 'main-village-centre') cue = 'exploration';
    if (cue !== this.currentMusicMood) { this.currentMusicMood = cue; this.audio.setMusicCue(cue, cue === 'encounter' ? 0.8 : 2.6); }
  }

  applyGraphicsSettings(key, value) {
    if (key === 'fpsLimit') { const applied = this.loop?.setFrameRateLimit(value); this.logger?.info('settings', `Frame-rate cap set to ${applied}.`); return applied; }
    if (!['quality', 'renderScale'].includes(key) || !this.renderer) return false;
    if (key === 'quality') this.qualityProfile = resolveQualityProfile(value);
    const profile = resolveQualityProfile(this.settings.get('quality'));
    this.qualityProfile = profile;
    applyRendererQuality(this.renderer, profile.name, { renderScale: this.settings.get('renderScale') });
    this.lighting?.applyQualityProfile(profile);
    const weather = this.world?.applyQualityProfile(profile);
    this.pipeline?.dispose();
    this.pipeline = new PostProcessingPipeline(this.renderer, this.scene, this.camera, profile.name, this.logger);
    this.resize();
    this.logger?.info('settings', `Graphics settings applied immediately: ${profile.name}.`, { renderScale: this.settings.get('renderScale'), rainParticles: weather?.rainParticles ?? null, postFX: this.pipeline.diagnostics().passes });
    return true;
  }

  applyAccessibilitySettings() {
    const root = this.uiRoot;
    if (!root) return;
    root.dataset.subtitles = this.settings.get('subtitlesEnabled') ? 'on' : 'off';
    root.dataset.subtitleSize = this.settings.get('subtitleSize');
    root.classList.toggle('tlm-subtitle-no-bg', !this.settings.get('subtitleBackground'));
  }

  async toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        if (!document.exitFullscreen) throw new Error('Fullscreen API is unavailable.');
        await document.exitFullscreen();
      } else {
        const request = this.canvas.requestFullscreen ?? this.uiRoot.requestFullscreen;
        if (typeof request !== 'function') throw new Error('Fullscreen API is unavailable.');
        await request.call(this.canvas.requestFullscreen ? this.canvas : this.uiRoot);
      }
      return true;
    } catch (error) {
      this.hud?.showMessage(`FULLSCREEN UNAVAILABLE · ${error.message}`);
      this.logger?.warn('display', `Fullscreen request failed: ${error.message}`);
      return false;
    }
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, window.innerWidth); const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height; this.camera.updateProjectionMatrix(); this.renderer.setSize(width, height, false); this.pipeline?.resize(width, height);
  }
  handleKeyDown(event) {
    if (this.cinematics?.active && ['Escape', 'Space'].includes(event.code)) { event.preventDefault(); this.cinematics.skip(); return; }
    if (event.code === 'KeyL' && this.state.is('playing') && !event.repeat) { const next = this.world.population.language === 'en' ? 'hi' : 'en'; this.world.population.setLanguage(next); this.hud.showMessage(`Dialogue language: ${next === 'hi' ? 'हिन्दी' : 'English'}`); }
    if (this.state.is('playing') && !event.repeat && ['KeyI', 'KeyJ', 'Tab'].includes(event.code)) { event.preventDefault(); const panel = event.code === 'KeyI' ? 'inventory' : event.code === 'KeyJ' ? 'notebook' : 'missions'; this.hud?.toggleGameplayPanel(panel); if (document.pointerLockElement === this.canvas) document.exitPointerLock(); }
    if (event.code === 'KeyM' && this.state.is('playing') && !event.repeat) { event.preventDefault(); this.hud?.toggleWorldMap(); if (document.pointerLockElement === this.canvas) document.exitPointerLock(); }
    if (event.code === 'F3') { event.preventDefault(); this.toggleDebug(); }
    if (event.code === 'Escape' && (this.state.is('playing') || this.state.is('paused'))) this.togglePause();
    if (event.code === 'KeyR' && this.state.is('playing') && !this.paused && !event.repeat) this.resetPlayer();
  }
  processPhase11Event(eventId, options = {}) {
    if (!this.phase11) return false;
    const result = this.phase11.recordEvent(eventId, options);
    if (!result.accepted || result.duplicate) return false;
    for (const transition of result.transitions ?? []) {
      if (transition.type === 'started') this.hud?.showMessage(`SIDE QUEST DISCOVERED · ${transition.title.toUpperCase()}`);
      else if (transition.type === 'objective') this.hud?.showMessage(`SIDE OBJECTIVE · ${transition.title}`);
      else if (transition.type === 'completed') this.hud?.showMessage(`SIDE QUEST COMPLETE · ${transition.title.toUpperCase()}`);
    }
    for (const reward of result.rewards ?? []) {
      if (reward.rupees) {
        const payout = this.world.population.awardRupees(reward.rupees, reward.questId);
        if (payout.ok) this.hud?.showMessage(`REWARD · ₹${payout.awarded}`);
      }
      for (const itemId of reward.items ?? []) {
        const added = this.inventory.add(itemId);
        if (added.ok) this.hud?.showMessage(`ITEM RECEIVED · ${added.item.name}`);
      }
      if (reward.clue) {
        const discovered = this.notebook.discover(reward.clue);
        if (discovered.added) this.hud?.showMessage(`NOTEBOOK UPDATED · ${reward.clue.title}`);
      }
    }
    for (const cinematic of result.cinematics ?? []) this.startCinematic(cinematic);
    this.syncPhase11WorldState();
    this.hud?.updateEconomy(this.world.population.snapshot());
    this.refreshGameplayUI();
    this.saveGame({ silent: true });
    return true;
  }

  discoverPhase11Location(locationId) {
    if (this.phase11?.discoverLocation(locationId)) {
      const location = this.phase11.snapshot().discoveredLocations.find((entry) => entry.id === locationId);
      if (location) this.hud?.showMessage(`LOCATION DISCOVERED · ${location.name.toUpperCase()}`);
      this.syncPhase11WorldState();
      this.refreshGameplayUI();
      this.saveGame({ silent: true });
      return true;
    }
    return false;
  }

  registerPhase11Interactables() {
    const root = this.world?.expansion?.surfaceRoot ?? this.world?.group;
    if (!root || !this.interactions) return;
    this.phase11Props = [];
    const childEntity = new THREE.Group(); childEntity.name = 'Missing child · safe in pump shelter'; childEntity.position.set(-300, this.world.sampleGroundHeight(-300, -170), -170); childEntity.visible = false;
    const childCloth = new THREE.MeshStandardMaterial({ color: 0x7891a0, roughness: 0.96 });
    const childSkin = new THREE.MeshStandardMaterial({ color: 0x976e54, roughness: 0.9 });
    const childBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.43, 3, 7), childCloth); childBody.position.y = 0.48; childEntity.add(childBody);
    const childHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 9, 7), childSkin); childHead.position.y = 0.91; childEntity.add(childHead);
    root.add(childEntity); this.phase11Child = childEntity;
    const entries = [
      ['ramesh-route', 'side:ramesh:route', 'Delivery route marker', 'E  EXAMINE DELIVERY ROUTE', 24, -60, 'RAMESH', 'A wheel track leaves the road and returns empty. A flour sack thread is caught on the thorn fence.', 'delivery-route', 'Flour sack thread', 'A torn strip of flour-sack cloth is caught on the fence. The supplier’s cart came this way but did not return along the same track.', 'clue', 'samosa-delivery-route'],
      ['ramesh-parcel', 'side:ramesh:parcel', 'Sealed delivery parcel', 'E  PICK UP SEALED PARCEL', 48, -125, 'DELIVERY CACHE', 'The missing parcel is wrapped in Ramesh’s supplier cloth. It is dry beneath the stones.', 'sealed-parcel', 'Supplier parcel', 'The last delivery parcel was hidden beneath a stone cover. The seal is intact.', 'evidence', 'old-delivery-cache', null],
      ['child-family', 'side:child:family', 'Worried family', 'E  TALK TO FAMILY', -330, -70, 'THE FAMILY', 'The parents explain that their child went looking for a lost cricket ball before the rain grew heavy. They ask you to check the residential path and pump shelter.', 'family-note', 'Family account', 'The family last saw the child near the residential path carrying a small cloth toy.', 'document', 'residential-family-courtyard'],
      ['child-footprints', 'side:child:footprints', 'Small footprints', 'E  FOLLOW FOOTPRINTS', -358, -112, 'RESIDENTIAL PATH', 'Small footprints and a dropped toy lead toward the old pump shelter, away from the flooded lane.', 'footprint-trail', 'Small footprints', 'Small footprints cross the residential edge and lead toward a dry pump shelter.', 'clue', 'child-footprint-trail'],
      ['child-shelter', 'side:child:shelter', 'Dry pump shelter', 'E  CHECK THE SHELTER', -300, -170, 'PUMP SHELTER', 'A child answers from inside. They hid here until the storm passed. A small drawing is left as thanks.', 'child-safe', 'The child is safe', 'The missing child was found safe in the dry pump shelter. The child is reunited with the family after you report back to Sita.', 'evidence', 'dry-pump-shelter', null],
      ['auto-inspect', 'side:auto:inspect', 'Abandoned auto-rickshaw', 'E  SEARCH THE AUTO', 300, 275, 'FOREST ROAD', 'The meter is stopped, the passenger side is wet, and an old ticket is wedged beneath the seat.', 'auto-interior', 'Auto interior', 'Bhola’s old auto was left on the forest road. The passenger seat is wet, though the driver’s seat is dry.', 'clue', 'forest-road-auto'],
      ['auto-route', 'side:auto:route', 'Auto route slip', 'E  READ ROUTE SLIP', 380, 225, 'FOREST ROAD BEND', 'The route slip ends at the bend where the road divides toward the old shrine trail.', 'auto-route', 'Auto route slip', 'The slip marks the forest bend and an old shrine trail. The last stop is written as a blank passenger name.', 'document', 'forest-auto-bend'],
      ['auto-night', 'side:auto:night-voice', 'Passenger-side window', 'E  LISTEN AT THE AUTO', 425, 180, 'FOREST ROAD', 'At night, a quiet voice says “agla mod” from the empty passenger seat. The auto remains empty.', 'auto-night-voice', 'The empty passenger voice', 'At night a voice says “the next turn” from the empty passenger side. No person is present when the door opens.', 'audio-log', 'forest-road-auto-night', null, 'night'],
      ['well-folklore', 'side:well:folklore', 'Forgotten well marker', 'E  READ LOCAL FOLKLORE', -255, -110, 'OUTSKIRTS WELL', 'A hand-written note says villagers once left water here for travellers who arrived after the last bus.', 'well-folklore', 'Folklore of the forgotten well', 'Local folklore says the well was a place to leave water for stranded travellers. It was not considered cursed by the older residents.', 'document', 'outskirts-forgotten-well'],
      ['well-offerings', 'side:well:offerings', 'Old offering stone', 'E  EXAMINE OFFERING STONE', -232, -155, 'OUTSKIRTS WELL', 'A small brass token rests beside the stone. The arrangement is weathered but carefully maintained.', 'well-offerings', 'Offerings beside the well', 'A brass token and old lamp wick were left beside the forgotten well. The site was maintained by villagers, not abandoned in fear.', 'evidence', 'well-offering-stone'],
      ['well-inscription', 'side:well:inscription', 'Worn well inscription', 'E  READ THE INSCRIPTION', -215, -195, 'OUTSKIRTS WELL', 'The stone reads: “Remember the traveller by name, not by the road they took.”', 'well-inscription', 'Forgotten well inscription', 'The worn inscription asks villagers to remember travellers by name. Three cut marks sit below the line.', 'document', 'outskirts-forgotten-well'],
      ['school-register', 'side:school:register', 'Old school register', 'E  READ SCHOOL REGISTER', -320, -45, 'DEVGAON SCHOOL', 'Several attendance dates match the monsoon entries. The names are written in a different hand from the later corrections.', 'school-register', 'School attendance register', 'An old attendance register contains dates that align with the monsoon records. Several later corrections were made in a different hand.', 'document', 'devgaon-school-record-room', null],
      ['school-absence-list', 'side:school:absence-list', 'Class absence list', 'E  COMPARE CLASS LIST', -328, -61, 'DEVGAON SCHOOL', 'The missing names match dates when families left Devgaon. The register records absence, not what happened afterwards.', 'school-absence-list', 'Class absence list', 'A class list confirms multiple absences on the dates in the old monsoon register. It does not explain where those people went.', 'document', 'school-class-list'],
      ['photo-site', 'side:photo:site', 'Mansion photograph location', 'E  COMPARE THE PHOTOGRAPH', -580, -380, 'ANCESTRAL MANSION', 'The doorway matches the photograph, but the shadow falls in the wrong direction for the visible lamp.', 'photo-location', 'Photograph location comparison', 'The mansion doorway matches the family photograph. The shadow angle does not match the lamp visible in the room.', 'clue', 'mansion-photo-location'],
      ['photo-exposure', 'side:photo:double-exposure', 'Second exposure plate', 'E  EXAMINE SECOND EXPOSURE', -604, -392, 'MANSION DARKROOM', 'A second image is faintly impressed beneath the paper. It shows the same doorway from inside.', 'photo-second-exposure', 'Second photographic exposure', 'The second exposure shows the mansion doorway from inside. No figure can be identified from the image.', 'photograph', 'mansion-darkroom', null],
      ['farmer-prints', 'side:farmer:prints', 'Footprints at field bund', 'E  EXAMINE FIELD PRINTS', -180, 430, 'RICE FIELDS', 'The prints cross the wet bund, but their spacing never changes even where the mud is soft.', 'field-prints', 'Unusual field footprints', 'The footprints cross the rice field bund with identical spacing through soft mud. No return prints are visible.', 'clue', 'gopal-rice-field'],
      ['farmer-night', 'side:farmer:night-field', 'Irrigation channel', 'E  LISTEN AT THE CHANNEL', -205, 462, 'RICE FIELDS', 'After sunset, a voice calls Gopal’s name from across the irrigation channel. The far bank is empty.', 'field-night-voice', 'Voice at the irrigation channel', 'A voice calls Gopal’s name from the far bank after sunset. The channel is empty when approached.', 'audio-log', 'field-edge-watchpoint', null, 'night'],
      ['radio-discover', 'side:radio:discover', 'Old tabletop radio', 'E  EXAMINE OLD RADIO', -590, -360, 'ANCESTRAL MANSION', 'The radio has no power. A grease-pencil mark circles a narrow frequency on the dial.', 'radio-discovery', 'The old radio', 'An old radio is marked with a narrow frequency and a date matching the school register.', 'clue', 'mansion-radio-room'],
      ['radio-battery', 'side:radio:battery', 'Dry-cell battery', 'E  PICK UP RADIO BATTERY', -600, -346, 'MANSION STORE ROOM', 'A dry-cell battery is sealed in wax paper and still holds enough charge to power the small radio.', 'radio-battery', 'Battery for the old radio', 'A preserved dry-cell battery fits the old tabletop radio.', 'evidence', 'mansion-radio-room', null],
      ['radio-tune', 'side:radio:tune', 'Radio tuning dial', 'E  TUNE THE RADIO', -565, -350, 'MANSION RADIO ROOM', 'The dial settles on the marked frequency. A recorded voice gives a bus route and says “leave the page blank.”', 'radio-transmission', 'Old radio transmission', 'The old radio carries a recorded voice repeating a bus route, a date and the phrase “leave the page blank.” The speaker is unidentified.', 'audio-log', 'radio-frequency-note'],
      ['mahadev-shrine', 'side:discovery:mahadev', 'Nandi and shrine court', 'E  EXAMINE SHRINE COURT', 720, -345, 'ANCIENT MAHADEV TEMPLE', 'A weathered Nandi faces the sanctum. Oil lamps and temple bells show that villagers continued to care for this place.', 'mahadev-shrine-note', 'Mahadev temple shrine court', 'The shrine court has a weathered Nandi statue, carved pillars, bells and oil lamps. The place reflects continuing devotion and should be treated with respect.', 'document', 'mahadev-shrine'],
      ['riverside-steps', 'side:discovery:riverside', 'Riverside flood steps', 'E  EXAMINE FLOOD MARKS', 220, -820, 'RIVERSIDE', 'Old flood marks are cut into the stone steps. Three dates are circled in the same hand as the school register.', 'riverside-flood-marks', 'Riverside flood marks', 'The river steps record several monsoon flood heights. Three dates match the school register.', 'clue', 'riverside-steps'],
      ['hill-overlook', 'side:discovery:hill', 'Hidden hill overlook', 'E  EXAMINE THE OVERLOOK', -930, 250, 'HILLS', 'From the overlook, the village centre, the rice fields and the temple ridge align along the old road network.', 'hill-overlook-note', 'View from the hidden hill', 'The old road, temple ridge and village centre can all be seen from the hidden hill path.', 'clue', 'hill-overlook'],
    ];
    const material = new THREE.MeshStandardMaterial({ color: 0x92734d, roughness: 0.86, metalness: 0.08, emissive: 0x20160b });
    for (const [key, eventId, label, prompt, x, z, speaker, text, clueId, clueTitle, clueDescription, clueType, locationId, itemPickup = null, phaseGate = null] of entries) {
      const group = new THREE.Group(); group.name = `Side discovery · ${key}`; group.position.set(x, this.world.sampleGroundHeight(x, z) + 0.48, z); group.userData.questKey = key; group.userData.locationId = locationId; group.userData.eventId = eventId; group.userData.discoveryOnly = eventId.startsWith('side:discovery:');
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.12, 8), material); pedestal.position.y = -0.34; group.add(pedestal);
      if (key === 'child-family') {
        const clothes = [0x6f7f59, 0x8b675f].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.96 }));
        const skin = new THREE.MeshStandardMaterial({ color: 0x956e55, roughness: 0.92 });
        for (let person = 0; person < 2; person += 1) {
          const figure = new THREE.Group(); figure.position.set(person === 0 ? -0.26 : 0.26, -0.25, 0.08); group.add(figure);
          const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.48, 3, 7), clothes[person]); body.position.y = 0.54; figure.add(body);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 7), skin); head.position.y = 1.02; figure.add(head);
        }
      } else if (key.includes('footprints')) {
        const printMaterial = new THREE.MeshStandardMaterial({ color: 0x3b3024, roughness: 1 });
        for (const [px, pz, rotation] of [[-0.12, -0.12, -0.2], [0.12, 0.12, 0.24]]) {
          const print = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), printMaterial); print.scale.set(0.55, 0.15, 1.35); print.position.set(px, -0.23, pz); print.rotation.y = rotation; group.add(print);
        }
      } else if (key.includes('parcel')) {
        const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.38), new THREE.MeshStandardMaterial({ color: 0x8d714e, roughness: 0.98 })); parcel.position.y = 0.03; group.add(parcel);
        const cord = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 5, 16), new THREE.MeshStandardMaterial({ color: 0xb69a72, roughness: 0.9 })); cord.position.y = 0.2; cord.rotation.x = Math.PI / 2; group.add(cord);
      } else if (key.includes('register') || key.includes('absence-list') || key.includes('photo') || key.includes('route') || key.includes('folklore') || key.includes('inscription') || key.includes('transmission') || key.includes('radio-battery')) {
        const paper = new THREE.Mesh(new THREE.BoxGeometry(key.includes('photo') ? 0.46 : 0.4, 0.025, key.includes('photo') ? 0.32 : 0.3), new THREE.MeshStandardMaterial({ color: key.includes('photo') ? 0xd0c6a7 : 0xc0b69a, roughness: 1 })); paper.position.y = -0.07; group.add(paper);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.012), new THREE.MeshStandardMaterial({ color: 0x4e4030, roughness: 1 })); edge.position.set(0, -0.04, 0.13); group.add(edge);
      } else {
        const prop = new THREE.Mesh(new THREE.BoxGeometry(key.includes('auto') ? 0.5 : 0.36, 0.42, 0.08), material); prop.position.y = 0.02; prop.rotation.y = key.includes('photo') ? 0.25 : 0; group.add(prop);
      }
      if (key === 'radio-discover') {
        const speakerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.25, 0.045), new THREE.MeshStandardMaterial({ color: 0x2e2720, roughness: 0.94 })); speakerMesh.position.set(-0.16, 0.02, 0.06); group.add(speakerMesh);
        for (const xDial of [0.08, 0.2]) { const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 8), new THREE.MeshStandardMaterial({ color: 0xb18a4f, metalness: 0.55, roughness: 0.5 })); dial.rotation.x = Math.PI / 2; dial.position.set(xDial, 0.04, 0.07); group.add(dial); }
      }
      if (key.includes('auto-')) {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.48), new THREE.MeshStandardMaterial({ color: 0x55735e, roughness: 0.82 })); body.position.set(0, 0.1, 0.14); group.add(body);
        for (const [wx, wz] of [[-0.28, -0.12], [0.28, -0.12], [0, 0.42]]) { const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 10), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 1 })); wheel.position.set(wx, -0.17, wz); group.add(wheel); }
      }
      if (key === 'mahadev-shrine') {
        const bullBody = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshStandardMaterial({ color: 0xb7b0a0, roughness: 0.98 })); bullBody.position.set(0, 0.18, 0.65); bullBody.scale.set(1.2, 0.78, 0.78); group.add(bullBody);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bullBody.material); head.position.set(0, 0.35, 0.15); group.add(head);
        for (const side of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.32, 7), bullBody.material); horn.position.set(side * 0.2, 0.63, 0.1); horn.rotation.z = side * -0.22; group.add(horn); }
        const lampMaterial = new THREE.MeshStandardMaterial({ color: 0x9b682e, emissive: 0x8d3b0d, emissiveIntensity: 0.55, metalness: 0.55, roughness: 0.35 });
        for (const side of [-1, 1]) { const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.12, 8), lampMaterial); lamp.position.set(side * 0.9, -0.12, 0.5); group.add(lamp); }
      }
      root.add(group);
      this.phase11Props.push(group);
      const nightOnly = phaseGate === 'night';
      this.interactions.register({
        id: `phase11-${key}`, type: 'inspectable', label, prompt, object: group,
        position: () => group.getWorldPosition(new THREE.Vector3()), range: 3.8,
        visible: () => group.visible && (nightOnly ? ['storm', 'night'].includes(this.chapter.phase) : true) && (eventId.startsWith('side:discovery:') ? !this.phase11DiscoveredLocationIds?.has(locationId) : this.phase11.canTrigger(eventId)),
        interact: () => {
              group.visible = false;
          return { speaker, text, sideQuestEvent: eventId.startsWith('side:discovery:') ? null : eventId, discoverLocationId: locationId, itemPickup, notebookEntries: [{ id: clueId, title: clueTitle, description: clueDescription, type: clueType, source: label }] };
        },
      });
      if (eventId.startsWith('side:discovery:')) {
        const record = this.interactions.records.get(`phase11-${key}`);
        if (record) { record.visible = () => group.visible && !this.phase11DiscoveredLocationIds?.has(locationId); record.interact = () => ({ speaker, text, discoverLocationId: locationId, notebookEntries: [{ id: clueId, title: clueTitle, description: clueDescription, type: clueType, source: label }] }); }
      }
    }
  }

  syncPhase11WorldState() {
    if (!this.phase11) return;
    const snapshot = this.phase11.snapshot();
    const discovered = new Set(snapshot.discoveredLocations.map((location) => location.id));
    const history = new Set(this.phase11.serialize().eventHistory);
    for (const group of this.phase11Props ?? []) {
      // Landmarks remain visible after discovery; one-shot evidence props stay collected across reloads.
      group.visible = group.userData.discoveryOnly || !history.has(group.userData.eventId);
      if (group.userData.discoveryOnly) group.visible = true;
    }
    const childQuest = snapshot.quests.find((quest) => quest.id === 'missing-child');
    if (this.phase11Child) this.phase11Child.visible = Boolean(childQuest && (childQuest.status === 'completed' || childQuest.objectiveIndex >= 3));
    this.phase11DiscoveredLocationIds = discovered;
  }

  replayEnding(endingId) {
    if (!this.phase11?.snapshot().completedEndings.includes(endingId)) return false;
    const cinematicId = this.phase11.endingCinematicId(endingId);
    if (!cinematicId) return false;
    // Replay is explicitly allowed even if the sequence was previously played.
    this.campaign?.playedCinematics?.delete(cinematicId);
    return this.startCinematic(cinematicId);
  }

  applyGameplayInteraction(value) {
    if (!value || typeof value !== 'object') return;
    if (value.itemPickup) {
      const result = this.inventory.add(value.itemPickup);
      if (result.ok) this.hud.showMessage(`ITEM COLLECTED · ${result.item.name}`);
      else if (result.reason !== 'unknown-item') this.hud.showMessage('You already have this item.');
    }
    for (const entry of value.notebookEntries ?? []) {
      const result = this.notebook.discover(entry);
      if (result.added) this.hud.showMessage(`NOTEBOOK UPDATED · ${entry.title}`);
    }
    if (value.economy) this.inventory.syncEconomy(value.economy);
    for (const entry of value.notebookEntries ?? []) {
      this.recordStoryEvent(`clue:${entry.id}`);
      this.processPhase11Event(`clue:${entry.id}`);
    }
    if (value.npcInteraction) this.processPhase11Event(`npc:${value.npcInteraction}`, { repeatable: true });
    if (value.sideQuestEvent) this.processPhase11Event(value.sideQuestEvent);
    if (value.discoverLocationId) this.discoverPhase11Location(value.discoverLocationId);
    if (value.storyEvent) {
      if (value.storyEvent === 'final:started') {
        if (!this.world.beginFinalEncounter()) {
          this.hud?.showMessage('The well is quiet for now. Return when the supernatural night has fully begun.');
        } else {
          this.recordStoryEvent(value.storyEvent);
          this.startCinematic('final-confrontation');
        }
      } else {
        this.recordStoryEvent(value.storyEvent);
        if (value.storyEvent === 'npc:meera' && this.campaign.has('clue:46-night-register')) this.startCinematic('meera-revelation');
        if (value.storyEvent === 'chapter:completed') {
          this.world?.setPhase('ending');
          this.visualHour = 5.8;
          this.lighting?.setTimeOfDay(5.8);
          this.scene?.background?.set(0xb28a73);
          if (this.scene?.fog?.isFogExp2) this.scene.fog.density = 0.008;
          this.startCinematic('ending');
        }
      }
    }
    if (value.itemPickup === 'oil-lantern') this.world.setPickupCollected('oil-lantern', true);
    if (value.itemPickup === 'sealed-letter') this.world.setPickupCollected('sealed-letter', true);
    this.syncMissionProgress(); this.refreshGameplayUI(); this.saveGame({ silent: true });
  }

  syncMissionProgress() {
    if (!this.missions || !this.chapter) return;
    const before = new Map(this.missions.mission.objectives.map((item) => [item.id, item.complete]));
    const snapshot = this.missions.syncFromChapter(this.chapter);
    for (const objective of snapshot.mission.objectives) if (objective.complete && !before.get(objective.id)) this.hud?.showMessage(`OBJECTIVE COMPLETE · ${objective.title}`);
    const reward = this.missions.claimCompletionReward();
    if (reward && !this.chapterProgressRecorded && this.selectedCharacterId) {
      this.saveManager.recordChapterComplete(this.selectedCharacterId, this.activeSaveSlotId);
      this.chapterProgressRecorded = true;
      this.hud?.showMessage(reward.label);
    }
    this.refreshGameplayUI();
  }

  refreshGameplayUI() {
    if (!this.hud) return;
    this.hud.updateInventory(this.inventory.list()); this.hud.updateNotebook(this.notebook.list()); this.hud.updateMissions(this.campaign?.snapshot?.() ?? this.missions.snapshot()); this.hud.updateSideQuests(this.phase11?.snapshot?.() ?? null);
  }

  setGameplayPanelOpen(open) {
    this.overlayPaused = Boolean(open);
    if (this.overlayPaused) { this.input.clear(); if (document.pointerLockElement === this.canvas) document.exitPointerLock(); }
  }

  useInventoryItem(itemId) {
    const result = this.inventory.use(itemId, { world: this.world });
    this.hud?.showMessage(result.message);
    this.refreshGameplayUI(); this.saveGame({ silent: true });
    return result;
  }

  restoreSavedPlayerTransform(savedPlayer) {
    const transform = resolveSavedPlayerTransform(savedPlayer, (x, z) => this.world.sampleGroundHeight(x, z));
    if (!transform) return false;
    this.world.player.position.set(transform.x, transform.y, transform.z);
    this.world.player.rotation.y = transform.rotationY;
    this.playerController.velocity.x = 0; this.playerController.velocity.y = 0; this.playerController.velocity.z = 0;
    this.playerController.verticalVelocity = 0;
    return true;
  }

  saveGame({ silent = false } = {}) {
    if (!this.selectedCharacterId || !this.world || !this.playerController) return false;
    const position = this.world.player.position;
    const gameplayState = {
      version: 1, inventory: this.inventory.snapshot(), notebook: this.notebook.snapshot(), missions: this.missions.snapshot(),
      chapter: this.chapter.snapshot(), campaign: this.campaign.snapshot ? this.campaign.serialize() : null, phase11: this.phase11.snapshot ? this.phase11.serialize() : null, vitals: this.playerVitals.snapshot(), monster: this.world.snapshotMonsterState(), player: { x: position.x, y: position.y, z: position.z, rotationY: this.world.player.rotation.y },
    };
    const villageSaved = this.saveManager.saveVillageState(this.world.population.serialize(), this.activeSaveSlotId);
    const gameplaySaved = this.saveManager.saveGameplayState(gameplayState, this.activeSaveSlotId);
    const ok = villageSaved && gameplaySaved;
    if (!silent) { this.hud?.setSaveStatus(ok ? 'Game saved to this character slot.' : 'Save failed. Browser storage may be unavailable.', ok); this.hud?.showMessage(ok ? 'GAME SAVED' : 'SAVE FAILED'); }
    return ok;
  }

  loadGame() {
    const villageState = this.saveManager.getVillageState(this.activeSaveSlotId);
    const gameplayState = this.saveManager.getGameplayState(this.activeSaveSlotId);
    if (!gameplayState) { this.hud?.setSaveStatus('No gameplay save found in this slot.', false); this.hud?.showMessage('NO SAVE FOUND'); return false; }
    if (villageState) this.world.population.restore(villageState);
    const inventoryOk = this.inventory.restore(gameplayState.inventory);
    this.inventory.syncEconomy(this.world.population.snapshot());
    const notebookOk = this.notebook.restore(gameplayState.notebook);
    const missionOk = this.missions.restore(gameplayState.missions);
    const chapterOk = this.chapter.restore(gameplayState.chapter);
    const campaignOk = !gameplayState.campaign || this.campaign.restore(gameplayState.campaign); this.world.campaign = this.campaign;
    const phase11Ok = gameplayState.phase11 ? this.phase11.restore(gameplayState.phase11) : true;
    if (!gameplayState.phase11 || !phase11Ok) this.phase11 = new Phase11Director();
    this.world.phase11Director = this.phase11;
    this.syncPhase11WorldState();
    const vitalsOk = gameplayState.vitals ? this.playerVitals.restore(gameplayState.vitals) : true;
    const monsterOk = gameplayState.monster ? this.world.restoreMonsterState(gameplayState.monster) : true;
    const playerRestored = this.restoreSavedPlayerTransform(gameplayState.player);
    this.world.setPickupCollected('oil-lantern', this.inventory.has('oil-lantern'));
    this.world.setPickupCollected('sealed-letter', this.notebook.has('sealed-letter'));
    this.world.playerHidden = false; this.world.activeHideSpot = null; this.world.player.visible = true; this.chapter.setHidden(false);
    this.world.setPlayerLanternEnabled(this.inventory.lanternEnabled, this.world.player);
    this.chapterProgressRecorded = Boolean(this.chapter.completed);
    this.hud?.updateEconomy(this.world.population.snapshot()); this.hud?.updateVitals(this.playerVitals.snapshot()); this.syncMissionProgress(); this.refreshGameplayUI();
    const ok = inventoryOk && notebookOk && missionOk && chapterOk && campaignOk && phase11Ok && vitalsOk && monsterOk;
    this.hud?.setSaveStatus(ok && playerRestored ? 'Game progress and player position restored from this character slot.' : 'Some save sections or the saved player position were missing or invalid; valid sections were restored.', ok && playerRestored);
    this.hud?.showMessage(ok && playerRestored ? 'GAME LOADED' : 'SAVE PARTIALLY RESTORED');
    return ok && playerRestored;
  }

  toggleDebug(force) {
    this.debugVisible = force === undefined ? !this.debugVisible : Boolean(force);
    this.hud?.toggleDebug(this.debugVisible); this.settings.set('showDebug', this.debugVisible);
  }
  togglePause(force) {
    if (this.overlayPaused) { this.overlayPaused = false; this.hud?.toggleGameplayPanel(null); }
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
    this.loop?.dispose(); this.input.dispose(); await this.audio.dispose(); this.cinematics?.dispose(); this.selection?.dispose(); this.abilitySystem?.dispose(); this.activeCharacterModel?.dispose?.(); this.world?.dispose(); this.pipeline?.dispose(); this.environmentProbe?.dispose(); this.materials?.dispose(); this.diagnostics.dispose(this.renderer); this.assets.clear(); this.hud?.dispose();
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
