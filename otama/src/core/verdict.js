// What the curtain call announces. Reads one finished take and returns how
// many flowers the audience throws, the award it earns, one true remark about
// the playing, and the few seconds worth hearing again.
// Every award is praise; only the angle differs.

import { lengthOf } from './chart.js';

const clamp01 = x => Math.max(0, Math.min(1, x));

// Provisional single number, mixed from the three methods in judge.js.
export function pointsOf(summary) {
  const s = summary.scores;
  return Math.round(0.5 * s.timeInTune + 0.3 * s.deviation + 0.2 * s.articulation);
}
export const flowersOf = points => (points >= 80 ? 5 : points >= 60 ? 4 : points >= 40 ? 3 : points >= 20 ? 2 : 1);

const TIER = { 5: '滿場起立', 4: '安可聲不斷', 3: '漂亮的一晚', 2: '獨門唱腔', 1: '前衛藝術家' };

// Shared replays refer to these by position: add at the end, never reorder.
export const AWARDS = [
  TIER[1], TIER[2], TIER[3], TIER[4], TIER[5], '致敬 4 分 33 秒', '顫音詩人', '長音守護者', '捨不得停', '即興作曲家',
  '搶先一步', '慢半拍的浪漫', '飛得比譜高', '低空飛行家', '滑音探險家', '即興首演',
];
export const REMARKS = [
  () => '全場安靜到聽得見呼吸',
  n => `${n} 個音，全部唱準`,
  (k, sec) => `第 ${k} 個音撐了 ${sec.toFixed(1)} 秒，穩穩的`,
  n => `有一段連續 ${n} 個音都唱準了`,
  n => `有 ${n} 個音，準得剛剛好`,
  () => '這個版本，世界上只有一個',
  sec => `${sec.toFixed(0)} 秒，世界上只有這一版`,
];
// code: [points or null, award, remark, and the two numbers the remark may use].
// A shared replay carries it, so later changes to judging never alter a result.
export function verdictFrom(code) {
  const [points, award, remark, a, b] = code;
  return { points, flowers: points == null ? 0 : flowersOf(points), award: AWARDS[award], remark: REMARKS[remark](a, b), code };
}

// Mean signed deviation (cents) and how far the voice slid, from the log.
function traits(log) {
  const f = log.frames; let sum = 0, n = 0, slide = 0, voiced = 0;
  for (let i = 1; i < f.t.length; i++) {
    if (!f.v[i]) continue;
    const dt = f.t[i] - f.t[i - 1];
    voiced += dt;
    if (f.v[i - 1]) slide += Math.abs(f.midi[i] - f.midi[i - 1]);
    if (f.cents[i] != null && Math.abs(f.cents[i]) < 300) { sum += f.cents[i]; n++; }
  }
  return { bias: n ? sum / n : 0, slide, voicedMs: voiced };
}

function award(res, log, chart, flowers) {
  const s = res.summary;
  if (s.coverage < 0.05) return '致敬 4 分 33 秒';
  if (flowers === 5) return TIER[5];
  const t = traits(log), length = lengthOf(chart);
  let path = 0;
  for (let i = 1; i < chart.notes.length; i++) path += Math.abs(chart.notes[i].midi - chart.notes[i - 1].midi);
  // [strength ≥ 1 qualifies, name]: the most pronounced trait wins.
  const c = [
    [s.vibratoNotes / 4 / length, '顫音詩人'],
    [s.longStability == null || s.coverage < 0.5 ? 0 : 12 / Math.max(1, s.longStability), '長音守護者'],
    [s.overrunMs / 2500 / length, '捨不得停'],
    [s.unexpectedMs / 4000 / length, '即興作曲家'],
    [s.onsetMeanMs == null || s.onsetHit < 5 ? 0 : -s.onsetMeanMs / 45, '搶先一步'],
    [s.onsetMeanMs == null || s.onsetHit < 5 ? 0 : s.onsetMeanMs / 60, '慢半拍的浪漫'],
    [t.bias / 35, '飛得比譜高'],
    [-t.bias / 35, '低空飛行家'],
    [path ? t.slide / path / 2.5 : 0, '滑音探險家'],
  ].filter(x => x[0] >= 1).sort((a, b) => b[0] - a[0]);
  return c.length ? c[0][1] : TIER[flowers];
}

// [remark, a, b]
function remark(res) {
  const s = res.summary, n = res.results;
  if (s.coverage < 0.05) return [0, 0, 0];
  if (s.clean === s.notes) return [1, s.notes, 0];
  const held = n.filter(r => r.grade === 'clean' && r.endMs - r.startMs >= 900 && r.stability != null && r.stability < 25)
    .sort((a, b) => (b.endMs - b.startMs) - (a.endMs - a.startMs))[0];
  if (held) return [2, held.index + 1, (held.endMs - held.startMs) / 1000];
  let run = 0, best = 0;
  for (const r of n) { run = r.grade === 'clean' ? run + 1 : 0; best = Math.max(best, run); }
  if (best >= 4) return [3, best, 0];
  return s.clean > 0 ? [4, s.clean, 0] : [5, 0, 0];
}

export function verdictOf(res, log, chart) {
  if (!res) {
    const t = log.frames.t;
    return verdictFrom([null, AWARDS.indexOf('即興首演'), 6, (t[t.length - 1] - t[0]) / 1000, 0]);
  }
  const points = pointsOf(res.summary);
  return verdictFrom([points, AWARDS.indexOf(award(res, log, chart, flowersOf(points))), ...remark(res)]);
}

// The 2–3.6 s worth hearing again: the truest stretch of a good take, the
// wildest one otherwise. Starts where the voice starts, so it opens cleanly.
export function highlightOf(log, flowers, { minMs = 2000, maxMs = 3600 } = {}) {
  const f = log.frames, N = f.t.length, good = flowers >= 3, worth = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) {
    let w = 0;
    const dt = i ? Math.min(50, f.t[i] - f.t[i - 1]) : 0;
    if (f.v[i]) {
      const c = f.cents[i] == null ? null : Math.abs(f.cents[i]);
      const speed = i && f.v[i - 1] && dt ? Math.abs(f.midi[i] - f.midi[i - 1]) / dt * 1000 : 0;
      if (good) w = c == null ? 0.2 : c <= 35 ? 1 : 0.1;
      else w = 0.3 + (c == null ? 0 : clamp01(c / 300)) + clamp01(speed / 40);
    }
    worth[i + 1] = worth[i] + w * dt;
  }
  let best = null, j = 0;
  for (let i = 0; i < N; i++) {
    if (!f.v[i] || (i && f.v[i - 1])) continue; // voice starts here
    j = Math.max(j, i);
    while (j < N - 1 && f.t[j + 1] - f.t[i] <= maxMs) j++;
    let end = j; // prefer to stop where the voice stops
    if (f.v[j]) for (let k = j; k > i && f.t[k] - f.t[i] >= minMs; k--) if (!f.v[k]) { end = k; break; }
    const score = worth[end + 1] - worth[i];
    if (!best || score > best.score) best = { score, fromMs: f.t[i], toMs: f.t[end] };
  }
  if (!best || best.toMs - best.fromMs < 250) return null;
  return { fromMs: best.fromMs, toMs: best.toMs };
}
