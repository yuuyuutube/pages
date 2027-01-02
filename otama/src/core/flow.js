// Count-in: 3 · 2 · 1 · START on the last four counts before the first note,
// READY before that. Pure functions of the chart and the song clock.

// Fast pulses are counted every two beats, or the numbers fly by unread.
export const countStepMs = chart => (chart.beatMs < 500 ? 2 : 1) * chart.beatMs;

// Song time at which the clock starts. When the backing's own run-up is
// shorter than four counts, the clock begins first and the backing joins in.
export function countInFromMs(chart) {
  if (!chart.notes.length) return chart.playFromMs;
  return Math.min(chart.playFromMs, chart.notes[0].startMs - 4 * countStepMs(chart));
}

// Song times of the four counts (for the clicks), on the backing's own beats
// where the tempo drifts on the way to the first note.
export function countTimes(chart) {
  if (!chart.notes.length) return [];
  const s = countStepMs(chart), times = [];
  for (let t = chart.notes[0].startMs; times.length < 4;) { // each from the one after it, so drift does not add up
    t = (chart.beatsMs || []).find(b => Math.abs(b - (t - s)) < 60) ?? t - s;
    times.unshift(t);
  }
  return times;
}

// Where an interrupted piece goes on: the last bar line at least `backMs` before
// it stopped. Returns what the count-in needs, a chart that begins there, or
// null when so little was played that it starts over.
export function resumeChart(chart, stoppedMs, backMs = 2000) {
  const bars = chart.barsMs || [], beats = chart.beatsMs || [];
  const at = bars.filter(b => b <= stoppedMs - backMs).pop();
  if (at == null || !chart.notes.length || at <= chart.notes[0].startMs) return null;
  const i = beats.findIndex(b => Math.abs(b - at) < 2);
  const lead = { ...chart, beatMs: i > 0 ? (beats[i] - beats[i - 1]) * (chart.pulse || 1) : chart.beatMs, notes: [{ startMs: at, endMs: at }] };
  return { ...lead, playFromMs: Math.max(chart.playFromMs, at - 4 * countStepMs(lead)) };
}

// 'READY' | '3' | '2' | '1' | 'START' | null. songMs null = clock not started.
export function countLabel(chart, songMs) {
  if (!chart.notes.length) return null;
  if (songMs == null) return 'READY';
  const left = Math.ceil((chart.notes[0].startMs - songMs) / countStepMs(chart) - 1e-6);
  return left > 4 ? 'READY' : left > 1 ? String(left - 1) : left === 1 ? 'START' : null;
}
