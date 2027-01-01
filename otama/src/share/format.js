// A shared replay. Pure functions, used by the game and by the short-link
// service (replay-api/), which runs the same check before it stores anything.
//
// It carries the notes as they were and the result as it was announced, so a
// later change to a level or to judging leaves old links alone. Only numbers
// and fixed ids: no free text, so the public service cannot be used as a board.
//
// {
//   v: 1, game: 'otama', song: 'birthday-waltz',
//   chart: { id: 'birthday-waltz-full', from, to, notes: [[startMs, endMs, midi, toMidi or 0, kind], …] },
//   play: { model, range, curve, voice, theme, judge, vibrato },
//   verdict: [points or null, award, remark, a, b],       // core/verdict.js
//   voice: [on, off, on, off, …],                          // ms
//   keys: [[ms, cents, position ‰, mouth %], …],           // straight lines in between
// }
import { targetMidiAt, activeNote } from '../core/chart.js';
import { MODEL_IDS } from '../core/models.js';
import { RANGES, CURVES } from '../core/pitch.js';
import { JUDGE_PROFILES } from '../core/judge.js';
import { voiceEdges } from '../core/rejudge.js';
import { AWARDS, REMARKS } from '../core/verdict.js';
import { LOG_FORMAT, LOG_VERSION } from '../core/recorder.js';

export const REPLAY_VERSION = 1;
const KINDS = ['note', 'long', 'glide'], STEP_MS = 5, MAX_MS = 20 * 60 * 1000;
// How far the straight lines may stray: 2 cents, 3 ‰ of the neck, 3 % of the
// mouth. Nobody hears the pitch of a silent moment, so there it may be looser.
const LOUD = [2, 3, 3], QUIET = [30, 15, 10];

// Keep only the points that straight lines cannot stand in for. `must` marks
// frames that stay whatever happens (where the voice starts and stops).
function thin(rows, loud, must) {
  const out = [rows[0]];
  let a = 0, lo, hi;
  const reset = () => { lo = [-Infinity, -Infinity, -Infinity]; hi = [Infinity, Infinity, Infinity]; };
  reset();
  for (let j = 1; j < rows.length; j++) {
    const dt = rows[j][0] - rows[a][0], slope = k => (rows[j][k + 1] - rows[a][k + 1]) / dt;
    if (j - 1 > a && (must.has(j - 1) || [0, 1, 2].some(k => slope(k) < lo[k] || slope(k) > hi[k]))) { a = j - 1; out.push(rows[a]); reset(); }
    const tol = loud[j] ? LOUD : QUIET, d = rows[j][0] - rows[a][0];
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.max(lo[k], (rows[j][k + 1] - tol[k] - rows[a][k + 1]) / d);
      hi[k] = Math.min(hi[k], (rows[j][k + 1] + tol[k] - rows[a][k + 1]) / d);
    }
  }
  if (rows.length > 1) out.push(rows[rows.length - 1]);
  return out;
}

// take: { log, chart, verdict }; song: the id in songs.js, or the exercise's.
export function packTake({ log, chart, verdict }, song) {
  const f = log.frames, m = log.meta, edges = voiceEdges(log), rows = [], loud = [], must = new Set(), at = [];
  for (let i = 0; i < f.t.length; i++) {
    const row = [Math.round(f.t[i]), Math.round(f.midi[i] * 100), Math.round(f.pos[i] * 1000), Math.round(f.mouth[i] * 100)];
    // Several frames in one millisecond: the last one counts.
    if (rows.length && row[0] <= rows[rows.length - 1][0]) { row[0] = rows[rows.length - 1][0]; rows[rows.length - 1] = row; loud[rows.length - 1] = f.v[i]; } else { rows.push(row); loud.push(f.v[i]); }
    at.push(rows.length - 1);
  }
  for (const e of edges) { must.add(at[e.i]); must.add(Math.max(0, at[e.i] - 1)); }
  return checkReplay({
    v: REPLAY_VERSION, game: 'otama', song,
    chart: { id: chart.challenge, from: chart.playFromMs, to: Number.isFinite(chart.playToMs) ? chart.playToMs : 0, notes: chart.notes.map(n => [n.startMs, n.endMs, n.midi, n.toMidi ?? 0, KINDS.indexOf(n.kind)]) },
    play: { model: m.model, range: m.params.range, curve: m.params.curve, voice: m.voice, theme: m.theme, judge: m.judge, vibrato: m.vibrato || 0 },
    verdict: verdict.code, voice: edges.map(e => e.ms), keys: thin(rows, loud, must),
  });
}

// Checks data of unknown origin and rebuilds it from the fields it knows.
export function checkReplay(d) {
  const bad = what => { throw new Error(`重播格式不符：${what}`); };
  const num = (x, lo, hi, what) => (typeof x === 'number' && x >= lo && x <= hi ? x : bad(what));
  const int = (x, lo, hi, what) => (Number.isInteger(x) ? num(x, lo, hi, what) : bad(what));
  const id = (x, what) => (typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x) ? x : bad(what));
  const of = (x, keys, what) => (typeof x === 'string' && keys.includes(x) ? x : bad(what));
  const obj = (x, what) => (x && typeof x === 'object' ? x : bad(what));
  const list = (x, min, max, what) => (Array.isArray(x) && x.length >= min && x.length <= max ? x : bad(what));
  const rows = (x, min, max, width, what) => (list(x, min, max, what).every(r => Array.isArray(r) && r.length === width) ? x : bad(what));
  const rising = (xs, gap, what) => (xs.every((x, i) => !i || x >= xs[i - 1] + gap) ? xs : bad(what));
  if (obj(d, '內容').v !== REPLAY_VERSION || d.game !== 'otama') bad('版本');
  const c = obj(d.chart, 'chart'), p = obj(d.play, 'play'), [points, award, remark, a, b] = list(d.verdict, 5, 5, 'verdict');
  const notes = rows(c.notes, 0, 4000, 5, 'notes').map(([s, e, m, to, k]) => [num(s, 0, MAX_MS, 'note'), num(e, s, MAX_MS, 'note'), num(m, 1, 127, 'note'), num(to, 0, 127, 'note'), int(k, 0, KINDS.length - 1, 'note')]);
  if (notes.some((n, i) => i && n[0] < notes[i - 1][0])) bad('notes');
  const keys = rows(d.keys, 2, 40000, 4, 'keys').map(([t, m, pos, mouth]) => [int(t, -60000, MAX_MS, 'key'), int(m, 0, 12700, 'key'), int(pos, 0, 1000, 'key'), int(mouth, 0, 100, 'key')]);
  rising(keys.map(k => k[0]), 1, 'keys');
  return {
    v: REPLAY_VERSION, game: 'otama', song: id(d.song, 'song'),
    chart: { id: id(c.id, 'chart.id'), from: num(c.from, 0, MAX_MS, 'from'), to: num(c.to, 0, MAX_MS, 'to'), notes },
    play: { model: of(p.model, MODEL_IDS, 'model'), range: of(p.range, Object.keys(RANGES), 'range'), curve: of(p.curve, Object.keys(CURVES), 'curve'), voice: id(p.voice, 'voice'), theme: id(p.theme, 'theme'), judge: of(p.judge, Object.keys(JUDGE_PROFILES), 'judge'), vibrato: num(p.vibrato, 0, 100, 'vibrato') },
    verdict: [points === null ? null : int(points, 0, 100, 'points'), int(award, 0, AWARDS.length - 1, 'award'), int(remark, 0, REMARKS.length - 1, 'remark'), num(a, 0, 1e5, 'remark'), num(b, 0, 1e5, 'remark')],
    voice: rising(list(d.voice, 0, 8000, 'voice').map(t => num(t, -60000, MAX_MS, 'voice')), 0, 'voice'),
    keys,
  };
}

// Back to a performance log and the notes it was played to. `chart` is the
// level as the game has it now; the replay's own notes replace its notes.
export function unpackTake(d, chart) {
  const notes = d.chart.notes.map(([startMs, endMs, midi, to, k], index) => ({ id: `n${index}`, index, startMs, endMs, midi, ...(to ? { toMidi: to } : {}), kind: KINDS[k], sources: [] }));
  const played = { ...chart, notes, ...(notes.length ? { playFromMs: d.chart.from, playToMs: d.chart.to } : {}) };
  const { keys, voice } = d, f = { t: [], pos: [], midi: [], v: [], mouth: [], target: [], cents: [] };
  const last = keys[keys.length - 1][0];
  let k = 0, e = 0;
  for (let t = keys[0][0]; ; t = Math.min(last, t + STEP_MS)) {
    while (k < keys.length - 2 && keys[k + 1][0] <= t) k++;
    while (e < voice.length && voice[e] <= t) e++;
    const [a, b] = [keys[k], keys[k + 1]], u = (t - a[0]) / (b[0] - a[0]), at = i => a[i] + (b[i] - a[i]) * u;
    const midi = at(1) / 100, on = e % 2, n = activeNote(played, t), target = n ? targetMidiAt(n, t) : null;
    f.t.push(t); f.midi.push(midi); f.pos.push(at(2) / 1000); f.mouth.push(at(3) / 100); f.v.push(on);
    f.target.push(target); f.cents.push(on && target != null ? 100 * (midi - target) : null);
    if (t === last) break;
  }
  const { model, range, curve, ...meta } = d.play;
  const events = voice.map((t, i) => ({ t, kind: 'voice', value: i % 2 === 0, source: null }));
  return { chart: played, log: { format: LOG_FORMAT, version: LOG_VERSION, tuningHz: 440, meta: { ...meta, model, params: { range, curve } }, events, frames: f } };
}
