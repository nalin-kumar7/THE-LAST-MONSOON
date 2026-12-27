export class HUDController {
  constructor(root, { audioManager, settings, onReset, onToggleDebug, onPause } = {}) {
    this.root = root; this.audioManager = audioManager; this.settings = settings;
    this.onReset = onReset; this.onToggleDebug = onToggleDebug; this.onPause = onPause;
    this.metricsNode = null; this.debugNode = null; this.pauseNode = null; this.promptNode = null; this.toastNode = null; this.toastTimer = null;
    this.mount();
  }
  mount() {
    this.root.innerHTML = `
      <header class="hud-header"><div class="brand-lockup"><span class="brand-mark">T</span><div><strong>THE LAST MONSOON</strong><small>DEVELOPMENT BUILD <i></i></small></div></div><div class="header-actions"><span class="status-chip"><b></b> TEST ENVIRONMENT</span><button class="icon-button" data-action="debug" title="Toggle diagnostics (F3)" aria-label="Toggle diagnostics">⌘</button><button class="icon-button" data-action="pause" title="Pause (Escape)" aria-label="Pause">Ⅱ</button></div></header>
      <aside class="scene-card"><span class="eyebrow">CURRENT SCENE</span><strong>MONSOON TEST GROUND</strong><p>Procedural environment · Temporary character rig</p><div class="scene-rule"></div><span class="scene-note">Technical test scene. No story canon is asserted.</span></aside>
      <section class="crosshair" aria-hidden="true"><span></span><span></span></section>
      <section class="interaction-prompt" data-interaction hidden aria-live="polite"></section><section class="interaction-toast" data-toast hidden aria-live="polite"></section>
      <footer class="hud-footer"><div class="control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span><i></i><kbd>SHIFT</kbd><span>RUN</span><kbd>ALT</kbd><span>SPRINT</span><i></i><kbd>C</kbd><span>CROUCH</span><kbd>SPACE</kbd><span>JUMP</span><i></i><kbd>E</kbd><span>INTERACT</span></div><div class="footer-right"><span class="audio-state">AUDIO LOCKED</span><button class="text-button" data-action="audio">ENABLE AUDIO</button><button class="text-button" data-action="reset">RESET POSITION</button></div></footer>
      <section class="debug-panel" hidden><div class="panel-heading"><span>RUNTIME TELEMETRY</span><button data-action="debug-close" aria-label="Close diagnostics">×</button></div><div class="metrics-grid" data-metrics></div><div class="asset-diagnostics" data-assets>Asset catalog: checking…</div><div class="log-diagnostics" data-log>Runtime log: no errors reported.</div></section>
      <section class="pause-panel" hidden><div class="pause-card"><span class="eyebrow">SYSTEM PAUSED</span><h1>Take a breath.</h1><p>The test environment is paused. No progress is lost.</p><button class="primary-button" data-action="resume">RESUME</button><label class="setting-line">MASTER VOLUME <input data-volume type="range" min="0" max="1" step="0.01" value="${this.settings.get('masterVolume')}"></label><label class="setting-line">CAMERA DISTANCE <input data-distance type="range" min="3.5" max="13" step="0.25" value="${this.settings.get('cameraDistance')}"></label><label class="setting-line">MOUSE SENSITIVITY <input data-sensitivity type="range" min="0.0005" max="0.006" step="0.0001" value="${this.settings.get('mouseSensitivity')}"></label><label class="setting-line">GRAPHICS QUALITY <select data-quality><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option><option value="ultra">ULTRA</option></select><small>Applies after restarting the game.</small></label></div></section>`;
    this.metricsNode = this.root.querySelector('[data-metrics]'); this.debugNode = this.root.querySelector('.debug-panel'); this.pauseNode = this.root.querySelector('.pause-panel');
    this.assetNode = this.root.querySelector('[data-assets]'); this.logNode = this.root.querySelector('[data-log]');
    this.promptNode = this.root.querySelector('[data-interaction]'); this.toastNode = this.root.querySelector('[data-toast]');
    this.root.addEventListener('click', (event) => {
      const action = event.target.closest('[data-action]')?.dataset.action; if (!action) return;
      if (action === 'debug' || action === 'debug-close') this.onToggleDebug?.();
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
  }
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
  dispose() { clearTimeout(this.toastTimer); this.root.replaceChildren(); }
}
