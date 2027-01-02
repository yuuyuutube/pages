// D. ART HOUSE — a contemporary gallery room. Time is depth: notes are thin
// rails that arrive from a vanishing point to a charcoal frame at the front.
// The performer is a plaster sculpture on a plinth; its shadow plays too.
import { guidePitches, traceRuns, strokeRuns, characterGeometry, drawCharacter, rgba, TAU } from '../kit.js';
import { midiToPosition } from '../../core/pitch.js';

const WALL = '#ebe9e4', FLOOR = '#d9d6cf', CHAR = '#2b2b2b', PLASTER = '#f7f5f0';
const SANS = '"Helvetica Neue","Noto Sans TC","PingFang TC",Arial,sans-serif';
const DEPTH_MS = 2600;

export default {
  id: 'arthouse', name: 'ART HOUSE', label: '當代美術館',
  blurb: '當代藝術展覽：極簡空間、雕塑般的樂器，時間從遠方的消失點走向觀眾。',
  ui: { bg: '#ebe9e4', ink: '#2b2b2b', dim: '#8a8780', accent: '#2b2b2b', panel: 'rgba(240,238,233,0.97)', line: 'rgba(43,43,43,0.14)', font: SANS },
  voice: 'tama', reverb: 1.1,
  cast: { head: PLASTER, mouth: '#4a4741', eye: '#55524b' }, flowers: ['#c23b22', CHAR, '#8a8780', '#d9a441'],
  logo: {
    name: CHAR, cheer: '#c23b22', han: CHAR, trim: CHAR,
    head: { head: PLASTER, headEdge: '#a9a59a', lineWidth: 2, mouth: '#4a4741', mouthInner: '#4a4741', eye: '#4a4741', sprout: '#a9a59a', shade: plasterShade },
  },
  curtain: { cloth: [['#fbfaf6', '#e6e3dc', '#b9b5ab']], way: 'side', night: '#1c1b1a', cry: PLASTER },
  crowd: { heads: ['#3a3937', '#4b4946', '#2b2b2b'], stem: CHAR, edge: '#8f8b82', hand: '#6a6761', seat: '#c9c5bc', seatEdge: '#a9a59a' },
  layout(w, h) {
    const frame = { x: w * 0.46, y: h * 0.12, w: w * 0.06, h: h * 0.64 };
    return { frame, vp: [w * 0.86, h * 0.42], axis: { top: frame.y, bottom: frame.y + frame.h }, left: w * 0.3, right: w * 0.46, nowX: frame.x + frame.w / 2, pxPerMs: w * 0.14 / 4000, char: { x: w * 0.18, y: h * 0.7, s: Math.min(w, h) * 0.14 } };
  },
  draw(ctx, vm, L) {
    const { w, h } = vm, fr = L.frame, [vx, vy] = L.vp;
    const floorY = h * 0.78;
    ctx.fillStyle = WALL; ctx.fillRect(0, 0, w, floorY);
    const fg = ctx.createLinearGradient(0, floorY, 0, h); fg.addColorStop(0, '#cfccc4'); fg.addColorStop(1, FLOOR);
    ctx.fillStyle = fg; ctx.fillRect(0, floorY, w, h - floorY);
    const lightG = ctx.createRadialGradient(w * 0.45, -h * 0.2, 0, w * 0.45, -h * 0.2, h * 1.2);
    lightG.addColorStop(0, 'rgba(255,255,255,0.5)'); lightG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lightG; ctx.fillRect(0, 0, w, floorY);

    const yOf = midi => fr.y + (1 - midiToPosition(midi, vm.curve, vm.range)) * fr.h;
    // Projection: dt ms in the future → depth z ≥ 1.
    const proj = (x, y, dt) => { const z = 1 + Math.max(0, dt) / DEPTH_MS * 5; return [vx + (x - vx) / z, vy + (y - vy) / z, z]; };
    // Faint guide rails for scale tones
    ctx.lineWidth = 0.6;
    for (const g of guidePitches(vm)) {
      if (!g.tonic) continue;
      const y = yOf(g.midi), a = proj(L.nowX, y, 0), b = proj(L.nowX, y, DEPTH_MS * 1.6);
      ctx.strokeStyle = 'rgba(43,43,43,0.12)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    // Notes as rails in depth, far ones first.
    const notes = vm.chart ? vm.chart.notes.filter(n => n.endMs > vm.songMs - 50 && n.startMs < vm.songMs + DEPTH_MS * 1.6) : [];
    for (const n of notes.slice().reverse()) {
      const s = Math.max(n.startMs, vm.songMs), e = n.endMs;
      const steps = n.toMidi == null ? 1 : 10, top = [], bot = [];
      for (let i = 0; i <= steps; i++) {
        const t = s + (e - s) * (i / steps), u = (t - n.startMs) / (n.endMs - n.startMs);
        const midi = n.toMidi == null ? n.midi : n.midi + (n.toMidi - n.midi) * u;
        const y = yOf(midi), p = proj(L.nowX, y, t - vm.songMs), th = 5 / p[2];
        top.push([p[0], p[1] - th]); bot.push([p[0], p[1] + th]);
      }
      ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
      for (const q of top) ctx.lineTo(q[0], q[1]);
      for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
      ctx.closePath();
      const near = n.startMs <= vm.songMs;
      ctx.fillStyle = near ? CHAR : rgba(CHAR, 0.55); ctx.fill();
    }
    // The frame (now plane)
    ctx.strokeStyle = CHAR; ctx.lineWidth = 3; ctx.strokeRect(fr.x, fr.y, fr.w, fr.h);
    // The past, cast on the wall as a fading pencil line left of the frame.
    const ln = { x: ms => L.nowX + (ms - vm.songMs) * L.pxPerMs, y: yOf };
    ctx.save(); ctx.beginPath(); ctx.rect(L.left, 0, L.nowX - L.left, h); ctx.clip();
    const grad = ctx.createLinearGradient(L.left, 0, L.nowX, 0); grad.addColorStop(0, 'rgba(43,43,43,0)'); grad.addColorStop(1, 'rgba(43,43,43,0.8)');
    ctx.strokeStyle = grad; ctx.lineWidth = 1.4; strokeRuns(ctx, traceRuns(vm, ln, L.left));
    ctx.restore();
    // Player marker: a short bar across the frame
    const py = fr.y + (1 - vm.player.position) * fr.h;
    ctx.fillStyle = vm.player.voiced ? '#c23b22' : rgba(CHAR, 0.35);
    ctx.fillRect(fr.x - 8, py - (vm.player.voiced ? 2 : 1), fr.w + 16, vm.player.voiced ? 4 : 2);
    // Plinth + sculpture + shadow on the wall
    const c = L.char, pw = c.s * 1.3, ph = h - floorY + c.s * 0.05;
    const g = characterGeometry(vm.pose, c.x, c.y, c.s);
    ctx.save(); ctx.translate(c.s * 0.22, -c.s * 0.04); ctx.globalAlpha = 0.07;
    drawCharacter(ctx, g, { stem: '#000', head: '#000', mouth: '#000', eye: '#000', sprout: '#000', foot: '#000' });
    ctx.restore();
    ctx.fillStyle = '#f4f2ed'; ctx.fillRect(c.x - pw / 2, c.y, pw, ph);
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(c.x + pw * 0.3, c.y, pw * 0.2, ph);
    drawCharacter(ctx, g, {
      stem: '#e5e2da', stemEdge: '#bdb9ae', head: PLASTER, headEdge: '#bdb9ae', lineWidth: 1, foot: '#e5e2da', mouth: '#6a665e', mouthInner: '#4a4741', eye: '#55524b', sprout: '#bdb9ae',
      shade: plasterShade,
    });
    if (vm.solo || vm.touch) return;
    // Museum label
    const lx = w * 0.06, ly = h * 0.86;
    ctx.fillStyle = '#fbfaf7'; ctx.fillRect(lx, ly, w * 0.2, h * 0.09);
    ctx.fillStyle = CHAR; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = `600 ${Math.round(h * 0.016)}px ${SANS}`; ctx.fillText(vm.title, lx + 10, ly + 8);
    ctx.font = `${Math.round(h * 0.013)}px ${SANS}`; ctx.fillStyle = '#6a675f';
    ctx.fillText('即時演奏，2026', lx + 10, ly + 8 + h * 0.025);
    ctx.fillText('合成聲音、彈簧、一位觀眾的手', lx + 10, ly + 8 + h * 0.046);
    if (vm.countdown > 0) { ctx.fillStyle = CHAR; ctx.font = `200 ${Math.round(h * 0.08)}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(vm.countdown), vx - w * 0.12, vy); }
  },
};

function plasterShade(c, g) {
  const r = c.createLinearGradient(-g.rx, -g.ry, g.rx, g.ry);
  r.addColorStop(0, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(120,110,95,0.28)');
  c.fillStyle = r; c.beginPath(); c.ellipse(0, 0, g.rx, g.ry, 0, 0, TAU); c.fill();
}
