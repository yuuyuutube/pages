// Audio context, mix bus, room reverb, backing track and metronome.
import { OtamaSynth } from './synth.js';
import { SongClock } from '../core/clock.js';
import { shoutSamples, soloSamples, clapSamples, TAKES, bisLevel, CHANT_KE, bravoCall } from './crowd.js';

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
    this.stopSong(); this.hushApplause(); this.hushBis();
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
  // audio.rate: the backing runs this much faster; all times are then the faster clock's.
  startSong({ fromMs = 0, audioFromMs = fromMs, toMs = Infinity, audio, beatMs = 500, leadSec = 0.12 }) {
    this.stopSong();
    const ctx = this.ctx, when = ctx.currentTime + leadSec;
    const zero = when - fromMs / 1000;
    this.clock.startAt(zero);
    if (audio && audio.type === 'backing' && this.buffers.has(audio.url)) {
      const src = ctx.createBufferSource(), rate = audio.rate || 1; src.buffer = this.buffers.get(audio.url); src.playbackRate.value = rate;
      const fade = ctx.createGain(); src.connect(fade).connect(this.backingGain);
      const at = when + (audioFromMs - fromMs) / 1000, offset = (audioFromMs * rate - (audio.startOffsetMs || 0)) / 1000;
      const dur = Number.isFinite(toMs) ? (toMs - audioFromMs) / 1000 + 0.6 : undefined;
      src.start(at, Math.max(0, offset), dur && dur * rate); // this length is counted in the recording's own seconds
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
  // A roll on a small drum that ends where the curtain opens, and a soft cymbal there.
  drumroll(sec = 1) {
    const ctx = this.ctx; if (!ctx) return;
    this.hushApplause();
    const sr = ctx.sampleRate, buf = ctx.createBuffer(1, Math.floor(sr * (sec + 1.1)), sr), d = buf.getChannelData(0);
    const hit = (at, amp, decay, tone) => { let lp = 0; for (let i = 0, a = Math.floor(at * sr); i < sr * decay * 6 && a + i < d.length; i++) { const x = Math.random() * 2 - 1; lp += (x - lp) * tone; d[a + i] += ((x - lp) * 0.55 + lp * 0.45) * Math.exp(-i / (sr * decay)) * amp; } };
    for (let t = 0; t < sec - 0.03; t += 0.043) hit(t, 0.05 + 0.15 * (t / sec) ** 2, 0.014, 0.35);
    hit(sec, 0.16, 0.17, 0.75);
    const src = this.clapping = ctx.createBufferSource(); src.buffer = buf; src.connect(this.fxGain); src.start();
  }
  // One pair of hands, at the given seconds from now.
  claps(times) {
    const ctx = this.ctx; if (!ctx) return;
    this.hushApplause();
    const sr = ctx.sampleRate, buf = ctx.createBuffer(1, Math.floor(sr * (times[times.length - 1] + 0.2)), sr), d = buf.getChannelData(0);
    times.forEach((t, k) => { let lp = 0; for (let i = 0, at = Math.floor(t * sr); i < sr * 0.05; i++) { const x = Math.random() * 2 - 1; lp += (x - lp) * 0.32; d[at + i] += (x - lp) * Math.exp(-i / (sr * 0.008)) * (0.34 - k * 0.04); } });
    const src = this.clapping = ctx.createBufferSource(); src.buffer = buf; src.connect(this.fxGain); src.start();
  }
  // Applause built from single hand claps; `size` 1–5 sets how many people.
  applause(size, sec) {
    const ctx = this.ctx; if (!ctx) return;
    this.hushApplause();
    const src = this.clapping = ctx.createBufferSource(); src.buffer = this.applauseBuffer(size, sec); src.connect(this.fxGain); src.start();
  }
  // Mixing a full house takes a moment, so the curtain call asks for it in advance.
  applauseBuffer(size, sec) {
    const ctx = this.ctx, key = `${size}/${sec}/${ctx.sampleRate}`;
    if (this.house && this.house.key === key) return this.house.buf;
    const sr = ctx.sampleRate, buf = ctx.createBuffer(2, Math.floor(sr * sec), sr), L = buf.getChannelData(0), R = buf.getChannelData(1);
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
    this.house = { key, buf };
    return buf;
  }
  // The hall as one: buffers of a few sizes, made once. They outlive the context,
  // so a renewed one can use them again.
  // take: which mixture of voices calls.
  crowd(kind, people, take = 0) {
    const key = `${kind}${people}/${take}`, all = this.crowds = this.crowds || new Map(), sr = 24000;
    if (!all.has(key)) { const [L, R] = kind === 'clap' ? clapSamples(sr, people) : shoutSamples(sr, kind, people, Math.random, take, v => this.person(sr, kind, v)), b = this.ctx.createBuffer(2, L.length, sr); b.getChannelData(0).set(L); b.getChannelData(1).set(R); all.set(key, b); }
    return all.get(key);
  }
  // Everybody in the hall is made once per word, and then mixed.
  person(sr, word, voice) {
    const key = word + voice, all = this.people = this.people || new Map();
    if (!all.has(key)) all.set(key, soloSamples(sr, word, voice));
    return all.get(key);
  }
  nextTake(kind) { const n = this.takes = this.takes || {}; n[kind] = ((n[kind] ?? -1) + 1) % TAKES; return n[kind]; }
  // Makes what these calls will need, before the moment itself.
  warmShouts(list) { for (const c of list) for (let t = 0; t < TAKES; t++) this.crowd(c.kind, c.people, t); }
  // 安可！ 安可！ … the k-th call, in `delay` seconds; louder call after call, then in
  // waves, for as long as somebody keeps asking for the next one (ui/bis.js).
  callBis(k, delay) {
    const ctx = this.ctx; if (!ctx) return;
    if (!this.calling) { const out = ctx.createGain(); out.gain.value = this.bisSoft ? 0.3 : 1; out.connect(this.fxGain); this.calling = { out, nodes: new Set() }; }
    const { out, nodes } = this.calling, t = ctx.currentTime + Math.max(0, delay), vol = bisLevel(k);
    const play = (buf, at, v) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = v; s.connect(g).connect(out); s.start(at); nodes.add(s); s.onended = () => { nodes.delete(s); g.disconnect(); }; };
    if (bravoCall(k)) play(this.crowd('bravo', k < 2 ? 2 : k < 5 ? 4 : 7, this.nextTake('bravo')), t, 0.55 * vol); else play(this.crowd('chant', k < 2 ? 3 : k < 5 ? 7 : 12, this.nextTake('chant')), t, 0.5 * vol);
    for (const at of [0, CHANT_KE]) play(this.crowd('clap', k < 2 ? 5 : 16), t + at, 0.6 * vol);
  }
  // Further away while the player reads something else.
  softenBis(on) {
    if (on === !!this.bisSoft) return;
    this.bisSoft = on; if (this.calling) this.calling.out.gain.setTargetAtTime(on ? 0.3 : 1, this.ctx.currentTime, 0.15);
  }
  hushBis() {
    if (!this.calling) return;
    const { out, nodes } = this.calling; this.calling = null;
    const t = out.context.currentTime; out.gain.setTargetAtTime(0, t, 0.07);
    for (const s of nodes) { try { s.stop(t + 0.4); } catch { /* already over */ } }
  }
  // Calls one over another, in seconds from now: { at, kind, people, vol, rate }.
  // They go with the applause.
  callOut(list) {
    const ctx = this.ctx; if (!ctx) return;
    this.shouts = [...(this.shouts || []).slice(-40), ...list.map(c => this.shoutAt(ctx.currentTime + c.at, c))];
  }
  shoutAt(t, { kind, people = 1, vol = 0.4, rate = 1 }) {
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.crowd(kind, people, this.nextTake(kind)); s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g).connect(this.fxGain); s.start(Math.max(this.ctx.currentTime, t)); return s;
  }
  // The same, at the given song times (call right after startSong).
  shoutAlong(plan, zero) { for (const c of plan) this.clicks.push(this.shoutAt(zero + c.ms / 1000, c)); }
  // The hall claps along at the given song times (call right after startSong).
  clapAlong(songTimes, zero) {
    songTimes.forEach((ms, i) => {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.crowd('clap', i % 2 ? 16 : 17); g.gain.value = Math.min(0.5, 0.26 + i * 0.03);
      s.connect(g).connect(this.fxGain); s.start(zero + ms / 1000); this.clicks.push(s);
    });
  }
  hushApplause() { for (const s of this.shouts || []) { try { s.stop(); } catch { /* already over */ } } this.shouts = []; if (this.clapping) { try { this.clapping.stop(); } catch { /* already over */ } this.clapping = null; } }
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
