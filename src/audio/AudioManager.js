/** Web Audio facade. AudioContext is created only after a user gesture. */
export class AudioManager {
  constructor(settings, logger) { this.settings = settings; this.logger = logger; this.context = null; this.master = null; }
  async unlock() {
    if (this.context) { if (this.context.state === 'suspended') await this.context.resume(); return; }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) { this.logger?.warn('audio', 'Web Audio API is unavailable.'); return; }
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = this.settings.get('masterVolume');
    this.master.connect(this.context.destination);
  }
  setMasterVolume(value) { this.settings.set('masterVolume', Math.max(0, Math.min(1, value))); if (this.master) this.master.gain.setTargetAtTime(value, this.context.currentTime, 0.04); }
  playUiTone(frequency = 440, duration = 0.075) {
    if (!this.context || !this.master) return;
    const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, this.context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain); gain.connect(this.master); oscillator.start(); oscillator.stop(this.context.currentTime + duration + 0.01);
  }
  async dispose() { if (this.context && this.context.state !== 'closed') await this.context.close(); this.context = null; this.master = null; }
}
