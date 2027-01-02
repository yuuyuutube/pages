// The hall, made from single people: each has a place, a voice and a little
// lateness of their own. Pure: returns [left, right] samples.

const biquad = (sr, hz, q) => { // band-pass with unit gain at its centre
  const w = 2 * Math.PI * hz / sr, a = Math.sin(w) / (2 * q), n = 1 + a;
  return [a / n, -2 * Math.cos(w) / n, (1 - a) / n];
};
function level(ch, peak) {
  let max = 0; for (const c of ch) for (const x of c) max = Math.max(max, Math.abs(x));
  if (max) for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= peak / max;
  return ch;
}

// One clap of `people` together, almost.
export function clapSamples(sr, people, rnd = Math.random) {
  const len = Math.floor(sr * 0.16), L = new Float32Array(len), R = new Float32Array(len);
  for (let p = 0; p < people; p++) {
    const pan = rnd(), at = 1 + Math.floor((0.004 + rnd() * 0.034) * sr), tone = 0.25 + rnd() * 0.4, amp = 0.6 + rnd() * 0.8;
    let lp = 0;
    for (let i = 0, n = Math.floor(sr * 0.045); i < n && at + i < len; i++) {
      const x = rnd() * 2 - 1; lp += (x - lp) * tone;
      const v = (x - lp) * Math.exp(-i / (sr * 0.008)) * amp;
      L[at + i] += v * (1 - pan * 0.7); R[at + i] += v * (0.3 + pan * 0.7);
    }
  }
  return level([L, R], 0.9);
}

// What the hall calls. A word is a line of moments in between which the voice
// glides: [seconds, formants, voice, breath, pitch (1 = the speaker's own)].
export const CHANT_KE = 0.36; // seconds from 安 to 可, and about that from BRA to VO
// Calling for an encore, they shout BRAVO! and 安可！ in turn.
export const bravoCall = k => k % 2 === 0;
// How loud the k-th call is: up over the first eight, then swelling and easing
// so that it can go on for minutes.
export const bisLevel = k => (k < 8 ? 0.3 + 0.7 * k / 7 : 0.8 + 0.2 * Math.cos((k - 7) / 10 * 2 * Math.PI));
const K = CHANT_KE, AN = [900, 1450, 2600], N = [300, 1500, 2900], KH = [1350, 1750, 3000], OU1 = [610, 960, 2650], OU2 = [380, 740, 2450];
const B = [250, 850, 2200], R = [380, 1100, 1600], AH = [860, 1300, 2550], V = [230, 1000, 2300], O1 = [640, 1100, 2650], O2 = [500, 900, 2600], O = [480, 850, 2500], EH = [560, 1850, 2600], I = [330, 2200, 2900], U = [380, 820, 2400];
const WORDS = {
  // 「安可！」, said the way a concert crowd says it, 安口 (ān kǒu): 安 held high,
  // closing into the "n"; a long puff of air for the "k" (a short one turns it
  // into a "g"); 口 thrown down, its lips closing from "o" to "u".
  chant: [[0, AN, 0, 0, 1.08], [0.015, AN, 1, 0.05, 1.08], [0.13, AN, 1, 0.05, 1.08], [0.19, N, 0.5, 0.02, 1.08], [K - 0.09, N, 0.5, 0.02, 1.08], [K - 0.06, N, 0, 0, 1.08], [K - 0.012, KH, 0, 0, 1.12],
    [K - 0.004, KH, 0, 9, 1.12], [K + 0.02, KH, 0, 7, 1.12], [K + 0.123, KH, 0, 5, 1.14], [K + 0.135, OU1, 0.7, 0.1, 1.16], [K + 0.175, OU1, 1, 0.05, 1.16], [K + 0.245, OU1, 1, 0.05, 1.08], [K + 0.385, OU2, 0.85, 0.05, 0.92], [K + 0.505, OU2, 0, 0, 0.82]],
  // BRAVO! – "bra" short, "vo" long, high, and falling.
  bravo: [[0, B, 0, 0, 0.95], [0.01, B, 0.25, 0, 0.95], [0.035, B, 0.25, 0, 0.97], [0.04, R, 1, 0.3, 1], [0.09, R, 0.9, 0.03, 1], [0.15, AH, 1, 0.05, 1.03], [0.25, AH, 1, 0.05, 1.06], [0.3, V, 0.12, 0.03, 1.06], [0.38, V, 0.12, 0.05, 1.08],
    [0.405, O1, 1, 0.06, 1.35], [0.5, O1, 1, 0.06, 1.35], [0.74, O2, 0.8, 0.06, 1.19], [0.9, O2, 0, 0, 0.8]],
  // 嘿！
  hey: [[0, EH, 0, 0, 1.2], [0.02, EH, 0, 0.5, 1.2], [0.05, EH, 0.3, 0.4, 1.25], [0.075, EH, 1, 0.12, 1.3], [0.17, EH, 1, 0.1, 1.25], [0.27, I, 0.7, 0.08, 1.05], [0.36, I, 0, 0, 0.9]],
  // 喔～ climbing while the phrase does; cut off where the high note comes.
  rise: [[0, O, 0, 0, 0.8], [0.25, O, 0.35, 0.06, 0.85], [0.6, O, 0.7, 0.08, 1.05], [0.98, O, 1, 0.1, 1.5], [1.08, O, 0, 0, 1.55]],
  // 嗚呼！
  whoo: [[0, U, 0, 0, 1.2], [0.04, U, 0.3, 0.35, 1.2], [0.09, U, 1, 0.12, 1.3], [0.35, U, 1, 0.12, 2], [0.6, U, 0.9, 0.12, 1.95], [0.95, U, 0, 0, 1.3]],
};
export const SHOUTS = Object.keys(WORDS);

// Who is in the hall. Each calls in a voice of their own: pitch in Hz, size of the
// head (small = bright), breath and rasp in the voice, pace, and how far the
// melody of the word is carried.
const CAST = [
  { hz: 132, size: 1, breath: 0.04, rasp: 0, pace: 1, sweep: 1 },          // a man
  { hz: 212, size: 1.15, breath: 0.05, rasp: 0, pace: 0.97, sweep: 1.1 }, // a woman
  { hz: 96, size: 0.9, breath: 0.03, rasp: 0.15, pace: 1.07, sweep: 0.8 }, // a deep one
  { hz: 268, size: 1.27, breath: 0.05, rasp: 0, pace: 0.96, sweep: 0.9 },  // a child
  { hz: 158, size: 1.03, breath: 0.14, rasp: 0.35, pace: 1.02, sweep: 1.1 }, // hoarse from cheering
  { hz: 236, size: 1.18, breath: 0.03, rasp: 0, pace: 1.03, sweep: 1.25 },  // a shrill one
];
export const VOICES = CAST.length;

// One person calling a word, in one channel.
export function soloSamples(sr, word, voice, rnd = Math.random) {
  const line = WORDS[word], who = CAST[voice % VOICES], BLOCK = 64, total = line[line.length - 1][0], out = new Float32Array(Math.floor(sr * (total * who.pace + 0.05)));
  const st = [0, 1, 2].map(() => [0, 0, 0, 0]); let co = null, phase = rnd(), drift = 0, k = 0, turn = 0, rough = 1;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr / who.pace; if (t >= total) break;
    while (line[k + 1][0] <= t) k++;
    const [t0, f, v0, n0, b0] = line[k], [t1, g, v1, n1, b1] = line[k + 1], u = (t - t0) / (t1 - t0), mix = (x, y) => x + (y - x) * u;
    if (i % BLOCK === 0) { co = f.map((hz, j) => biquad(sr, Math.min(sr * 0.45, mix(hz, g[j]) * who.size), [5, 8, 9][j])); drift += (rnd() - 0.5) * 0.004; }
    phase += who.hz * mix(b0, b1) ** who.sweep * (1 + drift) / sr;
    if (phase >= 1) { phase -= Math.floor(phase); turn ^= 1; rough = 1 - who.rasp * (turn ? 0.55 : 0) - who.rasp * rnd() * 0.35; } // a hoarse voice beats unevenly
    const voiced = mix(v0, v1), src = (1 - 2 * phase) * voiced * rough + (rnd() * 2 - 1) * (mix(n0, n1) + who.breath * voiced);
    let v = 0;
    for (let j = 0; j < 3; j++) {
      const [b, a1, a2] = co[j], s = st[j], y = b * (src - s[1]) - a1 * s[2] - a2 * s[3];
      s[1] = s[0]; s[0] = src; s[3] = s[2]; s[2] = y; v += y * [1, -0.6, 0.33][j]; // signs in turn: alike, they would cancel out between the formants
    }
    out[i] = v;
  }
  return level([out], 0.9)[0];
}

// `people` calling together: one in front, the others around and a little late.
// take: who is in front, always one whose words come out clearly; the next take is
// another mixture. solo(voice) gives the
// samples of one person, so that the same people can be used again.
const FRONT = [0, 1, 4, 2];
export const TAKES = FRONT.length;
export function shoutSamples(sr, word, people, rnd = Math.random, take = 0, solo = v => soloSamples(sr, word, v, rnd)) {
  const line = WORDS[word], len = Math.floor(sr * (line[line.length - 1][0] * 1.16 + 0.12)), L = new Float32Array(len), R = new Float32Array(len), cast = [];
  for (let p = 0; p < people; p++) {
    const v = (FRONT[take % TAKES] + p) % VOICES, x = cast[v] = cast[v] || solo(v), again = Math.floor(p / VOICES);
    const rate = 1 + (again % 2 ? 1 : -1) * again * 0.045 + (rnd() - 0.5) * 0.05, at = Math.floor((0.004 + (p ? rnd() * 0.032 : 0)) * sr), amp = p ? 0.45 + rnd() * 0.35 : 1;
    const pan = people === 1 ? 0.3 + rnd() * 0.4 : p ? (p % 2 ? 0 : 0.6) + rnd() * 0.4 : 0.5;
    for (let i = at; i < len; i++) {
      const q = (i - at) * rate, j = Math.floor(q); if (j + 1 >= x.length) break;
      const y = (x[j] + (x[j + 1] - x[j]) * (q - j)) * amp; L[i] += y * (1 - pan * 0.7); R[i] += y * (0.3 + pan * 0.7);
    }
  }
  return level([L, R], 0.9);
}
