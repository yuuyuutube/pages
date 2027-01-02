// URL options: shareable links that open the lab in a given mode.
//   ?hand=left|right   which side the touch neck sits on
//   ?mode=auto         the 開始 button starts the automatic performer
//   ?song=<id>          open that song (ids: core/songs.js)
//   ?level=easy|full   輕鬆 or 原譜 (used with ?song)
//   ?length=part|whole 精華 or 完整, for songs that have both (used with ?song)
//   ?lesson=on         the first lesson again, before the next piece
//   ?r=<id>             a shared replay (see share/format.js)
//   ?touch=on|off|auto force the touch layout (handy for testing on desktop)
// Several can be combined: ?hand=left&mode=auto
// URL options win over saved settings on that visit but are not written back
// to storage, so a shared link never changes someone's own saved choice.
import { SONGS } from '../core/songs.js';

const PICK = {
  song: Object.fromEntries(SONGS.map(s => [s.id, s.id])),
  level: { easy: 'simplified', simplified: 'simplified', full: 'full' },
  length: { part: 'part', whole: 'whole' },
  hand: { left: 'left', right: 'right', l: 'left', r: 'right' },
  mode: { auto: 'auto', demo: 'auto', play: 'play' },
  lesson: { on: 'on' },
  touch: { on: 'on', off: 'off', auto: 'auto' },
};

export function parseUrlOptions(search) {
  const q = new URLSearchParams(search || '');
  const out = {};
  for (const [key, map] of Object.entries(PICK)) {
    const raw = q.get(key);
    if (raw == null) continue;
    const v = map[raw.trim().toLowerCase()];
    if (v) out[key] = v;
  }
  if (/^[0-9A-Za-z]{10}$/.test(q.get('r') || '')) out.replay = q.get('r');
  return out;
}
