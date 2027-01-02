// What TAMACO sings on the title screen, unaccompanied. The programme opens
// with the Ode to Joy, then goes through the best-known phrase of every song in
// the game; in Christmas week it sings carols instead. Now and then it goes
// sour on a note, freezes, and slides back into tune.
// Pure: song time in, voice out. All tunes written out here are public domain.
import { SONGS, hookChart } from './songs.js';

// Tune notation: a scale degree, then
//   ,  ^   an octave lower / higher
//   _  half a beat     .  a beat and a half     -  one beat more, each
//   ~  slurs into the next note
// A list entry is a phrase; a breath is taken after each.
const MAJOR = [0, 0, 2, 4, 5, 7, 9, 11];
function write({ id, bpm, tonic, phrases, mouths = [] }) {
  const beat = 60000 / bpm, notes = [];
  let at = 300; // a moment to breathe in
  phrases.forEach((text, p) => {
    const marks = text.trim().split(/\s+/);
    marks.forEach((mark, i) => {
      const [, deg, oct, half, dot, more, slur] = mark.match(/^([1-7])([,^]?)(_?)(\.?)(-*)(~?)$/);
      const beats = half ? 0.5 : (dot ? 1.5 : 1) + more.length;
      // settles into the last bar
      const len = beats * beat * (p === phrases.length - 1 && i >= marks.length - 3 ? 1.14 : 1);
      const gap = slur ? 0 : i === marks.length - 1 ? Math.min(300, len * 0.4) : Math.min(55, len * 0.22);
      notes.push({ startMs: at, endMs: at + len - gap, midi: tonic + MAJOR[deg] + (oct === '^' ? 12 : oct ? -12 : 0), beats, phrase: p, first: i === 0, slurred: i > 0 && marks[i - 1].endsWith('~'), mouth: mouths[p] ?? 0.72 });
      at += len;
    });
  });
  return finish({ id, notes, whole: true }, 4200);
}
// whole: a complete song, so it ends with a small bow. loopMs: when the next one starts.
function finish(tune, restMs) {
  const endMs = tune.notes[tune.notes.length - 1].endMs;
  return { ...tune, endMs, loopMs: endMs + restMs };
}

// Beethoven, Symphony No. 9. The last return comes in a beat early and holds
// over the bar line, as he wrote it; the middle is kept small so it can open up.
export const ODE = write({
  id: 'ode', bpm: 112, tonic: 67, mouths: [0.62, 0.7, 0.5, 0.92],
  phrases: ['3 3 4 5 5 4 3 2 1 1 2 3 3. 2_ 2-', '3 3 4 5 5 4 3 2 1 1 2 3 2. 1_ 1-', '2 2 3 1 2 3_~ 4_~ 3 1 2 3_~ 4_~ 3 2 1 2 5,', '3- 3 4 5 5 4 3 2 1 1 2 3 2. 1_ 1-'],
});
export const CAROLS = [
  write({ id: 'jingle-bells', bpm: 184, tonic: 67, // Pierpont, 1857: the chorus
    phrases: ['3 3 3- 3 3 3- 3 5 1. 2_ 3---', '4 4 4. 4_ 4 3 3 3_ 3_ 3 2 2 3 2- 5-', '3 3 3- 3 3 3- 3 5 1. 2_ 3---', '4 4 4. 4_ 4 3 3 3_ 3_ 5 5 4 2 1---'] }),
  write({ id: 'silent-night', bpm: 100, tonic: 62, mouths: [0.5, 0.58, 0.55, 0.55, 0.85, 0.5], // Gruber, 1818
    phrases: ['5. 6_ 5 3-- 5. 6_ 5 3--', '2^- 2^ 7-- 1^- 1^ 5--', '6- 6 1^. 7_ 6 5. 6_ 5 3--', '6- 6 1^. 7_ 6 5. 6_ 5 3--', '2^- 2^ 4^. 2^_ 7 1^-- 3^--', '1^ 5 3 5. 4_ 2 1-----'] }),
  write({ id: 'merry-christmas', bpm: 168, tonic: 69, // English traditional
    phrases: ['5, 1 1_ 2_ 1_ 7,_ 6, 6,', '6, 2 2_ 3_ 2_ 1_ 7, 5,', '5, 3 3_ 4_ 3_ 2_ 1 6,', '5,_ 5,_ 6, 2 7, 1-', '5, 1 1 1 7,-', '7, 1 7, 6, 5,-', '2 3 2 1 5 5,', '5,_ 5,_ 6, 2 7, 1-'] }),
];

// The week that runs up to Christmas and one day past it, by the player's own clock.
export const isChristmasWeek = date => date.getMonth() === 11 && date.getDate() >= 20 && date.getDate() <= 26;

// The phrase the song-select preview plays, as sung from the original level.
export function hookTune(id, chart, hook) {
  const k = hookChart(chart, hook), from = k.notes[0].startMs - 300;
  return finish({ id, whole: false, notes: k.notes.map((n, i) => {
    const prev = k.notes[i - 1], joined = prev && n.startMs - prev.endMs < 30, same = prev && prev.midi === n.midi, next = k.notes[i + 1];
    // Without a backing, a repeated note must be let go to be heard as two.
    const cut = next && next.midi === n.midi && next.startMs - n.endMs < 30 ? Math.min(45, (n.endMs - n.startMs) * 0.25) : 0;
    return { startMs: n.startMs - from, endMs: n.endMs - from - cut, midi: n.midi, first: i === 0, slurred: !!joined && !same, mouth: 0.72 };
  }) }, 2600);
}
// chartOf(song) → its original level, or null if it could not be read.
// The five birthday songs are one melody, so only the first is sung.
export function programme(date, chartOf) {
  if (isChristmasWeek(date)) return CAROLS;
  const songs = SONGS.filter((s, i) => s.composer !== '希爾姊妹' || SONGS.findIndex(k => k.composer === s.composer) === i);
  return [ODE, ...songs.map(s => { const c = chartOf(s); return c && hookTune(s.id, c, s.hook); }).filter(Boolean)];
}

// The third tune goes wrong, and every fourth after that.
export const slips = turn => turn % 4 === 2;
const SOUR = 620, FROZEN = 1000, SLIDE = 420, FOUND = 420;
// One longish note past the middle comes out flat. It stops dead, then starts
// again on the wrong pitch and slides up into the right one before going on.
export function withSlip(tune) {
  const { notes } = tune, aim = tune.endMs * 0.55;
  const inner = i => i > 1 && i < notes.length - 1, apart = notes.some((n, i) => inner(i) && !n.slurred);
  const fit = (n, i) => inner(i) && (!apart || !n.slurred); // a run without a gap may slip anywhere
  const long = Math.max(...notes.filter(fit).map(n => Math.min(450, n.endMs - n.startMs)));
  const at = notes.reduce((best, n, i) => (fit(n, i) && n.endMs - n.startMs >= long - 1 && (best < 0 || Math.abs(n.startMs - aim) < Math.abs(notes[best].startMs - aim)) ? i : best), -1);
  if (at < 0) return tune;
  const n = notes[at], back = n.startMs + SOUR + FROZEN, fixedEnd = back + SLIDE + FOUND;
  const delay = fixedEnd + 55 - Math.max(n.endMs, Math.min(notes[at + 1].startMs, n.endMs + 300));
  const later = notes.slice(at + 1).map(k => ({ ...k, startMs: k.startMs + delay, endMs: k.endMs + delay, slurred: k === notes[at + 1] ? false : k.slurred }));
  return { ...tune, endMs: tune.endMs + delay, loopMs: tune.loopMs + delay, slip: { atMs: n.startMs, frozenMs: n.startMs + SOUR, backMs: back },
    notes: [...notes.slice(0, at), { ...n, endMs: n.startMs + SOUR, sour: true }, { ...n, startMs: back, endMs: fixedEnd, slurred: false, first: false, mending: true }, ...later] };
}

// { voiced, midi, mouth, frozen } at ms into the tune.
export function humAt(tune, ms) {
  const { notes, slip } = tune, frozen = !!slip && ms >= slip.frozenMs && ms < slip.backMs;
  let i = -1;
  while (i + 1 < notes.length && notes[i + 1].startMs <= ms) i++;
  const n = notes[i], next = notes[i + 1];
  if (!n || ms >= n.endMs) return { voiced: false, frozen, midi: frozen ? n.midi - 1.6 : (next && next.startMs - ms < 40 ? next : n || next).midi, mouth: 0.5 };
  const t = ms - n.startMs, len = n.endMs - n.startMs, held = len >= 600, slur = Math.min(50, len * 0.4), scoop = Math.min(110, len * 0.4);
  let midi = n.midi;
  if (n.sour) midi -= 1.2 + 0.4 * Math.min(1, t / SOUR); // flat, and sagging
  else if (n.mending) midi -= 1.6 * (1 - Math.min(1, t / SLIDE)) ** 1.5;
  else {
    if (n.slurred && t < slur) midi += (notes[i - 1].midi - n.midi) * (1 - t / slur);
    else if (n.first && t < scoop) midi -= 1.2 * (1 - t / scoop); // scoops into each phrase
    if (held) midi += 0.28 * Math.min(1, Math.max(0, (t - 260) / 350)) * Math.sin((t - 260) / 1000 * 2 * Math.PI * 5.4); // vibrato only blooms on held notes
  }
  return { voiced: true, frozen: false, midi, mouth: n.mouth + (held ? 0.08 : 0) };
}
