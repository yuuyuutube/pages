// Pitch control models: normalized control position → sounding pitch (MIDI float).
// Pure and deterministic; time comes in as an argument so tests and replays agree.
import { positionToMidi, rangeFor, clamp01, clamp } from './pitch.js';

export const MODEL_IDS = ['continuous', 'magnetic', 'virtuoso'];

export const MODEL_INFO = Object.freeze({
  continuous: {
    name: 'Continuous', label: '完全連續',
    summary: '滑到哪裡就發出哪個音，沒有任何修正。走音會被忠實地演奏出來。',
  },
  magnetic: {
    name: 'Magnetic', label: '音高磁力',
    summary: '接近目標音時被輕輕吸過去，仍然可以滑音；離開吸附半徑就完全自由。',
  },
  virtuoso: {
    name: 'Virtuoso', label: '名家',
    summary: '反比琴弦曲線、寬音域、零平滑。水平移動可細微彎音，Shift 進入微調。',
  },
});

// Defaults per model. Every value is user-adjustable in the lab.
export const MODEL_DEFAULTS = Object.freeze({
  continuous: { range: 'g3-d6', sensitivity: 1, invert: false, curve: 'semitone', assist: 0, assistRadius: 0.9, smoothing: 0.15, bendCents: 0 },
  magnetic: { range: 'g3-d6', sensitivity: 1, invert: false, curve: 'semitone', assist: 0.6, assistRadius: 0.9, smoothing: 0.15, bendCents: 0 },
  virtuoso: { range: 'c3-c6', sensitivity: 1, invert: false, curve: 'inverse', assist: 0, assistRadius: 0.9, smoothing: 0, bendCents: 60 },
});

// Soft, monotonic magnet. Inside the radius the distance to the target is
// scaled by g(x) = 1 − s(1 − x/r)², so the output never jumps or reverses:
// d/dm stays ≥ 1 − s > 0. strength is capped below 1 to keep a glide alive.
export function magnetize(midi, target, strength, radius) {
  if (target == null || !(strength > 0) || !(radius > 0)) return midi;
  const s = Math.min(strength, 0.95), d = midi - target, x = Math.abs(d);
  if (x >= radius) return midi;
  const g = 1 - s * (1 - x / radius) ** 2;
  return target + d * g;
}

// One Euro filter (Casiez et al. 2012): little smoothing while moving fast,
// more when still. Keeps glides responsive while hiding hand tremor.
export class OneEuro {
  constructor({ minCutoff = 1, beta = 0.02, dCutoff = 8 } = {}) {
    Object.assign(this, { minCutoff, beta, dCutoff });
    this.reset();
  }
  reset() { this.x = null; this.dx = 0; this.t = null; }
  static alpha(cutoff, dt) { const tau = 1 / (2 * Math.PI * cutoff); return 1 / (1 + tau / dt); }
  filter(value, tMs) {
    if (this.x === null || this.t === null) { this.x = value; this.t = tMs; return value; }
    const dt = Math.max(1e-4, (tMs - this.t) / 1000);
    this.t = tMs;
    const dx = (value - this.x) / dt;
    this.dx += OneEuro.alpha(this.dCutoff, dt) * (dx - this.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx);
    this.x += OneEuro.alpha(cutoff, dt) * (value - this.x);
    return this.x;
  }
}

// smoothing ∈ [0,1] → One Euro minimum cutoff. 0 = raw; 1 ≈ 1.2 Hz when still.
// beta is high so a fast glide passes through almost unfiltered (no lag).
export const smoothingToCutoff = s => 1.2 * 30 ** (1 - clamp01(s));

export function shapePosition(raw, { sensitivity = 1, invert = false } = {}) {
  const p = invert ? 1 - clamp01(raw) : clamp01(raw);
  return clamp01(0.5 + (p - 0.5) * clamp(sensitivity, 0.5, 3));
}

export class PitchModel {
  constructor(id = 'continuous', params = {}) {
    this.filter = new OneEuro();
    this.configure(id, params);
  }
  configure(id, params = {}) {
    this.id = MODEL_IDS.includes(id) ? id : 'continuous';
    this.params = { ...MODEL_DEFAULTS[this.id], ...params };
    this.range = rangeFor(this.params.range);
    const s = this.params.smoothing;
    this.filter.minCutoff = smoothingToCutoff(s);
    this.filter.beta = 0.9; // semitones/s → extra cutoff; fast glides stay sharp.
    this.filter.reset();
    return this;
  }
  reset() { this.filter.reset(); }
  // control: { position, bend (−1..1), fine } ; ctx: { tMs, targetMidi, scale }
  process(control, ctx = {}) {
    const p = this.params;
    const position = shapePosition(control.position, p);
    let midi = positionToMidi(position, p.curve, this.range);
    const raw = midi;
    if (p.smoothing > 0) midi = this.filter.filter(midi, ctx.tMs || 0);
    else this.filter.filter(midi, ctx.tMs || 0); // keep state warm for switching
    let assisted = midi;
    if (p.assist > 0) {
      const target = ctx.targetMidi != null ? ctx.targetMidi : nearestScaleTone(midi, ctx.scale);
      assisted = magnetize(midi, target, p.assist, p.assistRadius);
    }
    const bend = (p.bendCents || 0) * clamp(control.bend || 0, -1, 1) / 100;
    const out = assisted + bend;
    return { position, rawMidi: raw, midi: out, assistMidi: assisted - midi };
  }
}

// scale: array of pitch classes (0–11); null/empty = chromatic.
export function nearestScaleTone(midi, scale) {
  if (!scale || !scale.length) return Math.round(midi);
  let best = null, bestD = Infinity;
  const base = Math.floor(midi);
  for (let m = base - 2; m <= base + 3; m++) {
    if (!scale.includes(((m % 12) + 12) % 12)) continue;
    const d = Math.abs(m - midi);
    if (d < bestD) { bestD = d; best = m; }
  }
  return best == null ? Math.round(midi) : best;
}
