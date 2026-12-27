import * as THREE from 'three';
import { CINEMATIC_SEQUENCES, cinematicDuration } from './CinematicSequences.js';

const vec = (value) => new THREE.Vector3(...value);
const smooth = (value) => value * value * (3 - 2 * value);



/** Camera-rail sequencer. It only takes camera ownership while a sequence is active. */
export class CinematicDirector {
  constructor({ camera, hud, world, onComplete = null, onShot = null } = {}) {
    this.camera = camera; this.hud = hud; this.world = world; this.onComplete = onComplete; this.onShot = onShot;
    this.active = false; this.sequenceId = null; this.elapsed = 0; this.shotIndex = -1; this.previousPosition = new THREE.Vector3(); this.previousQuaternion = new THREE.Quaternion();
    this.cameraPosition = new THREE.Vector3(); this.cameraTarget = new THREE.Vector3(); this.lookTarget = new THREE.Vector3();
  }

  start(id, { characterId = 'CHAR-CARRY', language = 'hi' } = {}) {
    const source = CINEMATIC_SEQUENCES[id];
    if (!source || this.active) return false;
    this.sequence = { ...source, shots: source.shots.map((shot) => ({ ...shot })) };
    if (id === 'opening') {
      const lines = {
        'CHAR-CARRY': ['यहाँ कुछ ठीक नहीं लग रहा।', 'Something feels wrong here.'],
        'CHAR-TECHNO': ['घंटी की आवाज़ का स्रोत नहीं दिख रहा।', 'I cannot find what made that bell ring.'],
        'CHAR-FLEET': ['वापसी का रास्ता याद रखना होगा।', 'I should remember the road back.'],
        'CHAR-MYTHO': ['पहले ही दिन इतना डरावना स्वागत?', 'Quite a welcome for the first day.'],
        'CHAR-BBS': ['पहले सुनूँगा। फिर आगे बढ़ूँगा।', 'Listen first. Move after.'],
        'CHAR-AJJU-BHAI': ['जो भी है, सामने आना पड़ेगा।', 'Whatever is here will have to face me.'],
        'CHAR-LIVE-INSAAN': ['कोई तो बताएगा कि यहाँ हो क्या रहा है।', 'Someone here will tell me what is going on.'],
        'CHAR-SMARTY': ['इस चेतावनी का मतलब पता लगाना होगा।', 'I need to understand that warning.'],
      };
      const [hi, en] = lines[characterId] ?? lines['CHAR-CARRY'];
      this.sequence.shots.splice(7, 0, { duration: 5, from: [6.2, 2.8, 23], to: [5.4, 2.35, 22], lookFrom: [4.1, 1.6, 24], lookTo: [4.1, 1.6, 24], lookAtPlayer: true, speaker: characterId.replace('CHAR-', '').replaceAll('-', ' '), hi, en });
      this.sequence.duration += 5;
    }
    this.sequence.duration = this.sequence.shots.reduce((sum, shot) => sum + shot.duration, 0);
    this.sequenceId = id; this.elapsed = 0; this.shotIndex = -1; this.active = true;
    this.previousPosition.copy(this.camera.position); this.previousQuaternion.copy(this.camera.quaternion);
    this.hud?.setCinematicActive(true); this.#applyCurrentShot(true);
    return true;
  }

  update(delta) {
    if (!this.active || !Number.isFinite(delta) || delta <= 0) return false;
    this.elapsed = Math.min(this.sequence.duration, this.elapsed + delta);
    this.#applyCurrentShot(false);
    this.world?.updateCinematicSetpiece?.(delta, this.sequence.shots[this.shotIndex], this.elapsed);
    if (this.elapsed >= this.sequence.duration) this.finish(false);
    return this.active;
  }

  #applyCurrentShot(force) {
    let start = 0; let selected = this.sequence.shots.at(-1); let selectedIndex = this.sequence.shots.length - 1; let local = 1;
    for (let index = 0; index < this.sequence.shots.length; index += 1) {
      const shot = this.sequence.shots[index];
      if (this.elapsed <= start + shot.duration || index === this.sequence.shots.length - 1) {
        selected = shot; selectedIndex = index; local = Math.max(0, Math.min(1, (this.elapsed - start) / shot.duration)); break;
      }
      start += shot.duration;
    }
    if (selectedIndex !== this.shotIndex || force) {
      this.shotIndex = selectedIndex;
      this.hud?.showCinematicCaption(selected.speaker, selected.hi, selected.en, selected.title ?? null, { black: Boolean(selected.black) });
      this.onShot?.(selected, this.sequenceId);
      this.world?.expansion?.streamTerrain({ x: selected.from[0], z: selected.from[2] });
    }
    const t = smooth(local);
    this.cameraPosition.lerpVectors(vec(selected.from), vec(selected.to), t);
    this.cameraTarget.lerpVectors(vec(selected.lookFrom), vec(selected.lookTo), t);
    if (selected.lookAtPlayer && this.world?.player) {
      this.world.player.getWorldPosition(this.lookTarget); this.lookTarget.y += 1.35; this.cameraTarget.copy(this.lookTarget);
    }
    this.camera.position.copy(this.cameraPosition); this.camera.lookAt(this.cameraTarget);
    this.camera.updateMatrixWorld();
  }

  skip() { if (!this.active) return false; this.finish(true); return true; }

  finish(skipped) {
    if (!this.active) return false;
    const id = this.sequenceId; this.active = false; this.sequenceId = null;
    this.camera.position.copy(this.previousPosition); this.camera.quaternion.copy(this.previousQuaternion); this.camera.updateMatrixWorld();
    this.hud?.setCinematicActive(false); this.hud?.hideCinematicCaption();
    // Clear the finished sequence before notifying listeners so an ending can chain its variant cinematic.
    this.sequence = null;
    this.onComplete?.(id, { skipped: Boolean(skipped) });
    return true;
  }

  dispose() { if (this.active) this.finish(true); this.sequence = null; }
  static catalog() { return Object.keys(CINEMATIC_SEQUENCES); }
  static duration(id) {
    return cinematicDuration(id, true);
  }
}
