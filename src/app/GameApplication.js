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
import { InventorySystem } from '../gameplay/InventorySystem.js';
import { InvestigationNotebook } from '../gameplay/InvestigationNotebook.js';
import { MissionSystem } from '../gameplay/MissionSystem.js';
import { resolveSavedPlayerTransform } from '../gameplay/PlayerSaveTransform.js';
import { PlayerVitals } from '../gameplay/PlayerVitals.js';
import { MainCampaignDirector } from '../story/MainCampaignDirector.js';
import { CinematicDirector } from '../story/CinematicDirector.js';

export class GameApplication {
  constructor({ canvas, uiRoot, logger }) {
    this.canvas = canvas; this.uiRoot = uiRoot; this.logger = logger;
    this.events = new EventBus(); this.state = new GameState(this.events); this.sceneFlow = new SceneFlow(this.events);
    this.settings = new SettingsManager(); this.diagnostics = new Diagnostics(); this.qualityProfile = resolveQualityProfile(this.settings.get('quality'));
    this.pipeline = null; this.environmentProbe = null; this.materials = null;
    this.input = new InputRouter(window); this.assets = new AssetManager({ logger }); this.characterLoader = new CharacterModelLoader({ assetManager: this.assets, logger }); this.audio = new AudioManager(this.settings, logger);
    this.saveManager = new CharacterSaveManager(); this.inventory = new InventorySystem(); this.notebook = new InvestigationNotebook(); this.missions = new MissionSystem(); this.playerVitals = new PlayerVitals(); this.activeSaveSlotId = this.saveManager.activeSlotId; this.autosaveElapsed = 0; this.overlayPaused = false; this.selection = null; this.abilitySystem = null; this.selectedCharacterId = null; this.activeProceduralAnimator = null; this.chapterProgressRecorded = false;
    this.renderer = null; this.scene = null; this.camera = null; this.cameraDirector = null; this.world = null; this.lighting = null; this.hud = null; this.loop = null;
    this.playerController = null; this.interactions = null; this.collisionWorld = null; this.chapter = new VillageChapterDirector(); this.campaign = new MainCampaignDirector(); this.cinematics = null; this.lastCampaignRegion = null; this.horrorEventCount = 0; this.visualHour = 14.8;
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
    this.world = await new VillageSliceWorld(this.scene, this.logger, this.interactions, this.collisionWorld, { quality: this.qualityProfile, materials: this.materials, chapter: this.chapter, campaign: this.campaign }).build();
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
    this.loop.start();
    this.logger.info('bootstrap', 'Runtime started.', { assetCatalogEntries: manifest.count, renderer: this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'unknown', interactables: this.interactions.diagnostics().registered });
    this.hud.toggleDebug(this.settings.get('showDebug'));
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
    if (this.state.is('menu')) { this.selection?.update(delta); return; }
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
      const snapshot = this.diagnostics.snapshot(this.renderer, { ...this.world.stats, quality: this.qualityProfile.name, postFX: this.pipeline?.diagnostics().passes.join(', ') || 'Off', shadows: this.renderer.shadowMap.enabled ? 'On' : 'Off', lightning: this.lighting.snapshot().lightningActive ? 'Flash' : '—', chapter: this.chapter.phase, monster: encounter?.monster?.state ?? 'dormant' });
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
      if (savedGameplay.monster) this.world.restoreMonsterState(savedGameplay.monster);
    } else { this.inventory = new InventorySystem(); this.notebook = new InvestigationNotebook(); this.missions = new MissionSystem(); this.playerVitals = new PlayerVitals(); this.campaign = new MainCampaignDirector(); }
    this.world.campaign = this.campaign;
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
    return this.cinematics.start(id, { characterId: this.selectedCharacterId ?? 'CHAR-CARRY', language: this.world?.population.language ?? 'hi', ...options });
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
      const ending = this.chapter.completed ? 'At the bus stop, the photograph turns in your hand. Your own handwriting waits on the back: “I came back to close it. If you are reading this, I failed.” The destination board changes to YOUR HOME. The morning arrives, but the village has not explained what the rain remembers.' : 'The rain falls quiet. Devgaon remains behind you, its last secret still unanswered.';
      this.hud?.showEnding(ending);
    }
    this.hud?.showMessage(skipped ? 'CINEMATIC SKIPPED' : `CINEMATIC COMPLETE · ${id.replaceAll('-', ' ').toUpperCase()}`);
    this.saveGame({ silent: true });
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
    for (const entry of value.notebookEntries ?? []) this.recordStoryEvent(`clue:${entry.id}`);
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
    this.hud.updateInventory(this.inventory.list()); this.hud.updateNotebook(this.notebook.list()); this.hud.updateMissions(this.campaign?.snapshot?.() ?? this.missions.snapshot());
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
      chapter: this.chapter.snapshot(), campaign: this.campaign.snapshot ? this.campaign.serialize() : null, vitals: this.playerVitals.snapshot(), monster: this.world.snapshotMonsterState(), player: { x: position.x, y: position.y, z: position.z, rotationY: this.world.player.rotation.y },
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
    const vitalsOk = gameplayState.vitals ? this.playerVitals.restore(gameplayState.vitals) : true;
    const monsterOk = gameplayState.monster ? this.world.restoreMonsterState(gameplayState.monster) : true;
    const playerRestored = this.restoreSavedPlayerTransform(gameplayState.player);
    this.world.setPickupCollected('oil-lantern', this.inventory.has('oil-lantern'));
    this.world.setPickupCollected('sealed-letter', this.notebook.has('sealed-letter'));
    this.world.playerHidden = false; this.world.activeHideSpot = null; this.world.player.visible = true; this.chapter.setHidden(false);
    this.world.setPlayerLanternEnabled(this.inventory.lanternEnabled, this.world.player);
    this.chapterProgressRecorded = Boolean(this.chapter.completed);
    this.hud?.updateEconomy(this.world.population.snapshot()); this.hud?.updateVitals(this.playerVitals.snapshot()); this.syncMissionProgress(); this.refreshGameplayUI();
    const ok = inventoryOk && notebookOk && missionOk && chapterOk && campaignOk && vitalsOk && monsterOk;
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
