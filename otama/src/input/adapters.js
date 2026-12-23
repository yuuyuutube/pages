// Concrete input adapters. Each translates one device into the logical events
// of core/input.js; the engine never sees DOM events.

const isTyping = el => el && (el.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== 'range' && el.type !== 'checkbox' && el.type !== 'radio');

// Desktop mouse / pen: vertical position anywhere over the stage = pitch;
// button = voice. Shift = fine mode (¼ movement). Horizontal drift from the
// point where the note started = bend (used by Virtuoso). Wheel = mouth.
export class MouseAdapter {
  constructor(el, { getAxis, getMouth }) { Object.assign(this, { el, getAxis, getMouth }); this.h = []; }
  start(bus) {
    this.bus = bus; let fineAnchor = null, bendX = null;
    const pos = e => {
      const { top, bottom } = this.getAxis();
      let p = 1 - (e.clientY - top) / Math.max(1, bottom - top);
      if (e.shiftKey) {
        if (!fineAnchor) fineAnchor = { y: e.clientY, p: this.lastP == null ? p : this.lastP };
        p = fineAnchor.p - (e.clientY - fineAnchor.y) / Math.max(1, bottom - top) * 0.25;
      } else fineAnchor = null;
      this.lastP = Math.max(0, Math.min(1, p));
      return this.lastP;
    };
    const on = (t, type, fn, opt) => { t.addEventListener(type, fn, opt); this.h.push(() => t.removeEventListener(type, fn, opt)); };
    on(window, 'pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (e.target !== this.el && !this.el.contains(e.target) && !this.held) return;
      const t = e.timeStamp;
      bus.emit({ kind: 'position', value: pos(e), source: 'mouse', timeMs: t });
      if (bendX !== null) bus.emit({ kind: 'bend', value: Math.max(-1, Math.min(1, (e.clientX - bendX) / 140)), source: 'mouse', timeMs: t });
    });
    on(this.el, 'pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      e.preventDefault(); this.held = true; bendX = e.clientX;
      try { this.el.setPointerCapture(e.pointerId); } catch { /* ok */ }
      bus.emit({ kind: 'position', value: pos(e), source: 'mouse', timeMs: e.timeStamp });
      bus.emit({ kind: 'bend', value: 0, source: 'mouse', timeMs: e.timeStamp });
      bus.emit({ kind: 'voice', value: true, holder: 'mouse', source: 'mouse', timeMs: e.timeStamp });
    });
    const up = e => { if (e.pointerType === 'touch' || !this.held) return; this.held = false; bendX = null; bus.emit({ kind: 'voice', value: false, holder: 'mouse', source: 'mouse', timeMs: e.timeStamp }); };
    on(window, 'pointerup', up); on(window, 'pointercancel', up);
    on(this.el, 'contextmenu', e => e.preventDefault());
    on(this.el, 'wheel', e => { e.preventDefault(); bus.emit({ kind: 'mouth', value: Math.max(0, Math.min(1, this.getMouth() - e.deltaY / 800)), source: 'mouse', timeMs: e.timeStamp }); }, { passive: false });
    return this;
  }
  stop() { this.h.forEach(f => f()); this.h = []; }
}

// Keyboard: Space = voice, W = open mouth wide while held, ↑/↓ = nudge pitch.
export class KeyboardAdapter {
  constructor({ getPosition, getMouth, onCommand, isBlocked = () => false }) { Object.assign(this, { getPosition, getMouth, onCommand, isBlocked }); this.h = []; this.baseMouth = null; }
  start(bus) {
    const on = (type, fn) => { window.addEventListener(type, fn, true); this.h.push(() => window.removeEventListener(type, fn, true)); };
    on('keydown', e => {
      if (this.isBlocked() || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) bus.emit({ kind: 'voice', value: true, holder: 'key:Space', source: 'keyboard', timeMs: e.timeStamp }); return; }
      if (e.code === 'KeyW') { if (!e.repeat) { this.baseMouth = this.getMouth(); bus.emit({ kind: 'mouth', value: 1, source: 'keyboard', timeMs: e.timeStamp }); } return; }
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
        const step = (e.shiftKey ? 0.004 : 1 / 31) * (e.code === 'ArrowUp' ? 1 : -1);
        bus.emit({ kind: 'position', value: Math.max(0, Math.min(1, this.getPosition() + step)), source: 'keyboard', timeMs: e.timeStamp });
        return;
      }
      if (this.onCommand && this.onCommand(e)) e.preventDefault();
    });
    on('keyup', e => {
      if (e.code === 'Space') { if (!this.isBlocked()) e.preventDefault(); bus.emit({ kind: 'voice', value: false, holder: 'key:Space', source: 'keyboard', timeMs: e.timeStamp }); }
      if (e.code === 'KeyW' && this.baseMouth !== null) { bus.emit({ kind: 'mouth', value: this.baseMouth, source: 'keyboard', timeMs: e.timeStamp }); this.baseMouth = null; }
    });
    on('blur', () => bus.emit({ kind: 'voice', value: false, holder: 'key:Space', source: 'keyboard' }));
    return this;
  }
  stop() { this.h.forEach(f => f()); this.h = []; }
}

// Touch (iPad): not a mouse emulation. Two dedicated surfaces, each tracking
// its own pointer IDs:
//   ribbon  — a vertical neck. Position follows the newest finger on it;
//             sideways rocking of that finger = bend.
//   mouth   — a pad for the other hand. Touching it sounds the note; sliding
//             the finger down opens the mouth (pen pressure also works).
// scheme 'two-hand': ribbon = pitch only, mouth pad = voice + mouth.
// scheme 'one-hand': touching the ribbon also sounds (like the real toy);
//                    the mouth pad then only shapes the mouth.
export class TouchAdapter {
  constructor({ ribbon, pad, getScheme, getMouth }) { Object.assign(this, { ribbon, pad, getScheme, getMouth }); this.h = []; }
  start(bus) {
    const on = (t, type, fn, opt = { passive: false }) => { t.addEventListener(type, fn, opt); this.h.push(() => t.removeEventListener(type, fn, opt)); };
    const ribbonFingers = new Map(), padFingers = new Map();
    const rpos = e => { const r = this.ribbon.getBoundingClientRect(); return Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); };
    on(this.ribbon, 'pointerdown', e => {
      e.preventDefault(); try { this.ribbon.setPointerCapture(e.pointerId); } catch { /* ok */ }
      ribbonFingers.set(e.pointerId, { x: e.clientX, order: performance.now() });
      bus.emit({ kind: 'position', value: rpos(e), source: 'touch', timeMs: e.timeStamp });
      bus.emit({ kind: 'bend', value: 0, source: 'touch', timeMs: e.timeStamp });
      if (this.getScheme() === 'one-hand') bus.emit({ kind: 'voice', value: true, holder: `ribbon:${e.pointerId}`, source: 'touch', timeMs: e.timeStamp });
    });
    on(this.ribbon, 'pointermove', e => {
      const f = ribbonFingers.get(e.pointerId); if (!f) return;
      e.preventDefault();
      const newest = [...ribbonFingers.entries()].sort((a, b) => b[1].order - a[1].order)[0][0];
      if (newest !== e.pointerId) return;
      bus.emit({ kind: 'position', value: rpos(e), source: 'touch', timeMs: e.timeStamp });
      bus.emit({ kind: 'bend', value: Math.max(-1, Math.min(1, (e.clientX - f.x) / 60)), source: 'touch', timeMs: e.timeStamp });
    });
    const rUp = e => { if (!ribbonFingers.delete(e.pointerId)) return; bus.emit({ kind: 'voice', value: false, holder: `ribbon:${e.pointerId}`, source: 'touch', timeMs: e.timeStamp }); };
    on(this.ribbon, 'pointerup', rUp); on(this.ribbon, 'pointercancel', rUp); on(this.ribbon, 'lostpointercapture', rUp);

    on(this.pad, 'pointerdown', e => {
      e.preventDefault(); try { this.pad.setPointerCapture(e.pointerId); } catch { /* ok */ }
      const start = this.getMouth();
      padFingers.set(e.pointerId, { y: e.clientY, start });
      if (this.getScheme() !== 'one-hand') bus.emit({ kind: 'voice', value: true, holder: `pad:${e.pointerId}`, source: 'touch', timeMs: e.timeStamp });
    });
    on(this.pad, 'pointermove', e => {
      const f = padFingers.get(e.pointerId); if (!f) return;
      e.preventDefault();
      let v = f.start + (e.clientY - f.y) / 120;
      if (e.pointerType === 'pen' && e.pressure > 0) v = e.pressure;
      bus.emit({ kind: 'mouth', value: Math.max(0, Math.min(1, v)), source: 'touch', timeMs: e.timeStamp });
    });
    const pUp = e => { const f = padFingers.get(e.pointerId); if (!f) return; padFingers.delete(e.pointerId); bus.emit({ kind: 'voice', value: false, holder: `pad:${e.pointerId}`, source: 'touch', timeMs: e.timeStamp }); };
    on(this.pad, 'pointerup', pUp); on(this.pad, 'pointercancel', pUp); on(this.pad, 'lostpointercapture', pUp);
    for (const el of [this.ribbon, this.pad]) { on(el, 'contextmenu', e => e.preventDefault()); on(el, 'touchstart', e => e.preventDefault()); }
    return this;
  }
  stop() { this.h.forEach(f => f()); this.h = []; }
}

// Mock adapter: an automatic performer for demos and tests. It "plays" the
// chart through the same event path as a person, with adjustable human error.
// style: { centsError, timingMs, wobbleCents, seed }
export function mockPlayerState(chart, songMs, style = {}) {
  const { centsError = 0, timingMs = 0, wobbleCents = 0, slideMs = 60 } = style;
  const t = songMs - timingMs, notes = chart.notes;
  let idx = -1;
  for (let i = 0; i < notes.length; i++) { if (notes[i].startMs <= t) idx = i; else break; }
  const n = notes[idx], next = notes[idx + 1];
  if (!n) return { voiced: false, midi: next ? next.midi : 69 };
  const inside = t < n.endMs;
  const u = Math.max(0, Math.min(1, (t - n.startMs) / (n.endMs - n.startMs)));
  let midi = n.toMidi == null ? n.midi : n.midi + (n.toMidi - n.midi) * u;
  const prev = notes[idx - 1];
  if (prev && t - n.startMs < slideMs && n.startMs - prev.endMs < 30) midi = prev.midi + (midi - prev.midi) * ((t - n.startMs) / slideMs); // legato scoop
  midi += centsError / 100 + (wobbleCents / 100) * Math.sin(t / 1000 * 2 * Math.PI * 5.5);
  if (!inside && next && next.startMs - t < 40) midi = next.midi;
  return { voiced: inside, midi };
}

export const MOCK_STYLES = Object.freeze({
  maestro: { label: '名家示範', centsError: 0, timingMs: 0, wobbleCents: 12, slideMs: 50 },
  nervous: { label: '緊張的新手', centsError: -45, timingMs: 70, wobbleCents: 35, slideMs: 140 },
});
