// Playable songs. Each entry points at a read-only Song Package and names the
// passage used as a level; the notes themselves always come from the package's
// melody.json at load time (see chart.js), nothing is copied or written back.
//
//   package     folder under songs/ (tools/publish-pages.py reads these lines)
//   fromMs/toMs lead notes with an onset inside this window become the level
//   playFromMs  where the backing starts (a run-up before the first note)
//   pulse       beats per felt pulse: the count-in and metronome use it
//   slotBeats   the easy version keeps at most one note per slot this long
//   scale/tonic pitch classes for the guide lines
//   credit      shown in the song picker where the score's licence asks for it
import { turkishChallenge, songChallenge } from './chart.js';

export const SONGS = [
  { id: 'turkish', package: 'turkish-march/toy-machine-mix', title: '土耳其進行曲', composer: '莫札特',
    build: turkishChallenge },
  { id: 'sugar-plum', package: 'sugar-plum-fairy/fairy-circuit', title: '糖梅仙子之舞', composer: '柴可夫斯基',
    fromMs: 49600, toMs: 78000, playFromMs: 46896.552, playToMs: 79400,
    pulse: 2, slotBeats: 1, tonic: 4, scale: [4, 6, 7, 9, 11, 0, 2, 3] },
  { id: 'magic-flute', package: 'magic-flute/cembalo-core', title: '魔笛：夜后', composer: '莫札特',
    fromMs: 65300, toMs: 106600, playFromMs: 62666.667, playToMs: 107600,
    pulse: 2, slotBeats: 1, tonic: 10, scale: [10, 0, 1, 3, 5, 6, 8, 9] },
  { id: 'bolero', package: 'bolero/calle', title: '波麗露', composer: '拉威爾',
    // Theme A complete; stops on the held G5, before the pickup into theme B.
    fromMs: 0, toMs: 41300, playFromMs: 0, playToMs: 41886,
    pulse: 1, slotBeats: 0.5, tonic: 0, scale: [0, 2, 4, 5, 7, 9, 11],
    credit: { text: '樂譜打譜 Nicolas Sceaux', url: 'https://github.com/nsceaux/Ravel_Bolero' } },
  { id: 'william-tell', package: 'william-tell/hardcore-hooves', title: '威廉泰爾', composer: '羅西尼',
    // Slow theme → build → gallop. The last two sixteenths are a pickup into
    // the next section, so the level ends on the E before them.
    fromMs: 48200, toMs: 79800, playFromMs: 45517.241, playToMs: 80500,
    pulse: 2, slotBeats: 1, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3],
    credit: { text: '樂譜 Max Wilkinson・CC BY 3.0・有改編', url: 'https://creativecommons.org/licenses/by/3.0/' } },
];

export const LEVELS = [{ id: 'simplified', label: '輕鬆' }, { id: 'full', label: '原譜' }];

export const challengeId = (songId, level) => `${songId}-${level}`;

// 'magic-flute-full' → { song, level }; anything else → null.
export function parseChallenge(id) {
  for (const song of SONGS) for (const level of LEVELS) if (id === challengeId(song.id, level.id)) return { song, level };
  return null;
}

// data: { melody, tempoMap, backingUrl, startOffsetMs }
export function buildSongChart(song, level, data) {
  const opts = { variant: level, backingUrl: data.backingUrl || null, startOffsetMs: data.startOffsetMs || 0 };
  return song.build ? song.build(data.melody, opts) : songChallenge(song, data.melody, data.tempoMap, opts);
}
