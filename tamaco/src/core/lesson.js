// The first lesson, about 20 seconds: a few notes on the real stage, shown the
// first time somebody is about to play. Three notes stop at the line and wait
// for the player: sing (any pitch), slide and sing, slide while singing. Then
// four notes run in time, as in a real piece. Pure: app.js feeds it time and the
// voice, and shows what it asks for.
const BEAT = 600;
const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];
const REACH = 0.6, KEEP = 1.1; // semitones: to be let into a waiting note, and to stay in it

export function lessonChart() {
  const at = [[900, 900, 71], [2400, 800, 76], [3200, 1000, 67]]; // 76 → 67 without a gap: the hand slides, the voice goes on
  const from = 4200; // the phrase: three beats to get ready, then so do mi so
  const phrase = [[3, 1, 67], [4, 1, 72], [5, 1, 76], [6, 2, 79]].map(([b, n, midi]) => [from + b * BEAT, n * BEAT - 80, midi]);
  const notes = [...at, ...phrase].map(([startMs, len, midi], index) => ({ id: `lesson-${index + 1}`, index, startMs, endMs: startMs + len, midi, kind: 'note', sources: [] }));
  return {
    id: 'lesson', challenge: 'lesson', title: '', kind: 'lesson', bpm: 60000 / BEAT, beatMs: BEAT, playFromMs: 0, playToMs: notes[6].endMs + 900,
    audio: { type: 'none' }, scale: C_MAJOR, tonic: 0, notes, restsMs: [], lowMidi: 67, highMidi: 79,
    waits: 3, phraseFromMs: from,
  };
}

export class Lesson {
  // onPhrase(): the phrase starts to run now, or runs once more.
  constructor(chart = lessonChart(), { onPhrase = () => {} } = {}) {
    Object.assign(this, { chart, onPhrase, ms: chart.playFromMs, k: 0, inside: false, mustStop: false, running: false, again: false, done: false });
    this.needs = []; this.live = null; this.sung = chart.notes.map(() => ({ on: 0, good: 0 }));
  }
  get note() { return this.chart.notes[this.k]; }
  peek(i) {
    const n = this.chart.notes[i], s = this.sung[i], d = n.endMs - n.startMs;
    return { inTune: Math.min(1, s.good / d), coverage: Math.min(1, s.on / d), meanAbsCents: null };
  }
  // dt ms have passed with this voice. needs: what the player has to do now, any
  // of 'voice', 'up', 'down' (the pitch), 'stop'.
  step(dt, { voiced, midi }) {
    if (this.done) return;
    this.needs = [];
    if (!voiced) this.mustStop = false;
    if (this.mustStop) { this.needs = ['stop']; this.live = null; return; }
    if (this.k < this.chart.waits) this.wait(dt, voiced, midi);
    else this.run(dt, voiced, midi);
  }
  wait(dt, voiced, midi) {
    const n = this.note, next = this.chart.notes[this.k + 1], slur = this.k > 0 && this.chart.notes[this.k - 1].endMs === n.startMs;
    if (this.k === 0 && !this.inside) n.midi = Math.max(60, Math.min(83, midi)); // the first note is wherever the hand is
    const off = n.midi - midi, right = this.k === 0 || Math.abs(off) <= (this.inside ? KEEP : REACH);
    const arrived = this.ms >= n.startMs;
    if (!right) this.needs.push(off > 0 ? 'up' : 'down');
    if (!voiced && (right || slur)) this.needs.push('voice');
    this.live = arrived && voiced ? { noteIndex: this.k, cents: 100 * -off, inTune: right, streakMs: 0 } : null;
    if (!arrived) { this.ms = Math.min(n.startMs, this.ms + dt); return; }
    if (this.needs.length) { this.inside = false; return; } // the music waits
    this.inside = true;
    const to = Math.min(n.endMs, this.ms + dt);
    this.sung[this.k].on += to - this.ms; this.sung[this.k].good += to - this.ms;
    this.ms = to;
    if (to >= n.endMs) { this.k++; this.inside = false; this.mustStop = next.startMs > n.endMs; }
  }
  run(dt, voiced, midi) {
    const { chart } = this;
    if (!this.running) { this.running = true; this.onPhrase(); }
    this.ms += dt;
    const i = chart.notes.findIndex(n => this.ms >= n.startMs && this.ms < n.endMs), n = chart.notes[i];
    this.live = null;
    if (n && voiced) {
      const off = midi - n.midi, good = Math.abs(off) <= REACH;
      this.sung[i].on += dt; if (good) this.sung[i].good += dt;
      this.live = { noteIndex: i, cents: 100 * off, inTune: good, streakMs: 0 };
    }
    if (this.ms < chart.playToMs) return;
    // Hardly anything sung: the phrase comes once more, and then that is enough.
    if (!this.again && this.share() < 0.35) {
      this.again = true; this.ms = chart.phraseFromMs;
      for (let j = chart.waits; j < chart.notes.length; j++) this.sung[j] = { on: 0, good: 0 };
      this.onPhrase();
    } else this.done = true;
  }
  // How much of the phrase was sung at its pitch, 0–1.
  share() {
    const notes = this.chart.notes.slice(this.chart.waits);
    return notes.reduce((s, n) => s + this.sung[n.index].good, 0) / notes.reduce((s, n) => s + n.endMs - n.startMs, 0);
  }
  // What to call out: 'ready' before the phrase, 'end' after a good one.
  get cue() {
    if (this.k < this.chart.waits || this.mustStop) return null;
    if (this.ms < this.note.startMs) return this.again ? 'again' : 'ready';
    return this.ms > this.chart.notes[this.chart.notes.length - 1].endMs && this.share() >= 0.35 ? 'end' : null;
  }
}
