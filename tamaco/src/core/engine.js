// Performance engine: input events → control state → pitch model → instrument,
// plus judging and logging while a take is running. Knows nothing about the
// DOM, pointer events or Web Audio (the instrument is any object with
// setPitch / voiceOn / voiceOff / setMouth / setVolume).
import { ControlState } from './input.js';
import { PitchModel } from './models.js';
import { Judge } from './judge.js';
import { feed } from './rejudge.js';
import { PerformanceRecorder } from './recorder.js';
import { assistTarget, activeNote, targetMidiAt, keyAt } from './chart.js';

const TRAIL_MS = 14000;

export class PerformanceEngine {
  constructor({ instrument = null, timeOf = () => null } = {}) {
    this.instrument = instrument; this.timeOf = timeOf;
    this.state = new ControlState();
    this.model = new PitchModel('continuous');
    this.recorder = new PerformanceRecorder();
    this.chart = null; this.judge = null; this.running = false;
    this.out = { midi: 69, rawMidi: 69, position: 0.5, assistMidi: 0 };
    this.trail = []; this.lastSongMs = null; this.lastPerf = 0;
    this.listeners = new Set();
  }
  onVoice(fn) { this.listeners.add(fn); }
  setInstrument(instrument) { this.instrument = instrument; this.pushOutput(); }
  setModel(id, params) { this.model.configure(id, params); this.recompute(this.lastPerf); }
  setChart(chart, profile = 'standard') {
    this.chart = chart; this.judge = chart && chart.notes.length ? new Judge(chart, profile) : null;
  }
  setProfile(profile) { if (this.judge) this.judge.setProfile(profile); }

  begin(meta) {
    if (this.judge) this.judge.reset();
    this.recorder.start(meta);
    this.trail = []; this.running = true; this.fromMs = null;
  }
  // An interrupted piece: pause() keeps the take, resume(ms) takes it back to song
  // time ms and goes on from there. What is sung before ms, while the music runs
  // up to it, sounds but does not count. pause() returns the song time it stopped
  // at, or null.
  pause() {
    if (!this.running) return null;
    this.releaseAll(); this.running = false;
    return this.lastSongMs;
  }
  resume(ms) {
    this.recorder.cut(ms);
    if (this.judge) { this.judge.reset(); feed(this.judge, this.recorder); }
    this.trail = []; this.running = true; this.fromMs = ms;
  }
  // Does song time ms count? A voice already on when it starts to is an attack there.
  counts(ms) {
    if (!this.running || ms == null) return false;
    if (this.fromMs === null) return true;
    if (ms < this.fromMs) return false;
    this.fromMs = null;
    if (this.state.voiced) { this.recorder.event({ kind: 'voice', value: true, source: 'resume' }, ms); if (this.judge) this.judge.voice(true, ms); }
    return true;
  }
  end(extra = {}) {
    if (!this.running) return null;
    this.running = false; this.fromMs = null;
    const result = this.judge ? this.judge.finalize() : null;
    const log = this.recorder.stop({ ...extra, summary: result ? result.summary : null });
    return { result, log };
  }

  songTime(perfMs) { const t = this.timeOf(perfMs); return t == null ? null : t; }

  handle(ev) {
    const songMs = this.songTime(ev.timeMs), counts = this.counts(songMs);
    const change = this.state.apply(ev);
    this.lastPerf = ev.timeMs;
    if (counts) this.recorder.event(ev, songMs);
    if (ev.kind === 'position' || ev.kind === 'bend') this.recompute(ev.timeMs, songMs);
    if (ev.kind === 'mouth' && this.instrument) this.instrument.setMouth(this.state.mouth);
    if (ev.kind === 'volume' && this.instrument) this.instrument.setVolume(this.state.volume);
    if (change) this.voiceChanged(change === 'on', songMs);
  }
  voiceChanged(on, songMs) {
    if (on) this.recompute(this.lastPerf, songMs); // make sure the attack starts on the current pitch
    if (this.instrument) { if (on) this.instrument.voiceOn(); else this.instrument.voiceOff(); }
    if (this.judge && this.running && songMs != null && this.fromMs === null) this.judge.voice(on, songMs);
    for (const fn of this.listeners) fn(on, songMs);
  }
  releaseAll() { const change = this.state.releaseAll(); if (change) this.voiceChanged(false, this.songTime(this.lastPerf)); }

  recompute(perfMs, songMs = this.songTime(perfMs)) {
    const chart = this.chart;
    const targetMidi = chart && chart.notes.length && songMs != null ? assistTarget(chart, songMs) : null;
    this.out = this.model.process({ position: this.state.position, bend: this.state.bend }, { tMs: perfMs, targetMidi, scale: keyAt(chart, songMs).scale });
    this.pushOutput();
  }
  pushOutput() { if (this.instrument) this.instrument.setPitch(this.out.midi); }

  // Once per animation frame (or test tick).
  frame(perfMs) {
    this.lastPerf = perfMs;
    const songMs = this.songTime(perfMs), counts = this.counts(songMs);
    this.recompute(perfMs, songMs);
    const voiced = this.state.voiced, midi = this.out.midi;
    let live = null, targetMidi = null, cents = null;
    if (songMs != null && this.chart && this.chart.notes.length) {
      const n = activeNote(this.chart, songMs);
      targetMidi = n ? targetMidiAt(n, songMs) : null;
      cents = targetMidi != null && voiced ? 100 * (midi - targetMidi) : null;
      if (counts && this.judge) live = this.judge.sample(songMs, voiced, midi);
    }
    if (counts) {
      this.recorder.frame({ songMs, position: this.out.position, midi, voiced, mouth: this.state.mouth, targetMidi, cents });
    }
    const t = songMs != null ? songMs : perfMs;
    const lastT = this.trail.length ? this.trail[this.trail.length - 1] : null;
    if (!lastT || t - lastT.t >= 10 || lastT.voiced !== voiced) this.trail.push({ t, midi, voiced });
    while (this.trail.length && this.trail[0].t < t - TRAIL_MS) this.trail.shift();
    this.lastSongMs = songMs;
    return { songMs, perfMs, position: this.out.position, midi, rawMidi: this.out.rawMidi, assistMidi: this.out.assistMidi, voiced, mouth: this.state.mouth, targetMidi, cents, live };
  }
}
