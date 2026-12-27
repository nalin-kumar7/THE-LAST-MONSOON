export class Diagnostics {
  constructor() {
    this.frames = 0; this.fps = 0; this.frameTimeMs = 0; this.cpuFrameTimeMs = 0; this.gpuFrameTimeMs = null;
    this.frameSamples = []; this.lastUpdate = 0; this.lastError = null; this.timerExtension = null; this.pendingQueries = [];
  }
  attachRenderer(renderer) {
    const gl = renderer?.getContext?.();
    this.timerExtension = gl?.getExtension?.('EXT_disjoint_timer_query_webgl2') ?? null;
    return Boolean(this.timerExtension);
  }
  beginGpuTimer(renderer) {
    if (!this.timerExtension || this.activeQuery) return;
    const gl = renderer.getContext(); const query = gl.createQuery();
    gl.beginQuery(this.timerExtension.TIME_ELAPSED_EXT, query); this.activeQuery = query;
  }
  endGpuTimer(renderer) {
    if (!this.activeQuery || !this.timerExtension) return;
    const gl = renderer.getContext(); gl.endQuery(this.timerExtension.TIME_ELAPSED_EXT);
    this.pendingQueries.push(this.activeQuery); this.activeQuery = null;
  }
  collectGpuTime(renderer) {
    if (!this.timerExtension || !this.pendingQueries.length) return;
    const gl = renderer.getContext();
    if (gl.getParameter(this.timerExtension.GPU_DISJOINT_EXT)) { for (const query of this.pendingQueries) gl.deleteQuery(query); this.pendingQueries.length = 0; return; }
    while (this.pendingQueries.length) {
      const query = this.pendingQueries[0];
      if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) break;
      this.gpuFrameTimeMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(query); this.pendingQueries.shift();
    }
  }
  update(deltaSeconds, nowMs = performance.now(), cpuFrameTimeMs = null, renderer = null) {
    this.frames += 1; this.frameTimeMs = deltaSeconds * 1000;
    if (Number.isFinite(cpuFrameTimeMs)) this.cpuFrameTimeMs = cpuFrameTimeMs;
    if (renderer) this.collectGpuTime(renderer);
    this.frameSamples.push(this.frameTimeMs); if (this.frameSamples.length > 120) this.frameSamples.shift();
    if (nowMs - this.lastUpdate >= 500) {
      const average = this.frameSamples.reduce((sum, item) => sum + item, 0) / Math.max(1, this.frameSamples.length);
      this.fps = average > 0 ? 1000 / average : 0; this.lastUpdate = nowMs;
    }
  }
  snapshot(renderer, worldStats = {}) {
    const info = renderer?.info; const memory = globalThis.performance?.memory;
    return {
      fps: Number(this.fps.toFixed(1)), frameTimeMs: Number(this.frameTimeMs.toFixed(2)), cpuFrameTimeMs: Number(this.cpuFrameTimeMs.toFixed(2)),
      gpuFrameTimeMs: this.gpuFrameTimeMs === null ? 'N/A' : Number(this.gpuFrameTimeMs.toFixed(2)), gpuTimerAvailable: Boolean(this.timerExtension),
      drawCalls: info?.render?.calls ?? 0, triangles: info?.render?.triangles ?? 0,
      geometries: info?.memory?.geometries ?? 0, textures: info?.memory?.textures ?? 0,
      memoryHeapMB: memory?.usedJSHeapSize ? Number((memory.usedJSHeapSize / 1048576).toFixed(1)) : 'N/A',
      ...worldStats,
    };
  }
  dispose(renderer) {
    const gl = renderer?.getContext?.(); if (!gl) return;
    if (this.activeQuery) { try { gl.endQuery(this.timerExtension.TIME_ELAPSED_EXT); gl.deleteQuery(this.activeQuery); } catch {} }
    for (const query of this.pendingQueries) gl.deleteQuery(query);
    this.pendingQueries.length = 0; this.activeQuery = null;
  }
}
