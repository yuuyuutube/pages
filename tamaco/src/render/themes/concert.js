// A. GRAND CONCERT — a real recital hall. Gilded proscenium, velvet, one
// warm follow-spot. The music runs as ivory ribbons along faint gilt staff
// lines; nothing on stage jokes, so a sour note is entirely the player's.
import { lane, guidePitches, notePath, traceRuns, strokeRuns, characterGeometry, drawCharacter, rgba, lerp, clamp, TAU, standOf } from '../kit.js';

const GOLD = '#c9a45c', IVORY = '#f3ead6', VELVET = '#5a0f17', NIGHT = '#120a0b';
const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Noto Serif TC","Songti TC",Georgia,serif';

export default {
  id: 'concert', name: 'GRAND CONCERT', label: '大音樂廳',
  blurb: '世界級音樂廳的正式演出。隆重的舞台與誠實的走音形成反差。',
  ui: { bg: '#140b0c', ink: '#f3ead6', dim: '#a8977c', accent: '#c9a45c', panel: 'rgba(24,14,14,0.94)', line: 'rgba(201,164,92,0.28)', font: SERIF },
  voice: 'velvet', reverb: 1.4,
  cast: { head: '#efe6d6', mouth: '#3b1d1a', eye: '#1a1210' }, flowers: ['#b3232f', '#e9d9b8', '#8f1a3a', '#c9a45c'],
  logo: {
    name: ['#fbeab8', '#dcb866', '#b08038'], cheer: IVORY, han: IVORY, depth: '#4f3014', trim: GOLD,
    head: { head: '#efe6d6', headEdge: '#6b5636', mouth: '#3b1d1a', mouthInner: '#5c1d22', eye: '#1a1210', sprout: '#dcb866', shade: ivoryShade },
  },
  curtain: { cloth: [['#a3202c', '#6e131d', '#2b060a']], hem: GOLD, night: '#0a0405', cry: IVORY },
  crowd: { heads: ['#2c1a18', '#35211c', '#241514'], stem: '#1a0f0e', edge: '#b08d50', hand: '#7a5c3c', seat: '#1d0a0d', seatEdge: '#5a3a24' },
  layout(w, h) {
    const top = h * 0.13, bottom = h * 0.6;
    return { axis: { top, bottom }, left: w * 0.06, right: w * 0.97, nowX: w * 0.34, pxPerMs: w / 5200, char: { x: w * 0.2, y: h * 0.86, s: Math.min(w, h) * 0.13 } };
  },
  draw(ctx, vm, L) {
    const { w, h } = vm, ln = lane(L, vm), st = this.state || (this.state = { spot: 0, shimmer: [] });
    // Hall
    ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, w, h);
    const back = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.35, w * 0.7);
    back.addColorStop(0, '#2a1416'); back.addColorStop(1, NIGHT);
    ctx.fillStyle = back; ctx.fillRect(0, 0, w, h);
    // Stage floor
    const at = standOf(L), floorY = Math.min(h * 0.8, at.y - at.s * 0.3);
    const fl = ctx.createLinearGradient(0, floorY, 0, h); fl.addColorStop(0, '#3a2417'); fl.addColorStop(1, '#170d08');
    ctx.fillStyle = fl; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(255,220,170,0.05)'; ctx.lineWidth = 1;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * w * 0.02, floorY); ctx.lineTo(w / 2 + i * w * 0.12, h); ctx.stroke(); }
    // Follow-spot: warms with sustained good intonation.
    const good = vm.live && vm.live.inTune ? 1 : 0;
    st.spot = lerp(st.spot, vm.player.voiced ? 0.55 + 0.45 * good : 0.35, 0.06);
    const cx = L.char.x, cy = floorY;
    const spot = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 0.55);
    spot.addColorStop(0, `rgba(255,226,170,${0.32 * st.spot})`); spot.addColorStop(0.5, `rgba(255,210,150,${0.1 * st.spot})`); spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot; ctx.beginPath(); ctx.moveTo(cx - h * 0.06, 0); ctx.lineTo(cx + h * 0.06, 0); ctx.lineTo(cx + h * 0.42, h); ctx.lineTo(cx - h * 0.42, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,230,190,${0.16 * st.spot})`; ctx.beginPath(); ctx.ellipse(cx, Math.min(floorY + h * 0.06, at.y), h * 0.2, h * 0.035, 0, 0, TAU); ctx.fill();

    // Staff lines (scale tones) in faint gilt, with small italic names.
    ctx.font = `italic ${Math.round(h * 0.018)}px ${SERIF}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    for (const g of guidePitches(vm)) {
      const y = ln.y(g.midi);
      ctx.strokeStyle = rgba(GOLD, g.tonic ? 0.3 : 0.1); ctx.lineWidth = g.tonic ? 1.2 : 0.8;
      ctx.beginPath(); ctx.moveTo(L.left, y); ctx.lineTo(L.right, y); ctx.stroke();
      if (!vm.touch && (g.tonic || vm.range.semitones <= 31)) { ctx.fillStyle = rgba(GOLD, g.tonic ? 0.75 : 0.4); ctx.fillText(g.name, L.left - 6, y); }
    }
    // Notes: ivory ribbons; tarnish to bronze once played sour.
    const th = Math.max(6, (L.axis.bottom - L.axis.top) / vm.range.semitones * 0.62);
    for (const n of ln.visible()) {
      const past = n.endMs < vm.songMs, pk = past && vm.peek ? vm.peek(n.index) : null;
      let fill = IVORY;
      if (pk) fill = pk.inTune > 0.6 ? '#f6e2a8' : pk.coverage < 0.2 ? '#4a3a32' : '#8a6a48';
      notePath(ctx, n, ln, th);
      ctx.fillStyle = rgba(fill, past ? 0.55 : 0.92); ctx.fill();
      ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 1; ctx.stroke();
    }
    // Baton line (now)
    ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(L.nowX, L.axis.top - h * 0.04); ctx.lineTo(L.nowX, L.axis.bottom + h * 0.04); ctx.stroke();
    // Player's line: warm thread
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,214,150,0.18)'; ctx.lineWidth = 7; strokeRuns(ctx, traceRuns(vm, ln, L.left));
    ctx.strokeStyle = '#ffe9c2'; ctx.lineWidth = 2; strokeRuns(ctx, traceRuns(vm, ln, L.left));
    ctx.restore();
    const py = ln.yPos(vm.player.position);
    const pr = vm.player.voiced ? 7 : 4;
    ctx.fillStyle = vm.player.voiced ? '#fff4dc' : rgba(IVORY, 0.4);
    ctx.shadowColor = '#ffd38a'; ctx.shadowBlur = vm.player.voiced ? 18 : 0;
    ctx.beginPath(); ctx.arc(L.nowX, py, pr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;

    // Proscenium and curtains frame everything.
    const cw = w * 0.055;
    for (const side of [0, 1]) {
      const x0 = side ? w - cw : 0;
      const cg = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
      for (let i = 0; i <= 6; i++) cg.addColorStop(i / 6, i % 2 ? '#3d0a10' : VELVET);
      ctx.fillStyle = cg; ctx.fillRect(x0, 0, cw, h);
    }
    ctx.fillStyle = '#2a0709'; ctx.fillRect(0, 0, w, h * 0.055);
    ctx.strokeStyle = rgba(GOLD, 0.7); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cw, h * 0.055); ctx.lineTo(w - cw, h * 0.055); ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.35); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cw, h * 0.065); ctx.lineTo(w - cw, h * 0.065); ctx.stroke();
    // Programme heading
    ctx.textAlign = 'center'; ctx.fillStyle = rgba(IVORY, 0.85);
    ctx.font = `${Math.round(h * 0.024)}px ${SERIF}`; ctx.textBaseline = 'middle';
    // Centred, but clear of the restart and exit buttons on narrow screens.
    ctx.fillText(vm.title, Math.min(w / 2, w - 120 - ctx.measureText(vm.title).width / 2), h * 0.03);

    // Performer
    const g = characterGeometry(vm.pose, L.char.x, L.char.y, L.char.s);
    drawCharacter(ctx, g, {
      stem: '#16100e', stemEdge: '#6b5636', head: '#efe6d6', headEdge: '#6b5636', lineWidth: 1.5, foot: '#0d0908',
      mouth: '#3b1d1a', mouthInner: '#5c1d22', eye: '#1a1210', sprout: '#16100e',
      shade: ivoryShade,
    });
    // Audience heads in the foreground
    ctx.fillStyle = '#070404';
    for (let i = 0; i < 26; i++) {
      const x = (i + 0.5) * (w / 26) + Math.sin(i * 7.1) * 8, r = h * (0.032 + 0.008 * Math.sin(i * 3.3));
      ctx.beginPath(); ctx.ellipse(x, h + r * 0.2, r * 0.8, r, 0, 0, TAU); ctx.fill();
    }
    concertCaption(ctx, vm, L);
  },
};

function ivoryShade(c, gg) {
  const r = c.createRadialGradient(-gg.rx * 0.3, -gg.ry * 0.4, 0, 0, 0, gg.rx * 1.1);
  r.addColorStop(0, 'rgba(255,255,255,0.5)'); r.addColorStop(0.6, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(90,60,40,0.35)');
  c.fillStyle = r; c.beginPath(); c.ellipse(0, 0, gg.rx, gg.ry, 0, 0, TAU); c.fill();
}

function concertCaption(ctx, vm, L) {
  const { w, h } = vm;
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  if (vm.countdown > 0) {
    ctx.fillStyle = rgba(IVORY, 0.7); ctx.font = `italic ${Math.round(h * 0.05)}px ${SERIF}`;
    ctx.fillText(String(vm.countdown), L.right, L.axis.bottom + h * 0.1);
  }
  if (vm.player.voiced && vm.player.cents != null) {
    ctx.fillStyle = rgba(GOLD, clamp(Math.abs(vm.player.cents) / 50, 0.25, 0.85));
    ctx.font = `${Math.round(h * 0.02)}px ${SERIF}`;
    ctx.fillText(`${vm.player.cents > 0 ? '+' : ''}${Math.round(vm.player.cents)} cents`, L.right, L.axis.bottom + h * 0.05);
  }
  void w;
}
