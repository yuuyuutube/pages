// The curtain in front of every stage. One drawing, five materials: each art
// direction gives its `curtain`: { cloth: [[light, mid, dark], …] repeated pleat by
// pleat, hem, edge (an ink outline), way: 'part' | 'side' | 'up', night, box(w, h, L) }.
import { clamp, lerp, roundRect, TAU } from './kit.js';

// open 0–1
export function drawCurtain(ctx, w, h, L, st, open) {
  if (open >= 1) return;
  const b = st.box ? st.box(w, h, L) : { x: 0, y: 0, w, h: h * 0.955, r: 0 };
  ctx.save(); roundRect(ctx, b.x, b.y, b.w, b.h, b.r); ctx.clip();
  if (st.way === 'up') shutter(ctx, b, st, open);
  else if (st.way === 'side') half(ctx, b, st, open, 1, b.w);
  else { half(ctx, b, st, open, 1, b.w / 2); half(ctx, b, st, open, -1, b.w / 2); }
  ctx.restore();
}

// One cloth gathered towards its side; the foot of it trails a little behind the top.
function half(ctx, b, st, open, dir, full) {
  const n = Math.max(5, Math.round(full / Math.min(b.w, b.h) * 13)), x0 = dir > 0 ? b.x : b.x + b.w;
  const late = full < b.w ? 0.12 : 0.045, top = full * (1 - clamp(open * (1 + late), 0, 1)), foot = full * (1 - clamp(open * (1 + late) - late, 0, 1)), y1 = b.y + b.h, hem = b.h * 0.035;
  const X = (i, u) => x0 + dir * (lerp(top, foot, u * u) * i / n);
  for (let i = 0; i < n; i++) {
    const [light, mid, dark] = st.cloth[i % st.cloth.length], g = ctx.createLinearGradient(X(i, 0.6), 0, X(i + 1, 0.6) + dir * 0.01, 0);
    g.addColorStop(0, dark); g.addColorStop(0.35, mid); g.addColorStop(0.6, light); g.addColorStop(1, dark);
    const path = (from, drop) => { ctx.beginPath(); ctx.moveTo(X(i, from), lerp(b.y, y1, from)); for (let k = 1; k <= 8; k++) { const u = lerp(from, 1, k / 8); ctx.lineTo(X(i, u), lerp(b.y, y1 - drop, u)); } const a = X(i, 1), z = X(i + 1, 1); ctx.quadraticCurveTo((a + z) / 2, y1 + drop * 0.6, z, y1 - drop); for (let k = 7; k >= 0; k--) { const u = lerp(from, 1, k / 8); ctx.lineTo(X(i + 1, u) + dir * 0.6, lerp(b.y, y1 - drop, u)); } ctx.closePath(); };
    path(0, hem * 0.3); ctx.fillStyle = g; ctx.fill();
    if (st.edge) { ctx.strokeStyle = st.edge; ctx.lineWidth = 1.1; ctx.stroke(); }
    if (st.hem) { path(0.945, hem * 0.3); ctx.fillStyle = st.hem; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; }
  }
}

// A plastic roller shutter with a handle.
function shutter(ctx, b, st, open) {
  const y1 = b.y + b.h * (1 - open), n = 15, s = b.h / n;
  for (let i = 0; i < n + 1; i++) {
    const y = y1 - (i + 1) * s, [light, mid, dark] = st.cloth[i % st.cloth.length], g = ctx.createLinearGradient(0, y, 0, y + s);
    if (y + s < b.y) break;
    g.addColorStop(0, light); g.addColorStop(0.3, mid); g.addColorStop(0.86, mid); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.fillRect(b.x, y, b.w, s + 0.6);
  }
  const k = s * 0.3; ctx.fillStyle = st.hem; ctx.fillRect(b.x, y1 - k, b.w, k);
  roundRect(ctx, b.x + b.w / 2 - s * 1.5, y1 - s * 0.95, s * 3, s * 0.42, s * 0.21); ctx.fill();
}

// House lights down but for one round spot. dark, beam 0–1; (x, y, r) the spot on the performer.
export function drawSpot(ctx, w, h, { x, y, r, dark, beam }, night) {
  if (dark <= 0) return;
  ctx.save(); ctx.globalAlpha = dark;
  const g = ctx.createRadialGradient(x, y, r * 0.93, x, y, r * 1.05); g.addColorStop(0, `${night}00`); g.addColorStop(1, `${night}c8`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // The beam, from a lamp up in the gallery
  const lamp = [x + (x < w / 2 ? w * 0.34 : -w * 0.34) , -h * 0.08], a = Math.atan2(y - lamp[1], x - lamp[0]), nx = -Math.sin(a) * r, ny = Math.cos(a) * r;
  if (beam > 0) ctx.globalAlpha = dark * beam; else { ctx.restore(); return; }
  const light = ctx.createLinearGradient(lamp[0], lamp[1], x, y); light.addColorStop(0, 'rgba(255,244,214,.3)'); light.addColorStop(1, 'rgba(255,244,214,.05)');
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(x, y, r, 0, TAU); ctx.clip('evenodd');
  ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(lamp[0] - nx * 0.06, lamp[1] - ny * 0.06); ctx.lineTo(x - nx, y - ny); ctx.lineTo(x + nx, y + ny); ctx.lineTo(lamp[0] + nx * 0.06, lamp[1] + ny * 0.06); ctx.fill();
  ctx.restore();
}
