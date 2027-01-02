// What the curtain call announces. Reads one finished take and returns how
// many flowers the audience throws, the award it earns, one true remark about
// the playing, and the few seconds worth hearing again.
// Every award is praise; only the angle differs. The award is about one take;
// the rank that grows over many takes is in career.js.

import { lengthOf } from './chart.js';
import { voiceEdges } from './rejudge.js';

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
  '傳奇之夜', '漸入佳境', '開場就驚豔', '絲綢連音', '彈珠斷奏', '人體節拍器', '一步到位', '快嘴歌手', '高音征服者', '低音暖爐',
  '大嘴歌王', '悄悄話歌手', '嘴型魔術師',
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

// What stands out in a take: [strength, award] for every trait that can be told
// from it. Each is measured against how takes usually come out: 0 = as usual,
// 1 = clearly more than usual, 2 = twice as far. That keeps them comparable, so
// no trait wins just because its number is bigger.
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const inTuneOf = rs => { const ms = rs.reduce((a, r) => a + r.endMs - r.startMs, 0); return ms ? rs.reduce((a, r) => a + r.inTune * (r.endMs - r.startMs), 0) / ms : 0; };
export function traitsOf(res, log, chart) {
  const s = res.summary, rs = res.results, f = log.frames, length = lengthOf(chart), out = [];
  const add = (name, x, usual, marked) => { if (x != null) out.push([(x - usual) / (marked - usual), name]); };
  let bias = 0, biasN = 0, slide = 0, path = 0, voicedMs = 0, mouthMs = 0, mouthMove = 0;
  for (let i = 1; i < f.t.length; i++) {
    if (!f.v[i]) continue;
    const dt = f.t[i] - f.t[i - 1];
    voicedMs += dt; mouthMs += (f.mouth[i] ?? 0.6) * dt;
    if (f.v[i - 1]) { slide += Math.abs(f.midi[i] - f.midi[i - 1]); mouthMove += Math.abs((f.mouth[i] ?? 0.6) - (f.mouth[i - 1] ?? 0.6)); }
    if (f.cents[i] != null && Math.abs(f.cents[i]) < 300) { bias += f.cents[i]; biasN++; }
  }
  for (let i = 1; i < rs.length; i++) path += Math.abs(rs[i].midi - rs[i - 1].midi);
  bias = biasN ? bias / biasN : 0;

  // Pitch: waves, steadiness, leaning up or down, sliding.
  const room = rs.filter(r => r.endMs - r.startMs >= 450 && r.coverage >= 0.5), waves = rs.filter(r => r.vibrato).length;
  if (waves >= 4) add('顫音詩人', waves / Math.max(8, room.length), 0.1, 0.35);
  const longs = rs.filter(r => r.kind === 'long');
  if (s.longStability != null && longs.length >= 3) add('長音守護者', inTuneOf(longs), 0.8, 0.92);
  add('飛得比譜高', bias, 4, 16);
  add('低空飛行家', -bias, 4, 16);
  if (path && waves < 4) add('滑音探險家', slide / path, 1, 2.5);

  // Time: early, late, exact, and sound where the notes have none.
  // Only notes begun with the voice: in a joined one the pitch always arrives a little late.
  const starts = rs.filter(r => r.onsetKind === 'attack').map(r => r.onsetErrMs), late = mean(starts);
  if (starts.length >= Math.max(5, rs.length * 0.3)) {
    add('搶先一步', -late, 0, 40);
    add('慢半拍的浪漫', late, 20, 60);
    if (Math.abs(late) < 30) add('人體節拍器', -Math.sqrt(mean(starts.map(x => (x - late) ** 2))), -50, -30);
  }
  add('捨不得停', s.overrunMs / length, 500, 2500);
  add('即興作曲家', s.unexpectedMs / length, 1000, 4500);

  // Joined or separate: how the voice goes from note to note where no rest is written.
  const offs = voiceEdges(log).filter(e => !e.on).map(e => e.ms);
  let joints = 0, joined = 0, k = 0;
  for (let i = 1; i < rs.length; i++) {
    const a = rs[i - 1], b = rs[i];
    if (b.startMs - a.endMs > 120 || a.coverage < 0.3 || b.coverage < 0.3) continue;
    joints++;
    const from = a.startMs + (a.endMs - a.startMs) / 4, to = (b.startMs + b.endMs) / 2;
    while (k < offs.length && offs[k] < from) k++;
    if (!(k < offs.length && offs[k] < to)) joined++;
  }
  if (joints >= 10) {
    add('絲綢連音', joined / joints, 0.6, 0.9);
    const held = mean(rs.filter(r => r.coverage >= 0.15).map(r => r.coverage));
    if (joined / joints < 0.15) add('彈珠斷奏', -held, -0.85, -0.65);
  }

  // Where it went best: later, at the start, on leaps, in fast notes, high or low.
  if (rs.length >= 16) {
    const half = rs.length >> 1, quarter = rs.length >> 2, all = s.inTune;
    add('漸入佳境', inTuneOf(rs.slice(half)) - inTuneOf(rs.slice(0, half)), 0.02, 0.14);
    add('開場就驚豔', inTuneOf(rs.slice(0, quarter)) - inTuneOf(rs.slice(quarter)), 0.03, 0.17);
    const leaps = rs.filter((r, i) => i && Math.abs(r.midi - rs[i - 1].midi) >= 3);
    if (leaps.length >= 8) add('一步到位', inTuneOf(leaps) - all, -0.04, 0.08);
    const fast = rs.filter(r => r.endMs - r.startMs < 240);
    if (fast.length >= 12) add('快嘴歌手', inTuneOf(fast), 0.5, 0.72);
    const byPitch = [...rs].sort((a, b) => a.midi - b.midi), low = byPitch.slice(0, quarter), high = byPitch.slice(-quarter);
    if (inTuneOf(high) >= 0.6) add('高音征服者', inTuneOf(high) - all, 0.02, 0.13);
    if (inTuneOf(low) >= 0.6) add('低音暖爐', inTuneOf(low) - all, 0.02, 0.13);
  }

  // The mouth: wide, nearly shut, or never still.
  if (voicedMs > 3000) {
    add('大嘴歌王', mouthMs / voicedMs, 0.68, 0.85);
    add('悄悄話歌手', -mouthMs / voicedMs, -0.5, -0.32);
    add('嘴型魔術師', mouthMove / (voicedMs / 1000), 0.3, 1);
  }
  return out.sort((a, b) => b[0] - a[0]);
}

const STANDS_OUT = 0.5; // half way to clearly more than usual
// The most pronounced trait gives the award; a take without one is called by its
// flowers. Of several traits that qualify, one not announced in the last takes
// (`recent`, award names) goes first. A full house is named as such, unless it
// was just announced and the take has something else to tell.
function award(res, log, chart, points, recent) {
  if (res.summary.coverage < 0.05) return '致敬 4 分 33 秒';
  if (points >= 92) return '傳奇之夜';
  const flowers = flowersOf(points), names = traitsOf(res, log, chart).filter(x => x[0] >= STANDS_OUT).map(x => x[1]);
  if (flowers === 5) names.unshift(TIER[5]);
  return names.find(n => !recent.includes(n)) || names[0] || TIER[flowers];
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

export function verdictOf(res, log, chart, recent = []) {
  if (!res) {
    const t = log.frames.t;
    return verdictFrom([null, AWARDS.indexOf('即興首演'), 6, (t[t.length - 1] - t[0]) / 1000, 0]);
  }
  const points = pointsOf(res.summary);
  return verdictFrom([points, AWARDS.indexOf(award(res, log, chart, points, recent)), ...remark(res)]);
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
