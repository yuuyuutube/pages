// Procedural timbres. No samples: every sound is built from oscillators,
// noise and filters at run time. Each preset maps mouth opening (0 closed →
// 1 open) to its filter settings; the fundamental is never touched by it.
import { wahParameters } from '../vendor/otama-lab/wah.js';

const lerp = (a, b, t) => a + (b - a) * t;
const lerpArr = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// Vowel-ish formant sets (Hz) for a closed hum → "u" → open "a".
const F_HUM = [260, 820, 2300], F_U = [330, 900, 2350], F_A = [820, 1250, 2650];
function vowel(o) { return o < 0.45 ? lerpArr(F_HUM, F_U, o / 0.45) : lerpArr(F_U, F_A, (o - 0.45) / 0.55); }

export const VOICES = Object.freeze({
  tama: {
    label: '鼻音圓頭', origin: '新研究',
    note: '窄脈衝波＋三組母音共振峰＋1.1 kHz 鼻腔反共振。閉嘴是「嗯」，張嘴是「哇」。本作預設的招牌音色。',
    gain: 0.34, reverb: 0.16,
    oscs: [{ wave: 'pulse30' }],
    drive: 1.6,
    nasal: { freq: 1100, q: 2.2, gain: -11 },
    formants: o => { const f = vowel(o); return { freqs: f, qs: [5, 7, 9], gains: [1, lerp(0.35, 0.65, o), lerp(0.12, 0.3, o)] }; },
    dry: o => ({ freq: lerp(700, 3200, o), gain: 0.16 }),
    attackMs: 14, releaseMs: 60, openMs: 55,
  },
  wah: {
    label: 'OTAMA LAB Wah', origin: '沿用 OTAMA LAB',
    note: 'OTAMA LAB Wah Lab 的近似模型：鋸齒波＋兩組帶通共振（wahParameters），作為比較基準。',
    gain: 0.3, reverb: 0.1,
    oscs: [{ wave: 'sawtooth' }],
    drive: 0,
    formants: o => { const w = wahParameters(o); return { freqs: [w.lowHz, w.highHz], qs: [w.lowQ, w.highQ], gains: [0.7, 0.3] }; },
    dry: () => ({ freq: 6000, gain: 0.18 }),
    attackMs: 12, releaseMs: 30, openMs: 1,
  },
  rubber: {
    label: '橡膠玩具', origin: '新研究',
    note: '三角波與方波混合，經高 Q 共振低通與軟削波；張嘴時共振掃開，聲音有彈性的「啵嗚」。',
    gain: 0.3, reverb: 0.08,
    oscs: [{ wave: 'triangle', gain: 0.8 }, { wave: 'square', gain: 0.25, detune: 3 }],
    drive: 2.4,
    formants: () => ({ freqs: [], qs: [], gains: [] }),
    dry: o => ({ freq: lerp(320, 3400, o ** 1.3), gain: 1, q: 9 }),
    attackMs: 8, releaseMs: 45, openMs: 70,
  },
  velvet: {
    label: '天鵝絨簧片', origin: '新研究',
    note: '兩支微走音鋸齒波加次八度正弦，柔和低通與單一共振峰，殘響較多。音準正確時最「好聽」。',
    gain: 0.26, reverb: 0.32,
    oscs: [{ wave: 'sawtooth', gain: 0.5, detune: -6 }, { wave: 'sawtooth', gain: 0.5, detune: 6 }, { wave: 'sine', gain: 0.35, octave: -1 }],
    drive: 0.4,
    formants: o => ({ freqs: [lerp(520, 780, o)], qs: [3], gains: [0.45] }),
    dry: o => ({ freq: lerp(900, 2600, o), gain: 0.75, q: 0.7 }),
    attackMs: 35, releaseMs: 140, openMs: 120,
  },
  whistle: {
    label: '玻璃口哨', origin: '新研究',
    note: '正弦波加少量二次泛音與跟隨音高的氣音。最純淨，因此任何走音都會清楚地跟伴奏打架。',
    gain: 0.3, reverb: 0.22,
    oscs: [{ wave: 'sine', gain: 1 }, { wave: 'sine', gain: 0.08, octave: 1 }],
    drive: 0,
    breath: { gain: 0.05, q: 14 },
    formants: () => ({ freqs: [], qs: [], gains: [] }),
    dry: o => ({ freq: lerp(2500, 7000, o), gain: 1 }),
    attackMs: 22, releaseMs: 80, openMs: 40,
  },
});

export const VOICE_IDS = Object.keys(VOICES);

// Narrow-pulse periodic wave (duty 30 %): hollow, nasal, Otamatone-like.
export function pulseCoefficients(duty = 0.3, harmonics = 48) {
  const real = new Float32Array(harmonics + 1), imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    const a = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    real[n] = a * Math.cos(n * Math.PI * duty); imag[n] = a * Math.sin(n * Math.PI * duty);
    const taper = 1 / (1 + (n / 36) ** 4); real[n] *= taper; imag[n] *= taper; // soften the top
  }
  return { real, imag };
}

export function driveCurve(amount, n = 1024) {
  const curve = new Float32Array(n);
  const k = Math.max(0.0001, amount);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(k * x) / Math.tanh(k); }
  return curve;
}
