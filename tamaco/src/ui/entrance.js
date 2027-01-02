// The entrance, before READY 3 2 1 START. Coming from song select: a spot finds the
// closed curtain, the performer is announced, the curtain opens on the very stage
// the piece is played on, and the spot widens until all of it is lit. Singing again:
// only the curtain, opening while READY is already up, so nobody waits for it.
// The song loads meanwhile; a tap goes straight on.
import { clamp, ease, lerp } from '../render/kit.js';
import { drawCurtain, drawSpot } from '../render/curtain.js';

const SPOT = 420, SAY = 560, OPEN = 1500, NAME = 1720, END = 3050, LIGHTS = 700;
const SHORT_OPEN = 260, SHORT_MS = 800;

export class Entrance {
  constructor(el, { onName, onEnd }) { Object.assign(this, { el, onName, onEnd, t0: null, full: false, resolve: null }); }
  // The announcement is running; the player's turn comes after it.
  get on() { return this.resolve !== null; }
  // Curtain down at once; resolves when the announcement is over (now, for the short one).
  play(full, now) {
    this.stop();
    Object.assign(this, { t0: now, full, endedAt: null, named: false });
    if (!full) return Promise.resolve();
    this.el.className = 'bill'; this.el.hidden = false;
    return new Promise(done => { this.resolve = done; });
  }
  place(x, y) {
    const half = this.el.offsetWidth / 2 + 10;
    this.el.style.left = `${Math.max(half, Math.min(window.innerWidth - half, x))}px`; this.el.style.top = `${y}px`;
  }
  update(now) {
    if (!this.on) return;
    const t = now - this.t0;
    if (t >= SAY) this.el.classList.add('say');
    if (t >= NAME && !this.named) { this.named = true; this.el.classList.add('name'); this.onName(); }
    if (t >= END) this.skip(now);
  }
  skip(now) {
    if (!this.on) return;
    this.openAtEnd = this.opened(now); this.endedAt = now;
    this.el.classList.add('over');
    const done = this.resolve; this.resolve = null;
    this.onEnd(); done();
  }
  // Called off (left, restarted): the curtain is simply gone.
  stop() {
    this.t0 = null; this.el.hidden = true;
    const done = this.resolve; this.resolve = null;
    if (done) done();
  }
  opened(now) {
    const t = now - this.t0;
    if (!this.full) return ease(clamp((t - SHORT_OPEN) / SHORT_MS, 0, 1));
    if (this.endedAt != null) return lerp(this.openAtEnd, 1, ease(clamp((now - this.endedAt) / 400, 0, 1)));
    return ease(clamp((t - OPEN) / 850, 0, 1));
  }
  // It waits low behind the curtain and comes up for its name.
  player(now) { return { position: now - this.t0 < NAME - 60 ? 0.16 : 0.72, midi: 69, voiced: false, mouth: 0.5, cents: null, targetMidi: null }; }
  draw(ctx, now, w, h, L, theme) {
    if (this.t0 == null) return;
    const t = now - this.t0, c = L.char, st = theme.curtain, out = this.endedAt != null ? (now - this.endedAt) / LIGHTS : 0;
    drawCurtain(ctx, w, h, L, st, this.opened(now));
    if (this.full && out < 1) {
      // The spot swings in and settles on the performer.
      const u = ease(clamp((t - SPOT) / 800, 0, 1)), miss = (1 - u) * w * 0.3;
      const r = Math.max(c.s * 2.05, Math.min(w, h) * 0.2), wide = Math.max(0, out) ** 1.4 * Math.hypot(w, h) * 1.3;
      drawSpot(ctx, w, h, { x: c.x + (c.x < w / 2 ? 1 : -1) * miss * Math.cos(u * 4), y: c.y - c.s * 1.35 - (1 - u) * h * 0.12, r: r + wide, dark: clamp((1 - out) * 2.5, 0, 1), beam: 1 - clamp(out * 5, 0, 1) }, st.night);
    }
    if (out >= 1 || (!this.full && t > SHORT_OPEN + SHORT_MS)) this.stop();
  }
}
