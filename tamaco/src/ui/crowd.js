// The house, seen from the back row: round heads with a curl, like the performer's
// own. They sit still through the solo and the flowers; the award sets them off, and
// how far is up to core/cheer.js. Drawn under the flowers, never over them.
// After `cheer.sec` they calm down; a house on its feet stays on its feet.
import { clamp, lerp, ease, TAU } from '../render/kit.js';
import { cheerOf, cryAt, loneHands } from '../core/cheer.js';

const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // overshoots a little

export class Crowd {
  constructor(flowers) { this.cheer = cheerOf(flowers); }
  seats(w, h, L) {
    const key = [w, h, L.char.x, L.char.y].join(); // the camera may still be moving
    if (this.key === key) return this.people;
    this.key = key;
    const tall = h > w, side = !tall && h < 500, two = tall && w <= 720; // two: the buttons take two rows
    const r = this.r = clamp(Math.min(w, h) * 0.045, 12, 28), y0 = side ? h - r * 1.4 : h * 0.964 - (two ? 119 : 56) - r * 0.35;
    // In front of the flowers the house sits lower, so they stay in plain view.
    const { char: c } = L, clear = c.y + c.s * 0.42 + r * 1.8, out = this.people = [];
    for (const row of side ? [0] : [0, 1]) {
      const rr = r * (row ? 1.18 : 1), gap = rr * 2.5, n = Math.ceil(w / gap) + 1;
      for (let i = 0; i < n; i++) {
        const id = row * 100 + i, x = w / 2 + (i - (n - 1) / 2 + (row ? 0.5 : 0)) * gap + (rnd(id) - 0.5) * rr * 0.5, far = Math.abs(x - w / 2) / (w / 2);
        const near = 1 - ease(clamp((Math.abs(x - c.x) / c.s - 1.6) / 1, 0, 1)), y = y0 - far * far * r * 1.1;
        out.push({ id, row, x, near, y: lerp(y, Math.max(y, clear), near) + row * r * 2 + (rnd(id + 9) - 0.5) * rr * 0.3, r: rr * (0.92 + rnd(id + 5) * 0.16), will: rnd(id + 3), gap: 0.3 + rnd(id + 7) * 0.12 });
      }
    }
    const at = (side ? L.char.x / w + 0.16 : 0.76) * w;
    this.lone = out.filter(p => !p.row).reduce((a, b) => (Math.abs(a.x - at) < Math.abs(b.x - at) ? a : b));
    return out;
  }
  // calling: the house wants more and claps in time, { share, beat } (ui/bis.js).
  // rise 0–1: the house coming into view. ms since the applause began; null: not yet.
  draw(ctx, w, h, L, theme, { rise, ms }) {
    const st = theme.crowd, c = this.cheer, t = ms == null ? -1 : ms / 1000, still = t > c.sec + 60; // still: shown settled at once
    const people = this.seats(w, h, L), drop = (1 - ease(clamp(rise, 0, 1))) * h * 0.3;
    this.up = (this.up || 0) + ((this.calling ? 1 : 0) - (this.up || 0)) * 0.14; if (this.calling) this.call = this.calling;
    ctx.save(); ctx.translate(0, drop); ctx.lineCap = 'round';
    for (const p of people) this.person(ctx, p, t, still, st, h);
    ctx.restore();
    if (t >= 0 && !still) { this.cries(ctx, t, w, h, L, theme); this.petals(ctx, t, w, h, theme); }
  }
  person(ctx, p, t, still, st, h) {
    const c = this.cheer, lone = c.lone && p === this.lone, late = p.will * 0.7, over = clamp((t - c.sec) / 0.6, 0, 1);
    const more = over >= 1 && this.up > 0.02 && p.will < this.call.share, claps = more || (t >= 0 && (lone || p.will < c.clap) && !still), up = more ? this.up : claps ? clamp((t - (lone ? 0 : late * 0.5)) / 0.22, 0, 1) * (1 - over) : 0;
    const stands = t >= 0 && rnd(p.id + 21) < c.stand, tall = stands ? (still ? 1 : back(clamp((t - 0.25 - late) / 0.45, 0, 1))) : 0;
    const beat = more ? this.call.beat : claps ? (lone ? loneHands(t) : Math.abs(Math.sin((t - late) / p.gap * Math.PI))) : 1;
    const hop = claps && !lone ? (1 - beat) * 0.1 * (1 + tall) * up : 0;
    // In an embarrassed house everybody looks at the one who claps.
    const look = c.lone && !lone && t > 0.5 ? Math.sign(this.lone.x - p.x) * 0.3 * clamp((t - 0.5 - late) / 0.3, 0, 1) * (1 - over) : 0;
    const sway = Math.sin((t < 0 ? 0 : t) * 1.9 + p.id) * (stands && !still ? 0.07 : 0.015), shrink = lone ? clamp((t - 1.3) / 0.8, 0, 1) * 0.35 * (1 - over) : 0;
    const r = p.r, x = p.x + look * r * 0.5, y = p.y - r * (1.45 * tall * (1 - 0.6 * p.near) + hop - shrink), col = st.heads[p.id % st.heads.length], lw = Math.max(1.2, r * 0.08);
    // Neck, head, curl
    ctx.strokeStyle = st.stem; ctx.lineWidth = r * 0.34; ctx.beginPath(); ctx.moveTo(p.x, p.y + r * 2.2); ctx.lineTo(x, y); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(look + sway);
    ctx.strokeStyle = st.edge; ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(0, -r * 0.94); ctx.bezierCurveTo(0, -r * 1.3, r * 0.34, -r * 1.36, r * 0.27, -r * 1.14); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.97, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = lw; ctx.beginPath(); if (st.line) ctx.ellipse(0, 0, r, r * 0.97, 0, 0, TAU); else ctx.arc(0, 0, r * 0.97, -Math.PI * 0.86, -Math.PI * 0.14); ctx.stroke(); // light from the stage
    ctx.restore();
    // Arms and hands over the head
    if (up > 0) for (const s of [-1, 1]) {
      const hx = x + s * r * lerp(1, 0.27 + 0.62 * beat, up), hy = y + r * lerp(0.9, -1.42 - 0.1 * (1 - beat), up);
      const arm = () => { ctx.beginPath(); ctx.moveTo(p.x + s * r * 0.55, y + r * 1.5); ctx.quadraticCurveTo(x + s * r * 1.75, y + r * 0.1, hx + s * r * 0.08, hy + r * 0.2); ctx.stroke(); };
      if (st.line) { ctx.strokeStyle = st.edge; ctx.lineWidth = r * 0.24 + lw * 2; arm(); }
      ctx.strokeStyle = st.hand || col; ctx.lineWidth = r * 0.24; arm();
      ctx.fillStyle = st.hand || col; ctx.strokeStyle = st.edge; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.ellipse(hx, hy, r * 0.27, r * 0.36, s * (0.5 * beat), 0, TAU); ctx.fill(); ctx.stroke();
    }
    // Seat back
    ctx.fillStyle = st.seat; ctx.strokeStyle = st.seatEdge; ctx.lineWidth = lw * 0.8;
    const sx = p.x - r * 1.28, sy = p.y + r * 0.82, k = r * 0.7;
    ctx.beginPath(); ctx.moveTo(sx, h * 1.4); ctx.lineTo(sx, sy + k); ctx.quadraticCurveTo(sx, sy, sx + k, sy); ctx.lineTo(sx + r * 2.56 - k, sy); ctx.quadraticCurveTo(sx + r * 2.56, sy, sx + r * 2.56, sy + k); ctx.lineTo(sx + r * 2.56, h * 1.4); ctx.fill(); ctx.stroke();
  }
  // BRAVO! from left and right of the performer, clear of the award above.
  cries(ctx, t, w, h, L, theme) {
    const { char: p } = L, px = clamp(Math.min(w, h) * 0.058, 15, 40), wide = p.x < w * 0.4, half = px * 2.3;
    for (let i = 0; i < this.cheer.cries; i++) {
      const u = (t - cryAt(i)) / 1.5; if (u < 0 || u > 1) continue;
      const s = i % 2 ? 1 : -1, x = clamp(p.x + s * (p.s * (1.15 + (wide ? 0.5 : 0)) + half * (0.6 + rnd(i + 40) * 0.8)), half, (wide ? w * 0.46 : w) - half);
      const y = p.y - p.s * (0.7 + [0, 1.3, 0.65][(i >> 1) % 3] + (i % 2) * 0.3) - u * px * 1.1, size = px * (0.85 + rnd(i + 80) * 0.35) * (0.4 + 0.6 * back(clamp(u / 0.16, 0, 1)));
      ctx.save(); ctx.globalAlpha = clamp((1 - u) / 0.25, 0, 1); ctx.translate(x, y); ctx.rotate(s * (0.06 + rnd(i) * 0.12));
      ctx.font = `700 ${size}px ${theme.ui.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.strokeStyle = theme.ui.bg; ctx.lineWidth = size * 0.3; ctx.strokeText('BRAVO!', 0, 0);
      ctx.fillStyle = theme.ui.accent; ctx.fillText('BRAVO!', 0, 0); ctx.restore();
    }
  }
  petals(ctx, t, w, h, theme) {
    for (let i = 0; i < this.cheer.petals; i++) {
      const u = (t - 0.3 - rnd(i + 200) * 3) / (2.6 + rnd(i + 300) * 1.4); if (u < 0 || u > 1) continue;
      const s = clamp(Math.min(w, h) * 0.013, 4, 10) * (0.8 + rnd(i + 400) * 0.6), x = rnd(i + 500) * w + Math.sin(t * 1.7 + i) * s * 4, y = lerp(-20, h * 0.86, u);
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 5) * 0.9; ctx.translate(x, y); ctx.rotate(i + t * (1 + rnd(i) * 2)); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 2.3 + i)));
      ctx.fillStyle = theme.flowers[i % theme.flowers.length]; ctx.beginPath(); ctx.moveTo(0, s); ctx.bezierCurveTo(-s * 1.3, 0, -s * 0.7, -s * 1.3, 0, -s * 0.8); ctx.bezierCurveTo(s * 0.9, -s * 1.3, s * 1.2, 0, 0, s); ctx.fill(); ctx.restore();
    }
  }
}
