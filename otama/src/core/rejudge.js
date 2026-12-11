// Re-judge a recorded take with another profile, offline. Lets several
// judgment ideas be compared on exactly the same performance.
import { Judge } from './judge.js';

export function rejudge(log, chart, profile = 'standard') {
  const j = new Judge(chart, profile), f = log.frames;
  const voices = log.events.filter(e => e.kind === 'voice');
  // Rebuild the voiced state from frames; use event times for the edges when present.
  let vi = 0, voiced = false;
  for (let i = 0; i < f.t.length; i++) {
    const t = f.t[i], want = !!f.v[i];
    while (vi < voices.length && voices[vi].t <= t) vi++;
    if (want !== voiced) {
      let edge = t;
      for (let k = vi - 1; k >= 0 && voices[k].t > (i ? f.t[i - 1] : -Infinity); k--) { edge = voices[k].t; break; }
      j.voice(want, edge); voiced = want;
    }
    j.sample(t, want, f.midi[i]);
  }
  return j.finalize();
}
