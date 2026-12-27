import * as THREE from 'three';
import { CHARACTER_SLOTS, DEFAULT_CHARACTER_ID, getCharacterById } from '../characters/CharacterRoster.js';
import { createProceduralCharacter, ProceduralCharacterAnimator } from '../characters/ProceduralCharacter.js';

/** Premium roster screen plus a live, draggable Three.js prototype viewer. */
export class CharacterSelectionController {
  constructor(root, { saveManager, onConfirm, onReplayOpening, logger } = {}) {
    this.root = root; this.saveManager = saveManager; this.onConfirm = onConfirm; this.onReplayOpening = onReplayOpening; this.logger = logger;
    this.selectedCharacterId = null; this.selectedSlotId = this.saveManager?.activeSlotId ?? 'slot-1';
    this.rotation = 0; this.zoom = 4.1; this.dragging = false; this.lastPointerX = 0;
    this.introElapsed = 0; this.confirming = false; this.isVisible = false; this.previewRig = null; this.previewAnimator = null;
    this.buildUI(); this.buildPreview(); this.bindEvents(); this.renderRoster();
    const slot = this.saveManager?.getActiveSlot?.();
    this.selectCharacter(slot?.selectedCharacterId ?? DEFAULT_CHARACTER_ID, false);
    this.show();
  }

  buildUI() {
    const overlay = document.createElement('section'); overlay.className = 'character-select'; overlay.setAttribute('aria-label', 'Character selection');
    overlay.innerHTML = `
      <div class="select-vignette"></div>
      <header class="select-header"><div class="select-brand"><span class="select-mark">TLM</span><div><strong>THE LAST MONSOON</strong><small>CHAPTER ONE · DEVGAON</small></div></div><div class="select-header-note"><span>CHARACTER ARCHIVE</span><i></i><span>08 PLAYABLE SURVIVORS</span></div></header>
      <main class="select-main">
        <section class="select-roster"><div class="select-eyebrow">01 / CHOOSE YOUR SURVIVOR</div><h1>WHO WALKS<br><em>INTO THE RAIN?</em></h1><p class="select-intro">Every survivor brings a different way to face the unknown. Choose your strength.</p>
          <div class="character-slots" data-character-slots></div>
          <div class="save-slot-area"><div class="select-eyebrow">CAMPAIGN FILE</div><div class="save-slots" data-save-slots></div><div class="save-note" data-save-note>Progress is stored locally in this browser.</div><button class="replay-opening-button" type="button" data-replay-opening>REPLAY OPENING CINEMATIC ↗</button></div>
        </section>
        <section class="select-stage"><div class="stage-grid"></div><div class="stage-topline"><span>02 / SURVIVOR PREVIEW</span><span class="prototype-chip">TEMPORARY PROTOTYPE MODEL</span></div>
          <div class="preview-wrap"><canvas class="character-preview" aria-label="Rotatable full-body 3D character preview"></canvas><div class="stage-shadow"></div><div class="stage-corner stage-corner-a"></div><div class="stage-corner stage-corner-b"></div><div class="stage-id" data-stage-id>01 — CARRY</div><div class="stage-controls"><button type="button" data-rotate="-1" aria-label="Rotate character left">↶</button><button type="button" data-rotate="1" aria-label="Rotate character right">↷</button><label>ZOOM <input type="range" min="3.1" max="6.2" step="0.1" value="4.1" data-zoom></label></div></div>
          <div class="character-detail"><div class="detail-heading"><div><span class="select-eyebrow" data-character-title>THE PRESSURE PLAYER</span><h2 data-character-name>Carry</h2></div><div class="ability-mark">ABILITY <b>01</b></div></div><p class="character-info" data-character-info></p>
            <div class="ability-card"><div class="ability-glyph">✦</div><div><span class="select-eyebrow">SIGNATURE ABILITY</span><strong data-ability-name>Pressure Break</strong><p data-ability-description></p><div class="ability-stats"><span data-ability-duration></span><span data-ability-cooldown></span></div></div></div>
            <div class="trait-columns"><div><span class="select-eyebrow trait-good">STRENGTHS</span><ul data-strengths></ul></div><div><span class="select-eyebrow trait-risk">WEAKNESSES</span><ul data-weaknesses></ul></div></div>
            <div class="progress-line"><span data-progress-level>LEVEL 01</span><span data-progress-xp>0 / 100 XP</span><div><i data-progress-fill></i></div><small data-progress-stats>0 ABILITY USES · 0 CHAPTERS COMPLETED</small></div>
          </div>
          <div class="select-footer"><span class="select-disclaimer">PROTOTYPE VISUALS · CREATOR LIKENESS ASSETS REQUIRE APPROVAL</span><button class="confirm-character" type="button" data-confirm><span>CONFIRM SURVIVOR</span><b>→</b></button></div>
        </section>
      </main>
      <div class="selection-toast" data-selection-toast role="status" aria-live="polite"></div>
    `;
    this.overlay = overlay; this.root.append(overlay);
    this.canvas = overlay.querySelector('.character-preview'); this.confirmButton = overlay.querySelector('[data-confirm]');
    this.toastNode = overlay.querySelector('[data-selection-toast]');
  }

  buildPreview() {
    this.previewScene = new THREE.Scene(); this.previewScene.background = new THREE.Color(0x0b0d13);
    this.previewCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 30); this.previewCamera.position.set(0, 1.15, this.zoom); this.previewCamera.lookAt(0, 1.03, 0);
    try {
      this.previewRenderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
      this.previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.previewRenderer.outputColorSpace = THREE.SRGBColorSpace;
      this.previewRenderer.toneMapping = THREE.ACESFilmicToneMapping; this.previewRenderer.toneMappingExposure = 1.15;
      this.previewScene.add(new THREE.HemisphereLight(0xdbe7ff, 0x25202b, 2.0));
      const key = new THREE.DirectionalLight(0xffd2b5, 3.2); key.position.set(2.6, 5.5, 4.2); this.previewScene.add(key);
      const rim = new THREE.DirectionalLight(0x7b9dc5, 2.3); rim.position.set(-3, 3, -3); this.previewScene.add(rim);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.88, metalness: 0.12 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.015; floor.receiveShadow = true; this.previewScene.add(floor);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.007, 6, 96), new THREE.MeshBasicMaterial({ color: 0x9b544d, transparent: true, opacity: 0.55 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.015; this.previewScene.add(ring);
      const resize = () => {
        const rect = this.canvas.getBoundingClientRect(); const width = Math.max(1, rect.width); const height = Math.max(1, rect.height);
        this.previewCamera.aspect = width / height; this.previewCamera.updateProjectionMatrix(); this.previewRenderer.setSize(width, height, false);
      };
      this.resizePreview = resize;
      if (typeof ResizeObserver !== 'undefined') { this.resizeObserver = new ResizeObserver(resize); this.resizeObserver.observe(this.canvas); }
      resize();
    } catch (error) {
      this.logger?.warn('character-select', `3D preview renderer unavailable: ${error.message}`);
      this.previewUnavailable = true;
    }
  }

  bindEvents() {
    this.overlay.addEventListener('click', (event) => {
      const slotButton = event.target.closest('[data-character-id]');
      if (slotButton) this.selectCharacter(slotButton.dataset.characterId, true);
      const saveButton = event.target.closest('[data-slot-id]');
      if (saveButton) this.selectSaveSlot(saveButton.dataset.slotId);
      const rotateButton = event.target.closest('[data-rotate]');
      if (rotateButton) this.rotation += Number(rotateButton.dataset.rotate) * Math.PI / 6;
      if (event.target.closest('[data-confirm]')) this.confirmSelection();
      if (event.target.closest('[data-replay-opening]')) this.onReplayOpening?.(this.selectedCharacterId, this.selectedSlotId);
    });
    this.overlay.querySelector('[data-zoom]').addEventListener('input', (event) => { this.zoom = Number(event.target.value); this.updateCameraZoom(); });
    this.canvas.addEventListener('pointerdown', (event) => { this.dragging = true; this.lastPointerX = event.clientX; this.canvas.setPointerCapture?.(event.pointerId); });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging) return; const delta = event.clientX - this.lastPointerX; this.lastPointerX = event.clientX; this.rotation += delta * 0.008;
    });
    const endDrag = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerup', endDrag); this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('wheel', (event) => { event.preventDefault(); this.zoom = THREE.MathUtils.clamp(this.zoom + Math.sign(event.deltaY) * 0.25, 3.1, 6.2); this.overlay.querySelector('[data-zoom]').value = String(this.zoom); this.updateCameraZoom(); }, { passive: false });
  }

  renderRoster() {
    const slots = this.overlay.querySelector('[data-character-slots]');
    slots.innerHTML = CHARACTER_SLOTS.map((character, index) => `<button type="button" class="character-slot" data-character-id="${character.id}" aria-label="Select ${character.displayName}"><span class="slot-index">0${index + 1}</span><span class="slot-name">${escapeHtml(character.displayName)}</span><span class="slot-ability">${escapeHtml(character.ability.name)}</span><span class="slot-state">SELECT</span></button>`).join('');
    const saves = this.overlay.querySelector('[data-save-slots]');
    const slotData = this.saveManager?.listSlots?.() ?? [];
    saves.innerHTML = slotData.map((slot) => {
      const character = getCharacterById(slot.selectedCharacterId);
      return `<button type="button" class="save-slot" data-slot-id="${slot.id}"><b>${escapeHtml(slot.label)}</b><span>${character ? `CONTINUE · ${escapeHtml(character.displayName)}` : 'EMPTY · NEW CAMPAIGN'}</span></button>`;
    }).join('');
    this.refreshSlotSelection();
  }

  selectSaveSlot(slotId) {
    try {
      const data = this.saveManager.selectSlot(slotId); this.selectedSlotId = slotId;
      this.selectCharacter(data.selectedCharacterId ?? DEFAULT_CHARACTER_ID, false);
      this.refreshSlotSelection();
      this.overlay.querySelector('[data-save-note]').textContent = `${data.label} · ${data.selectedCharacterId ? 'Saved survivor loaded.' : 'New campaign slot.'} Changes save to this slot.`;
    } catch (error) { this.showToast(error.message); }
  }

  refreshSlotSelection() {
    for (const button of this.overlay.querySelectorAll('[data-slot-id]')) button.classList.toggle('active', button.dataset.slotId === this.selectedSlotId);
  }

  selectCharacter(characterId, intro = true) {
    const character = getCharacterById(characterId); if (!character) return false;
    this.selectedCharacterId = characterId; this.introElapsed = intro ? 0 : 0.7;
    this.previewRig?.root.traverse((object) => { if (object.isMesh) object.geometry?.dispose?.(); });
    this.previewRig?.root.removeFromParent(); this.previewRig?.materials?.forEach((material) => material.dispose());
    this.previewRig = createProceduralCharacter(character); this.previewAnimator = new ProceduralCharacterAnimator(this.previewRig);
    this.previewScene?.add(this.previewRig.root);
    this.previewRig.root.rotation.y = this.rotation;
    this.overlay.querySelector('[data-stage-id]').textContent = `${String(CHARACTER_SLOTS.indexOf(character) + 1).padStart(2, '0')} — ${character.displayName.toUpperCase()}`;
    this.overlay.querySelector('[data-character-title]').textContent = character.title;
    this.overlay.querySelector('[data-character-name]').textContent = character.displayName;
    this.overlay.querySelector('[data-character-info]').textContent = character.information;
    this.overlay.querySelector('[data-ability-name]').textContent = character.ability.name;
    this.overlay.querySelector('[data-ability-description]').textContent = character.ability.description;
    this.overlay.querySelector('[data-ability-duration]').textContent = `ACTIVE ${character.ability.duration}s`;
    this.overlay.querySelector('[data-ability-cooldown]').textContent = `COOLDOWN ${character.ability.cooldown}s`;
    this.overlay.querySelector('[data-strengths]').innerHTML = character.strengths.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    this.overlay.querySelector('[data-weaknesses]').innerHTML = character.weaknesses.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    for (const button of this.overlay.querySelectorAll('[data-character-id]')) button.classList.toggle('active', button.dataset.characterId === characterId);
    const slot = this.saveManager?.getSlot?.(this.selectedSlotId); const progress = slot?.progression?.[characterId] ?? { level: 1, xp: 0, abilityUses: 0, chaptersCompleted: 0 };
    this.overlay.querySelector('[data-progress-level]').textContent = `LEVEL ${String(progress.level).padStart(2, '0')}`;
    this.overlay.querySelector('[data-progress-xp]').textContent = `${progress.xp % 100} / 100 XP`;
    this.overlay.querySelector('[data-progress-fill]').style.width = `${progress.xp % 100}%`;
    this.overlay.querySelector('[data-progress-stats]').textContent = `${progress.abilityUses} ABILITY USES · ${progress.chaptersCompleted} CHAPTERS COMPLETED`;
    this.rotation = 0; this.updateCameraZoom();
    return true;
  }

  updateCameraZoom() { if (!this.previewCamera) return; this.previewCamera.position.z = this.zoom; this.previewCamera.lookAt(0, 1.02, 0); }

  async confirmSelection() {
    if (this.confirming || !this.selectedCharacterId) return;
    this.confirming = true; this.confirmButton.disabled = true; this.confirmButton.classList.add('loading');
    this.confirmButton.querySelector('span').textContent = 'PREPARING DEVGAON…';
    try {
      await this.onConfirm?.(this.selectedCharacterId, this.selectedSlotId);
      this.hide();
    } catch (error) {
      this.logger?.error('character-select', error); this.showToast(`Could not enter the village: ${error.message}`);
      this.confirming = false; this.confirmButton.disabled = false; this.confirmButton.classList.remove('loading');
      this.confirmButton.querySelector('span').textContent = 'CONFIRM SURVIVOR';
    }
  }

  showToast(message) { this.toastNode.textContent = message; this.toastNode.classList.add('visible'); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => this.toastNode.classList.remove('visible'), 3600); }
  show() { this.isVisible = true; this.overlay.classList.remove('leaving'); this.overlay.classList.add('visible'); }
  hide() { this.isVisible = false; this.overlay.classList.add('leaving'); this.overlay.classList.remove('visible'); setTimeout(() => { if (!this.isVisible) this.overlay.hidden = true; }, 650); }

  update(delta) {
    if (this.isVisible && this.previewRig) {
      this.introElapsed = Math.min(1, this.introElapsed + delta * 1.8);
      const intro = THREE.MathUtils.smoothstep(this.introElapsed, 0, 1);
      const scale = 0.84 + intro * 0.16;
      this.previewRig.root.scale.setScalar(scale);
      this.previewRig.root.position.y = -0.28 * (1 - intro);
      if (!this.dragging) this.rotation += delta * 0.12;
      this.previewRig.root.rotation.y = this.rotation - (1 - intro) * 0.72;
      this.previewAnimator?.update('idle', 0, delta);
      if (this.previewRenderer && this.canvas.clientWidth > 0 && this.canvas.clientHeight > 0) this.previewRenderer.render(this.previewScene, this.previewCamera);
    }
  }

  dispose() {
    clearTimeout(this.toastTimer); this.resizeObserver?.disconnect();
    this.previewRig?.materials?.forEach((material) => material.dispose());
    this.previewScene?.traverse((object) => { if (object.isMesh) { object.geometry?.dispose?.(); if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose?.()); else object.material?.dispose?.(); } });
    this.previewRenderer?.dispose(); this.overlay.remove();
  }
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
