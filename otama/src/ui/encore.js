// The curtain call. The hall goes quiet and the performer walks to the middle;
// a few seconds of what you really played come back as a solo; it holds its
// breath; flowers fly in one by one; then the award is called.
// Everything shown comes from the take. A tap skips to the end.
import { stateAt } from '../core/recorder.js';
import { lerp, clamp, ease, rgba } from '../render/kit.js';

const HUSH = 1250, BREATH = 1000, GAP = 470, SUSPENSE = 520, FLIGHT = 640, BEFORE_AWARD = 750, AFTER_AWARD = 1000;
// Where each flower comes to rest, in performer sizes from the centre, with
// its own size and lean, so no two look alike.
const REST = [[-1.18, 0.05, 1.0, -1.25], [1.05, 0.12, 0.86, 1.1], [-0.62, 0.26, 0.8, -1.7], [1.5, -0.02, 1.08, 1.5], [0.42, 0.3, 0.93, 1.9]];

export class Encore {
  constructor({ rig, onBreath, onBloom, onAward, onDone }) { Object.assign(this, { rig, onBreath, onBloom, onAward, onDone }); this.on = false; }
  // take: { verdict, clip, log, chart, tonic }
  start(take, now, { instant = false } = {}) {
    this.stop();
    Object.assign(this, { take, t0: now, on: true, landed: 0, waiting: false, called: false, done: false, voiced: false });
    const n = take.verdict.flowers, clip = take.clip ? take.clip.toMs - take.clip.fromMs : 0;
    this.tClip = HUSH; this.tBreath = HUSH + clip + (clip ? 200 : 0);
    this.throws = Array.from({ length: n }, (_, i) => this.tBreath + BREATH + i * GAP + (n > 1 && i === n - 1 ? SUSPENSE : 0));
    this.tAward = (n ? this.throws[n - 1] + FLIGHT : this.tBreath + BREATH) + BEFORE_AWARD;
    if (take.clip) {
      const f = take.log.frames; this.pts = [];
      let lo = 127, hi = 0;
      for (let i = 0; i < f.t.length; i++) {
        if (f.t[i] < take.clip.fromMs || f.t[i] > take.clip.toMs) continue;
        this.pts.push([(f.t[i] - take.clip.fromMs) / clip, f.midi[i], f.v[i]]);
        if (f.v[i]) { lo = Math.min(lo, f.midi[i]); hi = Math.max(hi, f.midi[i]); }
      }
      this.notes = take.chart.notes.filter(k => k.endMs > take.clip.fromMs && k.startMs < take.clip.toMs)
        .map(k => ({ a: clamp((k.startMs - take.clip.fromMs) / clip, 0, 1), b: clamp((k.endMs - take.clip.fromMs) / clip, 0, 1), m0: k.midi, m1: k.toMidi ?? k.midi }));
      for (const k of this.notes) { lo = Math.min(lo, k.m0, k.m1); hi = Math.max(hi, k.m0, k.m1); }
      const pad = Math.max(1, (6 - (hi - lo)) / 2); this.lo = lo - pad; this.hi = hi + pad;
    }
    if (instant) { this.skip(now, true); return; }
    this.timer = setInterval(() => this.sing(performance.now()), 4);
  }
  // The solo: the recorded pitch and gate, through the same instrument.
  sing(now) {
    const { take, rig } = this, t = now - this.t0 - this.tClip;
    if (!take.clip || t < 0) return;
    const ms = take.clip.fromMs + t, st = ms <= take.clip.toMs ? stateAt(take.log, ms) : null, on = !!st && st.voiced;
    if (st) { rig.synth.setPitch(st.midi); rig.synth.setMouth(st.mouth); }
    if (on !== this.voiced) { this.voiced = on; if (on) rig.synth.voiceOn(); else rig.synth.voiceOff(); }
    if (!st) { clearInterval(this.timer); this.timer = null; }
  }
  quiet() {
    clearInterval(this.timer); this.timer = null;
    if (this.voiced && this.rig.synth) this.rig.synth.voiceOff();
    this.voiced = false;
  }
  stop() { this.quiet(); clearTimeout(this.cadence); if (this.rig.ctx) this.rig.hushApplause(); this.on = false; }
  skip(now, silent = false) {
    if (!this.on || this.done) return;
    this.quiet();
    if (!this.waiting) { this.waiting = true; this.onBreath(); }
    this.t0 = now - this.tAward - AFTER_AWARD;
    while (this.landed < this.throws.length) this.onBloom(this.landed++, silent);
    this.finish(silent);
  }
  finish(silent = false) {
    if (!this.called) { this.called = true; this.onAward(silent); if (!silent) this.fanfare(); }
    if (!this.done) { this.done = true; this.onDone(); }
  }
  // so – so – do: a full cadence in the performer's own voice, then the hall.
  fanfare() {
    const { rig } = this, s = rig.synth; if (!s) return;
    const tonic = 69 + (((this.take.tonic ?? 9) - 9 + 12) % 12), t = rig.ctx.currentTime + 0.03; // A4–G♯5
    for (const [m, at, len] of [[tonic - 5, 0, 0.13], [tonic - 5, 0.2, 0.13], [tonic, 0.4, 0.75]]) { s.setPitch(m, t + at); s.voiceOn(t + at); s.voiceOff(t + at + len); }
    this.cadence = setTimeout(() => { if (this.on) rig.applause(Math.max(2, this.take.verdict.flowers)); }, 420);
    this.singUntil = performance.now() + 1180;
  }
  update(now) {
    if (!this.on || this.done) return;
    const t = now - this.t0;
    if (!this.waiting && t >= this.tBreath) { this.waiting = true; this.onBreath(); }
    while (this.landed < this.throws.length && t >= this.throws[this.landed] + FLIGHT) { this.rig.thud(this.landed); this.onBloom(this.landed++, false); }
    if (!this.called && t >= this.tAward) { this.called = true; this.onAward(false); this.fanfare(); }
    if (t >= this.tAward + AFTER_AWARD) this.finish();
  }
  // What the performer is doing, or null when the player has it back.
  player(now) {
    const t = now - this.t0, still = { position: 0.5, midi: 69, voiced: false, mouth: 0.5, cents: null, targetMidi: null };
    if (this.take.clip && t >= this.tClip && t < this.tBreath) {
      const st = stateAt(this.take.log, Math.min(this.take.clip.toMs, this.take.clip.fromMs + t - this.tClip));
      if (st) return { ...still, position: st.position, midi: st.midi, voiced: st.voiced && t - this.tClip < this.take.clip.toMs - this.take.clip.fromMs, mouth: st.mouth };
    }
    if (this.called && now < (this.singUntil || 0)) return { ...still, position: 0.7, voiced: true, mouth: 0.9 };
    if (this.done) return null;
    if (t >= this.tBreath && t < this.tAward) return { ...still, position: lerp(0.5, 0.92, ease(clamp((t - this.tBreath) / BREATH, 0, 1))) }; // rising on tiptoe
    return still;
  }
  // Drawn over the stage, in stage coordinates.
  draw(ctx, now, w, hh, L, theme) {
    const t = now - this.t0, u = theme.ui, c = L.char, solo = this.take.clip ? clamp(Math.min(t / HUSH, (this.tBreath - t) / 350), 0, 1) : 0;
    // House lights: down for the solo and the wait, up again for the award.
    const dark = ease(clamp(t / HUSH, 0, 1)) * (1 - 0.18 * ease(clamp((t - this.tAward) / 260, 0, 1)));
    const cy = c.y - c.s * 1.1, g = ctx.createRadialGradient(c.x, cy, c.s * 1.5, c.x, cy, c.s * 3.6);
    g.addColorStop(0, rgba(u.bg, 0)); g.addColorStop(1, u.bg);
    ctx.save(); ctx.globalAlpha = 0.9 * dark; ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh); ctx.restore();
    if (this.take.clip && t > this.tClip && solo > 0) this.drawSolo(ctx, (t - this.tClip) / (this.take.clip.toMs - this.take.clip.fromMs), solo, w, hh, L, u);
    for (let i = 0; i < this.throws.length; i++) this.drawFlower(ctx, i, t - this.throws[i], w, hh, L, theme);
  }
  drawSolo(ctx, p, alpha, w, hh, L, u) {
    const wide = L.char.x < w * 0.4, x0 = wide ? w * 0.48 : w * 0.1, x1 = wide ? w * 0.94 : w * 0.9, top = hh * (wide ? 0.2 : 0.12), bot = hh * (wide ? 0.62 : 0.34);
    const X = a => lerp(x0, x1, a), Y = m => lerp(bot, top, (m - this.lo) / (this.hi - this.lo)), thick = Math.max(6, Math.min(w, hh) * 0.017);
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = u.dim; ctx.lineWidth = thick * 1.9; ctx.globalAlpha = alpha * 0.28;
    for (const k of this.notes) { if (k.a > p) continue; ctx.beginPath(); ctx.moveTo(X(k.a), Y(k.m0)); ctx.lineTo(X(Math.min(k.b, p)), Y(lerp(k.m0, k.m1, clamp((p - k.a) / Math.max(0.001, k.b - k.a), 0, 1)))); ctx.stroke(); }
    ctx.globalAlpha = alpha; ctx.strokeStyle = ctx.fillStyle = u.accent; ctx.lineWidth = thick;
    let open = false, tip = null;
    ctx.beginPath();
    for (const [a, m, v] of this.pts) { if (a > p) break; if (!v) { open = false; tip = null; continue; } tip = [X(a), Y(m)]; if (open) ctx.lineTo(...tip); else ctx.moveTo(...tip); open = true; }
    ctx.stroke();
    if (tip && p < 1) { ctx.beginPath(); ctx.arc(tip[0], tip[1], thick * 1.25, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  drawFlower(ctx, i, t, w, hh, L, theme) {
    if (t < 0) return;
    const [dx, dy, size, lean] = REST[i], c = L.char, s = c.s * 0.34 * size, side = dx < 0 ? -1 : 1;
    const x1 = clamp(c.x + dx * c.s, s * 1.2, w - s * 1.2), y1 = c.y + dy * c.s * 0.5, x0 = c.x + side * c.s * (2.6 + i * 0.3), y0 = hh + s * 2;
    const p = clamp(t / FLIGHT, 0, 1), after = Math.max(0, t - FLIGHT) / 1000, bounce = Math.exp(-after * 7) * Math.abs(Math.sin(after * 13)) * s * 0.5 * (p >= 1 ? 1 : 0);
    const x = lerp(x0, x1, p), y = lerp(y0, y1, p) - Math.sin(p * Math.PI) * c.s * (2.2 + 0.25 * i) - bounce;
    const spin = lean + (1 - p) * -side * 5.5, squash = p >= 1 ? 1 - 0.3 * Math.exp(-after * 12) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / squash, squash); ctx.rotate(spin);
    const col = theme.flowers[i % theme.flowers.length];
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5b7a4c'; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.25 * side, s * 0.8, s * 0.05, s * 1.7); ctx.stroke();
    ctx.fillStyle = '#5b7a4c'; ctx.beginPath(); ctx.moveTo(s * 0.12 * side, s * 0.95); ctx.quadraticCurveTo(s * 0.75 * side, s * 0.6, s * 0.85 * side, s * 1.05); ctx.quadraticCurveTo(s * 0.45 * side, s * 1.25, s * 0.12 * side, s * 0.95); ctx.fill();
    ctx.fillStyle = col;
    for (const [a, len, wd] of [[-0.95, 0.86, 0.34], [0.9, 0.92, 0.36], [-0.32, 1.06, 0.4], [0.38, 1, 0.38]]) {
      ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, s * 0.14); ctx.bezierCurveTo(-s * wd * 1.3, -s * 0.25, -s * wd * 0.8, -s * len, s * 0.03, -s * len); ctx.bezierCurveTo(s * wd, -s * len * 0.9, s * wd * 1.2, -s * 0.2, 0, s * 0.14); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.05); ctx.quadraticCurveTo(0, -s * 0.42, s * 0.34, -s * 0.02); ctx.quadraticCurveTo(0, s * 0.3, -s * 0.3, -s * 0.05); ctx.fill();
    ctx.restore();
  }
}
