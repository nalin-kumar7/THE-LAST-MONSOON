import { GameClock } from '../core/GameClock.js';

export class RenderLoop {
  constructor({ fixedUpdate = () => {}, update, render, diagnostics, logger, renderer = null }) {
    this.fixedUpdate = fixedUpdate; this.update = update; this.render = render; this.diagnostics = diagnostics; this.logger = logger; this.renderer = renderer;
    this.clock = new GameClock(); this.running = false; this.requestId = null; this.boundFrame = this.frame.bind(this);
  }
  start() { if (this.running) return; this.running = true; this.clock.reset(); this.requestId = requestAnimationFrame(this.boundFrame); }
  stop() { this.running = false; if (this.requestId !== null) cancelAnimationFrame(this.requestId); this.requestId = null; }
  frame(timestampMs) {
    if (!this.running) return;
    const cpuStart = performance.now();
    try {
      const timing = this.clock.tick(timestampMs / 1000);
      for (let step = 0; step < timing.fixedSteps; step += 1) this.fixedUpdate(this.clock.fixedStep, timing);
      this.update(timing);
      this.renderer?.info?.reset?.();
      this.diagnostics?.beginGpuTimer(this.renderer);
      this.render(timing);
      this.diagnostics?.endGpuTimer(this.renderer);
      this.diagnostics?.update(timing.delta, timestampMs, performance.now() - cpuStart, this.renderer);
    } catch (error) {
      if (this.diagnostics?.activeQuery) this.diagnostics.endGpuTimer(this.renderer);
      this.logger?.error('render-loop', error); this.stop();
      window.dispatchEvent(new CustomEvent('tlm:runtime-error', { detail: error })); return;
    }
    this.requestId = requestAnimationFrame(this.boundFrame);
  }
  dispose() { this.stop(); }
}
