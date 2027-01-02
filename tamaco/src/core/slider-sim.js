// Simulated slider: a research filter placed between any input source and the
// engine. It imitates hardware *capabilities* (resolution, report rate,
// latency, noise). These are simulations for comparing control models only;
// they are NOT measurements of MasterHUB, Pico or any real controller.

export const SLIDER_PRESETS = Object.freeze({
  off: { label: '關閉（原始輸入）', enabled: false },
  hires: { label: '高解析連續', enabled: true, steps: 0, rateHz: 1000, latencyMs: 0, jitter: 0 },
  steps101: { label: '101 段離散', enabled: true, steps: 101, rateHz: 125, latencyMs: 8, jitter: 0 },
  slow: { label: '低更新率（30 Hz）', enabled: true, steps: 0, rateHz: 30, latencyMs: 0, jitter: 0 },
  laggy: { label: '延遲 40 ms＋抖動', enabled: true, steps: 0, rateHz: 250, latencyMs: 40, jitter: 0.004 },
});

// Deterministic Gaussian noise (seeded) so recorded runs can be reproduced.
export function makeNoise(seed = 1) {
  let s = seed >>> 0 || 1;
  const rand = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return () => { const u = Math.max(1e-9, rand()), v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
}

export function quantize(p, steps) {
  if (!steps || steps < 2) return p;
  return Math.round(p * (steps - 1)) / (steps - 1);
}

export class SliderSimulator {
  constructor(settings = {}) {
    this.noise = makeNoise(7);
    this.configure(settings);
  }
  configure({ enabled = false, steps = 0, rateHz = 1000, latencyMs = 0, jitter = 0 } = {}) {
    Object.assign(this, { enabled, steps, rateHz: Math.max(1, rateHz), latencyMs: Math.max(0, latencyMs), jitter: Math.max(0, jitter) });
    this.raw = null; this.nextSampleMs = null; this.queue = []; this.lastOut = null;
  }
  // Called for every incoming event. Returns the event to pass through now,
  // or null if it was captured (position samples, delayed events).
  push(ev) {
    if (!this.enabled) return ev;
    if (ev.kind === 'position') {
      if (this.raw === null) this.nextSampleMs = ev.timeMs; // first report is immediate
      this.raw = ev;
      return null;
    }
    // Buttons and other controls share the slider's latency but not its sampling.
    if (this.latencyMs > 0) { this.queue.push({ due: ev.timeMs + this.latencyMs, ev: { ...ev, timeMs: ev.timeMs + this.latencyMs } }); return null; }
    return ev;
  }
  // Advance the simulated device clock; returns events now due, in order.
  pump(nowMs) {
    if (!this.enabled) return [];
    const period = 1000 / this.rateHz;
    if (this.raw && this.nextSampleMs !== null) {
      let guard = 0;
      while (this.nextSampleMs <= nowMs && guard++ < 2000) {
        let v = this.raw.value + (this.jitter ? this.noise() * this.jitter : 0);
        v = quantize(Math.max(0, Math.min(1, v)), this.steps);
        if (v !== this.lastOut) {
          this.lastOut = v;
          const t = this.nextSampleMs + this.latencyMs;
          this.queue.push({ due: t, ev: { ...this.raw, value: v, timeMs: t, simulated: true } });
        }
        this.nextSampleMs += period;
      }
      if (guard >= 2000) this.nextSampleMs = nowMs + period; // fell far behind (tab hidden)
    }
    this.queue.sort((a, b) => a.due - b.due);
    const out = [];
    while (this.queue.length && this.queue[0].due <= nowMs) out.push(this.queue.shift().ev);
    return out;
  }
}
