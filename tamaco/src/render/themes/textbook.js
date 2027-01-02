// C. MUSICAL TEXTBOOK — a page from an earnest 1960s music-science primer.
// The score is a numbered figure with labelled axes; the performer is an
// engraved diagram with live callouts; errors get a red-pencil margin note.
import { lane, guidePitches, traceRuns, strokeRuns, characterGeometry, drawCharacter, rgba, clamp, TAU, fmtCents } from '../kit.js';
import { midiToHz } from '../../core/pitch.js';

const PAPER = '#f2ead6', INK = '#1d2a44', RED = '#b3322a', FAINT = 'rgba(29,42,68,0.14)';
const BOOK = '"Noto Serif TC","Songti TC","Source Han Serif TC","Iowan Old Style",Georgia,serif';

export default {
  id: 'textbook', name: 'MUSICAL TEXTBOOK', label: '音樂教科書',
  blurb: '復古音樂教科書與教育影片：科學圖解、編號圖表、極度認真的教學口吻。',
  ui: { bg: '#f2ead6', ink: '#1d2a44', dim: '#6d6a5c', accent: '#b3322a', panel: 'rgba(246,240,226,0.97)', line: 'rgba(29,42,68,0.18)', font: BOOK },
  voice: 'whistle', reverb: 0.3,
  cast: { head: PAPER, mouth: INK, eye: INK }, flowers: [RED, INK, '#183a7a', '#8a8468'],
  logo: {
    name: INK, cheer: RED, han: INK, trim: INK,
    head: { outlineOnly: true, paper: PAPER, headEdge: INK, lineWidth: 5, mouth: INK, mouthInner: INK, eye: INK, sprout: INK },
  },
  curtain: { cloth: [[PAPER, '#ebe1c8', '#cfc6b0']], edge: INK, hem: RED, night: '#16203a', cry: PAPER },
  crowd: { heads: [PAPER], stem: INK, edge: INK, seat: '#e4dac0', seatEdge: INK, line: true },
  layout(w, h) {
    const fig = { x: w * 0.36, y: h * 0.14, w: w * 0.58, h: h * 0.62 };
    return { fig, axis: { top: fig.y, bottom: fig.y + fig.h }, left: fig.x, right: fig.x + fig.w, nowX: fig.x + fig.w * 0.55, pxPerMs: fig.w / 6400, char: { x: w * 0.17, y: h * 0.8, s: Math.min(w, h) * 0.13 } };
  },
  draw(ctx, vm, L) {
    const { w, h } = vm, ln = lane(L, vm), f = L.fig, st = this.state || (this.state = { notes: [] });
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
    // paper grain
    ctx.fillStyle = 'rgba(120,90,40,0.035)';
    for (let i = 0; i < 160; i++) { const x = (i * 97.3) % w, y = (i * 61.7) % h; ctx.fillRect(x, y, 1.2, 1.2); }
    // running head and page rule
    ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = `${Math.round(h * 0.017)}px ${BOOK}`;
    ctx.fillText('第三章　連續音高的演奏', w * 0.05, h * 0.06);
    ctx.textAlign = 'right'; ctx.fillText('— 41 —', w * 0.95, h * 0.06);
    ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(w * 0.05, h * 0.075); ctx.lineTo(w * 0.95, h * 0.075); ctx.stroke();
    // Figure frame + grid
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(f.x, f.y, f.w, f.h);
    ctx.font = `${Math.round(h * 0.015)}px ${BOOK}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (const g of guidePitches(vm)) {
      const y = ln.y(g.midi);
      ctx.strokeStyle = g.tonic ? 'rgba(29,42,68,0.3)' : FAINT; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(f.x, y); ctx.lineTo(f.x + f.w, y); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillText(g.name, f.x - 6, y);
      if (g.tonic && !vm.narrow) { ctx.textAlign = 'left'; ctx.fillText(`${Math.round(midiToHz(g.midi))} Hz`, f.x + f.w + 6, y); ctx.textAlign = 'right'; }
    }
    // Time ticks (seconds relative to now)
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let s = -4; s <= 4; s++) { const x = L.nowX + s * 1000 * L.pxPerMs; if (x < f.x || x > f.x + f.w) continue; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, f.y + f.h); ctx.lineTo(x, f.y + f.h + 5); ctx.stroke(); ctx.fillText(`${s > 0 ? '+' : ''}${s}`, x, f.y + f.h + 8); }
    ctx.fillText('時間（秒，0 = 現在）', f.x + f.w / 2, f.y + f.h + h * 0.035);
    ctx.save(); ctx.beginPath(); ctx.rect(f.x, f.y, f.w, f.h); ctx.clip();
    // Target notes: hatched rectangles
    const th = Math.max(6, f.h / vm.range.semitones * 0.7);
    for (const n of ln.visible()) {
      ctx.save();
      ctx.beginPath();
      const x0 = ln.x(n.startMs), x1 = ln.x(n.endMs);
      if (n.toMidi == null) ctx.rect(x0, ln.y(n.midi) - th / 2, x1 - x0, th);
      else { const y0 = ln.y(n.midi), y1 = ln.y(n.toMidi); ctx.moveTo(x0, y0 - th / 2); ctx.lineTo(x1, y1 - th / 2); ctx.lineTo(x1, y1 + th / 2); ctx.lineTo(x0, y0 + th / 2); ctx.closePath(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); ctx.clip();
      ctx.strokeStyle = 'rgba(29,42,68,0.35)'; ctx.lineWidth = 0.8;
      for (let x = x0 - th * 2; x < x1 + th; x += 5) { ctx.beginPath(); ctx.moveTo(x, ln.y(n.midi) + th * 2); ctx.lineTo(x + th * 3, ln.y(n.toMidi == null ? n.midi : n.toMidi) - th * 2); ctx.stroke(); }
      ctx.restore();
    }
    // "Now" line
    ctx.setLineDash([4, 3]); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L.nowX, f.y); ctx.lineTo(L.nowX, f.y + f.h); ctx.stroke(); ctx.setLineDash([]);
    // Ink trace
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#183a7a'; ctx.lineWidth = 2.2;
    strokeRuns(ctx, traceRuns(vm, ln, f.x));
    const py = ln.yPos(vm.player.position);
    ctx.strokeStyle = '#183a7a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(L.nowX, py, 5, 0, TAU); ctx.stroke();
    if (vm.player.voiced) { ctx.fillStyle = '#183a7a'; ctx.fill(); }
    // Red-pencil marks on sour notes that have finished.
    ctx.fillStyle = RED; ctx.strokeStyle = RED; ctx.font = `italic ${Math.round(h * 0.016)}px ${BOOK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    for (const n of ln.visible()) {
      if (n.endMs > vm.songMs || !vm.peek) continue;
      const pk = vm.peek(n.index); if (!pk || pk.inTune > 0.6) continue;
      const x = (ln.x(n.startMs) + ln.x(n.endMs)) / 2, y = ln.y(n.midi) - th;
      ctx.fillText(pk.coverage < 0.2 ? '缺' : `${fmtCents(pk.meanAbsCents)}¢`, x, y);
    }
    ctx.restore();
    // Caption
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = `${Math.round(h * 0.018)}px ${BOOK}`;
    if (vm.narrow) { const far = L.char.x < f.x + f.w / 2; ctx.textAlign = far ? 'right' : 'left'; ctx.fillText(`圖 3-2　${vm.title}`, far ? f.x + f.w : f.x, f.y + f.h + h * 0.06); }
    else ctx.fillText(`圖 3-2　「${vm.title}」的目標音高（斜線）與實際演奏音高（墨線）`, f.x, f.y + f.h + h * 0.07);
    // Diagram of the performer with numbered callouts
    const g = characterGeometry(vm.pose, L.char.x, L.char.y, L.char.s);
    drawCharacter(ctx, g, { outlineOnly: true, paper: PAPER, headEdge: INK, stem: INK, lineWidth: 1.6, mouth: INK, mouthInner: vm.player.voiced ? 'rgba(29,42,68,0.85)' : PAPER, eye: INK, sprout: INK });
    if (vm.solo || vm.touch) return; // no figure beside it, or no room for callouts
    const hz = vm.player.midi ? midiToHz(vm.player.midi) : 0;
    const items = [
      ['①', '共鳴口開合', `${Math.round(vm.player.mouth * 100)}%`, [g.head[0] + g.rx * 0.5, g.head[1] + g.ry * 0.35]],
      ['②', '琴頸位置', vm.player.position.toFixed(3), [g.ctrl[0], g.ctrl[1]]],
      ['③', '頻率', `${hz.toFixed(1)} Hz`, [g.head[0], g.head[1] - g.ry]],
      ['④', '偏差', vm.player.cents == null ? '—' : `${fmtCents(vm.player.cents)} cents`, [g.head[0] - g.rx, g.head[1]]],
    ];
    ctx.font = `${Math.round(h * 0.017)}px ${BOOK}`; ctx.textBaseline = 'middle';
    const lx = w * 0.05;
    items.forEach(([num, label, val, [ax, ay]], i) => {
      const ty = h * 0.18 + i * h * 0.055;
      ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(`${num} ${label}`, lx, ty);
      ctx.fillStyle = i === 3 && vm.player.cents != null && Math.abs(vm.player.cents) > 35 ? RED : INK;
      ctx.fillText(val, lx + w * 0.11, ty);
      ctx.strokeStyle = 'rgba(29,42,68,0.45)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(lx + w * 0.2, ty); ctx.lineTo(clamp(ax, lx + w * 0.2, w * 0.33), ay); ctx.stroke();
    });
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.font = `${Math.round(h * 0.015)}px ${BOOK}`;
    ctx.fillText(`發聲：${vm.player.voiced ? '是' : '否'}`, lx, h * 0.18 + 4 * h * 0.055);
    // footnote
    ctx.strokeStyle = INK; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(w * 0.05, h * 0.93); ctx.lineTo(w * 0.25, h * 0.93); ctx.stroke();
    ctx.fillStyle = rgba(INK, 0.8); ctx.font = `${Math.round(h * 0.014)}px ${BOOK}`; ctx.textBaseline = 'top';
    ctx.fillText('註：偏差以 cents 表示，100 cents 等於一個半音。本圖數值為即時量測，未經任何修正。', w * 0.05, h * 0.94);
    if (vm.countdown > 0) { ctx.fillStyle = INK; ctx.font = `${Math.round(h * 0.06)}px ${BOOK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${vm.countdown}`, L.nowX + f.w * 0.2, f.y + f.h / 2); }
    void st;
  },
};
