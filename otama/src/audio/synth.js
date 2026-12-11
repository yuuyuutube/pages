// The player's instrument. One persistent voice per preset: oscillators run
// all the time and a gain envelope gates them, so starting a note has no
// node-creation latency and a held glide is truly continuous.
//
// Honesty rule: the synth plays exactly the pitch and gate it is given. It
// never quantizes, never substitutes a recorded melody, never "fixes" a note.
import { VOICES, pulseCoefficients, driveCurve } from './voices.js';
import { midiToHz } from '../core/pitch.js';

const TC_PITCH = 0.003; // 3 ms: just enough to avoid zipper noise

export class OtamaSynth {
  constructor(ctx, destination, reverbSend) {
    this.ctx = ctx; this.dest = destination; this.reverbSend = reverbSend;
    this.out = ctx.createGain(); this.out.gain.value = 0.9; this.out.connect(destination);
    this.send = ctx.createGain(); this.send.gain.value = 0.15; this.out.connect(this.send);
    if (reverbSend) this.send.connect(reverbSend);
    this.vibLfo = ctx.createOscillator(); this.vibLfo.frequency.value = 5.6;
    this.vibDepth = ctx.createGain(); this.vibDepth.gain.value = 0; this.vibLfo.connect(this.vibDepth); this.vibLfo.start();
    this.midi = 69; this.mouth = 0.6; this.voiced = false; this.volume = 1; this.voice = null; this.presetId = null;
    this.reverbAmount = 1;
  }
  get preset() { return VOICES[this.presetId]; }
  setPreset(id) {
    if (!VOICES[id]) id = 'tama';
    if (id === this.presetId && this.voice) return;
    const old = this.voice;
    this.presetId = id;
    this.voice = this.build(VOICES[id]);
    this.send.gain.setTargetAtTime(VOICES[id].reverb * this.reverbAmount, this.ctx.currentTime, 0.05);
    if (old) {
      const t = this.ctx.currentTime;
      old.amp.gain.cancelScheduledValues(t); old.amp.gain.setTargetAtTime(0, t, 0.01);
      setTimeout(() => old.stop(), 200);
    }
    this.applyPitch(this.ctx.currentTime);
    this.applyMouth(this.voiced ? 1 : 0, this.ctx.currentTime, 0.01);
    if (this.voiced) this.voiceOn();
  }
  setReverb(amount) { this.reverbAmount = amount; if (this.preset) this.send.gain.setTargetAtTime(this.preset.reverb * amount, this.ctx.currentTime, 0.05); }
  build(p) {
    const ctx = this.ctx, nodes = [];
    const amp = ctx.createGain(); amp.gain.value = 0;
    const level = ctx.createGain(); level.gain.value = p.gain;
    amp.connect(level).connect(this.out);
    const mix = ctx.createGain(); mix.gain.value = 1;
    let shaped = mix;
    if (p.drive) { const ws = ctx.createWaveShaper(); ws.curve = driveCurve(p.drive); ws.oversample = '2x'; mix.connect(ws); shaped = ws; nodes.push(ws); }
    let pre = shaped;
    if (p.nasal) {
      const notch = ctx.createBiquadFilter(); notch.type = 'peaking';
      notch.frequency.value = p.nasal.freq; notch.Q.value = p.nasal.q; notch.gain.value = p.nasal.gain;
      shaped.connect(notch); pre = notch; nodes.push(notch);
    }
    const oscs = p.oscs.map(o => {
      const osc = ctx.createOscillator();
      if (o.wave === 'pulse30') { const c = pulseCoefficients(0.3); osc.setPeriodicWave(ctx.createPeriodicWave(c.real, c.imag)); } else osc.type = o.wave;
      osc.detune.value = (o.detune || 0) + 1200 * (o.octave || 0);
      this.vibDepth.connect(osc.detune);
      const g = ctx.createGain(); g.gain.value = o.gain == null ? 1 : o.gain;
      osc.connect(g).connect(mix); osc.start(); nodes.push(osc, g);
      return osc;
    });
    let breath = null;
    if (p.breath) {
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let seed = 12345; for (let i = 0; i < len; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = seed / 0x3fffffff - 1; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = p.breath.q;
      const g = ctx.createGain(); g.gain.value = p.breath.gain;
      src.connect(bp).connect(g).connect(amp); src.start(); nodes.push(src, bp, g);
      breath = bp;
    }
    const f0 = p.formants(0);
    const formants = f0.freqs.map((f, i) => {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = f0.qs[i];
      const g = ctx.createGain(); g.gain.value = f0.gains[i];
      pre.connect(bp).connect(g).connect(amp); nodes.push(bp, g);
      return { bp, g };
    });
    const d0 = p.dry(0);
    const dry = ctx.createBiquadFilter(); dry.type = 'lowpass'; dry.frequency.value = d0.freq; dry.Q.value = d0.q || 0.7;
    const dryGain = ctx.createGain(); dryGain.gain.value = d0.gain;
    pre.connect(dry).connect(dryGain).connect(amp); nodes.push(dry, dryGain, mix, amp, level);
    return {
      p, amp, oscs, formants, dry, dryGain, breath,
      stop: () => { for (const n of nodes) { try { if (n.stop) n.stop(); } catch { /* already stopped */ } try { n.disconnect(); } catch { /* ok */ } } },
    };
  }
  applyPitch(t, tc = TC_PITCH) {
    const v = this.voice; if (!v) return;
    const hz = midiToHz(this.midi);
    for (const osc of v.oscs) osc.frequency.setTargetAtTime(hz, t, tc);
    if (v.breath) v.breath.frequency.setTargetAtTime(hz * 2, t, tc);
  }
  // envOpen: 0..1 envelope factor applied on top of the mouth opening.
  applyMouth(envOpen, t, tc) {
    const v = this.voice; if (!v) return;
    const o = Math.max(0, Math.min(1, this.mouth * envOpen));
    const f = v.p.formants(o), d = v.p.dry(o);
    v.formants.forEach((fm, i) => { fm.bp.frequency.setTargetAtTime(f.freqs[i], t, tc); fm.g.gain.setTargetAtTime(f.gains[i], t, tc); });
    v.dry.frequency.setTargetAtTime(d.freq, t, tc);
  }
  setPitch(midi, t = this.ctx.currentTime) { this.midi = midi; this.applyPitch(t); }
  setMouth(value, t = this.ctx.currentTime) { this.mouth = value; if (this.voiced) this.applyMouth(1, t, 0.015); }
  setVolume(value, t = this.ctx.currentTime) { this.volume = value; if (this.voiced && this.voice) this.voice.amp.gain.setTargetAtTime(value, t, 0.01); }
  setVibrato(depthCents, rateHz) {
    const t = this.ctx.currentTime;
    this.vibDepth.gain.setTargetAtTime(depthCents, t, 0.05); this.vibLfo.frequency.setTargetAtTime(rateHz, t, 0.05);
  }
  voiceOn(t = this.ctx.currentTime) {
    this.voiced = true;
    const v = this.voice; if (!v) return;
    const p = v.p;
    v.amp.gain.cancelScheduledValues(t);
    v.amp.gain.setValueAtTime(v.amp.gain.value, t);
    v.amp.gain.setTargetAtTime(this.volume, t, p.attackMs / 3000);
    // The mouth opens on the attack: closed formants first, then open → "wa".
    this.applyMouth(0.05, t, 0.001);
    this.applyMouth(1, t + 0.004, p.openMs / 3000);
  }
  voiceOff(t = this.ctx.currentTime) {
    this.voiced = false;
    const v = this.voice; if (!v) return;
    v.amp.gain.cancelScheduledValues(t);
    v.amp.gain.setValueAtTime(v.amp.gain.value, t);
    v.amp.gain.setTargetAtTime(0, t, v.p.releaseMs / 3000);
    this.applyMouth(0.1, t, v.p.releaseMs / 4000); // closes on release → "-m"
  }
  dispose() { if (this.voice) this.voice.stop(); this.voice = null; try { this.vibLfo.stop(); } catch { /* ok */ } }
}
