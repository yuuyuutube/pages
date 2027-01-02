// Playable songs. Each entry points at a read-only Song Package and names the
// passage used as a level; the notes themselves always come from the package's
// melody.json at load time (see chart.js), nothing is copied or written back.
//
//   package     folder under songs/ (tools/publish-pages.py reads these lines)
//   fromMs/toMs lead notes with an onset inside this window become the level
//   playFromMs  where the backing starts (a run-up before the first note)
//   hook        [fromMs, toMs]: the best-known phrase, heard when the song is
//               chosen; run tools/build-previews.py after changing one
//   bis         [fromMs, toMs]: what the hall gets when it calls for more after the
//               whole piece: the hook and its answer, about 15 s (core/bis.js)
//   pulse       beats per felt pulse: the count-in and metronome use it
//   slotBeats   the easy version keeps at most one note per slot this long
//   hold        { fromMs, toMs, slotBeats }: a fast stretch where the easy version
//               only holds the note on each slot's downbeat
//   scale/tonic pitch classes for the guide lines
//   keyChange   { fromMs, tonic, scale }: the piece modulates here (or a list, in order)
//   octaves     [[fromMs, toMs, by, below?], …]: where the lead would leave the neck
//               it is played `by` octaves higher (1, 2) or lower (-1); whole phrases,
//               or with `below` only the notes under that pitch
//   runs        [[fromMs, toMs], …]: fast runs that the package files under grace
//               notes because they are so short; here they belong to the tune. The
//               easy version sings them only where it holds the downbeats (hold)
//   whole       the same piece from start to end (完整). Holds only what differs
//               from the passage (精華) above; the birthday songs are whole already
//   credit      shown in the song picker where the score's licence asks for it
//   ground      the colour under its picture (assets/og/og-<id>.png) when a
//               result is shared as that picture; see ui/card.js
//   og          its picture is also used for link previews: replays of it
//               are shared through a page <id>.html made by tools/publish-pages.py
import { turkishChallenge, songChallenge } from './chart.js';

export const SONGS = [
  { id: 'turkish', package: 'turkish-march/toy-machine-mix', title: '土耳其進行曲', composer: '莫札特', ground: '#0f7f80', hook: [6080, 12535], bis: [6000, 19400],
    build: turkishChallenge,
    // Everything, wind-up to last chime. Runs above the neck are an octave lower:
    // the wind-up and the unwinding lead into the theme, the last answer and the
    // wind-down stay low together.
    whole: { fromMs: 0, toMs: 82482, playFromMs: 0, playToMs: 86200, pulse: 1, slotBeats: 1, tonic: 9, scale: [9, 11, 0, 2, 4, 5, 7, 8], octaves: [[0, 4864, -1], [45405, 51891, -1], [69729, 82482, -1]],
      keyChange: [{ fromMs: 25945, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }, { fromMs: 32432, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 38918, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }, { fromMs: 45405, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 51891, tonic: 9, scale: [9, 11, 0, 2, 4, 5, 7, 8] }, { fromMs: 58378, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }] } },
  { id: 'sugar-plum', package: 'sugar-plum-fairy/fairy-circuit', title: '糖梅仙子之舞', composer: '柴可夫斯基', ground: '#a98bd6', hook: [49990, 54790], bis: [49990, 66150],
    fromMs: 49600, toMs: 78000, playFromMs: 46896.552, playToMs: 79400,
    pulse: 2, slotBeats: 1, tonic: 4, scale: [4, 6, 7, 9, 11, 0, 2, 3],
    whole: { fromMs: 0, toMs: 77253, playFromMs: 0, playToMs: 83800 } },
  { id: 'magic-flute', package: 'magic-flute/cembalo-core', title: '魔笛：夜后詠嘆調', composer: '莫札特', ground: '#1c48a8', hook: [82660, 89940], bis: [82660, 98600],
    fromMs: 65300, toMs: 106600, playFromMs: 62666.667, playToMs: 107600,
    pulse: 2, slotBeats: 1, tonic: 10, scale: [10, 0, 1, 3, 5, 6, 8, 9],
    whole: { fromMs: 0, toMs: 105345, playFromMs: 0, playToMs: 107700,
      keyChange: [{ fromMs: 10666, tonic: 3, scale: [3, 5, 6, 8, 10, 11, 2] }, { fromMs: 14666, tonic: 10, scale: [10, 0, 1, 3, 5, 6, 8, 9] }, { fromMs: 65333, tonic: 3, scale: [3, 5, 6, 8, 10, 11, 2] }, { fromMs: 70666, tonic: 10, scale: [10, 0, 1, 3, 5, 6, 8, 9] }] } },
  { id: 'bolero', package: 'bolero/calle', title: '波麗露', composer: '拉威爾', ground: '#a8432a', hook: [4995, 12615], bis: [4995, 22450],
    // Theme A complete; stops on the held G5, before the pickup into theme B.
    fromMs: 0, toMs: 41300, playFromMs: 0, playToMs: 41886,
    pulse: 1, slotBeats: 0.5, tonic: 0, scale: [0, 2, 4, 5, 7, 9, 11],
    // Theme B darkens from Mixolydian to Phrygian, theme A comes back bright,
    // the mambo lifts to E and the last dive falls home to C.
    whole: { fromMs: 0, toMs: 113100, playFromMs: 0, playToMs: 115500, runs: [[94392, 107720], [111059, 112720]],
      hold: [{ fromMs: 79308, toMs: 90736, slotBeats: 1 }],
      keyChange: [
        { fromMs: 41885.562, tonic: 0, scale: [0, 2, 4, 5, 7, 9, 10] }, { fromMs: 49464.792, tonic: 0, scale: [0, 1, 4, 5, 7, 8, 10] },
        { fromMs: 61886.325, tonic: 0, scale: [0, 2, 4, 5, 7, 8, 10] }, { fromMs: 72895.8, tonic: 0, scale: [0, 1, 3, 5, 7, 8, 10] },
        { fromMs: 79308.619, tonic: 0, scale: [0, 2, 4, 5, 7, 9, 11] }, { fromMs: 94392.928, tonic: 4, scale: [4, 6, 8, 9, 11, 0, 2] },
        { fromMs: 111059.6, tonic: 0, scale: [0, 1, 3, 5, 7, 8, 10] }] },
    credit: { text: '樂譜打譜 Nicolas Sceaux', url: 'https://github.com/nsceaux/Ravel_Bolero' } },
  { id: 'william-tell', package: 'william-tell/hardcore-hooves', title: '威廉泰爾序曲', composer: '羅西尼', ground: '#2b6e49', hook: [68790, 74290], bis: [68790, 84100],
    // Slow theme → build → gallop. The last two sixteenths are a pickup into
    // the next section, so the level ends on the E before them.
    fromMs: 48200, toMs: 79800, playFromMs: 45517.241, playToMs: 80500,
    pulse: 2, slotBeats: 1, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3],
    whole: { fromMs: 0, toMs: 108287, playFromMs: 0, playToMs: 110000 },
    credit: { text: '樂譜 Max Wilkinson・CC BY 3.0・有改編', url: 'https://creativecommons.org/licenses/by/3.0/' } },
  { id: 'carmen', package: 'carmen-prelude/toreador-anthem', title: '卡門：鬥牛士之歌', composer: '比才', ground: '#3f2438', hook: [41250, 48495], bis: [41250, 59950],
    // The first Toreador chorus, complete. The last chorus goes above the neck.
    fromMs: 41250, toMs: 71000, playFromMs: 37500, playToMs: 71400,
    pulse: 1, slotBeats: 1, tonic: 5, scale: [5, 7, 9, 10, 0, 2, 4],
    // The march's phrases and the second half of the last chorus go above the
    // neck: an octave lower, whole phrases. The three last notes are as written.
    whole: { fromMs: 0, toMs: 107590, playFromMs: 0, playToMs: 109800, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8], octaves: [[3750, 18750, -1], [30000, 37500, -1], [91875, 106875, -1]],
      keyChange: [{ fromMs: 18750, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 26250, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }, { fromMs: 37500, tonic: 5, scale: [5, 7, 9, 10, 0, 2, 4] }, { fromMs: 71250, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 1] }, { fromMs: 82500, tonic: 5, scale: [5, 7, 9, 10, 0, 2, 4] }] } },
  { id: 'hungarian', package: 'hungarian-dance-5/swing-csardas', title: '匈牙利舞曲第 5 號', composer: '布拉姆斯', ground: '#1e6f59', hook: [74250, 81172], bis: [74250, 88330],
    // The theme at half speed, then its fast reprise. Stops on the cadence,
    // before a pickup that goes above the neck. The last phrase reaches F#6, so
    // it is played an octave lower: the same pitches as its first statement
    // (bars 8-9 of the arrangement).
    fromMs: 74200, toMs: 94900, playFromMs: 70724.5, playToMs: 95400, octaves: [[91900, 94900, -1]],
    pulse: 1, slotBeats: 1, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5],
    // The first phrase lies below the neck, so it goes up; the high answers, the
    // repeat of the vivace and both cadenzas come down. Whole bars each time.
    whole: { fromMs: 0, toMs: 111018, playFromMs: 0, playToMs: 112900, octaves: [[3529, 10588, 1], [24705, 31764, -1], [42928, 46457, -1], [51751, 57046, -1], [59142, 60906, -1], [63003, 64767, -1], [66863, 68628, -1], [70724, 72489, -1], [91901, 95430, -1], [106594, 111018, -1]],
      keyChange: [{ fromMs: 46457, tonic: 6, scale: [6, 8, 10, 11, 1, 3, 5] }, { fromMs: 74254, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }] } },
  { id: 'mountain-king', package: 'hall-of-the-mountain-king/troll-run', title: '山魔王的宮殿', composer: '葛利格', ground: '#46535f', hook: [74115, 79500], bis: [74115, 90620],
    // The last chase, from the low theme to the final chord of the piece.
    fromMs: 68600, toMs: 100300, playFromMs: 65843, playToMs: 101000,
    pulse: 2, slotBeats: 1, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10],
    // The tiptoeing start is played by the basses: an octave higher.
    whole: { fromMs: 0, toMs: 98958, playFromMs: 0, playToMs: 101400, octaves: [[4285, 12402, 1], [19771, 26517, 1]],
      keyChange: [{ fromMs: 19771, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 32739, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10] }, { fromMs: 46532, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 57567, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10] }, { fromMs: 79636, tonic: 6, scale: [6, 8, 9, 11, 1, 2, 4, 5] }, { fromMs: 90670, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10] }] } },
  { id: 'swan-lake', package: 'swan-lake/swan-trance', title: '天鵝湖：情景', composer: '柴可夫斯基', ground: '#bfdcea', hook: [59125, 66890], bis: [59125, 73000],
    // The last full statement of the theme, up to its closing B.
    fromMs: 59100, toMs: 90400, playFromMs: 55652, playToMs: 91300,
    pulse: 1, slotBeats: 1, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10],
    whole: { fromMs: 0, toMs: 90400, playFromMs: 0, playToMs: 98600 } },
  { id: 'bumblebee', package: 'bumblebee/metal-stinger', title: '大黃蜂的飛行', composer: '林姆斯基-高沙可夫', ground: '#ff8143', hook: [56780, 62990], bis: [56780, 73670],
    // The theme's return and the whole climax, landing on the B that opens the
    // final dive. From the run into the climax on the lead goes up to G6, so it
    // is played an octave lower: bars 45-46 then repeat the pitches of 37-38.
    fromMs: 56780, toMs: 86700, playFromMs: 53684.232, playToMs: 87600, octaves: [[68240, 86700, -1]],
    pulse: 1, slotBeats: 1, tonic: 9, scale: [9, 11, 0, 2, 4, 5, 7, 8],
    keyChange: { fromMs: 78014, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10] },
    // The bass solo goes up two octaves, the climbs from the bottom one; the
    // screams on top come down one. Only notes under the neck move where a low
    // limit is given.
    whole: { fromMs: 0, toMs: 96098, playFromMs: 0, playToMs: 97900, octaves: [[3157, 4736, -1], [7894, 9473, 1], [22105, 34736, 2], [42631, 44210, 1], [44210, 47368, -1], [53684, 55247, 1], [68240, 86700, -1], [89580, 91026, 1], [92472, 93917, 1], [95363, 96809, 1, 55]],
      keyChange: [{ fromMs: 15789, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 0, 1] }, { fromMs: 37894, tonic: 9, scale: [9, 11, 0, 2, 4, 5, 7, 8] }, { fromMs: 62899, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 0, 1] }, { fromMs: 67485, tonic: 9, scale: [9, 11, 0, 2, 4, 5, 7, 8] }, { fromMs: 78014, tonic: 11, scale: [11, 1, 2, 4, 6, 7, 9, 10] }] } },
  { id: 'cancan', package: 'cancan/paris-switch', title: '天堂與地獄：康康舞曲', composer: '奧芬巴哈', ground: '#8a1838', hook: [11300, 18668], bis: [11300, 25600],
    // Both famous tunes, each complete. The last chorus goes above the neck.
    fromMs: 11300, toMs: 39900, playFromMs: 7695, playToMs: 40500,
    pulse: 1, slotBeats: 1, tonic: 7, scale: [7, 9, 11, 0, 2, 4, 6],
    // The flute's turn and everything from the piano build to the end lie above
    // the neck: an octave lower.
    whole: { fromMs: 0, toMs: 95138, playFromMs: 0, playToMs: 96900, octaves: [[54287, 61243, -1], [68200, 95138, -1]],
      keyChange: [{ fromMs: 68200, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }] } },
  { id: 'radetzky', package: 'radetzky/samba-carnival', title: '拉德茨基進行曲', composer: '老約翰・史特勞斯', ground: '#173a83', hook: [11075, 18440], bis: [11075, 27650],
    // The march before its trio, complete: A A B, the sigh, A again. The brass
    // reach G6 in the middle, so from the second A to the turn they are played
    // an octave lower, where the last A is written anyway. The two pickup notes
    // before the first A are left out, so that the count-in lands on the beat.
    fromMs: 3690, toMs: 40600, playFromMs: 0, playToMs: 41200, octaves: [[11070, 33200, -1]],
    pulse: 1, slotBeats: 1, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1],
    // As in the passage, the brass statement comes down; so do the fanfare, the
    // trumpet's turn in the trio and the last march, each from its pickup on.
    whole: { fromMs: 0, toMs: 98192, playFromMs: 0, playToMs: 99700, octaves: [[11076, 33230, -1], [40615, 44307, -1], [58846, 66461, -1], [77224, 98192, -1]],
      keyChange: [{ fromMs: 40615, tonic: 9, scale: [9, 11, 1, 2, 4, 6, 8] }, { fromMs: 73846, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3] }] } },
  { id: 'canon', package: 'canon/gospel-party', title: 'D 大調卡農', composer: '帕海貝爾', ground: '#6b3fa0', hook: [93820, 101432], bis: [86860, 102518],
    // The held breath, the violin's runs, the lift to E major and the theme's
    // return, to the last note of the piece.
    fromMs: 72720, toMs: 102518, playFromMs: 69090.84, playToMs: 103400,
    pulse: 1, slotBeats: 1, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1],
    keyChange: { fromMs: 86866, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3] },
    whole: { fromMs: 0, toMs: 100791, playFromMs: 0, playToMs: 103600,
      keyChange: [{ fromMs: 86866, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3] }] },
    credit: { text: '樂譜 Michael Fischer v. Mollard・CC BY 4.0・有改編', url: 'https://creativecommons.org/licenses/by/4.0/' } },
  { id: 'csardas', package: 'csardas/manouche-swing', title: '查爾達斯', composer: '蒙悌', ground: '#3d1b16', hook: [46510, 53367], bis: [46510, 60180],
    // The fast theme complete, with the whole band, then the slow melody in D
    // major up to its last D. The theme sings off the beat, so the easy version
    // keeps half-beat slots and holds one note a beat through the runs.
    fromMs: 46510, toMs: 74600, playFromMs: 42874, playToMs: 75300,
    pulse: 1, slotBeats: 0.5, hold: { fromMs: 49930, toMs: 58500, slotBeats: 1 }, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 1],
    keyChange: { fromMs: 60224, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1] },
    // Lento, the fast theme, the slow melody in D major, and the race to the end.
    whole: { fromMs: 0, toMs: 114000, playFromMs: 0, playToMs: 115900,
      runs: [[21055, 22873], [24691, 30146], [31964, 44691], [75462, 88795]],
      hold: [[21055, 22873], [24691, 30146], [31964, 44691], [49930, 58500], [75462, 88795], [91953, 93532], [95111, 99848], [104427, 105927], [107427, 111662]].map(([fromMs, toMs]) => ({ fromMs, toMs, slotBeats: 1 })).concat({ fromMs: 99848, toMs: 101427, slotBeats: 2 }),
      keyChange: [{ fromMs: 60224, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1] }, { fromMs: 75462.5, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 1] }, { fromMs: 88795.5, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1] }] } },
  { id: 'summer', package: 'summer/thunderstorm', title: '四季：夏 第三樂章', composer: '韋瓦第', ground: '#8f5a1c', hook: [77241, 82759], bis: [71720, 89000],
    // From the thunder to the last note of the piece: the chords, the eye of the
    // storm, the theme, the lightning runs, the sprint. The chords reach G6, so
    // those four bars are played an octave lower. In the easy version the theme
    // and the runs keep only their two strong beats: G | F | E flat | D.
    fromMs: 55172, toMs: 89000, playFromMs: 52413.8, playToMs: 90600, octaves: [[60689, 66206, -1]],
    pulse: 2, slotBeats: 1, hold: { fromMs: 71724, toMs: 89000, slotBeats: 2 }, tonic: 7, scale: [7, 9, 10, 0, 2, 3, 5, 6],
    // The open D of the low strings is under the neck and goes up; the chords
    // come down as in the passage. The easy version holds the descending line
    // G F E flat D and the strong beats of the lightning.
    whole: { fromMs: 0, toMs: 88287, playFromMs: 0, playToMs: 90700, octaves: [[0, 38620, 1, 55], [60689, 66206, -1]],
      hold: [{ fromMs: 0, toMs: 5517, slotBeats: 4 }, { fromMs: 5517, toMs: 11034, slotBeats: 2 }, { fromMs: 11034, toMs: 16551, slotBeats: 2 }, { fromMs: 27586, toMs: 33103, slotBeats: 2 }, { fromMs: 33103, toMs: 42758, slotBeats: 1 }, { fromMs: 49655, toMs: 55172, slotBeats: 2 }, { fromMs: 71724, toMs: 88287, slotBeats: 2 }],
      keyChange: [{ fromMs: 33103, tonic: 2, scale: [2, 4, 5, 7, 9, 10, 1] }, { fromMs: 38620, tonic: 7, scale: [7, 9, 10, 0, 2, 3, 5, 6] }] },
    credit: { text: '樂譜 Mutopia Project・CC BY-SA 3.0・有改編', url: 'https://creativecommons.org/licenses/by-sa/3.0/' } },
  // Happy Birthday, five ways. Whole songs: from the first sample of the
  // backing to the end of its last ring, with every lead note in between.
  { id: 'birthday-waltz', package: 'happy-birthday/make-a-wish', og: 'og-birthday-waltz.png', title: '生日快樂：華爾滋', composer: '希爾姊妹', ground: '#e8e4dc', hook: [5500, 11438], bis: [5500, 17450],
    fromMs: 0, toMs: 64500, playFromMs: 0, playToMs: 64800,
    pulse: 1, slotBeats: 1, tonic: 5, scale: [5, 7, 9, 10, 0, 2, 4] },
  { id: 'birthday-disco', package: 'happy-birthday/mirror-ball', og: 'og-birthday-disco.png', title: '生日快樂：迪斯可', composer: '希爾姊妹', ground: '#191a42', hook: [7755, 15698], bis: [7755, 22700],
    fromMs: 0, toMs: 64138, playFromMs: 0, playToMs: 64500,
    pulse: 1, slotBeats: 1, tonic: 3, scale: [3, 5, 7, 8, 10, 0, 2] },
  { id: 'birthday-techno', package: 'happy-birthday/candle-core', og: 'og-birthday-techno.png', title: '生日快樂：電音', composer: '希爾姊妹', ground: '#2a1463', hook: [27555, 33070], bis: [27555, 39000],
    // The eighth-note variation keeps the tune on its strong beats, so holding
    // those still sings Happy Birthday.
    fromMs: 0, toMs: 76744, playFromMs: 0, playToMs: 77800,
    pulse: 2, slotBeats: 1, hold: { fromMs: 39000, toMs: 48800, slotBeats: 2 }, tonic: 7, scale: [7, 9, 11, 0, 2, 4, 6] },
  { id: 'birthday-rock', package: 'happy-birthday/bando-blues', og: 'og-birthday-rock.png', title: '生日快樂：搖滾', composer: '希爾姊妹', ground: '#8f1d16', hook: [7140, 14464], bis: [7140, 22800],
    // A shuffle: the tune sings on the late swung eighths, so the easy version
    // keeps half-beat slots. Only the solo's bar of triplets is held to one a beat.
    fromMs: 0, toMs: 70477, playFromMs: 0, playToMs: 71900,
    pulse: 1, slotBeats: 0.5, hold: { fromMs: 38000, toMs: 39990, slotBeats: 1 }, tonic: 2, scale: [2, 4, 6, 7, 9, 11, 1] },
  { id: 'birthday-citypop', package: 'happy-birthday/bayside-wish', og: 'og-birthday-citypop.png', title: '生日快樂：City Pop', composer: '希爾姊妹', ground: '#0b5a68', hook: [8650, 17668], bis: [8650, 25300],
    // The tune leans on the sixteenth before each beat, so the easy version
    // keeps half-beat slots. D flat major; the ii–V two bars before the second
    // chorus already belongs to E major.
    fromMs: 0, toMs: 80769, playFromMs: 0, playToMs: 82200,
    pulse: 1, slotBeats: 0.5, tonic: 1, scale: [1, 3, 5, 6, 8, 10, 0],
    keyChange: { fromMs: 41538, tonic: 4, scale: [4, 6, 8, 9, 11, 1, 3] } },
];

export const LEVELS = [{ id: 'simplified', label: '輕鬆' }, { id: 'full', label: '原譜' }];

// 精華 is the passage each song began with, so its ids carry no word for it:
// records, saved takes and shared links from before 完整 still find their level.
export const LENGTHS = [{ id: 'part', label: '精華' }, { id: 'whole', label: '完整' }];
export const lengthsOf = song => (song.whole ? LENGTHS : LENGTHS.slice(0, 1));

export const challengeId = (songId, level, length = 'part') => `${songId}-${length === 'whole' ? 'whole-' : ''}${level}`;

// The song's own picture, 1200 × 630, no text; drawn by tools/og/.
export const songPicture = song => `assets/og/og-${song.id}.png`;

// The page a shared replay of this song opens: '' is the game's own page.
export const sharePage = songId => (SONGS.some(s => s.id === songId && s.og) ? `${songId}.html` : '');

// 'magic-flute-full' → { song, level, length }; anything else → null.
export function parseChallenge(id) {
  for (const song of SONGS) for (const length of lengthsOf(song)) for (const level of LEVELS) if (id === challengeId(song.id, level.id, length.id)) return { song, level, length };
  return null;
}

// The preview clip of a song: where it lives under assets/, and how long before
// the phrase the file begins (LEAD_MS in tools/build-previews.py).
export const PREVIEW_LEAD_MS = 100;
export const previewFile = song => `previews/${song.id}-${song.hook[0]}-${song.hook[1]}.m4a`;

// A level cut down to its hook: what the preview sings, and what its picture shows.
export function hookChart(chart, [fromMs, toMs]) {
  const notes = chart.notes.filter(n => n.startMs >= fromMs && n.startMs < toMs).map(n => ({ ...n, endMs: Math.min(n.endMs, toMs) }));
  const pitches = notes.map(n => n.midi);
  return { ...chart, notes, playFromMs: fromMs, playToMs: toMs, lowMidi: Math.min(...pitches), highMidi: Math.max(...pitches) };
}

// data: { melody, tempoMap, backingUrl, startOffsetMs }
export function buildSongChart(song, level, data, length = 'part') {
  const opts = { variant: level, backingUrl: data.backingUrl || null, startOffsetMs: data.startOffsetMs || 0 };
  if (length === 'whole') {
    const c = songChallenge({ ...song, ...song.whole, id: `${song.id}-whole` }, data.melody, data.tempoMap, opts);
    return { ...c, subtitle: `${song.composer}・完整・${level === 'full' ? '原譜' : '輕鬆'}`, whole: true };
  }
  return song.build ? song.build(data.melody, opts) : songChallenge(song, data.melody, data.tempoMap, opts);
}
