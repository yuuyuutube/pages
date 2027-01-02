// The title logo: BRAVO! TAMACO 大聲樂家. The O of TAMACO is the performer's own
// head, drawn by the same code as the one on stage, so it can sing along.
// Every art direction supplies its colours as `logo`:
//   { name, cheer, han, depth, rim, head: style for drawHead }
//   trim: rules and frame (else as han)
//   name may be a list of colours, top to bottom. depth: the side of raised
//   letters. rim: an outline that keeps them off a busy background.
import { drawHead } from './kit.js';
import LOGO from './logo-paths.js';

const [X0, Y0, X1, Y1] = LOGO.box;
export const LOGO_RATIO = (X1 - X0) / (Y1 - Y0); // width : height
// Mouth wide open, at the top of its voice.
const SINGING = { mouth: 1, eyes: 0, squash: 1, tilt: 0, lag: 0, jiggle: 0 };
const PARTS = ['trim', 'cheer', 'name', 'han'];
let paths = null;

// x: centre, y: top, w: width. pose: from character/body.js, to sing along.
export function drawLogo(ctx, { x, y, w, colors: c, pose = null }) {
  const p = paths || (paths = Object.fromEntries(PARTS.map(k => [k, new Path2D(LOGO[k])])));
  const k = w / (X1 - X0);
  ctx.save();
  ctx.translate(x - w / 2 - X0 * k, y - Y0 * k); ctx.scale(k, k);
  const [hx, hy, r] = LOGO.head, disc = new Path2D(); disc.arc(hx, hy, r, 0, Math.PI * 2);
  const put = (part, fill, grow = 0) => {
    const line = part === 'cheer' ? LOGO.cheerWidth : 0;
    ctx.lineJoin = grow ? 'round' : 'bevel'; ctx.fillStyle = ctx.strokeStyle = fill;
    if (line || grow) { ctx.lineWidth = line + grow; ctx.stroke(p[part]); }
    if (!line) ctx.fill(p[part], 'evenodd');
  };
  const shift = (dx, dy, draw) => { ctx.save(); ctx.translate(dx, dy); draw(); ctx.restore(); };
  if (c.rim) for (const dy of [0, 5]) shift(0, dy, () => { for (const part of PARTS) put(part, c.rim, 14); ctx.lineWidth = 14; ctx.stroke(disc); });
  if (c.depth) for (let i = 6; i > 0; i--) shift(i * 0.55, i, () => { put('name', c.depth); ctx.fill(disc); });
  for (const part of PARTS) {
    let fill = c[part] || c.han;
    if (Array.isArray(fill)) { const g = ctx.createLinearGradient(0, hy - r * 1.3, 0, hy + r); fill.forEach((s, i) => g.addColorStop(i / (fill.length - 1), s)); fill = g; }
    put(part, fill);
  }
  const q = { ...SINGING, ...pose }, sq = Math.max(0.9, Math.min(1.12, q.squash)), ry = r * sq, rx = r / Math.sqrt(sq);
  drawHead(ctx, {
    R: r, s: r / 0.62, rx, ry, head: [hx, hy + r - ry], headAng: q.tilt * 0.5 + q.lag * 0.3, sprout: -q.lag * 1.3 + q.jiggle * 0.6 - q.tilt * 0.6,
    mouth: { y: ry * 0.3, w: rx * 0.62, h: r * (0.035 + 0.42 * q.mouth) }, eyes: { dx: rx * 0.34, y: -ry * 0.14, r: r * 0.085, closed: q.eyes },
  }, { lineWidth: 3, ...c.head });
  ctx.restore();
}
