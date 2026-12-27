import { DEVGAON_WORLD } from '../world/DevgaonWorldMap.js';

export class HUDController {
  constructor(root, { audioManager, settings, onReset, onToggleDebug, onPause, onAudioUnlocked, onSaveGame, onLoadGame, onPanelToggle, onUseItem, onSkipCinematic, onReplayEnding, onGraphicsSettings, onAccessibilityChange, onToggleFullscreen } = {}) {
    this.root = root; this.audioManager = audioManager; this.settings = settings;
    this.onReset = onReset; this.onToggleDebug = onToggleDebug; this.onPause = onPause; this.onAudioUnlocked = onAudioUnlocked;
    this.onSaveGame = onSaveGame; this.onLoadGame = onLoadGame; this.onPanelToggle = onPanelToggle; this.onUseItem = onUseItem; this.onSkipCinematic = onSkipCinematic; this.onReplayEnding = onReplayEnding; this.onGraphicsSettings = onGraphicsSettings; this.onAccessibilityChange = onAccessibilityChange; this.onToggleFullscreen = onToggleFullscreen;
    this.metricsNode = null; this.debugNode = null; this.pauseNode = null; this.promptNode = null; this.toastNode = null; this.toastTimer = null;
    this.mapVisible = false; this.activeGameplayPanel = null; this.inventorySnapshot = []; this.notebookSnapshot = []; this.missionSnapshot = null; this.sideQuestSnapshot = null; this.mount();
  }
  mount() {
    const regionRows = DEVGAON_WORLD.regions.map((region) => `<li><b>${region.number.toString().padStart(2, '0')}</b><span>${region.name}</span></li>`).join('');
    this.root.innerHTML = `
      <header class="hud-header"><div class="brand-lockup"><span class="brand-mark">T</span><div><strong>THE LAST MONSOON</strong><small>DEVELOPMENT BUILD <i></i></small></div></div><div class="header-actions"><span class="status-chip"><b></b> DEVGAON · VILLAGE CHAPTER</span><span class="currency-chip" data-currency>₹100</span><button class="inventory-chip" data-action="open-inventory" data-inventory title="Open inventory (I)">BAG · 0</button><button class="utility-button" data-action="open-notebook" title="Investigation notebook (J)">NOTEBOOK</button><button class="utility-button" data-action="open-missions" title="Mission objectives (Tab)">OBJECTIVES</button><button class="utility-button" data-action="open-side-quests" title="Discovered side stories">SIDE STORIES</button><button class="icon-button" data-action="debug" title="Toggle diagnostics (F3)" aria-label="Toggle diagnostics">⌘</button><button class="icon-button" data-action="pause" title="Pause (Escape)" aria-label="Pause">Ⅱ</button></div></header>
      <aside class="scene-card"><span class="eyebrow">CURRENT SCENE</span><strong>DEVGAON · ONE LAST EVENING</strong><p>A quiet village at the edge of the monsoon</p><div class="scene-rule"></div><span class="scene-note">Talk to the stall owners. Follow the road when the light begins to fade.</span></aside>
      <aside class="chapter-objective"><span class="eyebrow" data-phase>DAYTIME · DEVGAON</span><strong data-objective>Visit the tea stall and samosa cart. Ask about the old well.</strong></aside><aside class="vitals-panel" data-vitals><div><span class="eyebrow">VITALITY</span><strong data-health-value>100 / 100</strong></div><div class="health-track"><i data-health-fill></i></div></aside><aside class="threat-indicator" data-threat hidden aria-live="polite"><span class="eyebrow">PRESENCE</span><strong data-threat-state>SOMETHING IS NEARBY</strong></aside>
      <section class="cinematic-overlay" data-cinematic hidden aria-live="polite"><div class="cinematic-letterbox top"></div><div class="cinematic-letterbox bottom"></div><div class="cinematic-caption"><span class="eyebrow" data-cinematic-speaker></span><p data-cinematic-hindi></p><small data-cinematic-english></small><h1 data-cinematic-title hidden></h1></div><button class="cinematic-skip" type="button" data-action="skip-cinematic">SKIP  ››</button></section><section class="phase-banner" data-phase-banner hidden></section><section class="dialogue-panel" data-dialogue hidden><span class="eyebrow" data-speaker></span><p data-dialogue-text></p></section><section class="ending-panel" data-ending hidden><span class="eyebrow">THE LAST MONSOON</span><h1>THE ROAD REMEMBERS</h1><p data-ending-text></p><div class="ending-credits"><span>A DEVGAON STORY</span><strong>THE LAST MONSOON</strong><small>THANK YOU FOR PLAYING</small></div><div class="ending-replays" data-ending-replays></div><small>CHAPTER ONE · END</small></section>
      <section class="crosshair" aria-hidden="true"><span></span><span></span></section><section class="ability-indicator" data-ability-indicator><div class="ability-indicator-copy"><small>SELECTED ABILITY · Q</small><strong data-ability-title>ABILITY READY</strong><span data-ability-detail>PRESS Q TO ACTIVATE</span></div><div class="ability-progress"><i data-ability-progress></i></div><kbd>Q</kbd></section>
      <section class="interaction-prompt" data-interaction hidden aria-live="polite"></section><section class="interaction-toast" data-toast hidden aria-live="polite"></section>
      <footer class="hud-footer"><div class="control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span><i></i><kbd>SHIFT</kbd><span>RUN</span><kbd>ALT</kbd><span>SPRINT</span><i></i><kbd>C</kbd><span>CROUCH</span><kbd>SPACE</kbd><span>JUMP</span><i></i><kbd>E</kbd><span>INTERACT</span><i></i><kbd>Q</kbd><span>ABILITY</span><i></i><kbd>M</kbd><span>MAP</span><i></i><kbd>L</kbd><span>LANGUAGE</span></div><div class="footer-right"><span class="audio-state">AUDIO LOCKED</span><button class="text-button" data-action="audio">ENABLE AUDIO</button><button class="text-button" data-action="reset">RESET POSITION</button></div></footer>
      <section class="gameplay-panel" data-gameplay-panel hidden><div class="gameplay-card"><header><div><span class="eyebrow" data-gameplay-kicker>DEVGAON</span><h2 data-gameplay-title>INVENTORY</h2></div><button data-action="close-gameplay-panel" aria-label="Close panel">×</button></header><div class="gameplay-content" data-gameplay-content></div><footer><kbd>I</kbd> INVENTORY <kbd>J</kbd> NOTEBOOK <kbd>TAB</kbd> OBJECTIVES</footer></div></section><section class="debug-panel" hidden><div class="panel-heading"><span>RUNTIME TELEMETRY</span><button data-action="debug-close" aria-label="Close diagnostics">×</button></div><div class="metrics-grid" data-metrics></div><div class="asset-diagnostics" data-assets>Asset catalog: checking…</div><div class="log-diagnostics" data-log>Runtime log: no errors reported.</div></section>
      <section class="world-map-panel" data-world-map hidden><div class="world-map-card"><div class="world-map-heading"><span class="eyebrow">DEVGAON · WORLD ATLAS</span><button data-action="map-close" aria-label="Close map">×</button></div><div class="world-map-content"><canvas data-world-map-canvas width="560" height="560" aria-label="Top down map of Devgaon and its ten regions"></canvas><aside><strong data-map-current>MAIN VILLAGE CENTRE</strong><small>2.5 KM × 2.5 KM WORLD REGION</small><ol>${regionRows}</ol><p>Routes connect the ten regions. Terrain and regional props stream around your position.</p></aside></div><footer><kbd>M</kbd> CLOSE MAP <span>YOUR POSITION IS THE CRIMSON MARKER</span></footer></div></section>
      <section class="pause-panel" hidden><div class="pause-card"><span class="eyebrow">SYSTEM PAUSED</span><h1>Take a breath.</h1><p>The village is paused. No progress is lost.</p><button class="primary-button" data-action="resume">RESUME</button><div class="save-actions"><button data-action="save-game">SAVE GAME</button><button data-action="load-game">LOAD SAVE</button></div><p class="save-status" data-save-status>Progress is autosaved periodically.</p><div class="settings-section"><span class="eyebrow">AUDIO MIXER</span><label class="setting-line">MASTER VOLUME <input data-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('masterVolume')}"></label><label class="setting-line">MUSIC <input data-music-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('musicVolume')}"></label><label class="setting-line">AMBIENCE <input data-ambience-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('ambienceVolume')}"></label><label class="setting-line">SOUND EFFECTS <input data-sfx-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('sfxVolume')}"></label><label class="setting-line">DIALOGUE <input data-dialogue-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('dialogueVolume')}"></label></div><div class="settings-section"><span class="eyebrow">DISPLAY & PERFORMANCE</span><label class="setting-line">GRAPHICS QUALITY <select data-quality><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option><option value="ultra">ULTRA</option></select><small>Applies immediately. High/Ultra may be demanding on older GPUs.</small></label><label class="setting-line">RENDER SCALE <select data-render-scale><option value="0.75">75%</option><option value="0.9">90%</option><option value="1">100%</option><option value="1.1">110%</option><option value="1.15">115%</option></select></label><label class="setting-line">FRAME RATE LIMIT <select data-fps-limit><option value="30">30 FPS</option><option value="60">60 FPS</option><option value="120">120 FPS</option><option value="0">UNLIMITED</option></select></label><button class="settings-action" type="button" data-action="fullscreen">TOGGLE FULLSCREEN</button></div><div class="settings-section"><span class="eyebrow">CAMERA & ACCESSIBILITY</span><label class="setting-line">CAMERA DISTANCE <input data-distance type="range" min="3.5" max="13" step="0.25" value="${this.settings.get('cameraDistance')}"></label><label class="setting-line">MOUSE SENSITIVITY <input data-sensitivity type="range" min="0.0005" max="0.006" step="0.0001" value="${this.settings.get('mouseSensitivity')}"></label><label class="setting-line setting-check">SUBTITLES <input data-subtitles type="checkbox" ${this.settings.get('subtitlesEnabled') ? 'checked' : ''}></label><label class="setting-line">SUBTITLE SIZE <select data-subtitle-size><option value="small">SMALL</option><option value="medium">MEDIUM</option><option value="large">LARGE</option></select></label><label class="setting-line setting-check">SUBTITLE BACKGROUND <input data-subtitle-background type="checkbox" ${this.settings.get('subtitleBackground') ? 'checked' : ''}></label><label class="setting-line">IMPACT CAMERA SHAKE <input data-screen-shake type="range" min="0" max="1" step="0.05" value="${this.settings.get('screenShake')}"></label></div></div></section>`;
    this.currencyNode = this.root.querySelector('[data-currency]'); this.inventoryNode = this.root.querySelector('[data-inventory]'); this.metricsNode = this.root.querySelector('[data-metrics]'); this.debugNode = this.root.querySelector('.debug-panel'); this.pauseNode = this.root.querySelector('.pause-panel');
    this.assetNode = this.root.querySelector('[data-assets]'); this.logNode = this.root.querySelector('[data-log]');
    this.promptNode = this.root.querySelector('[data-interaction]'); this.toastNode = this.root.querySelector('[data-toast]');
    this.gameplayPanel = this.root.querySelector('[data-gameplay-panel]'); this.gameplayTitle = this.root.querySelector('[data-gameplay-title]'); this.gameplayKicker = this.root.querySelector('[data-gameplay-kicker]'); this.gameplayContent = this.root.querySelector('[data-gameplay-content]'); this.saveStatus = this.root.querySelector('[data-save-status]');
    this.mapPanel = this.root.querySelector('[data-world-map]'); this.mapCanvas = this.root.querySelector('[data-world-map-canvas]'); this.mapCurrent = this.root.querySelector('[data-map-current]');
    this.vitalsPanel = this.root.querySelector('[data-vitals]'); this.healthValue = this.root.querySelector('[data-health-value]'); this.healthFill = this.root.querySelector('[data-health-fill]');
    this.threatPanel = this.root.querySelector('[data-threat]'); this.threatState = this.root.querySelector('[data-threat-state]');
    this.abilityIndicator = this.root.querySelector('[data-ability-indicator]'); this.abilityTitle = this.root.querySelector('[data-ability-title]'); this.abilityDetail = this.root.querySelector('[data-ability-detail]'); this.abilityProgress = this.root.querySelector('[data-ability-progress]');
    this.phaseNode = this.root.querySelector('[data-phase]'); this.objectiveNode = this.root.querySelector('[data-objective]'); this.bannerNode = this.root.querySelector('[data-phase-banner]'); this.dialogueNode = this.root.querySelector('[data-dialogue]'); this.speakerNode = this.root.querySelector('[data-speaker]'); this.dialogueTextNode = this.root.querySelector('[data-dialogue-text]'); this.endingNode = this.root.querySelector('[data-ending]'); this.endingTextNode = this.root.querySelector('[data-ending-text]'); this.endingTitleNode = this.root.querySelector('[data-ending] h1'); this.endingReplaysNode = this.root.querySelector('[data-ending-replays]');
    this.cinematicNode = this.root.querySelector('[data-cinematic]'); this.cinematicSpeaker = this.root.querySelector('[data-cinematic-speaker]'); this.cinematicHindi = this.root.querySelector('[data-cinematic-hindi]'); this.cinematicEnglish = this.root.querySelector('[data-cinematic-english]'); this.cinematicTitle = this.root.querySelector('[data-cinematic-title]');
    this.root.addEventListener('click', (event) => {
      const action = event.target.closest('[data-action]')?.dataset.action; if (!action) return;
      const itemId = event.target.closest('[data-item-id]')?.dataset.itemId;
      if (action === 'debug' || action === 'debug-close') this.onToggleDebug?.();
      if (action === 'skip-cinematic') this.onSkipCinematic?.();
      if (action === 'map-close') this.toggleWorldMap(false);
      if (action === 'pause') this.onPause?.(); if (action === 'resume') this.onPause?.(false);
      if (action === 'reset') this.onReset?.(); if (action === 'audio') this.enableAudio();
      if (action === 'open-inventory') this.toggleGameplayPanel('inventory');
      if (action === 'open-notebook') this.toggleGameplayPanel('notebook');
      if (action === 'open-missions') this.toggleGameplayPanel('missions');
      if (action === 'open-side-quests') this.toggleGameplayPanel('side-quests');
      if (action === 'replay-ending') this.onReplayEnding?.(event.target.closest('[data-ending-id]')?.dataset.endingId);
      if (action === 'close-gameplay-panel') this.toggleGameplayPanel(null);
      if (action === 'use-item' && itemId) this.onUseItem?.(itemId);
      if (action === 'fullscreen') this.onToggleFullscreen?.();
      if (action === 'save-game') this.onSaveGame?.();
      if (action === 'load-game') this.onLoadGame?.();
    });
    this.root.querySelector('[data-volume]').addEventListener('input', (event) => this.audioManager?.setMasterVolume(Number(event.target.value)));
    for (const [attribute, bus] of [['music', 'music'], ['ambience', 'ambience'], ['sfx', 'sfx'], ['dialogue', 'dialogue']]) {
      this.root.querySelector(`[data-${attribute}-volume]`).addEventListener('input', (event) => this.audioManager?.setBusVolume(bus, Number(event.target.value)));
    }
    this.root.querySelector('[data-distance]').addEventListener('input', (event) => this.settings.set('cameraDistance', Number(event.target.value)));
    this.root.querySelector('[data-sensitivity]').addEventListener('input', (event) => this.settings.set('mouseSensitivity', Number(event.target.value)));
    const qualitySelect = this.root.querySelector('[data-quality]'); qualitySelect.value = this.settings.get('quality');
    qualitySelect.addEventListener('change', (event) => { this.settings.set('quality', event.target.value); this.onGraphicsSettings?.('quality', event.target.value); });
    const renderScale = this.root.querySelector('[data-render-scale]'); renderScale.value = String(this.settings.get('renderScale'));
    renderScale.addEventListener('change', (event) => { const value = Number(event.target.value); this.settings.set('renderScale', value); this.onGraphicsSettings?.('renderScale', value); });
    const fpsLimit = this.root.querySelector('[data-fps-limit]'); fpsLimit.value = String(this.settings.get('fpsLimit'));
    fpsLimit.addEventListener('change', (event) => { const value = Number(event.target.value); this.settings.set('fpsLimit', value); this.onGraphicsSettings?.('fpsLimit', value); });
    const subtitleSize = this.root.querySelector('[data-subtitle-size]'); subtitleSize.value = this.settings.get('subtitleSize');
    subtitleSize.addEventListener('change', (event) => { this.settings.set('subtitleSize', event.target.value); this.onAccessibilityChange?.(); });
    this.root.querySelector('[data-subtitles]').addEventListener('change', (event) => { this.settings.set('subtitlesEnabled', event.target.checked); this.onAccessibilityChange?.(); });
    this.root.querySelector('[data-subtitle-background]').addEventListener('change', (event) => { this.settings.set('subtitleBackground', event.target.checked); this.onAccessibilityChange?.(); });
    this.root.querySelector('[data-screen-shake]').addEventListener('input', (event) => this.settings.set('screenShake', Number(event.target.value)));
  }
  async enableAudio() {
    await this.audioManager?.unlock(); this.audioManager?.playUiTone(520, 0.11);
    this.root.querySelector('.audio-state').textContent = this.audioManager?.context ? 'AUDIO ENABLED' : 'AUDIO UNAVAILABLE';
    this.root.querySelector('[data-action="audio"]').textContent = 'AUDIO READY';
    await Promise.resolve(this.onAudioUnlocked?.());
  }
  updateEconomy(snapshot) { if (!snapshot) return; if (this.currencyNode) this.currencyNode.textContent = `₹${Number(snapshot.rupees ?? 0).toLocaleString('en-IN')}`; }
  updateInventory(items) { this.inventorySnapshot = Array.isArray(items) ? items : []; const count = this.inventorySnapshot.reduce((total, item) => total + Number(item.quantity || 0), 0); if (this.inventoryNode) { this.inventoryNode.textContent = `BAG · ${count}`; this.inventoryNode.title = this.inventorySnapshot.length ? this.inventorySnapshot.map((item) => `${item.name} × ${item.quantity}`).join(', ') : 'Player inventory is empty'; } this.renderGameplayPanel(); }
  updateNotebook(entries) { this.notebookSnapshot = Array.isArray(entries) ? entries : []; this.renderGameplayPanel(); }
  updateMissions(snapshot) { this.missionSnapshot = snapshot ?? null; this.renderGameplayPanel(); }
  updateSideQuests(snapshot) { this.sideQuestSnapshot = snapshot ?? null; this.renderGameplayPanel(); if (this.mapVisible && this.lastWorldSnapshot) this.updateWorldMap(this.lastWorldSnapshot); }
  toggleGameplayPanel(name) {
    const next = this.activeGameplayPanel === name ? null : name;
    this.activeGameplayPanel = next;
    if (this.gameplayPanel) this.gameplayPanel.hidden = !next;
    this.onPanelToggle?.(next);
    this.renderGameplayPanel();
    return next;
  }
  renderGameplayPanel() {
    if (!this.gameplayContent || !this.activeGameplayPanel) return;
    const panel = this.activeGameplayPanel;
    const titles = { inventory: ['PLAYER ITEMS', 'INVENTORY'], notebook: ['INVESTIGATION', 'CASE NOTEBOOK'], missions: ['CURRENT CHAPTER', 'OBJECTIVES'], 'side-quests': ['OPTIONAL DEVGAON STORIES', 'SIDE QUESTS'] };
    this.gameplayKicker.textContent = titles[panel][0]; this.gameplayTitle.textContent = titles[panel][1];
    const content = document.createDocumentFragment();
    const line = (className, text) => { const node = document.createElement('p'); node.className = className; node.textContent = text; return node; };
    if (panel === 'inventory') {
      if (!this.inventorySnapshot.length) content.append(line('panel-empty', 'Your bag is empty. Explore the village and pick up useful objects.'));
      for (const item of this.inventorySnapshot) {
        const card = document.createElement('article'); card.className = 'gameplay-entry';
        const heading = document.createElement('div'); heading.className = 'gameplay-entry-heading';
        const name = document.createElement('strong'); name.textContent = item.name;
        const quantity = document.createElement('span'); quantity.textContent = `× ${item.quantity}`;
        heading.append(name, quantity); card.append(heading); card.append(line('gameplay-entry-copy', item.description));
        if (item.usable) { const use = document.createElement('button'); use.className = 'item-use-button'; use.dataset.action = 'use-item'; use.dataset.itemId = item.id; use.textContent = 'USE ITEM'; card.append(use); }
        content.append(card);
      }
    } else if (panel === 'notebook') {
      if (!this.notebookSnapshot.length) content.append(line('panel-empty', 'No evidence collected yet. Read the letters, examine photographs and investigate unusual objects.'));
      for (const entry of this.notebookSnapshot) {
        const card = document.createElement('article'); card.className = 'gameplay-entry notebook-entry';
        const heading = document.createElement('div'); heading.className = 'gameplay-entry-heading';
        const name = document.createElement('strong'); name.textContent = entry.title;
        const type = document.createElement('span'); type.textContent = String(entry.type ?? 'clue').toUpperCase();
        heading.append(name, type); card.append(heading); if (entry.image) { const image = document.createElement('img'); image.className = 'notebook-image'; image.src = entry.image; image.alt = entry.title; card.append(image); } card.append(line('gameplay-entry-copy', entry.description)); card.append(line('gameplay-entry-source', `SOURCE · ${entry.source ?? 'DEVGAON'}`));
        content.append(card);
      }
    } else if (panel === 'missions') {
      const mission = this.missionSnapshot?.mission;
      if (!mission) content.append(line('panel-empty', 'No active mission.'));
      else {
        if (Number.isFinite(this.missionSnapshot?.completedCount)) content.append(line('campaign-progress', `MAIN CAMPAIGN · ${this.missionSnapshot.completedCount} / ${this.missionSnapshot.totalCount} MISSIONS COMPLETE`));
        content.append(line('mission-kicker', `MISSION ${String(mission.number ?? this.missionSnapshot?.activeMissionIndex + 1 ?? 1).padStart(2, '0')} · ${mission.title.toUpperCase()}`));
        content.append(line('mission-description', mission.description));
        for (const objective of mission.objectives) {
          const row = document.createElement('div'); row.className = `mission-objective${objective.complete ? ' complete' : ''}${objective.required ? '' : ' optional'}`;
          const marker = document.createElement('span'); marker.textContent = objective.complete ? '✓' : objective.required ? '○' : '◇';
          const text = document.createElement('span'); text.textContent = objective.title;
          row.append(marker, text); content.append(row);
        }
        if (mission.complete) content.append(line('mission-complete', mission.rewardClaimed ? 'CHAPTER OBJECTIVES COMPLETE · REWARD RECORDED' : 'CHAPTER OBJECTIVES COMPLETE'));
      }
    } else if (panel === 'side-quests') {
      const quests = (this.sideQuestSnapshot?.quests ?? []).filter((quest) => quest.status !== 'undiscovered');
      if (!quests.length) content.append(line('panel-empty', 'No side stories discovered yet. Talk to villagers and explore unusual places to uncover optional stories.'));
      content.append(line('campaign-progress', `SIDE STORIES · ${this.sideQuestSnapshot?.completedCount ?? 0} / 8 COMPLETE`));
      for (const quest of quests) {
        const card = document.createElement('article'); card.className = 'gameplay-entry';
        const heading = document.createElement('div'); heading.className = 'gameplay-entry-heading';
        const name = document.createElement('strong'); name.textContent = quest.title;
        const status = document.createElement('span'); status.textContent = quest.status.toUpperCase();
        heading.append(name, status); card.append(heading); card.append(line('gameplay-entry-copy', quest.description));
        for (const objective of quest.objectives) {
          const row = document.createElement('div'); row.className = `mission-objective${objective.complete ? ' complete' : ''}`;
          const marker = document.createElement('span'); marker.textContent = objective.complete ? '✓' : objective.active ? '◉' : '○';
          const label = document.createElement('span'); label.textContent = objective.title; row.append(marker, label); card.append(row);
        }
        if (quest.status === 'active') card.append(line('gameplay-entry-source', `DISCOVERED AT · ${quest.location.name}`));
        content.append(card);
      }
      if (this.sideQuestSnapshot?.completedEndings?.length) content.append(line('mission-complete', `ENDINGS RECORDED · ${this.sideQuestSnapshot.completedEndings.length} / 3`));
    }
    this.gameplayContent.replaceChildren(content);
  }
  setSaveStatus(message, success = true) { if (!this.saveStatus) return; this.saveStatus.textContent = message; this.saveStatus.dataset.state = success ? 'success' : 'error'; }

  setInteractionPrompt(target) {
    if (!this.promptNode) return;
    this.promptNode.hidden = !target;
    this.promptNode.textContent = target?.prompt ?? '';
  }
  showMessage(message) {
    if (!this.toastNode || !message) return;
    this.toastNode.textContent = message; this.toastNode.hidden = false;
    clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => { this.toastNode.hidden = true; }, 2600);
  }


  toggleWorldMap(force) {
    this.mapVisible = force === undefined ? !this.mapVisible : Boolean(force);
    if (this.mapPanel) this.mapPanel.hidden = !this.mapVisible;
    if (this.mapVisible && this.lastWorldSnapshot) this.updateWorldMap(this.lastWorldSnapshot);
  }
  updateWorldMap(snapshot) {
    if (!this.mapCanvas || !snapshot) return;
    this.lastWorldSnapshot = snapshot;
    if (!this.mapVisible) return;
    if (this.mapCurrent) this.mapCurrent.textContent = `${snapshot.layer === 'underground' ? 'UNDERGROUND · ' : ''}${snapshot.regionName.toUpperCase()}`;
    const ctx = this.mapCanvas.getContext('2d'); if (!ctx) return;
    const width = this.mapCanvas.width; const height = this.mapCanvas.height; const pad = 26;
    const project = (x, z) => ({ x: pad + (x + DEVGAON_WORLD.halfExtent) / DEVGAON_WORLD.width * (width - pad * 2), y: pad + (DEVGAON_WORLD.halfExtent - z) / DEVGAON_WORLD.depth * (height - pad * 2) });
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#101418'; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(172,183,176,0.11)'; ctx.lineWidth = 1;
    for (let i = 1; i < 10; i += 1) { const p = pad + (width - pad * 2) * i / 10; ctx.beginPath(); ctx.moveTo(p, pad); ctx.lineTo(p, height - pad); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pad, p); ctx.lineTo(width - pad, p); ctx.stroke(); }
    ctx.strokeStyle = '#776a54'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const route of DEVGAON_WORLD.routes) { ctx.beginPath(); route.points.forEach(([x, z], index) => { const p = project(x, z); if (index === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); }
    for (const region of DEVGAON_WORLD.regions) {
      const p = project(region.x, region.z); ctx.beginPath(); ctx.arc(p.x, p.y, region.layer === 'underground' ? 9 : 10, 0, Math.PI * 2);
      ctx.fillStyle = region.layer === 'underground' ? '#79999a' : '#b99b74'; ctx.fill(); ctx.strokeStyle = '#171b20'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f0e4d2'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(region.number), p.x, p.y);
    }
    const player = project(snapshot.position.x, snapshot.position.z); ctx.beginPath(); ctx.arc(player.x, player.y, 7, 0, Math.PI * 2); ctx.fillStyle = '#df4c54'; ctx.fill(); ctx.strokeStyle = '#fff0da'; ctx.lineWidth = 2; ctx.stroke();
    for (const location of this.sideQuestSnapshot?.discoveredLocations ?? []) {
      const marker = project(location.x, location.z); ctx.beginPath(); ctx.moveTo(marker.x, marker.y - 5); ctx.lineTo(marker.x + 5, marker.y); ctx.lineTo(marker.x, marker.y + 5); ctx.lineTo(marker.x - 5, marker.y); ctx.closePath(); ctx.fillStyle = '#d5a85f'; ctx.fill(); ctx.strokeStyle = '#2a1d12'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(238,226,206,0.62)'; ctx.font = '10px monospace'; ctx.textAlign = 'left'; ctx.fillText('N ↑', pad, 14);
  }
  setCinematicActive(active) {
    if (!this.cinematicNode) return;
    this.cinematicNode.hidden = !active;
    if (!active) this.cinematicNode.classList.remove('cinematic-black');
    this.root.classList.toggle('cinematic-active', Boolean(active));
  }
  showCinematicCaption(speaker, hindi, english, title = null, { black = false } = {}) {
    if (!this.cinematicNode) return;
    this.cinematicSpeaker.textContent = speaker ?? 'DEVGAON';
    this.cinematicHindi.textContent = hindi ?? '';
    this.cinematicEnglish.textContent = english ?? '';
    this.cinematicTitle.textContent = title ?? '';
    this.cinematicTitle.hidden = !title;
    this.cinematicNode.classList.toggle('cinematic-black', Boolean(black));
  }
  hideCinematicCaption() {
    if (this.cinematicTitle) this.cinematicTitle.hidden = true;
  }
  updateVitals(vitals) {
    if (!vitals || !this.healthValue || !this.healthFill) return;
    const maximum = Math.max(1, Number(vitals.maximum) || 100); const health = Math.max(0, Math.min(maximum, Number(vitals.health) || 0));
    this.healthValue.textContent = `${Math.ceil(health)} / ${Math.ceil(maximum)}`; this.healthFill.style.width = `${health / maximum * 100}%`;
    this.vitalsPanel?.classList.toggle('low', health / maximum <= 0.35);
  }
  updateMonster(monster) {
    if (!this.threatPanel || !this.threatState) return;
    const state = monster?.state ?? 'dormant'; const visible = state !== 'dormant' && state !== 'patrol' && state !== 'listening' || Number(monster?.alert) > 0.28;
    this.threatPanel.hidden = !visible;
    const labels = { investigate: 'A SOUND DREW IT CLOSER', stalk: 'IT IS WATCHING', chase: 'IT HAS SEEN YOU', search: 'IT IS SEARCHING', attack: 'IT IS WITHIN REACH', recover: 'IT IS MOVING AGAIN', return: 'IT IS LEAVING' };
    this.threatState.textContent = labels[state] ?? (visible ? 'SOMETHING IS NEARBY' : '');
    this.threatPanel.dataset.state = state;
  }
  setAbilityStatus(status) {
    if (!this.abilityIndicator || !status) return;
    this.abilityTitle.textContent = status.title ?? 'ABILITY'; this.abilityDetail.textContent = status.detail ?? '';
    const total = Math.max(0.001, status.duration ?? 1); const value = Math.max(0, Math.min(1, (status.remaining ?? 0) / total));
    this.abilityProgress.style.width = `${(status.active ? 1 - value : 1 - value) * 100}%`;
    this.abilityIndicator.classList.toggle('active', Boolean(status.active)); this.abilityIndicator.classList.toggle('cooldown', !status.active && Number(status.cooldown) > 0);
  }
  updateChapter(phase, objective) {
    if (this.phaseNode) this.phaseNode.textContent = `${String(phase).toUpperCase()} · DEVGAON`;
    if (this.objectiveNode) this.objectiveNode.textContent = objective ?? '';
  }
  showPhaseBanner(message) {
    if (!this.bannerNode || !message) return;
    this.bannerNode.textContent = message; this.bannerNode.hidden = false;
    clearTimeout(this.bannerTimer); this.bannerTimer = setTimeout(() => { this.bannerNode.hidden = true; }, 5200);
  }
  showDialogue(speaker, text) {
    if (!this.dialogueNode) return;
    this.speakerNode.textContent = speaker ?? 'DEVGAON'; this.dialogueTextNode.textContent = text ?? ''; this.dialogueNode.hidden = false;
    clearTimeout(this.dialogueTimer); this.dialogueTimer = setTimeout(() => { this.dialogueNode.hidden = true; }, Math.min(12500, Math.max(5200, String(text ?? '').length * 44)));
  }
  showEnding(text, completedEndings = [], endingId = null) {
    if (!this.endingNode) return; this.endingTextNode.textContent = text ?? ''; this.endingNode.hidden = false;
    const titles = { forgotten: 'THE FORGOTTEN', truth: 'THE TRUTH', 'complete-revelation': 'THE COMPLETE REVELATION' };
    if (this.endingTitleNode) this.endingTitleNode.textContent = titles[endingId] ?? 'THE ROAD REMEMBERS';
    if (this.endingReplaysNode) {
      const labels = { forgotten: 'REPLAY · THE FORGOTTEN', truth: 'REPLAY · THE TRUTH', 'complete-revelation': 'REPLAY · COMPLETE REVELATION' };
      this.endingReplaysNode.replaceChildren();
      for (const id of completedEndings) {
        if (!labels[id]) continue;
        const button = document.createElement('button'); button.type = 'button'; button.dataset.action = 'replay-ending'; button.dataset.endingId = id; button.textContent = labels[id]; this.endingReplaysNode.append(button);
      }
    }
    this.dialogueNode.hidden = true; this.bannerNode.hidden = true;
  }
  toggleDebug(force) { this.debugNode.hidden = force === undefined ? !this.debugNode.hidden : !force; }
  setPaused(paused) { this.pauseNode.hidden = !paused; }
  updateDiagnostics(snapshot, assets, latestLog = null, player = null, interactions = null) {
    if (this.debugNode.hidden) return;
    const values = [
      ['FPS', snapshot.fps], ['FRAME', `${snapshot.frameTimeMs} ms`], ['CPU', `${snapshot.cpuFrameTimeMs} ms`], ['GPU', snapshot.gpuFrameTimeMs === 'N/A' ? 'N/A' : `${snapshot.gpuFrameTimeMs} ms`], ['DRAW CALLS', snapshot.drawCalls], ['TRIANGLES', snapshot.triangles.toLocaleString()],
      ['GEOMETRIES', snapshot.geometries], ['TEXTURES', snapshot.textures], ['JS HEAP', snapshot.memoryHeapMB === 'N/A' ? 'N/A' : `${snapshot.memoryHeapMB} MB`], ['QUALITY', snapshot.quality ?? '—'], ['POST FX', snapshot.postFX ?? '—'], ['SHADOWS', snapshot.shadows ?? '—'], ['INSTANCES', snapshot.instances ?? 0], ['SPATIAL CELLS', snapshot.spatialCells ?? 0], ['OBJECTS', snapshot.objects ?? 0],
      ['PLAYER', player?.state ?? '—'], ['SPEED', player ? player.speed.toFixed(2) : '—'], ['GROUND', player ? (player.grounded ? 'YES' : 'AIR') : '—'], ['FOCUS', interactions?.focused ?? '—'],
    ];
    this.metricsNode.innerHTML = values.map(([label, value]) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join('');
    this.assetNode.textContent = `ASSETS · ${assets.cachedAssets} cached · ${assets.totalRequested} requested · ${assets.pendingOrLoaded} loaded · GPU timer ${snapshot.gpuTimerAvailable ? 'available' : 'unavailable'}`;
    if (latestLog) this.logNode.textContent = `${latestLog.level.toUpperCase()} · ${latestLog.scope} · ${latestLog.message}`;
  }
  dispose() { clearTimeout(this.toastTimer); clearTimeout(this.bannerTimer); clearTimeout(this.dialogueTimer); this.root.replaceChildren(); }
}
