// Structured performance log. Stores derived control data, not audio, so a
// take can be re-synthesized, analysed or re-judged later.
export const LOG_FORMAT = 'otama-virtuoso.performance';
export const LOG_VERSION = 1;

const r = (x, d) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);

export class PerformanceRecorder {
  constructor() { this.reset(); }
  reset() {
    this.meta = null; this.events = [];
    this.frames = { t: [], pos: [], midi: [], v: [], mouth: [], target: [], cents: [] };
    this.recording = false;
  }
  start(meta) { this.reset(); this.meta = { ...meta, startedAt: new Date().toISOString() }; this.recording = true; }
  event(ev, songMs) {
    if (!this.recording) return;
    this.events.push({ t: r(songMs, 2), kind: ev.kind, value: typeof ev.value === 'boolean' ? ev.value : r(ev.value, 5), source: ev.source || null });
  }
  // position = control position actually used (after direction / sensitivity)
  frame({ songMs, position, midi, voiced, mouth, targetMidi, cents }) {
    if (!this.recording) return;
    const f = this.frames;
    f.t.push(r(songMs, 2)); f.pos.push(r(position, 5)); f.midi.push(r(midi, 4)); f.v.push(voiced ? 1 : 0);
    f.mouth.push(r(mouth, 3)); f.target.push(r(targetMidi, 3)); f.cents.push(voiced ? r(cents, 1) : null);
  }
  // Forget everything from song time ms on; the voice is off where the take goes on.
  cut(ms) {
    const f = this.frames;
    let n = f.t.length;
    while (n && f.t[n - 1] >= ms) n--;
    for (const k of Object.keys(f)) f[k].length = n;
    this.events = this.events.filter(e => e.t < ms);
    if (!n || !f.v[n - 1]) return;
    this.event({ kind: 'voice', value: false, source: 'pause' }, ms);
    this.frame({ songMs: ms, position: f.pos[n - 1], midi: f.midi[n - 1], voiced: false, mouth: f.mouth[n - 1], targetMidi: f.target[n - 1], cents: null });
  }
  stop(extra = {}) {
    this.recording = false;
    return this.toJSON(extra);
  }
  toJSON(extra = {}) {
    return { format: LOG_FORMAT, version: LOG_VERSION, tuningHz: 440, meta: this.meta, ...extra, events: this.events, frames: this.frames };
  }
}

// Read a log back (own format only). Returns { frames, events, meta } or throws.
export function parseLog(json) {
  const log = typeof json === 'string' ? JSON.parse(json) : json;
  if (!log || log.format !== LOG_FORMAT || log.version !== LOG_VERSION) throw new Error('不是 OTAMA VIRTUOSO 的演奏紀錄（format/version 不符）');
  const f = log.frames, n = f && f.t && f.t.length;
  if (!n) throw new Error('紀錄沒有任何影格');
  for (const k of ['pos', 'midi', 'v', 'mouth', 'target', 'cents']) if (!Array.isArray(f[k]) || f[k].length !== n) throw new Error(`frames.${k} 長度不符`);
  for (let i = 1; i < n; i++) if (f.t[i] < f.t[i - 1]) throw new Error('影格時間不是遞增');
  return log;
}

// State of a recorded take at song time ms (sample-and-hold; voice from frames).
export function stateAt(log, ms) {
  const t = log.frames.t;
  let lo = 0, hi = t.length - 1;
  if (ms < t[0]) return null;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (t[mid] <= ms) lo = mid; else hi = mid - 1; }
  const f = log.frames;
  return { i: lo, position: f.pos[lo], midi: f.midi[lo], voiced: !!f.v[lo], mouth: f.mouth[lo], targetMidi: f.target[lo], cents: f.cents[lo] };
}
