// Prototype song clock based on the AudioContext. Independent of TEMPOFORM's
// Stage 03 timing research on purpose: no calibration system here, only one
// manual input offset. Two readings are exposed:
//
//   soundMs(perfMs)  song time of the sound the engine is producing *now*
//                    (ctx.currentTime path). The player's synth and the backing
//                    share this path, so judging on it judges what is actually
//                    played into the music; replays reproduce it exactly.
//   heardMs(perfMs)  song time currently leaving the speakers
//                    (getOutputTimestamp). Used to draw the chart in sync
//                    with what is heard.

export class SongClock {
  constructor(ctx) {
    this.ctx = ctx; this.startCtx = null; this.inputOffsetMs = 0;
    this.anchorCtx = 0; this.anchorPerf = 0; this.lastCtx = -1;
  }
  // The song's time zero is at context time `ctxTime` (seconds).
  startAt(ctxTime) { this.startCtx = ctxTime; }
  get running() { return this.startCtx !== null; }
  stop() { this.startCtx = null; }
  outputLatencyMs() {
    const c = this.ctx;
    return 1000 * ((c && (c.outputLatency || c.baseLatency)) || 0);
  }
  // ctx.currentTime moves in render-quantum steps; interpolate with
  // performance.now() between steps, never running ahead of the next quantum.
  ctxTimeAt(perfMs) {
    const c = this.ctx, t = c.currentTime;
    if (t !== this.lastCtx) { this.lastCtx = t; this.anchorCtx = t; this.anchorPerf = perfMs; }
    const est = this.anchorCtx + (perfMs - this.anchorPerf) / 1000;
    return Math.min(est, this.anchorCtx + 0.012);
  }
  soundMs(perfMs) {
    if (this.startCtx === null) return null;
    return (this.ctxTimeAt(perfMs) - this.startCtx) * 1000 - this.inputOffsetMs;
  }
  heardMs(perfMs) {
    if (this.startCtx === null) return null;
    const c = this.ctx;
    if (c.getOutputTimestamp) {
      const ts = c.getOutputTimestamp();
      if (ts && ts.contextTime > 0 && ts.performanceTime > 0) {
        return (ts.contextTime + (perfMs - ts.performanceTime) / 1000 - this.startCtx) * 1000;
      }
    }
    return this.soundMs(perfMs) + this.inputOffsetMs - this.outputLatencyMs();
  }
}
