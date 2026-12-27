import { DEVGAON_WORLD } from '../world/DevgaonWorldMap.js';

export class HUDController {
  constructor(root, { audioManager, settings, onReset, onToggleDebug, onPause, onAudioUnlocked } = {}) {
    this.root = root; this.audioManager = audioManager; this.settings = settings;
    this.onReset = onReset; this.onToggleDebug = onToggleDebug; this.onPause = onPause; this.onAudioUnlocked = onAudioUnlocked;
    this.metricsNode = null; this.debugNode = null; this.pauseNode = null; this.promptNode = null; this.toastNode = null; this.toastTimer = null;
    this.mapVisible = false; this.mount();
  }
  mount() {
    const regionRows = DEVGAON_WORLD.regions.map((region) => `<li><b>${region.number.toString().padStart(2, '0')}</b><span>${region.name}</span></li>`).join('');
    this.root.innerHTML = `
      <header class="hud-header"><div class="brand-lockup"><span class="brand-mark">T</span><div><strong>THE LAST MONSOON</strong><small>DEVELOPMENT BUILD <i></i></small></div></div><div class="header-actions"><span class="status-chip"><b></b> DEVGAON · VILLAGE CHAPTER</span><span class="currency-chip" data-currency>₹100</span><span class="inventory-chip" data-inventory title="Player inventory">BAG · 0</span><button class="icon-button" data-action="debug" title="Toggle diagnostics (F3)" aria-label="Toggle diagnostics">⌘</button><button class="icon-button" data-action="pause" title="Pause (Escape)" aria-label="Pause">Ⅱ</button></div></header>
      <aside class="scene-card"><span class="eyebrow">CURRENT SCENE</span><strong>DEVGAON · ONE LAST EVENING</strong><p>A quiet village at the edge of the monsoon</p><div class="scene-rule"></div><span class="scene-note">Talk to the stall owners. Follow the road when the light begins to fade.</span></aside>
      <aside class="chapter-objective"><span class="eyebrow" data-phase>DAYTIME · DEVGAON</span><strong data-objective>Visit the tea stall and samosa cart. Ask about the old well.</strong></aside>
      <section class="phase-banner" data-phase-banner hidden></section><section class="dialogue-panel" data-dialogue hidden><span class="eyebrow" data-speaker></span><p data-dialogue-text></p></section><section class="ending-panel" data-ending hidden><span class="eyebrow">THE LAST MONSOON</span><h1>THE ROAD REMEMBERS</h1><p data-ending-text></p><small>CHAPTER ONE · END</small></section>
      <section class="crosshair" aria-hidden="true"><span></span><span></span></section><section class="ability-indicator" data-ability-indicator><div class="ability-indicator-copy"><small>SELECTED ABILITY · Q</small><strong data-ability-title>ABILITY READY</strong><span data-ability-detail>PRESS Q TO ACTIVATE</span></div><div class="ability-progress"><i data-ability-progress></i></div><kbd>Q</kbd></section>
      <section class="interaction-prompt" data-interaction hidden aria-live="polite"></section><section class="interaction-toast" data-toast hidden aria-live="polite"></section>
      <footer class="hud-footer"><div class="control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span><i></i><kbd>SHIFT</kbd><span>RUN</span><kbd>ALT</kbd><span>SPRINT</span><i></i><kbd>C</kbd><span>CROUCH</span><kbd>SPACE</kbd><span>JUMP</span><i></i><kbd>E</kbd><span>INTERACT</span><i></i><kbd>Q</kbd><span>ABILITY</span><i></i><kbd>M</kbd><span>MAP</span><i></i><kbd>L</kbd><span>LANGUAGE</span></div><div class="footer-right"><span class="audio-state">AUDIO LOCKED</span><button class="text-button" data-action="audio">ENABLE AUDIO</button><button class="text-button" data-action="reset">RESET POSITION</button></div></footer>
      <section class="debug-panel" hidden><div class="panel-heading"><span>RUNTIME TELEMETRY</span><button data-action="debug-close" aria-label="Close diagnostics">×</button></div><div class="metrics-grid" data-metrics></div><div class="asset-diagnostics" data-assets>Asset catalog: checking…</div><div class="log-diagnostics" data-log>Runtime log: no errors reported.</div></section>
      <section class="world-map-panel" data-world-map hidden><div class="world-map-card"><div class="world-map-heading"><span class="eyebrow">DEVGAON · WORLD ATLAS</span><button data-action="map-close" aria-label="Close map">×</button></div><div class="world-map-content"><canvas data-world-map-canvas width="560" height="560" aria-label="Top down map of Devgaon and its ten regions"></canvas><aside><strong data-map-current>MAIN VILLAGE CENTRE</strong><small>2.5 KM × 2.5 KM WORLD REGION</small><ol>${regionRows}</ol><p>Routes connect the ten regions. Terrain and regional props stream around your position.</p></aside></div><footer><kbd>M</kbd> CLOSE MAP <span>YOUR POSITION IS THE CRIMSON MARKER</span></footer></div></section>
      <section class="pause-panel" hidden><div class="pause-card"><span class="eyebrow">SYSTEM PAUSED</span><h1>Take a breath.</h1><p>The village is paused. No progress is lost.</p><button class="primary-button" data-action="resume">RESUME</button><label class="setting-line">MASTER VOLUME <input data-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('masterVolume')}"></label><label class="setting-line">CAMERA DISTANCE <input data-distance type="range" min="3.5" max="13" step="0.25" value="${this.settings.get('cameraDistance')}"></label><label class="setting-line">MOUSE SENSITIVITY <input data-sensitivity type="range" min="0.0005" max="0.006" step="0.0001" value="${this.settings.get('mouseSensitivity')}"></label><label class="setting-line">GRAPHICS QUALITY <select data-quality><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option><option value="ultra">ULTRA</option></select><small>Applies after restarting the game.</small></label></div></section>`;
    this.currencyNode = this.root.querySelector('[data-currency]'); this.inventoryNode = this.root.querySelector('[data-inventory]'); this.metricsNode = this.root.querySelector('[data-metrics]'); this.debugNode = this.root.querySelector('.debug-panel'); this.pauseNode = this.root.querySelector('.pause-panel');
    this.assetNode = this.root.querySelector('[data-assets]'); this.logNode = this.root.querySelector('[data-log]');
    this.promptNode = this.root.querySelector('[data-interaction]'); this.toastNode = this.root.querySelector('[data-toast]');
    this.mapPanel = this.root.querySelector('[data-world-map]'); this.mapCanvas = this.root.querySelector('[data-world-map-canvas]'); this.mapCurrent = this.root.querySelector('[data-map-current]');
    this.abilityIndicator = this.root.querySelector('[data-ability-indicator]'); this.abilityTitle = this.root.querySelector('[data-ability-title]'); this.abilityDetail = this.root.querySelector('[data-ability-detail]'); this.abilityProgress = this.root.querySelector('[data-ability-progress]');
    this.phaseNode = this.root.querySelector('[data-phase]'); this.objectiveNode = this.root.querySelector('[data-objective]'); this.bannerNode = this.root.querySelector('[data-phase-banner]'); this.dialogueNode = this.root.querySelector('[data-dialogue]'); this.speakerNode = this.root.querySelector('[data-speaker]'); this.dialogueTextNode = this.root.querySelector('[data-dialogue-text]'); this.endingNode = this.root.querySelector('[data-ending]'); this.endingTextNode = this.root.querySelector('[data-ending-text]');
    this.root.addEventListener('click', (event) => {
      const action = event.target.closest('[data-action]')?.dataset.action; if (!action) return;
      if (action === 'debug' || action === 'debug-close') this.onToggleDebug?.();
      if (action === 'map-close') this.toggleWorldMap(false);
      if (action === 'pause') this.onPause?.(); if (action === 'resume') this.onPause?.(false);
      if (action === 'reset') this.onReset?.(); if (action === 'audio') this.enableAudio();
    });
    this.root.querySelector('[data-volume]').addEventListener('input', (event) => this.audioManager?.setMasterVolume(Number(event.target.value)));
    this.root.querySelector('[data-distance]').addEventListener('input', (event) => this.settings.set('cameraDistance', Number(event.target.value)));
    this.root.querySelector('[data-sensitivity]').addEventListener('input', (event) => this.settings.set('mouseSensitivity', Number(event.target.value)));
    const qualitySelect = this.root.querySelector('[data-quality]'); qualitySelect.value = this.settings.get('quality');
    qualitySelect.addEventListener('change', (event) => this.settings.set('quality', event.target.value));
  }
  async enableAudio() {
    await this.audioManager?.unlock(); this.audioManager?.playUiTone(520, 0.11);
    this.root.querySelector('.audio-state').textContent = this.audioManager?.context ? 'AUDIO ENABLED' : 'AUDIO UNAVAILABLE';
    this.root.querySelector('[data-action="audio"]').textContent = 'AUDIO READY';
    this.onAudioUnlocked?.();
  }
  updateEconomy(snapshot) { if (!snapshot) return; if (this.currencyNode) this.currencyNode.textContent = `₹${Number(snapshot.rupees ?? 0).toLocaleString('en-IN')}`; const items = Object.entries(snapshot.inventory ?? {}); const count = items.reduce((sum, [, quantity]) => sum + Number(quantity || 0), 0); if (this.inventoryNode) { this.inventoryNode.textContent = `BAG · ${count}`; this.inventoryNode.title = items.length ? items.map(([name, quantity]) => `${name} × ${quantity}`).join(', ') : 'Player inventory is empty'; } }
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
    ctx.fillStyle = 'rgba(238,226,206,0.62)'; ctx.font = '10px monospace'; ctx.textAlign = 'left'; ctx.fillText('N ↑', pad, 14);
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
  showEnding(text) {
    if (!this.endingNode) return; this.endingTextNode.textContent = text ?? ''; this.endingNode.hidden = false;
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
