/** Frame clock with bounded fixed-step accumulation for deterministic simulation systems. */
export class GameClock {
  constructor({ fixedStep = 1 / 60, maxFrameDelta = 0.1, maxSubSteps = 5 } = {}) {
    if (!(fixedStep > 0) || !(maxFrameDelta > 0) || !Number.isInteger(maxSubSteps) || maxSubSteps < 1) {
      throw new RangeError('Invalid GameClock timing configuration.');
    }
    this.fixedStep = fixedStep;
    this.maxFrameDelta = maxFrameDelta;
    this.maxSubSteps = maxSubSteps;
    this.lastTime = null;
    this.accumulator = 0;
    this.elapsed = 0;
    this.frame = 0;
  }

  tick(nowSeconds) {
    if (!Number.isFinite(nowSeconds)) throw new TypeError('Clock timestamp must be finite.');
    if (this.lastTime === null) {
      this.lastTime = nowSeconds;
      return { delta: 0, fixedSteps: 0, alpha: 0, elapsed: this.elapsed, frame: this.frame++ };
    }
    const rawDelta = Math.max(0, nowSeconds - this.lastTime);
    this.lastTime = nowSeconds;
    const delta = Math.min(rawDelta, this.maxFrameDelta);
    this.elapsed += delta;
    this.accumulator += delta;
    let fixedSteps = 0;
    while (this.accumulator + 1e-10 >= this.fixedStep && fixedSteps < this.maxSubSteps) {
      this.accumulator = Math.max(0, this.accumulator - this.fixedStep);
      fixedSteps += 1;
    }
    if (fixedSteps === this.maxSubSteps && this.accumulator + 1e-10 >= this.fixedStep) {
      this.accumulator %= this.fixedStep;
    }
    return { delta, fixedSteps, alpha: this.accumulator / this.fixedStep, elapsed: this.elapsed, frame: this.frame++ };
  }

  reset() { this.lastTime = null; this.accumulator = 0; this.elapsed = 0; this.frame = 0; }
}
