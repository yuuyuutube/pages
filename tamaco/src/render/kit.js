// Drawing helpers shared by the art directions. Geometry only; every theme
// supplies its own materials, composition and information design.
import { midiToPosition, noteName } from '../core/pitch.js';
import { notesInWindow, keyAt } from '../core/chart.js';

export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = t => t * t * (3 - 2 * t);

export function rgba(hex, a) {
  const h = hex.replace('#', ''), n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Lane mapping: song time → x, pitch → y, with the same curve and range the
// player's neck uses, so a note sits exactly where the hand must go.
export function lane(L, vm) {
  const { top, bottom } = L.axis;
  const posOf = midi => midiToPosition(midi, vm.curve, vm.range);
  return {
    x: ms => L.nowX + (ms - vm.songMs) * L.pxPerMs,
    y: midi => top + (1 - posOf(midi)) * (bottom - top),
    yPos: pos => top + (1 - pos) * (bottom - top),
    visible: () => (vm.chart ? notesInWindow(vm.chart, vm.songMs - (L.nowX - L.left) / L.pxPerMs, vm.songMs + (L.right - L.nowX) / L.pxPerMs) : []),
  };
}

export { noteName };

// Scale tones inside the range, for guide lines.
export function guidePitches(vm) {
  const out = [], key = keyAt(vm.chart, vm.songMs), scale = key.scale, tonic = key.tonic != null ? key.tonic : 9;
  for (let m = vm.range.lowMidi; m <= vm.range.highMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    if (!scale || scale.includes(pc)) out.push({ midi: m, tonic: pc === tonic, name: noteName(m) });
  }
  return out;
}

// Draw a note's body as a path along its target pitch (handles glides).
export function notePath(ctx, n, ln, thickness, startMs = n.startMs, endMs = n.endMs) {
  const x0 = ln.x(startMs), x1 = ln.x(endMs);
  const y0 = ln.y(n.midi), y1 = ln.y(n.toMidi == null ? n.midi : n.toMidi);
  const h = thickness / 2;
  ctx.beginPath();
  if (n.toMidi == null) { roundRect(ctx, x0, y0 - h, Math.max(thickness, x1 - x0), thickness, h); return; }
  const steps = 16;
  const pts = [];
  for (let i = 0; i <= steps; i++) { const u = i / steps; pts.push([lerp(x0, x1, u), ln.y(n.midi + (n.toMidi - n.midi) * u)]); }
  ctx.moveTo(pts[0][0], pts[0][1] - h);
  for (const [x, y] of pts) ctx.lineTo(x, y - h);
  for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + h);
  ctx.closePath();
  void y0; void y1;
}

// Player trace (past) from the engine trail; returns polylines of voiced runs.
export function traceRuns(vm, ln, fromX) {
  const runs = []; let run = null;
  for (const p of vm.trail) {
    const x = ln.x(p.t);
    if (x < fromX) continue;
    if (!p.voiced) { run = null; continue; }
    if (!run) { run = []; runs.push(run); }
    run.push([x, ln.y(p.midi)]);
  }
  return runs;
}

export function strokeRuns(ctx, runs) {
  for (const r of runs) {
    if (r.length < 2) continue;
    ctx.beginPath(); ctx.moveTo(r[0][0], r[0][1]);
    for (let i = 1; i < r.length; i++) ctx.lineTo(r[i][0], r[i][1]);
    ctx.stroke();
  }
}

// ── Character geometry ("TAMACO", original placeholder design) ─────────────
// A round head with a seam-like mouth, two dot eyes, a curled sprout on top,
// on a springy stem with a collar. Pose comes from character/body.js.
export function characterGeometry(pose, bx, by, s) {
  const R = 0.62 * s;
  const len = s * (0.8 + 0.95 * pose.lift);
  const ang = pose.tilt * 0.7 - pose.bow * 0.22 + pose.droop * 0.45;
  const tip = [bx + Math.sin(ang) * len, by - Math.cos(ang) * len];
  const mid = [(bx + tip[0]) / 2, (by + tip[1]) / 2];
  const perp = [Math.cos(ang), Math.sin(ang)];
  const bendAmt = pose.lag * len * 0.45 + pose.droop * len * 0.25;
  const ctrl = [mid[0] + perp[0] * bendAmt, mid[1] + perp[1] * bendAmt];
  const headAng = ang + pose.lag * 0.55 + pose.bow * 0.95 + pose.droop * 0.7;
  const sq = Math.max(0.6, Math.min(1.5, pose.squash));
  const ry = R * sq, rx = (R / Math.sqrt(sq)) * (1 + 0.05 * pose.belt);
  const hc = [tip[0] + Math.sin(headAng) * ry * 0.86, tip[1] - Math.cos(headAng) * ry * 0.86];
  return {
    R, s, base: [bx, by], tip, ctrl, len, ang, headAng, head: hc, rx, ry,
    mouth: { y: ry * 0.3, w: rx * 0.62, h: R * (0.035 + 0.42 * pose.mouth) },
    eyes: { dx: rx * 0.34, y: -ry * 0.14, r: R * 0.085, closed: pose.eyes },
    sprout: -pose.lag * 1.3 + pose.jiggle * 0.6 - pose.tilt * 0.6,
    stemW: s * 0.13,
  };
}

// style: { stem, stemEdge, head, headEdge, lineWidth, mouth, mouthInner, eye,
//          cheek, sprout, shade(ctx, g) optional, gloss bool, outlineOnly bool }
export function drawCharacter(ctx, g, st) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Foot
  ctx.fillStyle = st.foot || st.stem;
  ctx.beginPath(); ctx.ellipse(g.base[0], g.base[1], g.s * 0.34, g.s * 0.085, 0, 0, TAU);
  if (st.outlineOnly) { ctx.strokeStyle = st.headEdge; ctx.lineWidth = st.lineWidth; ctx.stroke(); } else ctx.fill();
  // Stem (tapered: drawn twice)
  ctx.strokeStyle = st.stemEdge || st.stem;
  ctx.lineWidth = g.stemW + (st.outlineOnly ? 0 : (st.lineWidth || 0) * 2);
  const stem = () => { ctx.beginPath(); ctx.moveTo(g.base[0], g.base[1]); ctx.quadraticCurveTo(g.ctrl[0], g.ctrl[1], g.tip[0], g.tip[1]); ctx.stroke(); };
  if (st.outlineOnly) {
    ctx.lineWidth = g.stemW; ctx.strokeStyle = st.headEdge; stem();
    ctx.lineWidth = Math.max(0.5, g.stemW - st.lineWidth * 2); ctx.strokeStyle = st.paper; stem();
  } else { stem(); if (st.stemEdge) { ctx.lineWidth = g.stemW; ctx.strokeStyle = st.stem; stem(); } }
  drawHead(ctx, g, st);
  ctx.restore();
}

// The head alone, at g.head; also the O of the logo (render/logo.js).
export function drawHead(ctx, g, st) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.translate(g.head[0], g.head[1]); ctx.rotate(g.headAng);
  // Sprout (secondary motion)
  ctx.save(); ctx.translate(0, -g.ry * 0.96); ctx.rotate(g.sprout);
  ctx.strokeStyle = st.sprout || st.headEdge; ctx.lineWidth = Math.max(1.5, g.s * 0.045);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(0, -g.R * 0.35, g.R * 0.32, -g.R * 0.42, g.R * 0.26, -g.R * 0.2); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, g.rx, g.ry, 0, 0, TAU);
  if (!st.outlineOnly) { ctx.fillStyle = st.head; ctx.fill(); if (st.shade) st.shade(ctx, g); }
  else { ctx.fillStyle = st.paper; ctx.fill(); }
  if (st.headEdge && st.lineWidth) { ctx.strokeStyle = st.headEdge; ctx.lineWidth = st.lineWidth; ctx.beginPath(); ctx.ellipse(0, 0, g.rx, g.ry, 0, 0, TAU); ctx.stroke(); }
  if (st.gloss) {
    const gr = ctx.createRadialGradient(-g.rx * 0.35, -g.ry * 0.45, 0, -g.rx * 0.35, -g.ry * 0.45, g.rx * 0.7);
    gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, g.rx, g.ry, 0, 0, TAU); ctx.fill();
  }
  // Cheeks
  if (st.cheek) { ctx.fillStyle = st.cheek; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * g.rx * 0.6, g.ry * 0.12, g.R * 0.13, g.R * 0.07, 0, 0, TAU); ctx.fill(); } }
  // Eyes
  const e = g.eyes;
  ctx.fillStyle = st.eye; ctx.strokeStyle = st.eye; ctx.lineWidth = Math.max(1.2, g.R * 0.05);
  for (const sx of [-1, 1]) {
    const x = sx * e.dx;
    if (e.closed > 0.55) { ctx.beginPath(); ctx.arc(x, e.y - e.r * 0.2, e.r * 1.1, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(x, e.y, e.r, e.r * (1 - e.closed * 1.4), 0, 0, TAU); ctx.fill(); }
  }
  // Mouth: a seam that opens into a rounded lens.
  const m = g.mouth;
  ctx.beginPath();
  ctx.moveTo(-m.w / 2, m.y);
  ctx.quadraticCurveTo(0, m.y - m.h * 0.5, m.w / 2, m.y);
  ctx.quadraticCurveTo(0, m.y + m.h * 1.1, -m.w / 2, m.y);
  ctx.closePath();
  ctx.fillStyle = st.mouthInner || st.mouth; ctx.fill();
  ctx.strokeStyle = st.mouth; ctx.lineWidth = Math.max(1.2, g.R * 0.045); ctx.stroke();
  ctx.restore();
}

export function fmtCents(c) { if (c == null || !Number.isFinite(c)) return '—'; const r = Math.round(c); return `${r > 0 ? '+' : r < 0 ? '−' : '±'}${Math.abs(r)}`; }
