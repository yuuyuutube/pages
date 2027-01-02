// E. VINTAGE TELEVISION — a 1970s studio music programme seen through a CRT.
// The set has a studio monitor that shows the score as a phosphor scope;
// the camera cuts to a close-up when the performer holds a long note.
import { lane, guidePitches, notePath, traceRuns, strokeRuns, characterGeometry, drawCharacter, roundRect, rgba, lerp, clamp, TAU, standOf } from '../kit.js';

const ORANGE = '#e0782f', BROWN = '#5a3420', TEAL = '#2f7f7a', CREAMY = '#f0dfb8', PHOS = '#8dfc9a';
const COND = '"DIN Condensed","Arial Narrow","Roboto Condensed","Noto Sans TC",sans-serif';

export default {
  id: 'television', name: 'VINTAGE TELEVISION', label: '昭和電視節目',
  blurb: '復古電視音樂節目：類比映像管、攝影棚布景、鏡頭在長音時推近。',
  ui: { bg: '#141210', ink: '#f0dfb8', dim: '#a8977a', accent: '#e0782f', panel: 'rgba(28,24,20,0.95)', line: 'rgba(240,223,184,0.18)', font: COND },
  voice: 'tama', reverb: 0.6,
  cast: { head: CREAMY, mouth: '#1d1a17', eye: '#1d1a17' }, flowers: ['#f0dfb8', '#b23a2a', TEAL, ORANGE],
  logo: {
    name: CREAMY, cheer: ORANGE, han: CREAMY, depth: '#b2561c', rim: '#1d1a17', trim: ORANGE,
    head: { head: CREAMY, headEdge: '#1d1a17', lineWidth: 4, mouth: '#1d1a17', mouthInner: '#5a1d14', eye: '#1d1a17', sprout: '#4fa59f' },
  },
  curtain: { cloth: [['#f59a4e', ORANGE, '#8a4214'], ['#f8ecce', CREAMY, '#a8946a'], ['#4fa59f', TEAL, '#174845']], hem: '#1d1a17', night: '#0f0c0a', cry: CREAMY,
    box: (w, h, L) => ({ ...L.scr, r: 26 }) },
  crowd: { heads: ['#4a3324', '#2c4f4b', '#6b3c20'], stem: '#1d1a17', edge: '#d9b98a', hand: '#a87a4e', seat: '#1b1613', seatEdge: '#5a3420' },
  layout(w, h) {
    const sh = Math.min(h * 0.9, w * 0.9 * 0.75), sw = sh / 0.75;
    const scr = { x: (w - sw) / 2, y: (h - sh) / 2, w: sw, h: sh };
    const mon = { x: scr.x + sw * 0.47, y: scr.y + sh * 0.1, w: sw * 0.47, h: sh * 0.62 };
    return { scr, mon, axis: { top: mon.y + 10, bottom: mon.y + mon.h - 10 }, left: mon.x, right: mon.x + mon.w, nowX: mon.x + mon.w * 0.32, pxPerMs: mon.w / 4600, char: { x: scr.x + sw * 0.24, y: scr.y + sh * 0.78, s: sh * 0.15 } };
  },
  draw(ctx, vm, L) {
    const { w, h } = vm, s = L.scr, m = L.mon, ln = lane(L, vm), st = this.state || (this.state = { zoom: 0, flick: 0 });
    ctx.fillStyle = '#0c0b0a'; ctx.fillRect(0, 0, w, h);
    // Bezel
    roundRect(ctx, s.x - 18, s.y - 18, s.w + 36, s.h + 36, 34); ctx.fillStyle = '#2b2622'; ctx.fill();
    ctx.save(); roundRect(ctx, s.x, s.y, s.w, s.h, 26); ctx.clip();
    // Camera: close-up while sustaining, cut back on release.
    const wantZoom = !vm.solo && (vm.pose.belt > 0.65 || vm.pose.bow > 0.4) ? 1 : 0;
    st.zoom = lerp(st.zoom, wantZoom, wantZoom ? 0.025 : 0.2);
    ctx.save();
    const zc = [L.char.x, L.char.y - L.char.s * 1.2], z = 1 + 0.55 * st.zoom;
    ctx.translate(zc[0], zc[1]); ctx.scale(z, z); ctx.translate(-zc[0], -zc[1]);
    // Set: panels
    const at = standOf(L), floorY = Math.min(s.y + s.h * 0.82, at.y + s.h * 0.04);
    const cols = [ORANGE, BROWN, TEAL, CREAMY, ORANGE, BROWN];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(s.x + i * s.w / 6, s.y, s.w / 6 + 1, floorY - s.y); });
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(s.x + (i + 0.5) * s.w / 6, floorY, s.w / 12, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(s.x, floorY, s.w, s.y + s.h - floorY);
    ctx.fillStyle = '#6e4a30'; ctx.fillRect(at.x - s.w * 0.17, at.y - at.s * 0.06, s.w * 0.34, s.h * 0.05); // the riser under the performer
    // Performer with slight colour misregistration
    const g = characterGeometry(vm.pose, L.char.x, L.char.y, L.char.s);
    const style = { stem: '#1d1a17', head: CREAMY, headEdge: '#1d1a17', lineWidth: 2.5, foot: '#1d1a17', mouth: '#1d1a17', mouthInner: '#b23a2a', eye: '#1d1a17', sprout: TEAL };
    ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(2.5, 0); ctx.globalCompositeOperation = 'screen'; drawCharacter(ctx, g, { ...style, head: '#ff4a4a', stem: '#ff4a4a' }); ctx.restore();
    drawCharacter(ctx, g, style);
    ctx.restore(); // camera — the monitor stays still so the hand always lines up with it
    // Studio monitor with phosphor scope
    roundRect(ctx, m.x - 10, m.y - 10, m.w + 20, m.h + 20, 14); ctx.fillStyle = '#1d1a17'; ctx.fill();
    roundRect(ctx, m.x, m.y, m.w, m.h, 10); ctx.fillStyle = '#071209'; ctx.fill();
    ctx.save(); roundRect(ctx, m.x, m.y, m.w, m.h, 10); ctx.clip();
    for (const g of guidePitches(vm)) { if (!g.tonic) continue; ctx.strokeStyle = rgba(PHOS, 0.15); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.x, ln.y(g.midi)); ctx.lineTo(m.x + m.w, ln.y(g.midi)); ctx.stroke(); }
    const th = Math.max(6, (L.axis.bottom - L.axis.top) / vm.range.semitones * 0.6);
    for (const n of ln.visible()) { notePath(ctx, n, ln, th); ctx.fillStyle = rgba(PHOS, n.endMs < vm.songMs ? 0.12 : 0.3); ctx.fill(); ctx.strokeStyle = rgba(PHOS, 0.6); ctx.lineWidth = 1; ctx.stroke(); }
    ctx.strokeStyle = rgba(PHOS, 0.4); ctx.beginPath(); ctx.moveTo(L.nowX, m.y); ctx.lineTo(L.nowX, m.y + m.h); ctx.stroke();
    ctx.shadowColor = PHOS; ctx.shadowBlur = 8; ctx.strokeStyle = PHOS; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    strokeRuns(ctx, traceRuns(vm, ln, m.x));
    const py = ln.yPos(vm.player.position);
    ctx.fillStyle = vm.player.voiced ? '#e9ffe9' : rgba(PHOS, 0.4); ctx.beginPath(); ctx.arc(L.nowX, py, vm.player.voiced ? 5 : 3, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
    // Applause meter (needle VU) under the monitor
    const ax = m.x + m.w * (vm.narrow && L.char.x > m.x + m.w / 2 ? 0.2 : 0.82), ay = m.y + m.h + s.h * 0.12, ar = s.h * 0.07;
    st.vu = lerp(st.vu || 0, vm.live && vm.live.inTune ? clamp(vm.live.streakMs / 1500, 0.2, 1) : 0, 0.12);
    ctx.fillStyle = CREAMY; ctx.beginPath(); ctx.arc(ax, ay, ar, Math.PI, 0); ctx.closePath(); ctx.fill();
    const a = Math.PI + 0.25 + st.vu * (Math.PI - 0.5);
    ctx.strokeStyle = '#1d1a17'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(a) * ar * 0.9, ay + Math.sin(a) * ar * 0.9); ctx.stroke();
    ctx.fillStyle = '#1d1a17'; ctx.font = `${Math.round(s.h * 0.025)}px ${COND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('掌聲', ax, ay - ar * 0.25);
    // Lower-third caption (outside the camera move)
    if (!vm.solo && !vm.touch) {
    ctx.fillStyle = 'rgba(20,16,12,0.82)'; ctx.fillRect(s.x + s.w * 0.05, s.y + s.h * 0.86, s.w * 0.5, s.h * 0.08);
    ctx.fillStyle = ORANGE; ctx.fillRect(s.x + s.w * 0.05, s.y + s.h * 0.86, 6, s.h * 0.08);
    ctx.fillStyle = CREAMY; ctx.font = `bold ${Math.round(s.h * 0.04)}px ${COND}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(vm.title, s.x + s.w * 0.05 + 18, s.y + s.h * 0.9);
    }
    if (vm.countdown > 0) { ctx.font = `bold ${Math.round(s.h * 0.14)}px ${COND}`; ctx.textAlign = 'center'; ctx.fillStyle = CREAMY; ctx.fillText(String(vm.countdown), s.x + s.w * 0.5, s.y + s.h * 0.45); }
    // CRT: scanlines, flicker, vignette
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = s.y; y < s.y + s.h; y += 3) ctx.fillRect(s.x, y, s.w, 1);
    st.flick = 0.02 + 0.02 * Math.sin(vm.t * 37) * Math.sin(vm.t * 3.1);
    ctx.fillStyle = `rgba(255,240,210,${st.flick})`; ctx.fillRect(s.x, s.y, s.w, s.h);
    const vg = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, s.h * 0.35, s.x + s.w / 2, s.y + s.h / 2, s.h * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = vg; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.restore();
  },
};
