// 安可. A good take brings the hall to its feet calling for more (「安可」 is the
// same call as "bis", which is what the code says: `encore` is already the name
// of the whole curtain call, ui/encore.js).
//   after 精華        the same song from start to end, an ordinary performance
//   after the whole   a short reprise: the best-known phrase, faster and two
//                     semitones up, hall clapping along. Nothing in it is judged;
//                     the wilder it is sung, the more flowers fly.
// Pure functions of charts and samples.
import { hookChart, challengeId, parseChallenge } from './songs.js';

export const BIS_FLOWERS = 4; // flowers a take needs before they call for more
export const BIS_SEMIS = 2, BIS_RATE = 2 ** (BIS_SEMIS / 12); // the tape runs faster, so pitch and tempo go up together
const NECK = [55, 86]; // G3–D6

// What the hall is asking for after this take, or null.
// take: { chart, verdict, guest, bis }
export function bisAfter(take) {
  const p = parseChallenge(take.chart.challenge);
  if (!p || take.guest || (take.bis && take.bis.kind === 'reprise') || !(take.verdict.flowers >= BIS_FLOWERS)) return null;
  return p.song.whole && p.length.id === 'part'
    ? { kind: 'whole', id: challengeId(p.song.id, p.level.id, 'whole') }
    : { kind: 'reprise', id: take.chart.challenge };
}

// The reprise, cut from the chart just played. All times are its own clock:
// song time divided by the rate, so the backing only has to play that much faster.
export function repriseChart(chart, [fromMs, toMs], { rate = BIS_RATE, semis = BIS_SEMIS } = {}) {
  const k = hookChart(chart, [fromMs, toMs]), all = chart.notes;
  // The last note rings as written instead of being cut at the window.
  const lastNote = k.notes[k.notes.length - 1];
  lastNote.endMs = all.find(n => n.startMs === lastNote.startMs).endMs;
  // Two semitones up, or where that leaves the neck, an octave below that. A
  // passage that fills the whole neck stays up and leaves out the tips above it.
  const by = k.highMidi + semis > NECK[1] && k.lowMidi + semis - 12 >= NECK[0] ? semis - 12 : semis;
  const t = ms => ms / rate, pc = x => (x + semis + 12) % 12;
  const key = c => ({ ...c, tonic: pc(c.tonic), scale: c.scale.map(pc) });
  const notes = k.notes.filter(n => n.midi + by <= NECK[1]).map((n, index) => ({ ...n, index, startMs: t(n.startMs), endMs: t(n.endMs), midi: n.midi + by })), pitches = notes.map(n => n.midi);
  const beatMs = t(chart.beatMs), firstMs = notes[0].startMs, step = (beatMs < 500 ? 2 : 1) * beatMs;
  const bars = chart.barsMs.map(t), run = bars.filter(b => b <= firstMs - 4 * step + 2).pop() ?? 0;
  return {
    ...chart, ...(chart.scale ? key(chart) : {}), ...(chart.keyChange ? { keyChange: [].concat(chart.keyChange).map(c => ({ ...key(c), fromMs: t(c.fromMs) })) } : {}),
    id: `${chart.id}-bis`, whole: false, bis: true, bpm: chart.bpm * rate, beatMs, barsMs: bars, beatsMs: chart.beatsMs.map(t),
    notes, restsMs: [], lowMidi: Math.min(...pitches), highMidi: Math.max(...pitches),
    playFromMs: run, playToMs: notes[notes.length - 1].endMs + 700,
    audio: chart.audio.type === 'backing' ? { ...chart.audio, rate } : chart.audio,
  };
}

// Where the hall claps: on the beats, every other one where they fly by.
export function clapTimes(chart) {
  const beats = chart.beatsMs, pulse = chart.pulse * (chart.beatMs < 330 ? 2 : 1);
  const bar = chart.barsMs.filter(b => b <= chart.notes[0].startMs + 2).pop(), at = Math.max(0, beats.findIndex(b => b >= bar - 2));
  return beats.filter((b, i) => i >= at && (i - at) % pulse === 0 && b >= chart.notes[0].startMs - 2 && b < chart.playToMs - 300);
}

// Where a piece is at its highest: a few notes, high or long, well apart.
export function climaxes(chart, { most = 3, apartMs = 3200 } = {}) {
  const from = chart.notes[0].startMs + 2000, last = chart.notes.length - 1, picked = [];
  const worth = n => n.midi + Math.min(1500, n.endMs - n.startMs) / 300 + (n.index === last ? 4 : 0);
  for (const n of chart.notes.filter(n => n.startMs >= from).sort((a, b) => worth(b) - worth(a) || b.startMs - a.startMs))
    if (picked.length < most && picked.every(p => Math.abs(p.startMs - n.startMs) >= apartMs)) picked.push(n);
  return picked.map(n => n.startMs).sort((a, b) => a - b);
}
// What the hall calls during an encore, from the first note to the last: 嘿！ on
// the claps all along, louder as it goes on; a climbing 喔～ into each climax, and
// there everybody at once. Over a whole piece, which is sung for points, they call
// less often and lower. [{ ms, kind, people, vol, rate, top, throws }]
export function shoutPlan(chart) {
  const whole = !chart.bis, low = whole ? 0.7 : 1, tops = climaxes(chart, whole ? { most: 9, apartMs: 9000 } : {}), claps = clapTimes(chart), gap = (claps[claps.length - 1] - claps[0]) / (claps.length - 1), each = Math.max(1, Math.ceil((whole ? 1700 : 850) / gap));
  const first = chart.notes[0].startMs, span = chart.playToMs - first, plan = [];
  claps.forEach((ms, i) => {
    if (i % each || tops.some(t => ms > t - 1150 && ms < t + 900)) return;
    plan.push({ ms, kind: 'hey', people: (i / each) % 2 ? 5 : 7, vol: 0.26 + 0.14 * (ms - first) / span, rate: 1 });
  });
  tops.forEach((t, i) => {
    plan.push({ ms: Math.max(first, t - 1030), kind: 'rise', people: 9, vol: 0.34, rate: 1 });
    plan.push({ ms: t + 60, kind: 'whoo', people: 12, vol: 0.55, rate: 1, top: true, throws: !whole });
    plan.push({ ms: t + 260, kind: 'bravo', people: 1, vol: 0.42, rate: 1.04 }, { ms: t + 620, kind: 'bravo', people: 2, vol: 0.4, rate: i % 2 ? 0.93 : 1.1 });
  });
  return plan.map(c => ({ ...c, vol: c.vol * low })).sort((a, b) => a.ms - b.ms);
}

// How wild it gets. Singing at all earns flowers; sliding, shaking and working
// the mouth earn many more. Nothing ever takes one away.
export const FULL_HALL = 36;
export class Frenzy {
  constructor() { this.energy = 0; this.thrown = 0; this.last = null; }
  // One control sample; returns how many flowers fly now.
  sample(ms, voiced, midi, mouth = 0.5) {
    const p = this.last, dt = p ? Math.min(50, ms - p.ms) : 0;
    this.last = { ms, voiced, midi, mouth };
    if (!p || dt <= 0 || !voiced) return 0;
    const moved = p.voiced ? Math.abs(midi - p.midi) : 0, chewed = p.voiced ? Math.abs(mouth - p.mouth) : 0;
    this.energy += dt / 1000 * 0.55 + Math.min(moved, dt * 0.15) * 0.055 + chewed * 0.35;
    const due = Math.min(FULL_HALL, Math.floor(this.energy)) - this.thrown;
    this.thrown += Math.max(0, due);
    return Math.max(0, due);
  }
}

// Where flower i of the pile comes to rest: across the stage (-1 … 1, as a share
// of the room on that side), nearer or farther, its size and its lean. Fixed by i,
// so the pile looks the same on the stage, on the result and in the picture.
export function pileRest(i) {
  const f = x => x - Math.floor(x), side = i % 2 ? 1 : -1;
  return { across: side * (0.2 + 0.8 * f(0.13 + i * 0.618034)), dy: 0.1 + 0.75 * f(0.4 + i * 0.7549), size: 0.62 + 0.3 * f(i * 0.5698), lean: side * (1.1 + 0.9 * f(0.7 + i * 0.3247)) };
}
