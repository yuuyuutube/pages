// Pitch charts. OTAMA's own level format; the Turkish March charts are
// *derived at load time* from the read-only Song Package (melody.json), so the
// shared assets are never rewritten.
//
// chart = { id, title, kind, bpm, beatMs, playFromMs, playToMs, audio, scale,
//           tonic?, notes: [{ id, startMs, endMs, midi, toMidi?, kind, sources }] }
//   kind  'note' | 'long' (judged mainly on stability) | 'glide' (midi → toMidi)
//   times are song milliseconds (Song Package time zero = first audio sample)

const A_MINOR = [9, 11, 0, 2, 4, 5, 7, 8]; // A natural minor + G♯ (the theme's leading tone)

function finish(chart) {
  chart.notes.sort((a, b) => a.startMs - b.startMs);
  chart.notes.forEach((n, i) => { n.index = i; if (!n.id) n.id = `${chart.id}-${String(i + 1).padStart(3, '0')}`; });
  const mids = chart.notes.flatMap(n => [n.midi, n.toMidi == null ? n.midi : n.toMidi]);
  chart.lowMidi = Math.min(...mids); chart.highMidi = Math.max(...mids);
  chart.restsMs = rests(chart.notes);
  return chart;
}

export function rests(notes) {
  const out = [];
  for (let i = 1; i < notes.length; i++) {
    const gap = notes[i].startMs - notes[i - 1].endMs;
    if (gap >= 60) out.push({ startMs: notes[i - 1].endMs, endMs: notes[i].startMs, durationMs: gap });
  }
  return out;
}

function exercise(id, title, bpm, countIn, spec, extra = {}) {
  const beatMs = 60000 / bpm, notes = [];
  let beat = countIn;
  for (const s of spec) {
    if (s.rest) { beat += s.rest; continue; }
    const startMs = beat * beatMs, len = s.beats * beatMs;
    const gap = s.legato ? 0 : Math.min(90, len * 0.18);
    notes.push({ startMs, endMs: startMs + len - gap, midi: s.midi, toMidi: s.to, kind: s.to != null ? 'glide' : s.beats >= 3 ? 'long' : 'note', sources: [] });
    beat += s.beats;
  }
  const totalBeats = beat + 2;
  return finish({
    id, title, kind: 'exercise', bpm, beatMs, countInBeats: countIn,
    playFromMs: 0, playToMs: totalBeats * beatMs, audio: { type: 'metronome', beats: totalBeats }, scale: A_MINOR, notes, ...extra,
  });
}

export function scaleChallenge() {
  const up = [69, 71, 72, 74, 76, 77, 79, 81];
  const spec = [...up, ...up.slice(0, -1).reverse()].map((midi, i, a) => ({ midi, beats: i === a.length - 1 ? 2 : 1 }));
  return exercise('scale-a-minor', '音階練習', 96, 4, spec, { subtitle: 'A 小調，上行再下行' });
}

export function glideChallenge() {
  const spec = [
    { midi: 69, beats: 1 }, { midi: 69, to: 76, beats: 1, legato: true }, { midi: 76, beats: 1 },
    { midi: 76, to: 69, beats: 1, legato: true }, { midi: 69, beats: 1 }, { rest: 1 },
    { midi: 69, to: 81, beats: 1, legato: true }, { midi: 81, beats: 1 }, { midi: 81, to: 69, beats: 1, legato: true }, { midi: 69, beats: 1 }, { rest: 1 },
    { midi: 72, beats: 0.5, legato: true }, { midi: 79, beats: 0.5, legato: true }, { midi: 72, beats: 0.5, legato: true }, { midi: 79, beats: 0.5 },
    { midi: 76, beats: 0.5, legato: true }, { midi: 84, beats: 0.5, legato: true }, { midi: 76, beats: 0.5, legato: true }, { midi: 84, beats: 0.5 }, { rest: 1 },
    { midi: 64, to: 84, beats: 2, legato: true }, { midi: 84, to: 64, beats: 2, legato: true }, { midi: 69, beats: 2 },
  ];
  return exercise('glide-sprint', '快速滑音挑戰', 108, 4, spec, { subtitle: '五度、八度與兩個八度的滑奏' });
}

export function longToneChallenge() {
  const spec = [
    { midi: 69, beats: 4 }, { rest: 2 }, { midi: 76, beats: 4 }, { rest: 2 },
    { midi: 72, beats: 6 }, { rest: 2 }, { midi: 81, beats: 4 }, { midi: 76, beats: 4 },
  ];
  return exercise('long-tone', '長音穩定度挑戰', 84, 4, spec, { subtitle: '保持音準；自然的顫音不扣分' });
}

export function freePlay() {
  return { id: 'free', title: '自由演奏', kind: 'free', bpm: 0, beatMs: 0, playFromMs: 0, playToMs: Infinity, audio: { type: 'none' }, scale: null, notes: [], restsMs: [], lowMidi: 55, highMidi: 86 };
}

// ── Turkish March (Song Package: turkish-march / toy-machine-mix) ──────────
export const TURKISH_WINDOW = Object.freeze({ fromMs: 6000, toMs: 26400, playFromMs: 3243.243, playToMs: 27567.568 });

// Group consecutive 'run' notes (sixteenths, ~101 ms apart) of one phrase.
function runGroups(notes) {
  const groups = []; let g = null;
  for (const n of notes) {
    const prev = g && g[g.length - 1];
    if (n.kind === 'run' && prev && prev.phrase === n.phrase && n.timeMs - prev.timeMs < 130) g.push(n);
    else if (n.kind === 'run') { g = [n]; groups.push(g); }
    else g = null;
  }
  return groups;
}

// variant 'full'       : every lead note except grace notes (11 ms) and
//                        sub-50 ms ornaments, at original pitch and timing.
// variant 'simplified' : runs of four sixteenths become their principal note
//                        when they turn around it (X Y Z Y → Y, held), else
//                        the two eighth-note downbeats (W X Y Z → W, Y).
// Pitches are always original melody notes at their original metric place,
// so they stay compatible with the backing track's harmony.
export function turkishChallenge(melody, { variant = 'simplified', window = TURKISH_WINDOW, backingUrl = null, startOffsetMs = 0 } = {}) {
  const lead = (melody.tracks || []).find(t => t.id === 'lead');
  if (!lead) throw new Error('melody.json 缺少 lead 單音主旋律');
  const src = lead.notes.filter(n => n.timeMs >= window.fromMs && n.timeMs < window.toMs && n.kind !== 'grace' && n.durationMs >= 50);
  const notes = [];
  if (variant === 'full') {
    for (const n of src) notes.push({ startMs: n.timeMs, endMs: n.timeMs + n.durationMs, midi: n.midi, kind: 'note', sources: [n.id] });
  } else {
    const inRun = new Set();
    for (const g of runGroups(src)) {
      for (let i = 0; i < g.length; i += 4) {
        const q = g.slice(i, i + 4);
        q.forEach(n => inRun.add(n.id));
        const last = q[q.length - 1], end = last.timeMs + last.durationMs;
        if (q.length === 4 && q[1].midi === q[3].midi && q[0].midi !== q[1].midi) {
          notes.push({ startMs: q[0].timeMs, endMs: end, midi: q[1].midi, kind: 'note', sources: q.map(n => n.id) });
        } else {
          for (let j = 0; j < q.length; j += 2) {
            const a = q[j], b = q[j + 1] || a;
            notes.push({ startMs: a.timeMs, endMs: b.timeMs + b.durationMs, midi: a.midi, kind: 'note', sources: [a.id, b.id].filter((v, k, arr) => arr.indexOf(v) === k) });
          }
        }
      }
    }
    for (const n of src) if (!inRun.has(n.id)) notes.push({ startMs: n.timeMs, endMs: n.timeMs + n.durationMs, midi: n.midi, kind: n.durationMs >= 350 ? 'long' : 'note', sources: [n.id] });
  }
  return finish({
    id: `turkish-march-theme-${variant}`,
    title: '土耳其進行曲',
    subtitle: variant === 'full' ? '主題 m.1–24・原譜（去除倚音）' : '主題 m.1–24・簡化演奏譜',
    kind: 'song', variant, bpm: 148, beatMs: 60000 / 148,
    playFromMs: window.playFromMs, playToMs: window.playToMs,
    audio: backingUrl ? { type: 'backing', url: backingUrl, startOffsetMs } : { type: 'metronome', beats: Math.ceil((window.playToMs - window.playFromMs) / (60000 / 148)) },
    scale: A_MINOR,
    song: { songId: melody.songId, arrangementId: melody.arrangementId, track: 'lead' },
    notes,
  });
}

// ── Other songs (catalogue: songs.js) ───────────────────────────────────────
// 'full'       every lead note of the passage except grace notes and sub-50 ms
//              ornaments, at original pitch and timing.
// 'simplified' one note per slot (slotBeats of the package's own beat grid).
//              The slot takes the pitch that sounds longest in it, with a bonus
//              for the note on the slot's downbeat, and starts at the slot's
//              first onset. Slots that repeat a pitch inside one pair of slots
//              join into one held note. Every pitch stays an original lead
//              pitch at its original place, so it still fits the backing.
// Fast runs that the package marks as grace notes count where song.runs says so.
// Inside song.hold (one stretch or a list) the slots are longer and take their downbeat note as it is.
// song.octaves moves phrases that would leave the neck.
const within = (spans, ms) => [].concat(spans || []).find(s => ms >= s.fromMs && ms < s.toMs);
// Semitones the lead is moved by at ms, so that it stays on the neck.
export function shiftAt(song, ms, midi) {
  const o = (song.octaves || []).find(([from, to, , below]) => ms >= from && ms < to && (below == null || midi < below));
  return o ? o[2] * 12 : 0;
}
export function songChallenge(song, melody, tempoMap, { variant = 'simplified', backingUrl = null, startOffsetMs = 0 } = {}) {
  const lead = (melody.tracks || []).find(t => t.id === 'lead');
  if (!lead) throw new Error('melody.json 缺少 lead 單音主旋律');
  const runs = (song.runs || []).map(([fromMs, toMs]) => ({ fromMs, toMs }));
  const src = lead.notes.filter(n => n.timeMs >= song.fromMs && n.timeMs < song.toMs && (n.kind !== 'grace' || (within(runs, n.timeMs) && (variant === 'full' || within(song.hold, n.timeMs)))) && n.durationMs >= 50)
    .map(n => ({ ...n, midi: n.midi + shiftAt(song, n.timeMs, n.midi) }));
  const beats = tempoMap.beatsMs, at = beatIndex(beats, src[0].timeMs);
  const beatMs = (beats[at + 1] - beats[at]) * song.pulse;
  const kindOf = ms => (ms >= 700 ? 'long' : 'note');
  let notes;
  if (variant === 'full') {
    notes = src.map(n => ({ startMs: n.timeMs, endMs: n.timeMs + n.durationMs, midi: n.midi, kind: kindOf(n.durationMs), sources: [n.id] }));
  } else {
    const slots = [];
    for (const n of src) {
      const hold = within(song.hold, n.timeMs), held = !!hold;
      const s = { ...slotOf(tempoMap, n.timeMs, held ? hold.slotBeats : song.slotBeats), held }, last = slots[slots.length - 1];
      if (last && last.bar === s.bar && last.slot === s.slot && last.held === held) last.notes.push(n);
      else slots.push({ ...s, notes: [n] });
    }
    notes = [];
    for (const s of slots) {
      const weight = new Map();
      for (const n of s.notes) weight.set(n.midi, (weight.get(n.midi) || 0) + n.durationMs * (n === s.notes[0] && s.onGrid ? 1.5 : 1));
      const midi = s.held ? s.notes[0].midi : [...weight].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
      const last = s.notes[s.notes.length - 1], endMs = last.timeMs + last.durationMs, prev = notes[notes.length - 1];
      const ids = s.notes.map(n => n.id);
      if (prev && prev.midi === midi && prev.bar === s.bar && prev.pair === s.slot >> 1 && s.notes[0].timeMs - prev.endMs < beatMs / 2) { prev.endMs = endMs; prev.sources.push(...ids); }
      else notes.push({ startMs: s.notes[0].timeMs, endMs, midi, sources: ids, bar: s.bar, pair: s.slot >> 1 });
    }
    notes = notes.map(({ bar, pair, ...n }) => ({ ...n, kind: kindOf(n.endMs - n.startMs) }));
  }
  // Where the lead slurs, one note may ring a little into the next: one voice sings one at a time.
  notes.forEach((n, i) => { if (notes[i + 1]) n.endMs = Math.min(n.endMs, notes[i + 1].startMs); });
  return finish({
    id: `${song.id}-${variant}`, title: song.title, subtitle: `${song.composer}・${variant === 'full' ? '原譜' : '輕鬆'}`,
    kind: 'song', variant, bpm: 60000 / beatMs, beatMs, playFromMs: song.playFromMs, playToMs: song.playToMs,
    audio: backingUrl ? { type: 'backing', url: backingUrl, startOffsetMs } : { type: 'metronome', beats: Math.ceil(song.playToMs / beatMs) },
    beatsMs: beats, barsMs: tempoMap.barsMs, pulse: song.pulse, scale: song.scale, tonic: song.tonic, ...(song.keyChange ? { keyChange: song.keyChange } : {}),
    song: { songId: melody.songId, arrangementId: melody.arrangementId, track: 'lead' },
    notes,
  });
}

// Index of the last grid time at or before ms (2 ms slack for rounding).
function beatIndex(grid, ms) {
  let i = 0;
  while (i + 2 < grid.length && grid[i + 1] <= ms + 2) i++;
  return i;
}
function slotOf(tempoMap, ms, slotBeats) {
  const { barsMs, beatsMs } = tempoMap;
  const bar = beatIndex(barsMs, ms), beat = beatIndex(beatsMs, ms), first = beatIndex(beatsMs, barsMs[bar]);
  const pos = beat - first + Math.max(0, ms - beatsMs[beat]) / (beatsMs[beat + 1] - beatsMs[beat]);
  const slot = Math.floor(pos / slotBeats + 0.02);
  return { bar, slot, onGrid: Math.abs(pos - slot * slotBeats) < 0.03 };
}

// ── Queries ─────────────────────────────────────────────────────────────────
export function targetMidiAt(note, ms) {
  if (!note) return null;
  if (note.toMidi == null) return note.midi;
  const u = Math.max(0, Math.min(1, (ms - note.startMs) / (note.endMs - note.startMs)));
  return note.midi + (note.toMidi - note.midi) * u;
}

// The key in force at ms: { scale, tonic }. Most charts keep one key throughout.
export function keyAt(chart, ms) {
  const k = chart && ms != null && [].concat(chart.keyChange || []).filter(c => ms >= c.fromMs).pop();
  return k || { scale: chart && chart.scale, tonic: chart && chart.tonic };
}

// How many 精華 passages long a whole piece is (1 for everything else). What is
// counted up over a take is measured against this, so length alone wins no award
// and costs no points.
export const lengthOf = chart => (chart.whole ? Math.max(1, (chart.playToMs - chart.playFromMs) / 35000) : 1);

// Binary search: index of the last note starting at or before ms.
export function noteIndexAt(notes, ms) {
  let lo = 0, hi = notes.length - 1, ans = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (notes[mid].startMs <= ms) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
  return ans;
}

export function activeNote(chart, ms) {
  const i = noteIndexAt(chart.notes, ms), n = chart.notes[i];
  return n && ms < n.endMs ? n : null;
}

// The pitch the magnet should pull toward: the sounding note, or the next one
// if it starts within `leadMs` (so a slide into a note is helped too).
export function assistTarget(chart, ms, leadMs = 160) {
  const i = noteIndexAt(chart.notes, ms), cur = chart.notes[i], next = chart.notes[i + 1];
  if (next && next.startMs - ms <= leadMs) return targetMidiAt(next, next.startMs);
  if (cur && ms < cur.endMs + 80) return targetMidiAt(cur, ms);
  return null;
}

export function notesInWindow(chart, fromMs, toMs) {
  const out = [];
  for (const n of chart.notes) { if (n.endMs < fromMs) continue; if (n.startMs > toMs) break; out.push(n); }
  return out;
}
