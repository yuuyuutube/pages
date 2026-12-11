// Pitch math for OTAMA VIRTUOSO. The mapping curves themselves are reused from
// OTAMA LAB (src/vendor/otama-lab/pitch.js, read-only); this file only adds the
// extra ranges and MIDI-float helpers the game needs.
import { RANGES as LAB_RANGES, frequencyAt as labFrequencyAt, positionAt as labPositionAt, pitchOf } from '../vendor/otama-lab/pitch.js';

export { pitchOf };

export const midiToHz = midi => 440 * 2 ** ((midi - 69) / 12);
export const hzToMidi = hz => 69 + 12 * Math.log2(hz / 440);
export const clamp01 = x => Math.max(0, Math.min(1, Number(x) || 0));
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const noteName = midi => {
  const n = Math.round(midi);
  return `${NAMES[(n % 12 + 12) % 12]}${Math.floor(n / 12) - 1}`;
};

// Same shape as OTAMA LAB ranges so its frequencyAt/positionAt accept them.
export function makeRange(id, lowMidi, highMidi) {
  return Object.freeze({
    id, lowMidi, highMidi, lowNote: noteName(lowMidi), highNote: noteName(highMidi),
    label: `${noteName(lowMidi)}–${noteName(highMidi)}`,
    base: midiToHz(lowMidi), top: midiToHz(highMidi), semitones: highMidi - lowMidi,
  });
}

// G3–D6 and C3–C6 are OTAMA LAB's presets. The other two are game presets:
// a narrow one (easier, the Turkish March theme still fits) and a wide one.
export const RANGES = Object.freeze({
  'g3-d6': LAB_RANGES['g3-d6'],
  'c3-c6': LAB_RANGES['c3-c6'],
  'e4-d6': makeRange('e4-d6', 64, 86),
  'c3-c7': makeRange('c3-c7', 48, 96),
});
export const rangeFor = id => (Object.prototype.hasOwnProperty.call(RANGES, id) ? RANGES[id] : RANGES['g3-d6']);

// Mapping curves. Three come straight from OTAMA LAB; "focus" is new: an
// S-curve with finer resolution in the middle of the neck.
export const CURVES = Object.freeze({
  semitone: { label: '等距半音', lab: 'exponential', hint: '每個半音的距離相同，最容易預測。' },
  inverse: { label: '反比（琴弦長度）', lab: 'inverse', hint: '沿用 OTAMA LAB 的反比模型：越高音，音符越擠，像真的琴弦。' },
  linear: { label: '等距頻率', lab: 'linear', hint: '每段距離增加相同 Hz，低音區非常擠。' },
  focus: { label: '中段細緻', lab: null, hint: '中段放大、兩端壓縮，常用音域更好瞄準。' },
});

const FOCUS_K = 1.7;
const focusWarp = p => { const u = 2 * p - 1; return 0.5 + 0.5 * Math.sign(u) * Math.abs(u) ** FOCUS_K; };
const focusUnwarp = q => { const u = 2 * q - 1; return 0.5 + 0.5 * Math.sign(u) * Math.abs(u) ** (1 / FOCUS_K); };

export function positionToMidi(position, curve, range) {
  const p = clamp01(position);
  if (curve === 'focus') return range.lowMidi + focusWarp(p) * range.semitones;
  const lab = (CURVES[curve] || CURVES.semitone).lab;
  return hzToMidi(labFrequencyAt(p, lab, range));
}

export function midiToPosition(midi, curve, range) {
  if (curve === 'focus') return focusUnwarp(clamp01((midi - range.lowMidi) / range.semitones));
  const lab = (CURVES[curve] || CURVES.semitone).lab;
  return labPositionAt(midiToHz(midi), lab, range);
}

export const centsBetween = (midi, targetMidi) => 100 * (midi - targetMidi);
