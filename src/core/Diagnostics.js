export class Diagnostics {
  constructor() { this.frames = 0; this.fps = 0; this.frameTimeMs = 0; this.frameSamples = []; this.lastUpdate = 0; this.lastError = null; }
  update(deltaSeconds, nowMs = performance.now()) {
    this.frames += 1;
    this.frameTimeMs = deltaSeconds * 1000;
    this.frameSamples.push(this.frameTimeMs);
    if (this.frameSamples.length > 120) this.frameSamples.shift();
    if (nowMs - this.lastUpdate >= 500) {
      const average = this.frameSamples.reduce((sum, item) => sum + item, 0) / Math.max(1, this.frameSamples.length);
      this.fps = average > 0 ? 1000 / average : 0;
      this.lastUpdate = nowMs;
    }
  }
  snapshot(renderer, worldStats = {}) {
    const info = renderer?.info;
    return {
      fps: Number(this.fps.toFixed(1)), frameTimeMs: Number(this.frameTimeMs.toFixed(2)),
      drawCalls: info?.render?.calls ?? 0, triangles: info?.render?.triangles ?? 0,
      geometries: info?.memory?.geometries ?? 0, textures: info?.memory?.textures ?? 0,
      ...worldStats,
    };
  }
}
