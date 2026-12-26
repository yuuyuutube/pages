// Best result per chart, on this device. Only a person's own takes are kept.
const KEY = 'otama-virtuoso:records:v1';

export class Records {
  constructor(storage) { this.storage = storage; this.map = {}; try { this.map = JSON.parse(storage.getItem(KEY)) || {}; } catch { /* none yet */ } }
  get(chartId) { return this.map[chartId] || null; }
  // Returns true when this beats an earlier record (a first take is not "new").
  submit(chartId, { points, flowers }) {
    const old = this.map[chartId];
    if (old && old.points >= points) return false;
    this.map[chartId] = { points, flowers };
    try { this.storage.setItem(KEY, JSON.stringify(this.map)); } catch { /* private mode: this visit only */ }
    return !!old;
  }
}
