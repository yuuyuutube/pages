// B. JAPANESE TOY — the whole screen is the faceplate of a precise plastic
// instrument: screwed vermilion chassis, an LCD window for the score, a
// tuning dial with a real needle, and a glossy figure on a turntable.
import { lane, guidePitches, notePath, traceRuns, strokeRuns, characterGeometry, drawCharacter, roundRect, rgba, lerp, clamp, TAU } from '../kit.js';

const RED = '#e2412b', CREAM = '#f6efe2', LCD = '#b9c4a3', LCD_INK = '#28331f', NAVY = '#1f2a5a', YEL = '#f6c32c';
const ROUND = '"Hiragino Maru Gothic ProN","Zen Maru Gothic","Arial Rounded MT Bold","Noto Sans TC",system-ui,sans-serif';

export default {
  id: 'toy', name: 'JAPANESE TOY', label: '精密玩具',
  blurb: '日系玩具工業設計：高彩塑膠、精密零件、液晶視窗與實體指針。',
  ui: { bg: '#f6efe2', ink: '#1f2a5a', dim: '#6b6f86', accent: '#e2412b', panel: 'rgba(250,246,238,0.96)', line: 'rgba(31,42,90,0.16)', font: ROUND },
  voice: 'rubber', reverb: 0.5,
  cast: { head: YEL, mouth: NAVY, eye: NAVY }, flowers: [CREAM, NAVY, '#3f9a5b', YEL],
  logo: {
    name: CREAM, cheer: YEL, han: CREAM, depth: NAVY, rim: NAVY, trim: YEL,
    head: { head: YEL, headEdge: NAVY, lineWidth: 5, mouth: NAVY, mouthInner: RED, eye: NAVY, cheek: 'rgba(226,65,43,0.35)', sprout: '#3f9a5b', gloss: true },
  },
  curtain: { cloth: [['#3a4a8c', '#26336b', '#151d42'], ['#fffaf0', CREAM, '#cfc4ae']], hem: YEL, way: 'up', night: '#141a38', cry: CREAM,
    box: (w, h) => { const m = Math.min(w, h) * 0.03; return { x: m, y: m, w: w - 2 * m, h: h - 2 * m, r: m * 1.6 }; } },
  crowd: { heads: [YEL, CREAM, '#8fc9a0', '#f2a08e'], stem: NAVY, edge: NAVY, seat: '#2f3d78', seatEdge: '#141b3c', line: true },
  layout(w, h) {
    const lcd = { x: w * 0.36, y: h * 0.12, w: w * 0.58, h: h * 0.56 };
    return { lcd, axis: { top: lcd.y + 14, bottom: lcd.y + lcd.h - 14 }, left: lcd.x + 10, right: lcd.x + lcd.w - 10, nowX: lcd.x + lcd.w * 0.3, pxPerMs: lcd.w / 4200, char: { x: w * 0.18, y: h * 0.8, s: Math.min(w, h) * 0.15 } };
  },
  draw(ctx, vm, L) {
    const { w, h } = vm, ln = lane(L, vm), st = this.state || (this.state = { needle: 0, lamps: 0 });
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, w, h);
    // Chassis
    const m = Math.min(w, h) * 0.03;
    roundRect(ctx, m, m, w - 2 * m, h - 2 * m, m * 1.6);
    const cg = ctx.createLinearGradient(0, m, 0, h - m); cg.addColorStop(0, '#ef5a40'); cg.addColorStop(1, '#c9311f');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; roundRect(ctx, m + 4, m + 4, w - 2 * m - 8, h - 2 * m - 8, m * 1.4); ctx.stroke();
    for (const [x, y] of [[m * 2, m * 2], [w - m * 2, m * 2], [m * 2, h - m * 2], [w - m * 2, h - m * 2]]) screw(ctx, x, y, m * 0.45);
    // Turntable
    const tx = L.char.x, ty = L.char.y;
    ctx.fillStyle = '#b02718'; ctx.beginPath(); ctx.ellipse(tx, ty + L.char.s * 0.06, L.char.s * 0.95, L.char.s * 0.24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.ellipse(tx, ty, L.char.s * 0.9, L.char.s * 0.2, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(31,42,90,0.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + vm.t * 0.4 * (vm.player.voiced ? 1 : 0.2); ctx.beginPath(); ctx.moveTo(tx + Math.cos(a) * L.char.s * 0.75, ty + Math.sin(a) * L.char.s * 0.165); ctx.lineTo(tx + Math.cos(a) * L.char.s * 0.88, ty + Math.sin(a) * L.char.s * 0.19); ctx.stroke(); }
    // LCD window
    const d = L.lcd;
    roundRect(ctx, d.x - 8, d.y - 8, d.w + 16, d.h + 16, 18); ctx.fillStyle = '#2a2a2e'; ctx.fill();
    roundRect(ctx, d.x, d.y, d.w, d.h, 12); const lg = ctx.createLinearGradient(0, d.y, 0, d.y + d.h); lg.addColorStop(0, '#c7d1b0'); lg.addColorStop(1, LCD); ctx.fillStyle = lg; ctx.fill();
    ctx.save(); roundRect(ctx, d.x, d.y, d.w, d.h, 12); ctx.clip();
    for (const g of guidePitches(vm)) { const y = ln.y(g.midi); ctx.fillStyle = rgba(LCD_INK, g.tonic ? 0.25 : 0.08); for (let x = d.x + 6; x < d.x + d.w; x += 8) ctx.fillRect(x, y - 0.5, 3, 1); }
    const th = Math.max(8, (L.axis.bottom - L.axis.top) / vm.range.semitones * 0.75);
    for (const n of ln.visible()) {
      const past = n.endMs < vm.songMs, pk = past && vm.peek ? vm.peek(n.index) : null;
      notePath(ctx, n, ln, th);
      ctx.fillStyle = pk ? (pk.inTune > 0.6 ? rgba(LCD_INK, 0.85) : rgba(LCD_INK, 0.25)) : rgba(LCD_INK, past ? 0.4 : 0.75); ctx.fill();
      if (pk && pk.inTune <= 0.6) { ctx.strokeStyle = rgba(LCD_INK, 0.7); ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.strokeStyle = rgba(LCD_INK, 0.5); ctx.lineWidth = 2; ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(L.nowX, d.y); ctx.lineTo(L.nowX, d.y + d.h); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = LCD_INK; ctx.lineWidth = 3; ctx.lineCap = 'square'; strokeRuns(ctx, traceRuns(vm, ln, d.x));
    const py = ln.yPos(vm.player.position);
    ctx.fillStyle = LCD_INK; ctx.fillRect(L.nowX - 6, py - 6, 12, 12);
    if (!vm.player.voiced) { ctx.fillStyle = LCD; ctx.fillRect(L.nowX - 3, py - 3, 6, 6); }
    // LCD glare
    const gl = ctx.createLinearGradient(d.x, d.y, d.x + d.w * 0.6, d.y + d.h); gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.restore();
    // Label plate
    ctx.fillStyle = CREAM; const ph = vm.narrow ? h * 0.042 : h * 0.07, py0 = d.y + d.h + (vm.narrow ? 14 : 22);
    roundRect(ctx, d.x, py0, vm.narrow ? d.w : d.w * 0.42, ph, 8); ctx.fill();
    ctx.fillStyle = NAVY; ctx.font = `bold ${Math.round(h * (vm.narrow ? 0.02 : 0.028))}px ${ROUND}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(vm.title, d.x + 14, py0 + ph / 2);
    // Tuning dial with a real needle (cents).
    const dx = d.x + d.w * (vm.narrow && L.char.x > d.x + d.w / 2 ? 0.22 : 0.78), dy = d.y + d.h + 22 + h * 0.15, dr = Math.min(h * 0.13, d.w * 0.18);
    const target = vm.player.voiced && vm.player.cents != null ? clamp(vm.player.cents / 50, -1, 1) : 0;
    st.needle = lerp(st.needle, target, 0.25);
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(dx, dy, dr, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.stroke();
    for (let i = -5; i <= 5; i++) { const a = -Math.PI / 2 + i * 0.13; ctx.lineWidth = i === 0 ? 3 : 1.2; ctx.strokeStyle = i === 0 ? RED : NAVY; ctx.beginPath(); ctx.moveTo(dx + Math.cos(a) * dr * 0.78, dy + Math.sin(a) * dr * 0.78); ctx.lineTo(dx + Math.cos(a) * dr * 0.92, dy + Math.sin(a) * dr * 0.92); ctx.stroke(); }
    const na = -Math.PI / 2 + st.needle * 0.65;
    ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + Math.cos(na) * dr * 0.86, dy + Math.sin(na) * dr * 0.86); ctx.stroke();
    ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(dx, dy, dr * 0.1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = NAVY; ctx.font = `${Math.round(h * 0.018)}px ${ROUND}`; ctx.textAlign = 'center'; ctx.fillText('音程', dx, dy + dr * 0.25);
    // Streak lamps
    st.lamps = vm.live && vm.live.inTune ? Math.min(6, st.lamps + 0.12) : Math.max(0, st.lamps - 0.2);
    if (!vm.narrow) for (let i = 0; i < 6; i++) { const lx = d.x + d.w * 0.5 + i * h * 0.04, ly = d.y + d.h + 22 + h * 0.035; ctx.fillStyle = i < st.lamps ? YEL : '#8e2414'; ctx.beginPath(); ctx.arc(lx, ly, h * 0.012, 0, TAU); ctx.fill(); }
    if (vm.countdown > 0) { ctx.fillStyle = NAVY; ctx.font = `bold ${Math.round(h * 0.09)}px ${ROUND}`; ctx.textAlign = 'center'; ctx.fillText(String(vm.countdown), d.x + d.w * 0.6, d.y + d.h * 0.5); }
    // Figure: glossy plastic.
    const g = characterGeometry(vm.pose, L.char.x, L.char.y, L.char.s);
    drawCharacter(ctx, g, { stem: NAVY, head: YEL, headEdge: '#c98f0a', lineWidth: 2, foot: NAVY, mouth: NAVY, mouthInner: '#e2412b', eye: NAVY, cheek: 'rgba(226,65,43,0.35)', sprout: '#3f9a5b', gloss: true });
  },
};

function screw(ctx, x, y, r) {
  ctx.fillStyle = '#d9d4cb'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8e8a82'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.2); ctx.lineTo(x + r * 0.6, y + r * 0.2); ctx.stroke();
}
