// Vendored from OTAMA LAB (otama-lab/src/wah/audio.js, commit efe35eb2): wahParameters only.
// Copied verbatim; the original WahSynth class is not used (VIRTUOSO needs a persistent, gated voice).
import { clamp } from './pitch.js';

// A playful two-resonance approximation, not a physical DX acoustic model.
// Mouth state never changes the oscillator's fundamental frequency.
export function wahParameters(opening) {
  const x = clamp(opening);
  return { lowHz: 400 * 2.5 ** x, highHz: 850 * (3000 / 850) ** x, lowQ: 2.1, highQ: 3.2 };
}

