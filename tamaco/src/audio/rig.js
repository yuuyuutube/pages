// Audio context, mix bus, room reverb, backing track and metronome.
import { OtamaSynth } from './synth.js';
import { SongClock } from '../core/clock.js';

function impulse(ctx, seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let seed = 777 + ch * 31;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const early = i < ctx.sampleRate * 0.02 ? 0.4 : 1;
      d[i] = ((seed / 2147483648) - 1) * (1 - i / len) ** decay * early;
    }
  }
  return buf;
}

export class AudioRig {
  constructor() {
    this.ctx = null; this.buffers = new Map(); this.loading = new Map(); this.backing = null; this.clicks = [];
  }
  get ready() { return !!this.ctx && this.ctx.state === 'running'; }
  // Must be called from a user gesture (Safari / iPad unlock). iOS may never
  // answer resume(), so the wait is limited; SoundGuard (guard.js) checks the result.
  async unlock() {
    if (!this.ctx) this.build();
    if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 1000))]);
    return this.ctx;
  }
  // Swap in a brand-new context (inside a gesture). Decoded songs are kept.
  renew() {
    this.stopSong(); this.hushApplause();
    const old = this.ctx;
    this.ctx = null;
    if (old) { old.onstatechange = null; old.close().catch(() => {}); }
    this.build();
  }
  build() {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!C) throw new Error('這個瀏覽器不支援 Web Audio。');
    const ctx = this.ctx = new C({ latencyHint: 'interactive' });
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -10; this.comp.ratio.value = 3; this.comp.attack.value = 0.004; this.comp.release.value = 0.2;
    this.master.connect(this.comp).connect(ctx.destination);
    this.reverb = ctx.createConvolver(); this.reverb.buffer = impulse(ctx, 2.6, 2.4);
    this.reverbOut = ctx.createGain(); this.reverbOut.gain.value = 0.9;
    this.reverb.connect(this.reverbOut).connect(this.master);
    this.backingGain = ctx.createGain(); this.backingGain.gain.value = 0.8; this.backingGain.connect(this.master);
    this.clickGain = ctx.createGain(); this.clickGain.gain.value = 0.5; this.clickGain.connect(this.master);
    this.fxGain = ctx.createGain(); this.fxGain.gain.value = 0.7; this.fxGain.connect(this.master); this.fxGain.connect(this.reverb);
    this.synthBus = ctx.createGain(); this.synthBus.gain.value = 1; this.synthBus.connect(this.master);
    this.synth = new OtamaSynth(ctx, this.synthBus, this.reverb);
    this.clock = new SongClock(ctx);
    // A silent buffer played inside the gesture fully unlocks iOS output.
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start();
    ctx.onstatechange = () => { if (ctx === this.ctx && this.onState) this.onState(ctx.state); };
    if (this.onBuild) this.onBuild();
  }
  async load(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    if (!this.loading.has(url)) this.loading.set(url, this.fetchBuffer(url).finally(() => this.loading.delete(url)));
    return this.loading.get(url);
  }
  async fetchBuffer(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`無法讀取 ${url}（${res.status}）`);
    const data = await res.arrayBuffer();
    // Decoded offline, so an interrupted or replaced context does not matter.
    const Off = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, off = new Off(2, 1, this.ctx.sampleRate);
    const buf = await new Promise((resolve, reject) => {
      const p = off.decodeAudioData(data, resolve, reject);
      if (p && p.then) p.then(resolve, reject);
    });
    // A decoded song is ~40 MB and a preview ~3 MB; keep only the two most
    // recent songs and the six most recent previews (tablets).
    this.buffers.set(url, buf);
    const short = b => b.duration < 20, same = [...this.buffers].filter(([, b]) => short(b) === short(buf));
    for (const [old] of same.slice(0, short(buf) ? -6 : -2)) this.buffers.delete(old);
    return buf;
  }
  // Start song time `fromMs` at context time now + lead. Returns ctx start time.
  // audioFromMs: where the backing starts, if the clock runs up before it.
  startSong({ fromMs = 0, audioFromMs = fromMs, toMs = Infinity, audio, beatMs = 500, leadSec = 0.12 }) {
    this.stopSong();
    const ctx = this.ctx, when = ctx.currentTime + leadSec;
    const zero = when - fromMs / 1000;
    this.clock.startAt(zero);
    if (audio && audio.type === 'backing' && this.buffers.has(audio.url)) {
      const src = ctx.createBufferSource(); src.buffer = this.buffers.get(audio.url);
      const fade = ctx.createGain(); src.connect(fade).connect(this.backingGain);
      const at = when + (audioFromMs - fromMs) / 1000, offset = (audioFromMs - (audio.startOffsetMs || 0)) / 1000;
      const dur = Number.isFinite(toMs) ? (toMs - audioFromMs) / 1000 + 0.6 : undefined;
      src.start(at, Math.max(0, offset), dur);
      // The passage may stop mid-song: let the backing fade instead of cutting.
      if (dur) { fade.gain.setValueAtTime(1, Math.max(at, at + dur - 1)); fade.gain.linearRampToValueAtTime(0, at + dur); }
      this.backing = src;
    } else if (audio && audio.type === 'metronome') {
      for (let b = 0; b < audio.beats; b++) {
        const t = zero + (b * beatMs) / 1000;
        if (t < when - 0.001) continue;
        this.click(t, b % 4 === 0);
      }
    }
    return zero;
  }
  click(t, accent, bus = this.clickGain) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = accent ? 1568 : 1046.5;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.06);
    o.connect(g).connect(bus); o.start(t); o.stop(t + 0.08);
    this.clicks.push(o);
  }
  // Count-in ticks at the given song times (call right after startSong).
  countIn(songTimes, zero) { songTimes.forEach((ms, i) => this.click(zero + ms / 1000, i === 3, this.fxGain)); }
  // A flower landing: a short soft thud, a little higher each time.
  thud(step = 0) {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(210 * 2 ** (step * 2 / 12), t); o.frequency.exponentialRampToValueAtTime(90, t + 0.12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);
    o.connect(g).connect(this.fxGain); o.start(t); o.stop(t + 0.2);
  }
  // Applause built from single hand claps; `size` 1–5 sets how many people.
  applause(size) {
    const ctx = this.ctx; if (!ctx) return;
    this.hushApplause();
    const sec = 1.6 + size * 0.45, sr = ctx.sampleRate, buf = ctx.createBuffer(2, Math.floor(sr * sec), sr), L = buf.getChannelData(0), R = buf.getChannelData(1);
    const people = [0, 5, 9, 18, 34, 60][size] || 5;
    for (let p = 0; p < people; p++) {
      const pan = Math.random(), amp = 0.5 / Math.sqrt(people) * (0.6 + Math.random() * 0.8), gap = 0.17 + Math.random() * 0.12, tone = 0.25 + Math.random() * 0.4;
      for (let t = Math.random() * 0.35; t < sec - 0.05; t += gap * (0.9 + Math.random() * 0.2)) {
        const fade = Math.min(1, (sec - t) / (sec * 0.6)); let lp = 0;
        for (let i = 0, at = Math.floor(t * sr), n = Math.floor(sr * 0.03); i < n && at + i < L.length; i++) {
          const x = Math.random() * 2 - 1; lp += (x - lp) * tone;
          const v = (x - lp) * Math.exp(-i / (sr * 0.006)) * amp * fade;
          L[at + i] += v * (1 - pan * 0.7); R[at + i] += v * (0.3 + pan * 0.7);
        }
      }
    }
    const src = this.clapping = ctx.createBufferSource(); src.buffer = buf; src.connect(this.fxGain); src.start();
  }
  hushApplause() { if (this.clapping) { try { this.clapping.stop(); } catch { /* already over */ } this.clapping = null; } }
  stopSong() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    if (this.backing) { try { this.backing.stop(t + 0.03); } catch { /* ok */ } this.backing = null; }
    for (const c of this.clicks) { try { c.stop(t); } catch { /* not started yet is fine */ } }
    this.clicks = [];
    if (this.clock) this.clock.stop();
  }
  setLevels({ master, backing, synth, reverb, fx } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (master != null) this.master.gain.setTargetAtTime(master, t, 0.03);
    if (backing != null) { this.backingGain.gain.setTargetAtTime(backing, t, 0.03); this.clickGain.gain.setTargetAtTime(backing * 0.6, t, 0.03); }
    if (synth != null) this.synthBus.gain.setTargetAtTime(synth, t, 0.03);
    if (fx != null) this.fxGain.gain.setTargetAtTime(fx, t, 0.03);
    if (reverb != null) this.synth.setReverb(reverb);
  }
}
