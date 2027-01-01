// The picture of a result, 1080 × 1350: the performer on the player's own
// stage, the award, and the whole performance drawn as one line.
import { CharacterBody } from '../character/body.js';
import { RANGES } from '../core/pitch.js';
import { Encore } from './encore.js';

const W = 540, H = 675, SCALE = 2;

// take: { log, chart, verdict }; layout: the stage with the performer alone; piece: the line above the award
export function drawCard({ theme, layout, take, piece }) {
  const cv = document.createElement('canvas'); cv.width = W * SCALE; cv.height = H * SCALE;
  const ctx = cv.getContext('2d'), u = theme.ui, v = take.verdict, body = new CharacterBody();
  ctx.scale(SCALE, SCALE);
  for (let i = 0; i < 90; i++) body.update({ dtMs: 16, pitchNorm: 0.3, midi: 69, voiced: i > 20, mouth: 0.9 });
  const pose = { ...body.pose(), eyes: 0 }, L = layout(W, H), live = theme.state;
  theme.state = live && { ...live };
  theme.draw(ctx, {
    w: W, h: H, t: 0, songMs: 0, chart: null, solo: true, narrow: true, touch: true, range: RANGES['g3-d6'], curve: 'semitone',
    player: { position: 0.3, midi: 69, voiced: true, mouth: 0.9, cents: null, targetMidi: null }, live: null, pose, trail: [], countdown: 0, title: '', peek: null,
  }, L);
  theme.state = live;
  // The end of the curtain call: lights down around the performer, flowers landed.
  const end = new Encore({ rig: {}, onBreath() {}, onBloom() {}, onAward() {}, onDone() {} });
  end.start({ ...take, clip: null }, 0, { instant: true });
  end.draw(ctx, 9000, W, H, L, theme);

  const text = (s, y, px, color, weight = 400, x = W / 2, space = 0.05) => {
    ctx.font = `${weight} ${px}px ${u.font}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${px * space}px`;
    const fit = Math.min(1, (W - 64) / ctx.measureText(s).width);
    if (fit < 1) ctx.font = `${weight} ${px * fit}px ${u.font}`;
    ctx.shadowColor = u.bg; ctx.shadowBlur = 16 * SCALE; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x + px * space / 2, y); ctx.shadowBlur = 0;
  };
  text(piece, 76, 17, u.dim, 400, W / 2, 0.1);
  text(v.award, 136, 54, u.ink, 600);
  text(v.remark, 172, 17, u.ink);
  if (v.points != null) text(String(v.points), 216, 32, u.ink, 500);
  drawTake(ctx, take, { x: 34, y: v.points == null ? 200 : 240, w: W - 68, h: 92 }, u);
  return new Promise(ok => cv.toBlob(ok, 'image/png'));
}

// Every sounding moment against the notes it was aiming at.
function drawTake(ctx, { log, chart }, box, u) {
  const f = log.frames, notes = chart.notes, sung = f.midi.filter((m, i) => f.v[i]), all = sung.concat(notes.map(n => n.midi));
  if (!sung.length) return;
  let lo = 127, hi = 0; for (const m of all) { lo = Math.min(lo, m); hi = Math.max(hi, m); }
  const t0 = notes.length ? notes[0].startMs : f.t[0], t1 = notes.length ? notes[notes.length - 1].endMs : f.t[f.t.length - 1];
  const X = t => box.x + (t - t0) / (t1 - t0) * box.w, Y = m => box.y + box.h - (m - lo) / Math.max(6, hi - lo) * box.h;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = u.dim; ctx.globalAlpha = 0.4; ctx.lineWidth = 5;
  ctx.beginPath(); for (const n of notes) { ctx.moveTo(X(n.startMs), Y(n.midi)); ctx.lineTo(X(n.endMs), Y(n.toMidi ?? n.midi)); } ctx.stroke();
  ctx.strokeStyle = u.ink; ctx.globalAlpha = 1; ctx.lineWidth = 1.8;
  ctx.beginPath(); let open = false;
  for (let i = 0; i < f.t.length; i++) {
    if (!f.v[i] || f.t[i] < t0 || f.t[i] > t1) { open = false; continue; }
    if (open) ctx.lineTo(X(f.t[i]), Y(f.midi[i])); else ctx.moveTo(X(f.t[i]), Y(f.midi[i]));
    open = true;
  }
  ctx.stroke(); ctx.restore();
}
