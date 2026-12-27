import test from 'node:test';
import assert from 'node:assert/strict';
import { SettingsManager } from '../src/settings/SettingsManager.js';
import { AudioManager } from '../src/audio/AudioManager.js';
import { VillageSoundscape } from '../src/audio/VillageSoundscape.js';
import { RenderLoop } from '../src/rendering/RenderLoop.js';
import { resolveQualityProfile, listQualityProfiles } from '../src/rendering/QualityProfiles.js';

class FakeParam {
  constructor(value = 0) { this.value = value; }
  setTargetAtTime(value) { this.value = value; }
  setValueAtTime(value) { this.value = value; }
  linearRampToValueAtTime(value) { this.value = value; }
  exponentialRampToValueAtTime(value) { this.value = value; }
  cancelScheduledValues() {}
}
class FakeNode {
  constructor() {
    this.gain = new FakeParam(); this.frequency = new FakeParam(); this.detune = new FakeParam(); this.Q = new FakeParam();
    this.positionX = new FakeParam(); this.positionY = new FakeParam(); this.positionZ = new FakeParam();
    this.forwardX = new FakeParam(); this.forwardY = new FakeParam(); this.forwardZ = new FakeParam();
    this.upX = new FakeParam(); this.upY = new FakeParam(); this.upZ = new FakeParam();
    this.listeners = {}; this.connections = []; this.stopped = false;
  }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.connections.length = 0; }
  start() { this.started = true; }
  stop() { this.stopped = true; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setPosition() {}
  setOrientation() {}
  finish() { this.listeners.ended?.(); this.onended?.(); }
}
class FakeAudioContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(); this.closed = false; this.oscillators = []; }
  createGain() { return new FakeNode(); }
  createOscillator() { const node = new FakeNode(); this.oscillators.push(node); return node; }
  createBiquadFilter() { return new FakeNode(); }
  createPanner() { return new FakeNode(); }
  createBuffer(_channels, length) { const data = new Float32Array(length); return { getChannelData: () => data }; }
  createBufferSource() { return new FakeNode(); }
  async resume() { this.state = 'running'; }
  async close() { this.state = 'closed'; this.closed = true; }
}

function memoryStorage(initial = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_key, next) => { value = next; }, get value() { return value; } };
}

test('settings defaults include independently controllable audio, display and subtitle options', () => {
  const settings = new SettingsManager(memoryStorage());
  assert.equal(settings.get('masterVolume'), 0.35);
  assert.equal(settings.get('musicVolume'), 0.22);
  assert.equal(settings.get('ambienceVolume'), 0.62);
  assert.equal(settings.get('sfxVolume'), 0.72);
  assert.equal(settings.get('dialogueVolume'), 0.9);
  assert.equal(settings.get('renderScale'), 1);
  assert.equal(settings.get('fpsLimit'), 60);
  assert.equal(settings.get('subtitlesEnabled'), true);
  assert.equal(settings.get('screenShake'), 0.45);
});

test('settings clamp values, validate enums and persist across manager instances', () => {
  const storage = memoryStorage(); const first = new SettingsManager(storage);
  first.set('musicVolume', 4); first.set('renderScale', 2); first.set('fpsLimit', 90); first.set('quality', 'cinematic');
  first.set('subtitleSize', 'huge'); first.set('subtitlesEnabled', false); first.set('screenShake', 3);
  const restored = new SettingsManager(storage);
  assert.equal(restored.get('musicVolume'), 1);
  assert.equal(restored.get('renderScale'), 1.15);
  assert.equal(restored.get('fpsLimit'), 60);
  assert.equal(restored.get('quality'), 'medium');
  assert.equal(restored.get('subtitleSize'), 'medium');
  assert.equal(restored.get('subtitlesEnabled'), false);
  assert.equal(restored.get('screenShake'), 1);
});

test('audio manager creates independent mixer buses and applies volume controls', async () => {
  const previous = globalThis.AudioContext; globalThis.AudioContext = FakeAudioContext;
  try {
    const settings = new SettingsManager(memoryStorage()); const audio = new AudioManager(settings);
    assert.equal(await audio.unlock(), true);
    assert.notEqual(audio.getBus('music'), audio.getBus('ambience'));
    assert.notEqual(audio.getBus('ambience'), audio.getBus('sfx'));
    assert.equal(audio.setBusVolume('music', 0.41), 0.41);
    assert.equal(audio.setBusVolume('ambience', 0.53), 0.53);
    assert.equal(audio.setBusVolume('sfx', 0.64), 0.64);
    assert.equal(audio.setBusVolume('dialogue', 0.75), 0.75);
    assert.equal(audio.setMasterVolume(0.28), 0.28);
    assert.equal(settings.get('dialogueVolume'), 0.75);
    assert.equal(audio.enabled, true);
    await audio.dispose();
    assert.equal(audio.enabled, false);
  } finally { if (previous === undefined) delete globalThis.AudioContext; else globalThis.AudioContext = previous; }
});

test('procedural music themes crossfade and advance their original note pattern', async () => {
  const previous = globalThis.AudioContext; globalThis.AudioContext = FakeAudioContext;
  try {
    const audio = new AudioManager(new SettingsManager(memoryStorage())); await audio.unlock();
    assert.equal(audio.setMusicCue('night'), true);
    assert.equal(audio.musicCue, 'night');
    audio.update(2);
    assert.ok(audio.transients.size > 0);
    assert.equal(audio.setMusicCue('temple'), true);
    assert.equal(audio.musicCue, 'temple');
    await audio.dispose();
  } finally { if (previous === undefined) delete globalThis.AudioContext; else globalThis.AudioContext = previous; }
});

test('village soundscape exposes phase variation, spatial cues and cleanup', () => {
  const context = new FakeAudioContext(); const output = new FakeNode(); const sfx = new FakeNode();
  const soundscape = new VillageSoundscape();
  assert.equal(soundscape.connect(context, output, sfx), true);
  soundscape.setPhase('sunset'); soundscape.update(0.5);
  soundscape.setPhase('night'); soundscape.setListenerPose({ x: 1, y: 0, z: 2 }, 0.5);
  assert.equal(soundscape.playAmbientCue('whisper', { distance: 8, pan: -0.4 }), true);
  assert.equal(soundscape.playMonsterCue('breath', { distance: 4, position: { x: 2, y: 1, z: 3 } }), true);
  soundscape.thunder();
  assert.ok(soundscape.nodes.length > 10);
  soundscape.dispose();
  assert.equal(soundscape.nodes.length, 0);
});

test('render-loop frame cap accepts 30/60/120/unlimited and rejects unsafe rates', () => {
  const loop = new RenderLoop({ update() {}, render() {} });
  assert.equal(loop.setFrameRateLimit(30), 30);
  assert.equal(loop.setFrameRateLimit(60), 60);
  assert.equal(loop.setFrameRateLimit(120), 120);
  assert.equal(loop.setFrameRateLimit(0), 'unlimited');
  assert.equal(loop.setFrameRateLimit(500), 120);
  loop.dispose();
});

test('graphics profiles remain available and scale effects in ordered tiers', () => {
  assert.deepEqual(listQualityProfiles(), ['low', 'medium', 'high', 'ultra']);
  assert.equal(resolveQualityProfile('low').ssao, false);
  assert.equal(resolveQualityProfile('medium').bloom, true);
  assert.equal(resolveQualityProfile('high').ssao, true);
  assert.equal(resolveQualityProfile('ultra').depthOfField, true);
  assert.ok(resolveQualityProfile('low').rainCount < resolveQualityProfile('ultra').rainCount);
});


test('soundscape unregisters completed one-shots including thunder', () => {
  const context = new FakeAudioContext(); const output = new FakeNode(); const soundscape = new VillageSoundscape();
  soundscape.connect(context, output);
  soundscape.thunder();
  const thunderSource = context.oscillators.at(-1);
  const before = soundscape.nodes.length;
  assert.ok(before > 0);
  thunderSource.finish();
  assert.ok(soundscape.nodes.length < before);
  soundscape.dispose();
});

test('settings safely normalizes malformed stored values and screen-shake accessibility strength', () => {
  const settings = new SettingsManager(memoryStorage('{\"quality\":\"ultra\",\"musicVolume\":\"bad\",\"screenShake\":-4}'));
  assert.equal(settings.get('quality'), 'ultra');
  assert.equal(settings.get('musicVolume'), 0.22);
  assert.equal(settings.get('screenShake'), 0);
});


test('render-loop applies the selected cap by skipping update/render work between allowed frames', () => {
  const previousRaf = globalThis.requestAnimationFrame; const previousCancel = globalThis.cancelAnimationFrame;
  let updates = 0; let renders = 0;
  globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
  try {
    const loop = new RenderLoop({ update() { updates += 1; }, render() { renders += 1; } });
    loop.running = true; loop.setFrameRateLimit(30);
    loop.frame(0); loop.frame(16);
    assert.equal(updates, 1); assert.equal(renders, 1);
    loop.frame(34);
    assert.equal(updates, 2); assert.equal(renders, 2);
    loop.stop();
  } finally {
    if (previousRaf === undefined) delete globalThis.requestAnimationFrame; else globalThis.requestAnimationFrame = previousRaf;
    if (previousCancel === undefined) delete globalThis.cancelAnimationFrame; else globalThis.cancelAnimationFrame = previousCancel;
  }
});
