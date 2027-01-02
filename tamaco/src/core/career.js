// The singer's career, on this device: every flower ever thrown, and the rank
// it has earned. A rank only goes up. Separate from the award of each take
// (verdict.js), which says how that one was sung.
const KEY = 'bravo-tamaco:career:v1', KEPT = 3;

// [flowers needed, rank]
export const RANKS = [[0, '浴室歌手'], [10, '街頭歌手'], [30, '合唱團員'], [70, '獨唱新秀'], [150, '劇院首席'], [300, '巡迴巨星'], [500, '大聲樂家']];

export function rankOf(flowers) {
  let i = 0;
  while (i + 1 < RANKS.length && flowers >= RANKS[i + 1][0]) i++;
  const next = RANKS[i + 1];
  return { index: i, name: RANKS[i][1], next: next ? next[1] : null, toNext: next ? next[0] - flowers : 0 };
}

export class Career {
  // records: best results from before careers were kept; their flowers count.
  constructor(storage, records = {}) {
    this.storage = storage;
    let d = null;
    try { d = JSON.parse(storage.getItem(KEY)); } catch { /* none yet */ }
    const ok = d && Number.isFinite(d.flowers);
    this.flowers = ok ? d.flowers : Object.values(records).reduce((a, r) => a + (r && r.flowers || 0), 0);
    this.recent = ok && Array.isArray(d.recent) ? d.recent : []; // awards of the last takes, newest first
  }
  // One finished take. Returns the rank now, and whether this take raised it.
  add({ flowers, award }) {
    const before = rankOf(this.flowers);
    this.flowers += flowers;
    this.recent = [award, ...this.recent].slice(0, KEPT);
    try { this.storage.setItem(KEY, JSON.stringify({ flowers: this.flowers, recent: this.recent })); } catch { /* private mode: this visit only */ }
    const now = rankOf(this.flowers);
    return { ...now, up: now.index > before.index };
  }
}
