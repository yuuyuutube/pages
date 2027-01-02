// The pictures of a result, 1080 × 1350. drawCard: the performer on the player's
// own stage. drawSongCard: the song's own picture, whole, with the result below.
// Both carry the award and the whole performance drawn as one line.
import { CharacterBody } from '../character/body.js';
import { RANGES } from '../core/pitch.js';
import { Encore } from './encore.js';
import { bloomPaths } from './dom.js';
import { rgba, dressOf } from '../render/kit.js';
import { drawLogo, LOGO_RATIO } from '../render/logo.js';

const W = 540, H = 675, SCALE = 2;

function canvas() {
  const cv = document.createElement('canvas'); cv.width = W * SCALE; cv.height = H * SCALE;
  const ctx = cv.getContext('2d'); ctx.scale(SCALE, SCALE);
  return { ctx, blob: () => new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/png')) };
}

// One centred line, made smaller when it would not fit. glow: a colour around the letters.
function write(ctx, font, s, y, px, color, { weight = 400, space = 0.05, glow = null } = {}) {
  ctx.font = `${weight} ${px}px ${font}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px * space}px`;
  const fit = Math.min(1, (W - 64) / ctx.measureText(s).width);
  if (fit < 1) ctx.font = `${weight} ${px * fit}px ${font}`;
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 16 * SCALE; }
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, W / 2 + px * space / 2, y); ctx.shadowBlur = 0;
}

// take: { log, chart, verdict }; layout: the stage with the performer alone; piece: the line above the award
export function drawCard({ theme, layout, take, piece }) {
  const { ctx, blob } = canvas(), u = theme.ui, v = take.verdict, body = new CharacterBody();
  for (let i = 0; i < 90; i++) body.update({ dtMs: 16, pitchNorm: 0.3, midi: 69, voiced: i > 20, mouth: 0.9 });
  const pose = { ...body.pose(), eyes: 0, dress: take.bis ? dressOf(theme) : null }, L = layout(W, H), live = theme.state;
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

  const text = (s, y, px, color, opts) => write(ctx, u.font, s, y, px, color, { glow: u.bg, ...opts });
  text(piece, 76, 17, u.dim, { space: 0.1 });
  text(v.award, 136, 54, u.ink, { weight: 600 });
  text(v.remark, 172, 17, u.ink);
  if (v.points != null) text(String(v.points), 216, 32, u.ink, { weight: 500 });
  drawTake(ctx, take, { x: 34, y: v.points == null ? 200 : 240, w: W - 68, h: 92 }, u);
  drawLogo(ctx, { x: W - 112, y: H - 236, w: 138, colors: theme.logo });
  if (take.bis) drawSeal(ctx, 88, H - 222, 40, u.font, u.accent, u.bg);
  return blob();
}

// Dark or light letters, whichever reads better on this colour.
export const INKS = ['#fffdf7', '#221f1c'];
export function contrast(a, b) {
  const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
export const inkOn = ground => INKS.reduce((a, b) => (contrast(a, ground) >= contrast(b, ground) ? a : b));

// picture: the URL of the song's picture; ground: the colour of the panel under it
export async function drawSongCard({ picture, ground, font, take, piece }) {
  const img = new Image(); img.src = picture; await img.decode();
  const { ctx, blob } = canvas(), v = take.verdict, ink = inkOn(ground), top = W * img.naturalHeight / img.naturalWidth;
  ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, W, top);
  const text = (s, y, px, opts) => write(ctx, font, s, top + y, px, ink, opts);
  text(piece, 50, 17, { space: 0.1 });
  text(v.award, 112, 54, { weight: 600 });
  text(v.remark, 148, 17);
  if (v.points != null) { text(String(v.points), 200, 36, { weight: 500 }); drawBlooms(ctx, v.flowers, top + 214, ink); }
  drawTake(ctx, take, { x: 34, y: top + (v.points == null ? 190 : 250), w: W - 68, h: 74 }, { ink, dim: ink });
  const flat = { outlineOnly: true, paper: ground, headEdge: ink, lineWidth: 6, mouth: ink, mouthInner: ink, eye: ink, sprout: ink };
  drawLogo(ctx, { x: W / 2, y: H - 62, w: 54 * LOGO_RATIO, colors: { name: ink, cheer: ink, han: ink, head: flat } });
  if (take.bis) drawSeal(ctx, W - 74, top - 6, 44, font, ink, ground);
  return blob();
}

// The 安可 stamp: pressed on a little askew, like the one on the result page.
function drawSeal(ctx, x, y, r, font, ink, paper) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.21);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = rgba(paper, 0.9); ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = ink; ctx.lineWidth = r * 0.075; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.lineWidth = r * 0.028; ctx.stroke();
  ctx.font = `700 ${r * 0.66}px ${font}`; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('安可', 0, r * 0.04);
  ctx.restore();
}

function drawBlooms(ctx, n, y, color, size = 22, gap = 5) {
  const paths = bloomPaths.map(d => new Path2D(d));
  ctx.save(); ctx.fillStyle = color; ctx.translate((W - 5 * size - 4 * gap) / 2, y); ctx.scale(size / 24, size / 24);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = i < n ? 1 : 0.25; for (const p of paths) ctx.fill(p); ctx.translate((size + gap) * 24 / size, 0); }
  ctx.restore();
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
