// URL options: shareable links that open the lab in a given mode.
//   ?hand=left|right   which side the touch neck sits on
//   ?mode=auto         the 開始 button starts the automatic performer
//   ?touch=on|off|auto force the touch layout (handy for testing on desktop)
// Several can be combined: ?hand=left&mode=auto
// URL options win over saved settings on that visit but are not written back
// to storage, so a shared link never changes someone's own saved choice.
const PICK = {
  hand: { left: 'left', right: 'right', l: 'left', r: 'right' },
  mode: { auto: 'auto', demo: 'auto', play: 'play' },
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
  return out;
}
