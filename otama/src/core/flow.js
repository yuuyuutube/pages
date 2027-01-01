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
  const s = countStepMs(chart), first = chart.notes[0].startMs;
  return [4, 3, 2, 1].map(k => first - k * s).map(t => (chart.beatsMs || []).find(b => Math.abs(b - t) < 60) ?? t);
}

// 'READY' | '3' | '2' | '1' | 'START' | null. songMs null = clock not started.
export function countLabel(chart, songMs) {
  if (!chart.notes.length) return null;
  if (songMs == null) return 'READY';
  const left = Math.ceil((chart.notes[0].startMs - songMs) / countStepMs(chart) - 1e-6);
  return left > 4 ? 'READY' : left > 1 ? String(left - 1) : left === 1 ? 'START' : null;
}
