// Real-time pitch judgment prototype. No final scoring formula: the judge
// collects raw per-note measurements, and several interchangeable scoring
// methods read them, so different ideas can be compared on the same take.
import { targetMidiAt, noteIndexAt, lengthOf } from './chart.js';

export const JUDGE_PROFILES = Object.freeze({
  lenient: { label: '寬鬆', toleranceCents: 50, onsetMs: 180, releaseMs: 220, graceMs: 140 },
  standard: { label: '普通', toleranceCents: 35, onsetMs: 120, releaseMs: 160, graceMs: 110 },
  strict: { label: '嚴格', toleranceCents: 20, onsetMs: 70, releaseMs: 100, graceMs: 80 },
});

// Scoring methods to compare (0–100 each). All read finished note results.
export const SCORING_METHODS = Object.freeze({
  timeInTune: { label: '時間加權音準', describe: '音符期間，以容許範圍內發聲的時間比例計分。' },
  deviation: { label: '平均偏差', describe: '依發聲期間的平均 cents 偏差計分，未發聲的部分以最大偏差計。' },
  articulation: { label: '起音與收音', describe: '只看發聲、停止時機與音準到位速度，不看長音內的變化。' },
});

function newAcc(note) {
  return {
    note, voicedMs: 0, inTuneMs: 0, absCentsMs: 0, centsSum: 0, centsSq: 0, settledN: 0, settledMs: 0,
    settled: [], onsetErrMs: null, onsetKind: null, arrivalMs: null, releaseErrMs: null, overrunMs: 0,
  };
}

export class Judge {
  constructor(chart, profile = 'standard') {
    this.chart = chart;
    this.setProfile(profile);
    this.reset();
  }
  setProfile(id) { this.profileId = JUDGE_PROFILES[id] ? id : 'standard'; this.profile = JUDGE_PROFILES[this.profileId]; }
  reset() {
    this.accs = this.chart.notes.map(newAcc);
    this.unexpectedMs = 0; this.unexpectedSegments = 0; this.inUnexpected = false;
    this.lastMs = null; this.voiced = false; this.voiceOnMs = null;
    this.live = { noteIndex: -1, cents: null, inTune: false, streakMs: 0 };
    this.finalized = null;
  }
  // Index of the note whose (graced) window contains ms, else -1.
  windowIndex(ms) {
    const notes = this.chart.notes, g = this.profile.graceMs;
    const c = noteIndexAt(notes, ms);
    if (c >= 0 && ms <= notes[c].endMs) return c; // inside a note always wins
    const i = noteIndexAt(notes, ms + g);
    for (let k = i; k >= Math.max(0, i - 2); k--) {
      const n = notes[k];
      if (n && ms >= n.startMs - g && ms <= n.endMs + g) return k;
    }
    return -1;
  }
  voice(on, ms) {
    const notes = this.chart.notes, p = this.profile;
    if (on) {
      this.voiced = true; this.voiceOnMs = ms;
      // Attach the attack to the nearest note start within the onset window.
      let best = -1, bestD = Infinity;
      const i = noteIndexAt(notes, ms + p.onsetMs);
      for (let k = Math.max(0, i - 1); k <= Math.min(notes.length - 1, i + 1); k++) {
        const d = Math.abs(ms - notes[k].startMs);
        if (d <= p.onsetMs && d < bestD && this.accs[k].onsetErrMs === null) { best = k; bestD = d; }
      }
      if (best >= 0) { this.accs[best].onsetErrMs = ms - notes[best].startMs; this.accs[best].onsetKind = 'attack'; }
    } else {
      this.voiced = false;
      // A release counts for a note that is followed by a rest (or is last).
      let best = -1, bestD = Infinity;
      for (let k = 0; k < notes.length; k++) {
        const n = notes[k], next = notes[k + 1];
        if (next && next.startMs - n.endMs < 60) continue;
        const d = Math.abs(ms - n.endMs);
        if (d <= p.releaseMs && d < bestD) { best = k; bestD = d; }
      }
      if (best >= 0 && this.accs[best].releaseErrMs === null) this.accs[best].releaseErrMs = ms - notes[best].endMs;
    }
  }
  // One control sample. dtMs is the time since the previous sample.
  sample(ms, voiced, midi) {
    const dt = this.lastMs === null ? 0 : Math.max(0, Math.min(100, ms - this.lastMs));
    this.lastMs = ms;
    const notes = this.chart.notes, p = this.profile;
    const k = this.windowIndex(ms);
    const live = this.live;
    if (k < 0) {
      live.noteIndex = -1; live.cents = null; live.inTune = false;
      if (voiced && notes.length) {
        // Sustaining past a note that wanted a release = "forgot to stop".
        const prev = notes[noteIndexAt(notes, ms)];
        if (prev && ms > prev.endMs) this.accs[prev.index].overrunMs += dt;
        this.unexpectedMs += dt;
        if (!this.inUnexpected) { this.inUnexpected = true; this.unexpectedSegments++; }
      } else this.inUnexpected = false;
      return live;
    }
    this.inUnexpected = false;
    const n = notes[k], acc = this.accs[k];
    const inside = ms >= n.startMs && ms <= n.endMs;
    const target = targetMidiAt(n, ms);
    const cents = voiced ? 100 * (midi - target) : null;
    live.noteIndex = k; live.cents = cents;
    live.inTune = cents !== null && Math.abs(cents) <= p.toleranceCents;
    live.streakMs = live.inTune ? live.streakMs + dt : 0;
    if (!inside) return live;
    if (voiced) {
      acc.voicedMs += dt;
      acc.absCentsMs += Math.abs(cents) * dt;
      if (live.inTune) acc.inTuneMs += dt;
      if (acc.arrivalMs === null && live.inTune) acc.arrivalMs = ms - n.startMs;
      // Stability ignores the first 25 % (max 120 ms) of the note: the approach.
      const settleAt = n.startMs + Math.min(120, 0.25 * (n.endMs - n.startMs));
      if (ms >= settleAt) { acc.centsSum += cents; acc.centsSq += cents * cents; acc.settledN++; acc.settledMs += dt; acc.settled.push(cents); }
      // Legato entry: voice was already on before the note → judge arrival.
      if (acc.onsetErrMs === null && this.voiceOnMs !== null && this.voiceOnMs < n.startMs - p.onsetMs && live.inTune) {
        acc.onsetErrMs = ms - n.startMs; acc.onsetKind = 'legato';
      }
    }
    return live;
  }
  // Running measurements of one note (for live feedback while playing).
  peek(k) {
    const a = this.accs[k]; if (!a) return null;
    const d = a.note.endMs - a.note.startMs;
    return { inTune: Math.min(1, a.inTuneMs / d), coverage: Math.min(1, a.voicedMs / d), meanAbsCents: a.voicedMs ? a.absCentsMs / a.voicedMs : null };
  }
  finalize() {
    const p = this.profile;
    const results = this.accs.map(acc => {
      const n = acc.note, dur = n.endMs - n.startMs;
      const coverage = Math.min(1, acc.voicedMs / dur), inTune = Math.min(1, acc.inTuneMs / dur);
      const meanAbsCents = acc.voicedMs > 0 ? acc.absCentsMs / acc.voicedMs : null;
      let stability = null, vibrato = null;
      if (acc.settledN >= 4) {
        const mean = acc.centsSum / acc.settledN;
        stability = Math.sqrt(Math.max(0, acc.centsSq / acc.settledN - mean * mean));
        vibrato = detectVibrato(acc.settled, acc.settledMs);
      }
      const needsRelease = (() => { const next = this.chart.notes[n.index + 1]; return !next || next.startMs - n.endMs >= 60; })();
      const grade = inTune >= 0.7 ? 'clean' : coverage >= 0.5 && meanAbsCents !== null && meanAbsCents <= p.toleranceCents * 2.5 ? 'rough' : coverage > 0.1 ? 'sour' : 'miss';
      return {
        id: n.id, index: n.index, kind: n.kind, midi: n.midi, toMidi: n.toMidi, startMs: n.startMs, endMs: n.endMs,
        coverage, inTune, meanAbsCents, stability, vibrato,
        onsetErrMs: acc.onsetErrMs, onsetKind: acc.onsetKind, arrivalMs: acc.arrivalMs,
        releaseErrMs: acc.releaseErrMs, needsRelease, overrunMs: acc.overrunMs, grade,
      };
    });
    const totalMs = results.reduce((s, r) => s + (r.endMs - r.startMs), 0) || 1;
    const w = r => (r.endMs - r.startMs) / totalMs;
    const onsets = results.filter(r => r.onsetErrMs !== null).map(r => r.onsetErrMs);
    const releases = results.filter(r => r.releaseErrMs !== null).map(r => r.releaseErrMs);
    const longs = results.filter(r => r.kind === 'long' && r.stability !== null);
    const summary = {
      profile: this.profileId,
      notes: results.length,
      clean: results.filter(r => r.grade === 'clean').length,
      rough: results.filter(r => r.grade === 'rough').length,
      sour: results.filter(r => r.grade === 'sour').length,
      miss: results.filter(r => r.grade === 'miss').length,
      inTune: results.reduce((s, r) => s + r.inTune * w(r), 0),
      coverage: results.reduce((s, r) => s + r.coverage * w(r), 0),
      meanAbsCents: weightedMean(results.filter(r => r.meanAbsCents !== null).map(r => [r.meanAbsCents, r.endMs - r.startMs])),
      onsetMeanMs: onsets.length ? onsets.reduce((a, b) => a + b, 0) / onsets.length : null,
      onsetSpreadMs: onsets.length > 1 ? std(onsets) : null,
      onsetHit: onsets.length,
      releaseMeanMs: releases.length ? releases.reduce((a, b) => a + b, 0) / releases.length : null,
      releasesNeeded: results.filter(r => r.needsRelease).length,
      releaseHit: releases.length,
      overrunMs: results.reduce((s, r) => s + r.overrunMs, 0),
      unexpectedMs: this.unexpectedMs, unexpectedSegments: this.unexpectedSegments,
      longStability: longs.length ? longs.reduce((s, r) => s + r.stability, 0) / longs.length : null,
      vibratoNotes: results.filter(r => r.vibrato).length,
    };
    summary.scores = scoreAll(results, summary, p, lengthOf(this.chart));
    this.finalized = { results, summary };
    return this.finalized;
  }
}

function weightedMean(pairs) {
  const w = pairs.reduce((s, [, d]) => s + d, 0);
  return w ? pairs.reduce((s, [v, d]) => s + v * d, 0) / w : null;
}
function std(xs) { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length); }

// A vibrato is a deliberate, regular wave: at least two full cycles in a row,
// 3.5–9 Hz, up to 90 cents either side, each swing much like the one before.
// Sliding into a note and then correcting it also turns back and forth, but
// unevenly and only once or twice, so it does not count.
const TURN_CENTS = 10, MIN_SWINGS = 4;
export function detectVibrato(cents, durationMs) {
  if (cents.length < 12 || durationMs < 300) return null;
  const dt = durationMs / cents.length, turns = [];
  let top = 0, low = 0, dir = 0; // indexes of the highest and lowest point since the last turn
  for (let i = 1; i < cents.length; i++) {
    if (cents[i] > cents[top]) top = i;
    if (cents[i] < cents[low]) low = i;
    if (dir >= 0 && cents[top] - cents[i] >= TURN_CENTS) { if (top) turns.push(top); dir = -1; low = i; }
    else if (dir <= 0 && cents[i] - cents[low] >= TURN_CENTS) { if (low) turns.push(low); dir = 1; top = i; }
  }
  const alike = (a, b, least) => Math.min(a, b) >= least * Math.max(a, b);
  let run = [], best = [];
  for (let k = 1; k < turns.length; k++) {
    const s = { ms: (turns[k] - turns[k - 1]) * dt, size: Math.abs(cents[turns[k]] - cents[turns[k - 1]]) }, last = run[run.length - 1];
    if (s.ms < 1000 / 18 - dt || s.ms > 1000 / 7 + dt || s.size > 180) { run = []; continue; }
    run = last && alike(s.ms, last.ms, 0.5) && alike(s.size, last.size, 0.5) ? [...run, s] : [s];
    if (run.length > best.length) best = run;
  }
  if (best.length < MIN_SWINGS) return null;
  const sum = k => best.reduce((a, s) => a + s[k], 0);
  return { rateHz: best.length * 500 / sum('ms'), depthCents: sum('size') / best.length / 2 };
}

export function scoreAll(results, summary, profile, length = 1) {
  if (!results.length) return { timeInTune: null, deviation: null, articulation: null };
  const totalMs = results.reduce((s, r) => s + (r.endMs - r.startMs), 0);
  const timeInTune = 100 * summary.inTune;
  const deviation = 100 * results.reduce((s, r) => {
    const dev = r.meanAbsCents === null ? 100 : Math.min(100, r.meanAbsCents);
    const part = r.coverage * (1 - dev / 100);
    return s + part * (r.endMs - r.startMs) / totalMs;
  }, 0);
  const art = results.map(r => {
    const on = r.onsetErrMs === null ? 0 : 1 - Math.min(1, Math.abs(r.onsetErrMs) / profile.onsetMs) * 0.6;
    const arrive = r.arrivalMs === null ? 0 : 1 - Math.min(1, r.arrivalMs / 250) * 0.5;
    const rel = !r.needsRelease ? 1 : r.releaseErrMs === null ? 0.3 : 1 - Math.min(1, Math.abs(r.releaseErrMs) / profile.releaseMs) * 0.5;
    return (on + arrive + rel) / 3;
  });
  const unexpectedPenalty = Math.min(0.3, summary.unexpectedMs / 10000 / length);
  const articulation = 100 * Math.max(0, art.reduce((a, b) => a + b, 0) / art.length - unexpectedPenalty);
  return { timeInTune, deviation, articulation };
}
