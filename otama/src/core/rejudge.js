// Re-judge a recorded take with another profile, offline. Lets several
// judgment ideas be compared on exactly the same performance.
import { Judge } from './judge.js';

// Where the voice starts and stops: { i: first frame, on, ms }. Frames say
// whether, and the voice events, when present, say exactly when.
export function voiceEdges(log) {
  const f = log.frames, voices = log.events.filter(e => e.kind === 'voice'), out = [];
  let vi = 0, voiced = false;
  for (let i = 0; i < f.t.length; i++) {
    const on = !!f.v[i];
    while (vi < voices.length && voices[vi].t <= f.t[i]) vi++;
    if (on === voiced) continue;
    let ms = f.t[i];
    for (let k = vi - 1; k >= 0 && voices[k].t > (i ? f.t[i - 1] : -Infinity); k--) { ms = voices[k].t; break; }
    out.push({ i, on, ms }); voiced = on;
  }
  return out;
}

// Play the log into a judge, up to its last frame.
export function feed(j, log) {
  const f = log.frames, edges = voiceEdges(log);
  let e = 0;
  for (let i = 0; i < f.t.length; i++) {
    if (e < edges.length && edges[e].i === i) { j.voice(edges[e].on, edges[e].ms); e++; }
    j.sample(f.t[i], !!f.v[i], f.midi[i]);
  }
  return j;
}
export const rejudge = (log, chart, profile = 'standard') => feed(new Judge(chart, profile), log).finalize();
