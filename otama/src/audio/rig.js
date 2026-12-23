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
  // Must be called from a user gesture (Safari / iPad unlock).
  async unlock() {
    if (!this.ctx) {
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
      this.synthBus = ctx.createGain(); this.synthBus.gain.value = 1; this.synthBus.connect(this.master);
      this.synth = new OtamaSynth(ctx, this.synthBus, this.reverb);
      this.clock = new SongClock(ctx);
      // A silent buffer played inside the gesture fully unlocks iOS output.
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start();
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
    return this.ctx;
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
    const buf = await new Promise((resolve, reject) => {
      const p = this.ctx.decodeAudioData(data, resolve, reject);
      if (p && p.then) p.then(resolve, reject);
    });
    // A decoded song is ~40 MB; keep only the two most recent (tablets).
    this.buffers.set(url, buf);
    while (this.buffers.size > 2) this.buffers.delete(this.buffers.keys().next().value);
    return buf;
  }
  // Start song time `fromMs` at context time now + lead. Returns ctx start time.
  startSong({ fromMs = 0, toMs = Infinity, audio, beatMs = 500, leadSec = 0.12 }) {
    this.stopSong();
    const ctx = this.ctx, when = ctx.currentTime + leadSec;
    const zero = when - fromMs / 1000;
    this.clock.startAt(zero);
    if (audio && audio.type === 'backing' && this.buffers.has(audio.url)) {
      const src = ctx.createBufferSource(); src.buffer = this.buffers.get(audio.url);
      const fade = ctx.createGain(); src.connect(fade).connect(this.backingGain);
      const offset = (fromMs - (audio.startOffsetMs || 0)) / 1000;
      const dur = Number.isFinite(toMs) ? (toMs - fromMs) / 1000 + 0.6 : undefined;
      src.start(when, Math.max(0, offset), dur);
      // The passage may stop mid-song: let the backing fade instead of cutting.
      if (dur) { fade.gain.setValueAtTime(1, Math.max(when, when + dur - 1)); fade.gain.linearRampToValueAtTime(0, when + dur); }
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
  click(t, accent) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = accent ? 1568 : 1046.5;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.06);
    o.connect(g).connect(this.clickGain); o.start(t); o.stop(t + 0.08);
    this.clicks.push(o);
  }
  stopSong() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    if (this.backing) { try { this.backing.stop(t + 0.03); } catch { /* ok */ } this.backing = null; }
    for (const c of this.clicks) { try { c.stop(t); } catch { /* not started yet is fine */ } }
    this.clicks = [];
    if (this.clock) this.clock.stop();
  }
  setLevels({ master, backing, synth, reverb } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (master != null) this.master.gain.setTargetAtTime(master, t, 0.03);
    if (backing != null) { this.backingGain.gain.setTargetAtTime(backing, t, 0.03); this.clickGain.gain.setTargetAtTime(backing * 0.6, t, 0.03); }
    if (synth != null) this.synthBus.gain.setTargetAtTime(synth, t, 0.03);
    if (reverb != null) this.synth.setReverb(reverb);
  }
}
