// 「安可！」 on stage. After a good take the lights go down and the hall calls,
// louder and louder, and do not stop; one button brings TAMACO back. Not pressing it changes
// nothing: the result and its buttons stay as they are. During the reprise it
// counts how wild the singing is and has the flowers thrown.
import { h } from './dom.js';
import { clamp, ease } from '../render/kit.js';
import { Frenzy } from '../core/bis.js';
import { CHANT_KE, bravoCall } from '../audio/crowd.js';

const WAIT = 900, PERIOD = 1060, FULL = 8, AHEAD = 1600, BUTTON_AT = 1; // the button comes with the second call
const LIFE = 1150, KE = CHANT_KE * 1000;

export class BisCall {
  constructor({ rig, body, onPress }) { Object.assign(this, { rig, body, onPress }); this.end(); }
  end() { clearTimeout(this.timer); this.hush(); this.next = null; this.t0 = this.stopAt = null; this.calls = this.fed = 0; this.words = []; if (this.row) this.row.remove(); this.row = null; }
  // next: what they ask for (core/bis.js). again: they were calling already, and
  // the button is there at once.  // afterMs: the cheering they let fade first.
  offer(box, next, { again = false, afterMs = 0 } = {}) {
    this.end();
    this.next = next; this.box = box;
    if (again) { this.showButton(); this.calls = this.fed = FULL; this.since = performance.now() + 700; this.t0 = this.since - FULL * PERIOD; return; }
    this.timer = setTimeout(() => { this.t0 = this.since = performance.now() + 120; }, WAIT + Math.max(0, afterMs));
  }
  showButton() {
    if (this.row) return;
    this.row = h('div', { class: 'bis' }, h('button', { class: 'go', 'data-act': 'bis', onclick: () => this.press() }, '安可！'));
    this.box.querySelector('.acts').prepend(this.row);
  }
  press() { const { next } = this; this.hush(); if (next) this.onPress(next); }
  // Stop the calling; the button stays.
  hush() {
    clearTimeout(this.timer); this.rig.hushBis();
    if (!this.next) return;
    this.showButton();
    if (this.stopAt == null) this.stopAt = performance.now();
    if (this.t0 == null) this.t0 = this.since = performance.now();
  }
  // 0–1: how far the stage has moved up to make room for the button.
  rise(now) { return this.t0 == null ? 0 : ease(clamp((now - this.t0) / 900, 0, 1)); }
  // The house clapping along with the call (ui/crowd.js), or null.
  hands(now) {
    const t = this.t0 == null ? -1 : now - this.t0;
    if (t < 0 || this.stopAt != null || !this.words.length) return null;
    const p = t % PERIOD, near = Math.min(p, Math.abs(p - KE), PERIOD - p);
    return { share: this.calls < 3 ? 0.35 : this.calls < 6 ? 0.7 : 1, beat: Math.min(1, near / 170) };
  }
  update(now) {
    if (this.t0 == null || this.stopAt != null) return;
    for (; now + AHEAD >= this.t0 + this.fed * PERIOD; this.fed++) { const d = this.t0 + this.fed * PERIOD - now; if (d > -60) this.rig.callBis(this.fed, d / 1000); }
    while (now >= this.t0 + this.calls * PERIOD) {
      const k = this.calls++, at = this.t0 + k * PERIOD;
      if (k === BUTTON_AT) this.showButton();
      if (now - at > 400) continue; // the page was asleep
      const many = k < 1 ? 1 : k < 3 ? 2 : k < 6 || k > 11 && k % 2 ? 3 : 4;
      for (let i = 0; i < many; i++) this.words.push({ at, bravo: bravoCall(k), side: (k + i) % 2 ? 1 : -1, out: (k * 0.618 + i * 0.37) % 1, up: (k * 0.414 + i * 0.29) % 1, size: 0.75 + Math.min(k, 7) * 0.07 + (i % 2) * 0.12, color: k + i });
      this.body.squash.kick(0.9); this.body.tilt.kick(k % 2 ? 0.35 : -0.35); // a bashful little jump
    }
  }
  // Drawn over the stage and under the flowers: the lights, then the calls.
  draw(ctx, now, w, hh, L, theme) {
    if (this.t0 == null) return;
    this.update(now);
    const u = theme.ui, c = L.char, t = now - this.since;
    const dark = ease(clamp(t / 700, 0, 1)) * (this.stopAt == null ? 1 : 1 - ease(clamp((now - this.stopAt) / 900, 0, 1)));
    if (dark > 0) {
      const cy = c.y - c.s * 1.2, g = ctx.createRadialGradient(c.x, cy, c.s * 1.3, c.x, cy, c.s * 3.4);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
      ctx.save(); ctx.globalAlpha = dark; ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh); ctx.restore();
    }
    this.words = this.words.filter(x => now - x.at < LIFE);
    const side = w > hh && hh < 500, [x0, x1] = side ? [w * 0.05, w * 0.43] : [w * 0.04, w * 0.96];
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const x of this.words) {
      const a = now - x.at, px = Math.min(w, hh) * 0.072 * x.size * (x.bravo ? 0.85 : 1), half = px * (x.bravo ? 2 : 1.55);
      const near = c.x + x.side * c.s * 1.25, far = x.side < 0 ? Math.max(x0, near - c.s * 2.6) : Math.min(x1, near + c.s * 2.6);
      const cx = clamp(near + (far - near) * x.out, x0 + half, x1 - half), y = c.y - c.s * (0.35 + 1.75 * x.up) - a / LIFE * c.s * 0.3;
      ctx.font = `700 ${px}px ${u.font}`; ctx.lineWidth = px * 0.22; ctx.strokeStyle = u.bg; ctx.fillStyle = x.color % 3 ? u.ink : u.accent;
      for (const [s, dx, from] of x.bravo ? [['BRA', -0.95, 0], ['VO!', 0.95, KE]] : [['安', -0.95, 0], ['可！', 0.55, KE]]) {
        const p = (a - from) / 130; if (p <= 0) continue;
        const pop = p < 1 ? 0.5 + 0.7 * p : 1 + 0.2 * Math.max(0, 1 - (p - 1));
        ctx.save(); ctx.globalAlpha = Math.min(1, p * 2) * clamp((LIFE - a) / 300, 0, 1);
        ctx.translate(cx + dx * px, y); ctx.rotate(x.side * 0.12); ctx.scale(pop, pop); ctx.strokeText(s, 0, 0); ctx.fillText(s, 0, 0); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ── The reprise ──
  begin() { this.frenzy = new Frenzy(); this.flights = []; this.plan = []; this.cries = []; this.whoopAt = 0; }
  // plan: what the hall calls at which song time (core/bis.js); rig plays it, this shows it.
  follow(plan) { this.plan = [...plan]; }
  cry(text, now, size) { const k = this.cries.length; this.cries.push({ text, at: now, side: k % 2 ? 1 : -1, size, k }); }
  drawShouts(ctx, now, heard, w, hh, L, theme) {
    while (heard != null && this.plan.length && this.plan[0].ms <= heard) {
      const c = this.plan.shift(), text = { hey: '嘿！', bravo: 'BRAVO!', whoo: '嗚呼！' }[c.kind];
      if (text && heard - c.ms < 400) this.cry(text, now, c.kind === 'hey' ? 0.8 : 1.1);
      if (c.top) this.body.squash.kick(2);
      if (c.throws) { for (let i = 0; i < 3; i++) this.flights.push(now + i * 90); } // everybody throws
    }
    const c = L.char, px = clamp(c.s * 0.36, 15, 34), u = theme.ui;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const x of this.cries) {
      const a = (now - x.at) / 950; if (a < 0 || a > 1) continue;
      const s = px * x.size, half = s * (x.text.length > 4 ? 2.1 : 1.3), pop = 0.5 + 0.5 * ease(clamp(a / 0.14, 0, 1));
      const out = c.s * 1.05 + half * 2 + 4, side = (x.side < 0 ? c.x < out : w - c.x < out) ? -x.side : x.side; // no room there: the other side
      ctx.save(); ctx.globalAlpha = clamp((1 - a) / 0.3, 0, 1);
      ctx.translate(c.x + side * (c.s * 1.05 + half), c.y - c.s * (0.3 + 0.3 * a) - px * 1.4 * (x.k % 3)); ctx.rotate(side * 0.1); ctx.scale(pop, pop);
      ctx.font = `700 ${s}px ${u.font}`; ctx.lineWidth = s * 0.28; ctx.strokeStyle = u.bg; ctx.fillStyle = x.size > 1 ? u.accent : u.ink;
      ctx.strokeText(x.text, 0, 0); ctx.fillText(x.text, 0, 0); ctx.restore();
    }
    ctx.restore();
  }
  sing(now, snap) {
    const n = this.frenzy.sample(snap.songMs, snap.voiced, snap.midi, snap.mouth);
    for (let i = 0; i < n; i++) this.flights.push(now + i * 90);
    if (n) this.body.squash.kick(0.8);
    // Going wild sets them off on top of what they call anyway.
    if (n && this.frenzy.thrown % 5 < n && now > this.whoopAt) { this.whoopAt = now + 1500; this.rig.callOut([{ at: 0, kind: 'whoo', people: 3, vol: 0.3, rate: 0.95 + Math.random() * 0.2 }]); this.cry('嗚呼！', now, 0.8); }
  }
}

// How TAMACO comes back on: a few steps, a stop to look whether they really mean
// it, then the rest of the way. Returns the place to stand, or null when there.
export const WALK_MS = 2300;
export function walkOn(ms, char, w) {
  if (ms >= WALK_MS) return null;
  const from = char.x < w / 2 ? -char.s * 1.6 : w + char.s * 1.6, u = Math.max(0, ms) / WALK_MS;
  const go = u < 0.4 ? 0.52 * ease(u / 0.4) : u < 0.62 ? 0.52 : 0.52 + 0.48 * ease((u - 0.62) / 0.38), moving = u > 0 && u < 0.4 || u >= 0.62;
  return { ...char, x: from + (char.x - from) * go, y: char.y - (moving ? Math.abs(Math.sin(ms / 95)) * char.s * 0.1 : 0) };
}
