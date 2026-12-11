// Input Adapter contract. The game core only sees these logical events; it never
// touches mouse events, Pointer Events or any hardware SDK.
//
//   { kind: 'position', value: 0..1,  source, timeMs }   normalized pitch position (0 = low end)
//   { kind: 'voice',    value: bool,  source, holder, timeMs }  start / stop sounding
//   { kind: 'mouth',    value: 0..1,  source, timeMs }   mouth opening (timbre)
//   { kind: 'bend',     value: -1..1, source, timeMs }   optional fine pitch bend
//   { kind: 'volume',   value: 0..1,  source, timeMs }   optional continuous volume
//
// timeMs is in the performance.now() domain. The engine converts it to song
// time through the audio clock. An adapter is any object with
// start(bus) / stop() that calls bus.emit(event).

export const KINDS = ['position', 'voice', 'mouth', 'bend', 'volume'];

export class InputBus {
  constructor() { this.listeners = new Set(); this.filters = []; }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  // A filter may swallow events (return null) and re-emit them later through
  // bus.inject(); used by the simulated slider.
  use(filter) { this.filters.push(filter); return () => { this.filters = this.filters.filter(f => f !== filter); }; }
  emit(event) {
    if (!event || !KINDS.includes(event.kind)) return;
    let ev = { timeMs: now(), ...event };
    for (const f of this.filters) { ev = f(ev); if (!ev) return; }
    this.inject(ev);
  }
  inject(ev) { for (const fn of this.listeners) fn(ev); }
}

export const now = () => (globalThis.performance ? performance.now() : Date.now());

// Reduces the event stream to one control state. Several holders (Space,
// mouse button, a touch, a hardware button) can hold the voice at once.
export class ControlState {
  constructor() { this.reset(); }
  reset() {
    this.position = 0.5; this.mouth = 0.6; this.bend = 0; this.volume = 1;
    this.holders = new Set(); this.lastMs = 0;
  }
  get voiced() { return this.holders.size > 0; }
  apply(ev) {
    this.lastMs = ev.timeMs;
    switch (ev.kind) {
      case 'position': this.position = Math.max(0, Math.min(1, ev.value)); break;
      case 'mouth': this.mouth = Math.max(0, Math.min(1, ev.value)); break;
      case 'bend': this.bend = Math.max(-1, Math.min(1, ev.value)); break;
      case 'volume': this.volume = Math.max(0, Math.min(1, ev.value)); break;
      case 'voice': {
        const was = this.voiced, id = ev.holder || ev.source || 'default';
        if (ev.value) this.holders.add(id); else this.holders.delete(id);
        return was !== this.voiced ? (this.voiced ? 'on' : 'off') : null;
      }
      default: break;
    }
    return null;
  }
  releaseAll() { const was = this.voiced; this.holders.clear(); return was ? 'off' : null; }
}
