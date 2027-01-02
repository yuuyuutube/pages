// BRAVO! TAMACO 大聲樂家: the game. Wires adapters, engine, audio, character and art
// directions to one flow of scenes:
//
//   title → songs (⇄ settings) → [the first lesson, once] → play (curtain up, READY 3 2 1 START, then the piece)
//         → encore (the curtain call, then what next) ⇄ replay
//
// A link to a shared replay (?r=…) opens on the encore of that take instead.
// An automatic demonstration goes back to song select instead of the encore.
import { InputBus } from '../core/input.js';
import { PerformanceEngine } from '../core/engine.js';
import { MODEL_IDS, MODEL_INFO, MODEL_DEFAULTS } from '../core/models.js';
import { RANGES, midiToPosition } from '../core/pitch.js';
import { scaleChallenge, glideChallenge, longToneChallenge, freePlay, keyAt } from '../core/chart.js';
import { SONGS, LEVELS, challengeId, parseChallenge, buildSongChart, hookChart, previewFile, PREVIEW_LEAD_MS, songPicture } from '../core/songs.js';
import { JUDGE_PROFILES, SCORING_METHODS } from '../core/judge.js';
import { rejudge } from '../core/rejudge.js';
import { stateAt } from '../core/recorder.js';
import { countInFromMs, countTimes, countLabel, resumeChart } from '../core/flow.js';
import { Lesson, lessonChart } from '../core/lesson.js';
import { programme, slips, withSlip, humAt, CAROLS } from '../core/hum.js';
import { verdictOf, verdictFrom, highlightOf } from '../core/verdict.js';
import { bisAfter, repriseChart, clapTimes, shoutPlan } from '../core/bis.js';
import { Records } from '../core/records.js';
import { Career } from '../core/career.js';
import { Takes } from '../core/takes.js';
import { SliderSimulator, SLIDER_PRESETS } from '../core/slider-sim.js';
import { AudioRig } from '../audio/rig.js';
import { SoundGuard } from '../audio/guard.js';
import { VOICES } from '../audio/voices.js';
import { CharacterBody } from '../character/body.js';
import { MouseAdapter, KeyboardAdapter, TouchAdapter, mockPlayerState, MOCK_STYLES } from '../input/adapters.js';
import { clamp, lerp, ease, dressOf } from '../render/kit.js';
import { icon } from './icons.js';
import { h, blooms, trapTab } from './dom.js';
import { parseUrlOptions } from './url-options.js';
import { SongPicker } from './picker.js';
import { Settings } from './settings.js';
import { Encore } from './encore.js';
import { BisCall, walkOn, WALK_MS } from './bis.js';
import { cryCalls } from '../core/cheer.js';
import { Crowd } from './crowd.js';
import { Entrance } from './entrance.js';
import { Maw } from './maw.js';
import { Coach, coachText } from './coach.js';
import { ShareDialog } from './share.js';
import { drawCard, drawSongCard } from './card.js';
import { packTake, unpackTake, checkReplay } from '../share/format.js';
import { uploadReplay, fetchReplay, linkOf } from '../share/client.js';
import concert from '../render/themes/concert.js';
import toy from '../render/themes/toy.js';
import textbook from '../render/themes/textbook.js';
import arthouse from '../render/themes/arthouse.js';
import television from '../render/themes/television.js';
import { drawLogo, LOGO_RATIO } from '../render/logo.js';


const THEMES = [concert, toy, textbook, arthouse, television];
// Song Packages, relative to the page. In the repository this is the shared
// ../songs/ folder; a deployment may point the meta tag at its own copy.
const SONG_BASE = new URL((document.querySelector('meta[name="otama-song-base"]') || {}).content || '../songs/', document.baseURI);
const STORE = 'bravo-tamaco:settings:v1';
const $ = id => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// ── Settings ──────────────────────────────────────────────────────────────
const defaults = {
  theme: 'concert', model: 'magnetic', params: JSON.parse(JSON.stringify(MODEL_DEFAULTS)), voice: 'tama',
  challenge: 'turkish-simplified', judge: 'standard', slider: 'off', mouth: 0.6, vibrato: 0,
  levels: { master: 0.9, backing: 0.75, synth: 1, fx: 0.7 }, touch: 'auto', scheme: 'two-hand', hand: 'right', mock: 'maestro',
  taught: false, // has been through the first lesson, or skipped it
};
// URL options (?hand=left, ?mode=auto, ?touch=on) override saved settings for
// this visit only; save() keeps the stored value for keys a URL pinned until
// the player changes that setting in the panel.
const URLOPT = parseUrlOptions(location.search);
const AUTO = URLOPT.mode === 'auto';
const stored = load();
if (URLOPT.song) URLOPT.challenge = challengeId(URLOPT.song, URLOPT.level || 'simplified', SONGS.find(s => s.id === URLOPT.song).whole ? URLOPT.length : 'part');
const pinned = new Set(['hand', 'touch', 'challenge'].filter(k => URLOPT[k]));
let S = { ...stored, ...Object.fromEntries([...pinned].map(k => [k, URLOPT[k]])) };
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s) return { ...defaults, ...s, params: { ...defaults.params, ...(s.params || {}) }, levels: { ...defaults.levels, ...(s.levels || {}) } }; } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(defaults));
}
if (URLOPT.lesson) S.taught = false;
const save = () => {
  const out = { ...S };
  for (const k of pinned) out[k] = stored[k];
  try { localStorage.setItem(STORE, JSON.stringify(out)); } catch { /* private mode */ }
};
const unpin = k => pinned.delete(k);

// ── Song Packages (read-only) ─────────────────────────────────────────────
const songData = new Map(); // song id → { melody, tempoMap, backingUrl, startOffsetMs }
const getJson = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
async function loadSong(song) {
  const base = new URL(`${song.package}/`, SONG_BASE);
  const pkg = await getJson(new URL('song.json', base));
  const [melody, tempoMap] = await Promise.all(['melody', 'tempoMap'].map(k => getJson(new URL(pkg.arrangement[k], base))));
  const bt = pkg.audio.stems.backingTrack, file = (bt.alternates || []).find(a => a.codec === 'aac') || bt;
  songData.set(song.id, { melody, tempoMap, backingUrl: new URL(file.path, base).href, startOffsetMs: file.startOffsetMs || 0 });
}
let songError = null;
async function loadSongs() {
  const done = await Promise.allSettled(SONGS.map(loadSong));
  const bad = SONGS.filter((s, i) => done[i].status === 'rejected');
  if (bad.length) songError = `讀不到：${bad.map(s => s.title).join('、')}`;
}

const EXERCISES = [
  { id: 'free', label: '自由演奏', note: '沒有伴奏與譜面', build: freePlay },
  { id: 'scale', label: '音階練習', note: 'A 小調上下行', build: scaleChallenge },
  { id: 'glide', label: '快速滑音挑戰', note: '五度到兩個八度', build: glideChallenge },
  { id: 'long', label: '長音穩定度挑戰', note: '保持、不晃', build: longToneChallenge },
];
const available = id => { const p = parseChallenge(id); return p ? songData.has(p.song.id) : EXERCISES.some(e => e.id === id); };
function buildChart(id) {
  const p = parseChallenge(id), x = EXERCISES.find(e => e.id === id) || EXERCISES[0];
  const c = p && songData.has(p.song.id) ? buildSongChart(p.song, p.level.id, songData.get(p.song.id), p.length.id) : x.build();
  c.challenge = p ? id : x.id; // what records and saved takes are filed under
  return c;
}

// ── Core objects ──────────────────────────────────────────────────────────
const canvas = $('stage'), ctx = canvas.getContext('2d');
const rig = new AudioRig(), bus = new InputBus(), body = new CharacterBody();
const engine = new PerformanceEngine({ timeOf: perf => timeOf(perf) });
const sim = new SliderSimulator(), maw = new Maw($('maw')), coach = new Coach($('coach'));
let storage = null; try { storage = window.localStorage; } catch { /* blocked: records last for this visit */ }
const records = new Records(storage), career = new Career(storage, records.map), takes = new Takes();
if (!URLOPT.lesson && records.any) S.taught = true; // has played before the lesson existed
let theme = THEMES.find(t => t.id === S.theme) || THEMES[0];
let scene = 'title', chart = buildChart('free'), freeStart = performance.now();
let lesson = null; // { core, after, at }: the first lesson, while it is on
let last = null; // the take on stage: { log, chart, result, verdict, clip, tonic, isNew, rank, saved, link }; guest and watched for a shared one
let bis = null; // the encore being sung: { kind, id, back: the take it was earned with }; counts only in the play scene
let walk = null; // when TAMACO started to walk back on for it
let guest = null; // the shared take this visit opened with, until the player starts playing
let held = null; // an interrupted whole piece: { stoppedMs }, until the player goes on
let lead = null; // what the count-in leads to: the chart, or the bar an interrupted piece goes on from
let replay = null, demo = null, preview = null, running = false, live = null, snap = null, lastFrame = performance.now();
let W = 0, H = 0, L = null;

function timeOf(perf) {
  if (lesson) return lesson.core.ms;
  if (rig.clock && rig.clock.running) return rig.clock.soundMs(perf);
  if (scene === 'play' && chart.kind === 'free') return perf - freeStart;
  return null;
}

// The voice is the player's during a piece, and again once the curtain call is over.
const playable = () => (scene === 'play' && !entrance.on) || (scene === 'encore' && encore.done);
bus.use(ev => sim.push(ev));
bus.on(ev => { if (preview) return; if (ev.kind !== 'voice' || !ev.value || playable()) engine.handle(ev); });
setInterval(() => { for (const ev of sim.pump(performance.now())) bus.inject(ev); }, 2);
// A saved narrow neck may not reach every note of the current song; play that
// song on the default neck instead of clipping it (the setting itself stays).
function modelParams() {
  const p = S.params[S.model], r = RANGES[p.range] || RANGES['g3-d6'];
  const fits = chart.kind !== 'song' || (chart.lowMidi >= r.lowMidi && chart.highMidi <= r.highMidi);
  return fits ? p : { ...p, range: 'g3-d6' };
}
function applyModel() {
  engine.setModel(S.model, modelParams());
  updateTouchHints();
}
function applySlider() {
  const p = SLIDER_PRESETS[S.slider] || SLIDER_PRESETS.off;
  sim.configure(p);
}
function applyAudio() {
  if (!rig.ctx) return;
  rig.synth.setPreset(S.voice);
  rig.synth.setVibrato(S.vibrato, 5.6);
  rig.setLevels({ ...S.levels, reverb: theme.reverb });
  rig.synth.setMouth(engine.state.mouth);
}
function applyTheme() {
  theme = THEMES.find(t => t.id === (guest ? guest.log.meta.theme : S.theme)) || THEMES[0];
  const u = theme.ui, r = document.documentElement.style;
  for (const [k, v] of Object.entries({ bg: u.bg, ink: u.ink, dim: u.dim, accent: u.accent, panel: u.panel, line: u.line, font: u.font, cry: theme.curtain.cry, night: theme.curtain.night })) r.setProperty(`--${k}`, v);
  document.querySelector('meta[name=theme-color]').content = u.bg;
  theme.state = null;
  resize();
  if (rig.ctx) rig.setLevels({ reverb: theme.reverb });
}

// ── Settings ──────────────────────────────────────────────────────────────
const APPLY = {
  theme: applyTheme, model: applyModel, voice: applyAudio, vibrato: applyAudio, levels: applyAudio, slider: applySlider,
  hand: applyTouch, touch: applyTouch, scheme: updateTouchHints, judge: () => engine.setProfile(S.judge),
  mouth: () => bus.emit({ kind: 'mouth', value: S.mouth, source: 'ui' }),
};
function setSetting(k, v) { S[k] = v; unpin(k); save(); if (APPLY[k]) APPLY[k](); }
const settings = new Settings($('panel'), {
  get S() { return S; }, themes: THEMES, set: setSetting, audition, chart: () => chart, teach: () => teach(() => toSongs()),
  param: (k, v) => { S.params[S.model][k] = v; save(); applyModel(); },
  resetParams: d => { S.params[S.model] = { ...d }; save(); applyModel(); },
});

// ── Adapters ──────────────────────────────────────────────────────────────
new MouseAdapter(canvas, { getAxis: () => L.axis, getMouth: () => engine.state.mouth }).start(bus);
new KeyboardAdapter({ getPosition: () => engine.state.position, getMouth: () => engine.state.mouth, onCommand: command, isBlocked: () => scene !== 'play' || waking() }).start(bus);
new TouchAdapter({ ribbon: $('ribbon'), pad: $('pad'), getScheme: () => S.scheme, getMouth: () => S.mouth }).start(bus);
bus.emit({ kind: 'mouth', value: S.mouth, source: 'ui' });

// Shortcuts while playing.
function command(e) {
  if (e.repeat || maw.busy) return false;
  const k = e.key.toLowerCase();
  if (k === 'r' && lesson) { teach(lesson.after); return true; }
  if (k === 'r') { start({ mock: demo && S.mock }); return true; }
  if (k === 'escape') { leavePlay(); return true; }
  if (/^[1-5]$/.test(k)) { setSetting('theme', THEMES[Number(k) - 1].id); return true; }
  if (k === 'm') { setSetting('model', MODEL_IDS[(MODEL_IDS.indexOf(S.model) + 1) % 3]); toast(MODEL_INFO[S.model].label); return true; }
  return false;
}
window.addEventListener('keydown', e => {
  if (waking()) { trapTab($('wake'), e); return; }
  if (e.repeat || maw.busy || e.ctrlKey || e.metaKey || e.altKey) return;
  if (share.isOpen) { if (e.key === 'Escape') { e.preventDefault(); share.close(); } else trapTab($('share'), e); return; }
  if (!$('details').hidden) { if (e.key === 'Escape') { e.preventDefault(); hideDetails(); } else trapTab($('details'), e); return; }
  if (entrance.on && ['Enter', ' '].includes(e.key)) { e.preventDefault(); entrance.skip(performance.now()); return; }
  if (scene === 'encore' && !encore.done) { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); encore.skip(performance.now()); } return; }
  if (scene === 'encore') { const k = e.key.toLowerCase(); if (k === 'escape') toSongs(); else if (!last) return; else if (k === 'r') again(); else if (k === 'p') startReplay(last, 'encore'); }
  if (scene === 'replay' && e.key === 'Escape') { e.preventDefault(); endReplay(); }
});

// ── Scenes ────────────────────────────────────────────────────────────────
let camera = null; // { from, t0 } while the stage glides between layouts
function setScene(next, { glide = false } = {}) {
  camera = glide && !reduced.matches ? { from: L, t0: performance.now() } : null;
  scene = next;
  document.body.dataset.scene = next;
  $('title').hidden = next !== 'title';
  $('hud').hidden = next !== 'play' && next !== 'replay';
  $('restartBtn').hidden = next !== 'play' || !!lesson;
  $('endBtn').hidden = !(next === 'play' && (chart.kind === 'free' || lesson));
  $('endBtn').textContent = lesson ? '跳過' : '結束';
  $('count').textContent = '';
  if (next !== 'songs') { picker.close(); settings.close(); }
  if (next !== 'encore') { $('encore').hidden = true; encore.stop(); hall.end(); body.setOutcome(null); }
  hideDetails(); share.close();
  live = null;
  applyTouch();
}
const wipe = swap => maw.wipe(() => theme.cast, swap);

async function unlock() { await rig.unlock(); }
rig.onBuild = () => { if (preview && preview.timer) stopPreview(); stopHum(); engine.setInstrument(rig.synth); applyAudio(); };

// ── One tap opens the sound: on arrival, and after coming back ────────────
// Coming back, the tap itself swaps the AudioContext (SoundGuard runs before the
// button). On arrival there is none yet, and the tap makes the first one.
const waking = () => !$('wake').hidden;
let wakeMock = null, wakeTeach = null, wakeFrom = null;
const guard = new SoundGuard(rig, { busy: () => running || !!replay || !!lesson, onAsk: askForSound });
function askForSound() {
  if (waking()) return;
  stopPreview(); stopHum();
  wakeMock = demo && S.mock; wakeTeach = lesson && lesson.after;
  if (scene === 'play') { if (!hold()) halt(); } // a whole piece goes on after the tap, a passage starts over
  else if (scene === 'replay') endReplay();
  else if (scene === 'encore') encore.skip(performance.now(), true);
  showWake();
}
function showWake() {
  wakeFrom = document.activeElement;
  $('wake').setAttribute('aria-label', held ? '繼續演奏' : '開聲音');
  $('wake').firstElementChild.innerHTML = held ? `<span>${icon('play')}繼續</span>` : `<span>${icon('sound')}開聲音</span>`;
  $('wake').hidden = false;
  $('wake').firstElementChild.focus({ preventScroll: true });
}
// Keep an interrupted whole piece, to go on from a few seconds earlier.
function hold() {
  if (held) { seqNo++; return true; }
  if (!chart.whole || demo || !running) return false;
  const stoppedMs = engine.pause();
  seqNo++; running = false; held = { stoppedMs };
  rig.stopSong();
  return true;
}
$('wake').firstElementChild.onclick = async e => {
  if (!rig.ctx) { try { await unlock(); } catch (e) { $('wake').hidden = true; toast(e.message); return; } }
  const ok = await guard.opened();
  if (!ok || !waking() || document.hidden) return; // still shut: the next tap tries another context
  while (maw.busy) await new Promise(r => setTimeout(r, 50));
  $('wake').hidden = true;
  if (wakeFrom && wakeFrom.isConnected && wakeFrom !== document.body) wakeFrom.focus({ preventScroll: true });
  else if (scene === 'songs') picker.focusCurrent();
  else if (scene === 'title' && !e.detail) $('title').focus({ preventScroll: true }); // opened by keyboard
  if (held) goOn();
  else if (scene === 'play' && wakeTeach) teach(wakeTeach);
  else if (scene === 'play' && !running) start({ mock: wakeMock });
  else if (scene === 'replay' && !replay) toSongs();
  else if (scene === 'title') startHum(); // here the song itself is the proof
  else hello(); // hearing this glide means the sound is really open
};
// Song select may finish opening underneath and take the focus; take it back.
document.addEventListener('focusin', e => { if (waking() && !$('wake').contains(e.target)) { wakeFrom = e.target; $('wake').firstElementChild.focus({ preventScroll: true }); } });
guard.listen();

let seqNo = 0; // a newer start / exit cancels one still loading
// End whatever is sounding, without showing a result.
function halt() {
  seqNo++; hideToast(); stopPreview(); stopHum(); entrance.stop();
  if (demo) { bus.emit({ kind: 'voice', value: false, holder: 'mock', source: 'mock' }); demo = null; }
  engine.releaseAll();
  const out = running ? engine.end({ endedAt: new Date().toISOString() }) : null;
  running = false; held = lead = lesson = null; coach.hide(); $('pad').classList.remove('cue');
  if (replay) { clearInterval(replay.timer); rig.synth.voiceOff(); rig.synth.setPreset(S.voice); rig.synth.setVibrato(S.vibrato, 5.6); replay = null; }
  encore.quiet();
  rig.stopSong();
  return out;
}

async function toSongs(tab = 'songs') {
  if (maw.busy) return;
  halt();
  await songReady;
  await takes.ready;
  await wipe(() => { dropGuest(); chart = buildChart(S.challenge); applyModel(); setScene('songs'); picker.open(S.challenge, tab); });
  if (songError) toast(songError);
}
function toTitle() { if (maw.busy) return; halt(); nextTune(); wipe(() => { setScene('title'); $('title').focus(); }).then(startHum); }

const entrance = new Entrance($('bill'), {
  onName: () => { rig.applause(2, 2.2); body.setOutcome('fine'); body.squash.kick(3); },
  onEnd: () => { if (!entrance.named) rig.hushApplause(); body.setOutcome(null); applyTouch(); },
});
$('stage').addEventListener('pointerdown', () => entrance.skip(performance.now()));

// next: the encore to sing; starting over keeps the one that was being sung.
const READY_MS = 1100;
async function start({ mock = null, wiped = true, next = scene === 'play' ? bis : null } = {}) {
  if (maw.busy) return;
  if (!mock && !next && !S.taught) { teach(() => start({ wiped: false })); return; }
  const comesBack = next && scene !== 'play' && !reduced.matches;
  halt();
  const seq = seqNo;
  try { await unlock(); } catch (e) { toast(e.message); return; }
  await songReady;
  if (seq !== seqNo) return;
  // From song select, and after the lesson, the performer is announced; singing again only lifts the curtain.
  const announced = !wiped || scene === 'songs' || scene === 'title' || !!guest;
  let entered = null;
  const enter = () => {
    const curtain = !comesBack && (scene !== 'play' || !wiped) && !reduced.matches;
    dropGuest();
    bis = next; walk = comesBack ? performance.now() + 350 : null; // waits in the wings while the scene opens
    chart = buildChart(bis ? bis.id : S.challenge);
    if (bis && bis.kind === 'reprise') { chart = repriseChart(chart, parseChallenge(bis.id).song.bis); rig.applauseBuffer(5, 6); }
    if (bis) { hall.begin(); rig.warmShouts(shoutPlan(chart)); }
    demo = mock ? { style: MOCK_STYLES[mock], voiced: false } : null;
    engine.setChart(chart, S.judge); applyModel();
    if (chart.bis) engine.judge = null; // a present, not a test
    if (curtain) entered = entrance.play(announced, performance.now());
    setScene('play');
    if (entrance.on) entrance.place(...scoreCentre()); // where READY will stand
    if (curtain && announced) rig.drumroll(1.72); // up to the name
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  };
  if (scene === 'play' && wiped) enter(); else await wipe(enter);
  let t0 = walk ? walk + WALK_MS : performance.now(); // READY is on screen from here
  if (entered) entered.then(() => { t0 = performance.now(); }); // or from the end of the announcement
  if (chart.audio.type === 'backing') {
    try { await rig.load(chart.audio.url); }
    catch { toast('伴奏讀不到，改用節拍器'); chart.audio = { type: 'metronome', beats: Math.ceil(chart.playToMs / chart.beatMs) }; }
  }
  await entered;
  if (chart.kind !== 'free') await new Promise(r => setTimeout(r, Math.max(0, READY_MS - (performance.now() - t0))));
  if (seq !== seqNo || scene !== 'play') return;
  if (chart.kind === 'free') freeStart = performance.now();
  else countIn(chart);
  engine.begin({
    chart: chart.id, title: chart.title, model: S.model, params: modelParams(), voice: S.voice, theme: theme.id,
    judge: S.judge, vibrato: S.vibrato, slider: S.slider, input: mock ? `mock:${mock}` : 'human', song: chart.song || null, userAgent: navigator.userAgent,
  });
  running = true;
}

// The first lesson (core/lesson.js), on the player's own stage and with their own
// hand and way of playing; after() is where it leads.
async function teach(after) {
  if (maw.busy) return;
  halt();
  const seq = seqNo;
  try { await unlock(); } catch (e) { toast(e.message); return; }
  await songReady;
  if (seq !== seqNo) return;
  const next = buildChart(S.challenge).audio;
  if (next.type === 'backing') rig.load(next.url).catch(() => {}); // meanwhile; start() tells if it fails
  await wipe(() => {
    dropGuest();
    chart = lessonChart(); demo = bis = walk = null;
    lesson = { after, at: null, core: new Lesson(chart, { onPhrase: lessonBeats }) };
    engine.setChart(chart, S.judge); applyModel(); engine.trail = []; setScene('play');
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  });
}
function lessonBeats() {
  engine.trail = [];
  const t = rig.ctx.currentTime, first = (chart.notes[chart.waits].startMs - chart.phraseFromMs) / chart.beatMs;
  for (let b = 0; b < first + 4; b++) rig.click(t + 0.02 + b * chart.beatMs / 1000, b === first, rig.fxGain);
}
function endLesson() { const { after } = lesson; setSetting('taught', true); halt(); after(); }

// Start the music so that four counts lead to the first note of `to`.
function countIn(to) {
  lead = to;
  const zero = rig.startSong({ fromMs: countInFromMs(to), audioFromMs: to.playFromMs, toMs: chart.playToMs, audio: chart.audio, beatMs: chart.beatMs });
  if (chart.audio.type === 'backing') rig.countIn(countTimes(to), zero);
  if (chart.bis) rig.clapAlong(clapTimes(to), zero);
  if (bis) { const plan = shoutPlan(chart).filter(c => c.ms >= to.playFromMs); rig.shoutAlong(plan, zero); hall.follow(plan); }
}
// On with an interrupted piece, from a bar line a few seconds before it stopped.
async function goOn() {
  const to = resumeChart(chart, held.stoppedMs);
  if (!to) { start(); return; }
  const seq = seqNo;
  lead = to;
  if (chart.audio.type === 'backing') { try { await rig.load(chart.audio.url); } catch { toast('伴奏讀不到'); } }
  if (seq !== seqNo || !held) return;
  held = null;
  engine.resume(to.notes[0].startMs);
  countIn(to);
  running = true;
}

// The piece reached its end (or free play was ended by the player).
function finish() {
  const wasDemo = !!demo, played = chart, out = halt();
  if (wasDemo || !out || !out.log.frames.t.length) { toSongs(); return; }
  if (bis && bis.kind === 'reprise') { endReprise(); return; }
  const verdict = verdictOf(out.result, out.log, played, career.recent);
  const isNew = out.result ? records.submit(played.challenge, verdict) : false;
  const rank = out.result ? career.add(verdict) : null; // free play has no flowers
  last = { log: out.log, chart: played, result: out.result, verdict, clip: highlightOf(out.log, out.result ? verdict.flowers : 1), tonic: keyAt(played, played.playToMs).tonic, isNew, rank, saved: false, bis };
  showEncore(false);
}
// After the reprise: back to the result it was earned with, which keeps its
// score, its replay and its record. It gets the stamp and all those flowers.
function endReprise() {
  const take = last = bis.back, now = performance.now();
  for (let i = 0; i < 5; i++) hall.flights.push(now + i * 110); // the last armful
  if (hall.flights.length >= (take.pile || 0)) take.pile = hall.flights.length;
  take.bis = { kind: 'reprise' };
  chart = take.chart; applyModel();
  showEncore(false, hall.flights);
}
// Leaving an encore half-way leads back to the result too.
function quit() {
  if (scene !== 'play' || !bis) { toSongs(); return; }
  if (maw.busy) return;
  const take = bis.back;
  halt();
  wipe(() => { last = take; chart = take.chart; applyModel(); showEncore(true); });
}
function leavePlay() { if (scene === 'play' && chart.kind === 'free' && running) finish(); else quit(); }

// ── Encore ────────────────────────────────────────────────────────────────
const encore = new Encore({
  rig,
  onBloom: (i, silent) => { const b = $('encore').querySelectorAll('.blooms i')[i]; if (b) b.classList.add('on'); if (!silent) body.squash.kick(1.4); },
  onBreath: () => $('encore').classList.add('waiting'),
  onAward: silent => { $('encore').classList.add('called'); body.setOutcome(last.verdict.flowers >= 4 ? 'bravo' : 'fine'); if (silent) body.outcomeT = 9; else if (last.bis) setTimeout(() => rig.thud(2), 1250); }, // the stamp
  onDone: silent => { $('encore').classList.add('done'); $('encore').querySelector('.go').focus({ preventScroll: true }); const next = bisAfter(last); if (next) hall.offer($('encore'), next, { again: silent, afterMs: encore.crowd.cheer.lone ? 900 : encore.cheerAt + encore.crowd.cheer.sec * 1000 - performance.now() - 300 }); },
});
const hall = new BisCall({ rig, body, onPress: next => start({ next: { ...next, back: last } }) });
function showEncore(instant, flights = null) {
  const { verdict: v, chart: c } = last, box = $('encore');
  hall.end();
  setScene('encore', { glide: !instant });
  box.className = flights ? 'encore late' : 'encore'; box.hidden = false;
  const act = (name, ic, label, fn) => h('button', { class: 'round', 'data-act': name, html: `${icon(ic)}<small>${label}</small>`, onclick: fn });
  const shareBtn = act('share', 'share', '分享', openShare), replayBtn = act('replay', 'ear', '重播', () => startReplay(last, 'encore'));
  const go = (name, label, fn) => h('button', { class: 'go', 'data-act': name, onclick: fn }, label);
  const songsBtn = act('songs', 'songs', '選歌', () => toSongs());
  // Somebody else's take: watch it first, then it is your turn.
  const acts = last.guest
    ? last.watched ? [replayBtn, go('again', '換我玩', again), shareBtn, songsBtn] : [act('again', 'play', '換我玩', again), go('replay', '看重播', () => startReplay(last, 'encore')), shareBtn, songsBtn]
    : [
      act('again', 'restart', '重來', again), replayBtn, go('songs', '再玩一首', () => toSongs()), shareBtn, h('i', { class: 'row' }),
      act('save', last.saved ? 'check' : 'save', last.saved ? '已收藏' : '收藏<wbr>這次演奏', saveTake),
      act('details', 'chart', '細節', () => showDetails())];
  box.replaceChildren(
    h('div', { class: 'cap', 'aria-live': 'polite' },
      h('p', { class: 'piece' }, pieceName(c)),
      h('h2', {}, v.award),
      h('p', { class: 'remark' }, v.remark),
      v.points == null ? null : h('div', { class: 'tally' }, h('span', { html: blooms(0) }), h('b', {}, String(v.points)), last.isNew ? h('em', {}, '新紀錄') : null),
      last.rank ? rankLine(last.rank) : null,
      last.bis ? h('b', { class: 'seal' }, '安可') : null),
    h('div', { class: 'acts' }, acts));
  if (last.saved) box.querySelector('[data-act="save"]').disabled = true;
  encore.start(last, performance.now(), { instant: instant || reduced.matches, flights, crowd: new Crowd(flights ? 5 : v.flowers) });
  if (flights) { encore.cheerAt = performance.now() + 250; rig.applause(5, 6); rig.callOut(cryCalls(encore.crowd.cheer).map(c => ({ ...c, at: c.at + 0.25 }))); body.setOutcome('bravo'); setTimeout(() => { if (scene === 'encore') rig.thud(2); }, 1950); }
}
$('stage').addEventListener('pointerdown', () => { if (scene === 'encore' && !encore.done && performance.now() - encore.t0 > 350) encore.skip(performance.now()); });

// The career rank under the result; a take that raised it says so.
const rankLine = r => h('p', { class: `rank${r.up ? ' up' : ''}` }, r.up ? '晉升　' : null, h('b', {}, r.name), r.up || !r.next ? null : `　再 ${r.toNext} 朵花升${r.next}`);
const pieceName = c => { const p = parseChallenge(c.challenge); return p ? `${p.song.title}　${p.length.id === 'whole' ? `${p.length.label}・` : ''}${p.level.label}` : c.title; };
function again() {
  const id = last.chart.challenge;
  if (last.guest) pickChallenge(id);
  start(last.bis && id !== S.challenge ? { next: { kind: 'whole', id, back: last } } : {}); // a whole piece that came as an encore
}

// ── Sharing ───────────────────────────────────────────────────────────────
const share = new ShareDialog($('share'));
async function openShare() {
  const take = last, piece = pieceName(take.chart), font = theme.ui.font, blob = await drawCard({ theme, take, piece, layout: (w, h2) => soloLayout(theme.layout(w, h2), w, h2, { size: 0.72, floor: 0.9 }) });
  if (scene !== 'encore' || last !== take || share.isOpen) return;
  const p = parseChallenge(take.chart.challenge), song = p ? p.song.id : take.chart.challenge;
  const name = `bravo-tamaco-${song}${take.verdict.points == null ? '' : `-${take.verdict.points}`}`;
  const pictures = [{ id: 'stage', label: '舞台', name: `${name}.png`, blob }];
  // Exercises have no picture of their own; somebody else's take is passed on as a link only.
  if (p && !take.guest) pictures.push({ id: 'song', label: '歌曲插畫', name: `${name}-song.png`, thumb: songPicture(p.song), blob: () => drawSongCard({ picture: songPicture(p.song), ground: p.song.ground, font, take, piece }) });
  share.open({ take, pictures, own: !take.guest, upload: async () => uploadReplay(packTake(take, song)) });
}

// A link somebody sent: their result first, with the replay one tap away.
async function openGuest(id) {
  notice('重播準備中');
  const incoming = fetchReplay(id); incoming.catch(() => {});
  try {
    await songReady;
    const d = checkReplay(await incoming), now = available(d.chart.id) ? buildChart(d.chart.id) : null;
    if (!now) throw new Error('沒有這首歌');
    const { log, chart: played } = unpackTake(d, now), verdict = verdictFrom(d.verdict);
    const result = played.notes.length ? rejudge(log, played, log.meta.judge) : null;
    last = guest = { guest: true, watched: false, link: linkOf(id), log, chart: played, result, verdict, clip: highlightOf(log, result ? verdict.flowers : 1), tonic: keyAt(played, played.playToMs).tonic };
    chart = played;
    applyTheme(); showEncore(true);
  } catch (e) {
    console.warn(e);
    // Not there any more, and not reachable right now, are different things to tell.
    const offline = e.status ? e.status !== 404 : e.name === 'TypeError' || e.name === 'AbortError';
    notice(offline ? '連不上網路' : '找不到這個重播', offline ? () => location.reload() : null, true);
  }
}
function notice(text, retry = null, choose = false) {
  setScene('encore');
  const box = $('encore'); box.className = 'encore called done'; box.hidden = false;
  box.replaceChildren(h('div', { class: 'cap', role: 'status' }, choose ? h('h2', {}, text) : h('p', { class: 'piece' }, text)),
    choose ? h('div', { class: 'acts' }, retry && h('button', { class: 'round', html: `${icon('restart')}<small>再試</small>`, onclick: retry }), h('button', { class: 'go', onclick: () => toSongs() }, '自己玩')) : null);
  if (choose) box.querySelector('.go').focus({ preventScroll: true });
}
// The player starts their own game: a reload no longer goes back to the link.
function dropGuest() {
  if (guest) { guest = null; applyTheme(); }
  if (URLOPT.replay) { URLOPT.replay = null; history.replaceState(null, '', location.pathname.replace(/[^/]*$/, '')); }
}

async function saveTake() {
  if (!last || last.saved) return;
  const take = last, btn = $('encore').querySelector('[data-act="save"]');
  take.saved = true; btn.disabled = true;
  try {
    await takes.add({ at: Date.now(), chartId: take.chart.challenge, title: pieceName(take.chart), award: take.verdict.award, flowers: take.verdict.flowers, points: take.verdict.points, log: take.log });
    if (btn.isConnected) btn.innerHTML = `${icon('check')}<small>已收藏</small>`;
    if (!takes.persistent) toast('這個瀏覽器不能長期保存，離開後就會消失');
  } catch { take.saved = false; btn.disabled = false; toast('存不進去，可能是裝置空間不夠'); }
}

// ── Replay ────────────────────────────────────────────────────────────────
async function startReplay(take, from) {
  if (maw.busy || !take) return;
  halt();
  const seq = seqNo;
  try { await unlock(); } catch (e) { toast(e.message); return; }
  if (take.chart.audio.type === 'backing') { try { await rig.load(take.chart.audio.url); } catch { toast('伴奏讀不到，只重播你的聲音'); } }
  if (seq !== seqNo) return;
  await wipe(() => { chart = take.chart; setScene('replay'); engine.model.configure(take.log.meta.model, take.log.meta.params); });
  if (seq !== seqNo) return;
  const t = take.log.frames.t, end = t[t.length - 1] + 300;
  if (chart.kind === 'free') rig.startSong({ fromMs: t[0], toMs: end, audio: { type: 'none' } });
  else rig.startSong({ fromMs: Math.max(t[0], countInFromMs(chart)), audioFromMs: chart.playFromMs, toMs: chart.playToMs, audio: chart.audio, beatMs: chart.beatMs });
  rig.synth.setPreset(take.log.meta.voice); rig.synth.setVibrato(take.log.meta.vibrato ?? S.vibrato, 5.6);
  replay = { take, from, voiced: false, startMs: t[0], endMs: end, trail: [], timer: setInterval(driveReplay, 4) };
}
function driveReplay() {
  const ms = rig.clock.soundMs(performance.now()), st = stateAt(replay.take.log, ms);
  if (st) {
    rig.synth.setPitch(st.midi);
    if (st.voiced !== replay.voiced) { replay.voiced = st.voiced; if (st.voiced) rig.synth.voiceOn(); else rig.synth.voiceOff(); }
    rig.synth.setMouth(st.mouth);
  }
  if (ms > replay.endMs) endReplay(true);
}
async function endReplay(whole = false) {
  if (maw.busy) return;
  const from = replay ? replay.from : last ? 'encore' : 'takes';
  halt();
  if (from === 'takes') { toSongs('takes'); return; }
  if (last.guest && whole) last.watched = true;
  await wipe(() => { chart = last.chart; applyModel(); showEncore(!(last.guest && whole)); }); // a shared take gets its curtain call
}
// A saved take, back on stage: the chart is rebuilt and the take re-judged.
function openTake(t) {
  const c = available(t.chartId) ? buildChart(t.chartId) : null;
  if (!c) { toast('這首歌現在讀不到'); return; }
  startReplay({ log: t.log, chart: c, result: c.notes.length ? rejudge(t.log, c, t.log.meta.judge) : null }, 'takes');
}

// ── Frame loop ────────────────────────────────────────────────────────────
// Performer alone in the middle: the art direction's own stage, with its
// score panel moved out of frame.
function soloLayout(base, w, h2, { x = null, size = 1, floor = 0.8 } = {}) {
  const off = w * 1.7, wide = w > h2 && h2 < 500, s = size * Math.min(w * 0.29, h2 * (wide ? 0.25 : 0.2));
  const out = { ...base, left: base.left + off, right: base.right + off, nowX: base.nowX + off, char: { x: x ?? w * (wide ? 0.24 : 0.5), y: h2 * (wide ? 0.86 : floor), s } };
  for (const k of ['lcd', 'fig', 'frame', 'mon']) if (base[k]) out[k] = { ...base[k], x: base[k].x + off };
  if (base.vp) out.vp = [base.vp[0] + off, base.vp[1]];
  if (base.scr) out.scr = { x: 12, y: 12, w: w - 24, h: h2 - 24 };
  return out;
}
// The logo fills the sky over the performer; on a phone held sideways it stands beside.
function logoBox() {
  if (W > H && H < 500) { const w = Math.min(W * 0.52, H * 0.58 * LOGO_RATIO); return { x: W * 0.63, y: H * 0.44 - w / LOGO_RATIO / 2, w }; }
  const top = H * (H > W ? 0.1 : 0.095), { y, s } = L.char;
  const room = y - s * 3.25 - top, w = Math.min(W * (W < 600 ? 0.84 : 0.7), room * LOGO_RATIO, 860);
  return { x: W / 2, y: top + Math.max(0, room - w / LOGO_RATIO) * 0.45, w };
}
function mix(a, b, u) {
  if (typeof a === 'number') return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], u));
  return Object.fromEntries(Object.keys(b).map(k => [k, mix(a[k], b[k], u)]));
}
function layoutNow() { const out = sceneLayout(); out.stand = { ...out.char }; return out; }
function sceneLayout() {
  const base = theme.layout(W, H);
  if (scene === 'title') return soloLayout(base, W, H, H > W ? { size: Math.min(0.94, H * 0.13 / Math.min(W * 0.29, H * 0.2)), floor: 0.82 } : { size: 0.62, floor: 0.83 }); // leaves the sky to the logo
  if (scene === 'encore') return soloLayout(base, W, H, { size: 0.79 - (H > W && H < 700 ? 0.15 * hall.rise(performance.now()) : 0), floor: (H > W && W <= 720 ? 0.7 : 0.82) - (W > H && H < 500 ? 0 : (H < 700 ? 0.095 : 0.055) * hall.rise(performance.now())) }); // leaves the sky to the award, and room for the house
  if (scene === 'songs') return soloLayout(base, W, H, W > 1000 ? { x: (W - 680) / 4 + W * 0.02, size: 0.62 } : {});
  return document.body.classList.contains('touchmode') ? touchLayout(base, W, H, S.hand === 'left') : base;
}
// Touch: the score takes the space the neck and the mouth pad leave free, and
// the performer stands where neither hand covers it. Upright screens stack
// score over performer over pad; wide ones put them side by side.
function touchLayout(b, w, h2, left) {
  const tall = h2 > w, pad = w < 720 || h2 < 500 ? 150 : 168, neck = 112, s = tall ? Math.min(b.char.s, h2 * 0.062) : b.char.s;
  const side = tall ? 10 : 16 + pad + s * 2.1, x0 = left ? neck : side, x1 = w - (left ? side : neck);
  const gutter = b.fig ? 34 : b.frame ? 0 : 12, x = x0 + gutter, pw = x1 - x - (b.fig ? 6 : gutter);
  const old = b.lcd || b.fig || b.mon, frac = old ? (b.nowX - old.x) / old.w : 0.3;
  const out = { ...b, left: x, right: x + pw, nowX: x + pw * frac, pxPerMs: b.pxPerMs * (old ? Math.max(1, pw / old.w) : 1), char: { x: tall ? (left ? w - 16 - pad / 2 : 16 + pad / 2) : (left ? w - 16 - pad - s * 1.05 : 16 + pad + s * 1.05), y: tall ? h2 - 24 - pad - 8 : b.char.y, s } };
  const y = tall ? h2 * 0.12 : null, ph = tall ? h2 * 0.44 : null, inset = b.axis.top - (old ? old.y : b.axis.top);
  for (const k of ['lcd', 'fig', 'mon']) if (b[k]) { out[k] = { x, y: y ?? b[k].y, w: pw, h: ph ?? b[k].h }; out.axis = { top: out[k].y + inset, bottom: out[k].y + out[k].h - inset }; }
  if (b.scr && (tall || w > h2)) out.scr = { x: 8, y: 8, w: w - 16, h: h2 - 16 };
  if (b.frame) {
    const fw = Math.max(26, pw * 0.09), fy = y ?? b.frame.y, fh = ph ?? b.frame.h;
    out.frame = { x: x + pw * 0.3, y: fy, w: fw, h: fh }; out.nowX = out.frame.x + fw / 2; out.right = out.frame.x; out.pxPerMs = pw * 0.3 / 4000;
    out.vp = [x + pw * 0.94, fy + fh * 0.47]; out.axis = { top: fy, bottom: fy + fh };
  }
  return out;
}
// Middle of the score, where the count-in stands.
function scoreCentre() {
  const L = layoutNow(), p = L.lcd || L.fig || L.mon; // where the score will be, also while the camera moves
  return [p ? p.x + p.w / 2 : L.vp ? (L.frame.x + L.vp[0]) / 2 : (L.left + L.right) / 2, (L.axis.top + L.axis.bottom) / 2];
}
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  camera = null; L = layoutNow();
}
window.addEventListener('resize', resize);
window.visualViewport && window.visualViewport.addEventListener('resize', resize);

// Control tick: sampling, judging and logging run on a 5 ms timer, so they do
// not depend on the display refresh rate. Rendering only reads the result.
function tick() {
  const now = performance.now();
  if (scene === 'replay' || (preview && preview.timer) || (hum && hum.singing)) return;
  if (demo && running) driveDemo(now);
  if (lesson) { driveLesson(now); return; }
  // While the performer sings on its own, the hand must not move its pitch.
  if (scene !== 'encore' || (encore.done && now > (encore.singUntil || 0))) { snap = engine.frame(now); live = snap.live; }
  if (running && chart.bis && snap.songMs != null && snap.songMs >= chart.notes[0].startMs - 200) hall.sing(now, snap);
  if (running && chart.kind !== 'free' && snap.songMs != null && snap.songMs >= chart.playToMs) finish();
}

const IDLE = { position: 0.5, midi: 69, voiced: false, mouth: 0.5, cents: null, targetMidi: null };
let titlePress = false, pointerSeen = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = now - lastFrame; lastFrame = now;
  if (camera) { const u = clamp((now - camera.t0) / 1150, 0, 1); L = mix(camera.from, layoutNow(), ease(u)); if (u >= 1) camera = null; } else L = layoutNow();
  if (walk) { const char = walkOn(now - walk, L.char, W); if (char) L = { ...L, char }; else { walk = null; body.setOutcome('fine'); } } // there: a small bow
  if (!snap) snap = engine.frame(now);
  encore.update(now); if (encore.crowd) encore.crowd.calling = hall.hands(now);
  if (scene === 'encore') rig.softenBis(share.isOpen || !$('details').hidden);
  entrance.update(now);
  const showChart = chart.kind !== 'free' && (scene === 'play' || scene === 'replay' || (scene === 'encore' && camera));
  const heard = rig.clock && rig.clock.running ? rig.clock.heardMs(now) : null;
  let player = { position: snap.position, midi: snap.midi, voiced: snap.voiced, mouth: snap.mouth, cents: snap.cents, targetMidi: snap.targetMidi }, trail = [], viewMs = now - freeStart;
  if (scene === 'play') {
    if (entrance.on) player = entrance.player(now);
    if (running || lesson) trail = engine.trail;
    if (lesson) { viewMs = lesson.core.ms; player.cents = null; }
    else if (chart.kind !== 'free') viewMs = heard ?? (held ? held.stoppedMs : countInFromMs(lead || chart));
  } else if (scene === 'replay') {
    const ms = replay ? rig.clock.soundMs(now) : null, st = replay && stateAt(replay.take.log, ms);
    player = st ? { ...st } : IDLE;
    viewMs = heard ?? (chart.kind === 'free' ? 0 : countInFromMs(chart));
    if (st) { const tr = replay.trail; if (!tr.length || tr[tr.length - 1].t < ms) tr.push({ t: ms, midi: st.midi, voiced: st.voiced }); trail = tr; }
  } else if (scene === 'encore') {
    player = (encore.on ? encore.player(now) : IDLE) || player;
    if (encore.done) player = { ...player, position: player.position * 0.6 }; // stays below the award
    viewMs = chart.playToMs === Infinity ? 0 : chart.playToMs;
  } else if (scene === 'songs') {
    // It mouths the chosen song to itself while you decide.
    // While a preview sounds, it sings that.
    player = IDLE;
    const sung = preview && preview.timer && heard != null;
    if (sung) picker.light(heard);
    if (chart.notes.length && !reduced.matches) { const a = chart.notes[0].startMs - 600, m = sung ? mockPlayerState(preview.chart, heard, MOCK_STYLES.maestro) : mockPlayerState(chart, a + (now % (chart.playToMs - a)), MOCK_STYLES.maestro); player = { ...IDLE, midi: m.midi, voiced: m.voiced, position: midiToPosition(m.midi, 'semitone', RANGES['g3-d6']) }; }
  } else if (waking() || (hum && hum.singing)) {
    // Singing to itself; before the sound is open you only see the mouth move.
    const k = tuneNow(), s = humAt(k, hum ? heard ?? 0 : now % k.loopMs);
    player = { ...IDLE, ...s, position: reduced.matches ? 0.5 : midiToPosition(s.midi, 'semitone', RANGES['g3-d6']) };
  } else {
    const idle = 0.5 + 0.1 * Math.sin(now / 1300);
    player = { ...IDLE, position: pointerSeen ? snap.position : idle, midi: 60 + 24 * (pointerSeen ? snap.position : idle), voiced: titlePress, mouth: 0.9 };
  }
  const pose = body.update({ dtMs: dt, pitchNorm: player.position, midi: player.midi, voiced: player.voiced, mouth: player.mouth });
  stun += ((player.frozen ? 1 : 0) - stun) * Math.min(1, dt / 70);
  pose.tilt += 0.24 * stun;
  if (scene === 'play' ? bis && !lesson : ['encore', 'replay'].includes(scene) && last && last.bis) pose.dress = dressOf(theme); // dressed for the encore
  if (player.frozen) { pose.mouth = 0.16; pose.eyes = 0; } // head to one side, mouth still open, not blinking
  const result = scene === 'replay' ? replay && replay.take.result : scene === 'encore' && last ? last.result : null;
  theme.draw(ctx, {
    w: W, h: H, t: now / 1000, songMs: viewMs, chart: showChart ? chart : null, solo: scene !== 'play' && scene !== 'replay', narrow: H > W && W < 900, touch: document.body.classList.contains('touchmode'),
    range: engine.model.range, curve: engine.model.params.curve, player, live: scene === 'play' ? live : null, pose, trail, countdown: 0,
    title: scene === 'play' || scene === 'replay' ? chart.title : '',
    peek: lesson ? k => lesson.core.peek(k) : scene === 'play' && engine.judge ? k => engine.judge.peek(k) : result ? k => result.results[k] : null,
  }, L);
  if (scene === 'title') drawLogo(ctx, { ...logoBox(), colors: theme.logo, pose: reduced.matches ? null : pose });
  if (scene === 'encore') hall.draw(ctx, now, W, H, L, theme);
  if (encore.on) encore.draw(ctx, now, W, H, L, theme);
  if (scene === 'play' && bis) hall.drawShouts(ctx, now, heard, W, H, L, theme);
  if (scene === 'play' && chart.bis) hall.flights.forEach((t, i) => encore.drawPiled(ctx, i, now - t, W, H, L, theme));
  entrance.draw(ctx, now, W, H, L, theme);
  updateCount(heard);
  updateCoach(now);
  updateProgress();
  updateTouchMarks(player);
}

// READY 3 2 1 START, timed by what is heard.
let countTimer = 0;
function updateCount(heard) {
  const el = $('count');
  if (scene !== 'play' || lesson || walk || entrance.on) return;
  const call = countLabel(lead || chart, running || heard != null ? heard : null), label = call === 'READY' && chart.bis ? '盡情唱！' : call;
  if (label) { clearTimeout(countTimer); countTimer = 0; }
  if (label && el.textContent !== label) {
    const [cx, cy] = scoreCentre(); el.style.left = `${cx}px`; el.style.top = `${cy}px`;
    el.textContent = label; el.className = `count ${label.length > 1 ? 'word' : ''}`;
    void el.offsetWidth; el.classList.add('hit');
    if (call !== 'READY') body.squash.kick(-1.8);
  } else if (!label && el.textContent && !countTimer) { el.classList.add('gone'); countTimer = setTimeout(() => { el.textContent = ''; countTimer = 0; }, 260); }
}
function updateProgress() {
  if ($('hud').hidden) return;
  let p = 0;
  if (scene === 'replay' && replay) p = (rig.clock.soundMs(performance.now()) - replay.startMs) / (replay.endMs - replay.startMs);
  else if (lesson) p = lesson.core.ms / chart.playToMs;
  else if (held) p = (held.stoppedMs - chart.notes[0].startMs) / (chart.playToMs - chart.notes[0].startMs);
  else if (running && chart.kind !== 'free' && snap.songMs != null) p = (snap.songMs - chart.notes[0].startMs) / (chart.playToMs - chart.notes[0].startMs);
  $('progress').style.transform = `scaleX(${clamp(p, 0, 1) || 0})`;
}

function driveLesson(now) {
  const { core } = lesson;
  snap = engine.frame(now);
  if (!maw.busy) core.step(lesson.at == null ? 0 : Math.min(100, now - lesson.at), snap);
  lesson.at = now; live = core.live;
  if (core.done) endLesson();
}
// The hand's own place (before sensitivity and direction) for a pitch.
function handFor(midi) {
  const { params: p, range } = engine.model, pos = midiToPosition(midi, p.curve, range);
  return clamp(0.5 + ((p.invert ? 1 - pos : pos) - 0.5) / p.sensitivity, 0, 1);
}
function updateCoach(now) {
  if (!lesson || scene !== 'play') return;
  const { core } = lesson, touch = !$('touchLayer').hidden, hand = touch ? (S.scheme === 'one-hand' ? 'one' : 'two') : 'mouse';
  const ribbon = touch && $('ribbon').getBoundingClientRect();
  const neck = pos => (touch ? [ribbon.left + ribbon.width / 2, ribbon.top + (1 - pos) * ribbon.height] : [L.nowX, L.axis.top + (1 - pos) * (L.axis.bottom - L.axis.top)]);
  const here = neck(engine.state.position);
  const { needs, cue } = core, pitch = needs.some(n => n === 'up' || n === 'down'), voice = needs.includes('voice');
  const keep = pitch && !voice && engine.state.voiced && hand !== 'one'; // the other hand stays where it is
  $('touchLayer').classList.toggle('solo', hand === 'two' && core.k === 0);
  $('pad').classList.toggle('cue', hand === 'two' && (voice || keep));
  coach.show({
    text: coachText({ needs: keep ? [...needs, 'voice'] : needs, cue }, hand, !!engine.model.params.invert),
    at: [scoreCentre()[0], L.axis.bottom - (L.axis.bottom - L.axis.top) * 0.12],
    slide: pitch ? { from: here, to: neck(handFor(core.note.midi)) } : null,
    press: voice && hand !== 'two' && !pitch ? here : null, still: reduced.matches, now,
  });
}

function driveDemo(now) {
  const ms = timeOf(now); if (ms == null) return;
  const s = mockPlayerState(chart, ms, demo.style);
  const pos = midiToPosition(s.midi, engine.model.params.curve, engine.model.range);
  const shaped = engine.model.params.invert ? 1 - pos : pos;
  const sens = engine.model.params.sensitivity;
  bus.emit({ kind: 'position', value: Math.max(0, Math.min(1, 0.5 + (shaped - 0.5) / sens)), source: 'mock', timeMs: now });
  if (s.voiced !== demo.voiced) { demo.voiced = s.voiced; bus.emit({ kind: 'voice', value: s.voiced, holder: 'mock', source: 'mock', timeMs: now }); }
}

// ── Touch layer ───────────────────────────────────────────────────────────
const coarse = window.matchMedia('(pointer: coarse)').matches;
function applyTouch() {
  const on = S.touch === 'on' || (S.touch === 'auto' && coarse);
  $('touchLayer').hidden = !on || scene !== 'play' || !!demo || entrance.on;
  $('touchLayer').className = `touch ${S.hand === 'left' ? 'left' : ''}`;
  document.body.classList.toggle('touchmode', on);
  updateTouchHints();
  L = layoutNow();
}
// Always-on operating hints on the two touch surfaces. They follow the touch
// scheme (who sounds the note) and the neck direction (invert = down is high).
const TOUCH_HINTS = {
  'two-hand': { neck: '上下滑動<br>改變音高', mouth: '按住發聲', mouthSub: '往下拖・嘴張大' },
  'one-hand': { neck: '按住發聲<br>上下換音', mouth: '控制嘴形', mouthSub: '往下拖・嘴張大' },
};
function updateTouchHints() {
  const t = TOUCH_HINTS[S.scheme] || TOUCH_HINTS['two-hand'];
  const inv = !!(S.params[S.model] || {}).invert;
  $('ribbonHint').innerHTML = t.neck;
  $('ribbonHi').textContent = `▲ ${inv ? '低音' : '高音'}`;
  $('ribbonLo').textContent = `${inv ? '高音' : '低音'} ▼`;
  $('padHint').textContent = t.mouth;
  $('padSub').textContent = t.mouthSub;
}
function updateTouchMarks(player) {
  if ($('touchLayer').hidden) return;
  $('ribbonMark').style.top = `${(1 - player.position) * 100}%`;
  $('pad').firstElementChild.style.height = `${8 + (player.voiced ? player.mouth * 50 : 0)}%`;
}

// ── Title, HUD, song select ───────────────────────────────────────────────
$('restartBtn').innerHTML = icon('restart'); $('exitBtn').innerHTML = icon('close');
$('restartBtn').onclick = () => { $('restartBtn').blur(); start({ mock: demo && S.mock }); };
$('exitBtn').onclick = () => { $('exitBtn').blur(); if (scene === 'replay') endReplay(); else quit(); };
$('endBtn').onclick = () => { if (lesson) endLesson(); else if (running) finish(); };

const title = $('title');
const follow = e => { pointerSeen = true; bus.emit({ kind: 'position', value: clamp(1 - (e.clientY - H * 0.15) / (H * 0.7), 0, 1), source: 'title', timeMs: e.timeStamp }); };
title.addEventListener('pointermove', follow);
title.addEventListener('pointerdown', e => { follow(e); titlePress = true; });
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, () => { titlePress = false; });
title.onclick = async () => {
  if (maw.busy || scene !== 'title') return;
  stopHum();
  try { await unlock(); } catch (e) { toast(e.message); return; }
  hello();
  if (AUTO) { await songReady; if (S.challenge === 'free') pickChallenge(available('turkish-simplified') ? 'turkish-simplified' : 'scale'); start({ mock: S.mock }); }
  else toSongs();
};
// One glide up as the mouth opens for the first time.
function hello() {
  const s = rig.synth, t = rig.ctx.currentTime + 0.02;
  s.setPitch(64, t); s.voiceOn(t);
  for (let i = 1; i <= 12; i++) s.setPitch(64 + 12 * ease(i / 12), t + 0.08 + i * 0.022);
  s.voiceOff(t + 0.55);
}

// On the title it sings unaccompanied, in the chosen voice: one tune of the
// programme (core/hum.js) after another, with a rest in between.
let hum = null; // { timer, voiced, singing, frozen }
let stun = 0; // 0–1, how far the head has gone over after a wrong note
let turn = 0, list = null, tune = null; // tune: the one of this turn
function nextTune() { turn++; tune = null; }
function tuneNow() {
  if (tune) return tune;
  // #xmas shows the carols on any day.
  const all = location.hash === '#xmas' ? CAROLS : list || programme(new Date(), s => (songData.has(s.id) ? buildSongChart(s, 'full', songData.get(s.id)) : null));
  const t = all[turn % all.length];
  return tune = slips(turn) ? withSlip(t) : t;
}
function startHum() {
  if (hum || scene !== 'title' || waking() || maw.busy || document.hidden || !rig.ready) return;
  const me = hum = { timer: 0, voiced: false, singing: true, frozen: false }, now = tuneNow();
  body.setOutcome(null);
  rig.startSong({ audio: { type: 'none' } });
  me.timer = setInterval(() => {
    const ms = rig.clock.soundMs(performance.now()), s = humAt(now, ms);
    if (ms >= now.loopMs) { stopHum(); nextTune(); startHum(); return; }
    if (s.voiced) { rig.synth.setPitch(s.midi); rig.synth.setMouth(s.mouth); }
    if (s.voiced !== me.voiced) { me.voiced = s.voiced; if (s.voiced) rig.synth.voiceOn(); else rig.synth.voiceOff(); }
    if (s.frozen && !me.frozen) { body.squash.kick(4); body.tilt.kick(1.6); } // startled by its own note
    me.frozen = s.frozen;
    if (me.singing && ms > now.endMs + 500) { me.singing = false; rig.synth.setMouth(engine.state.mouth); if (now.whole) body.setOutcome('fine'); } // a small bow
  }, 4);
}
function stopHum() {
  if (!hum) return;
  const { timer, voiced } = hum;
  hum = null;
  clearInterval(timer); rig.stopSong(); body.setOutcome(null);
  if (voiced) rig.synth.voiceOff();
  rig.synth.setMouth(engine.state.mouth);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopHum(); else if (rig.ctx && scene === 'title') unlock().then(startHum); });
window.addEventListener('pagehide', stopHum);

function pickChallenge(id) { S.challenge = id; unpin('challenge'); save(); chart = buildChart(id); applyModel(); }
const picker = new SongPicker($('picker'), {
  songs: SONGS, levels: LEVELS, exercises: EXERCISES,
  chartOf: id => (available(id) ? buildChart(id) : null),
  bestOf: id => records.get(id), takes: () => takes.items,
  onPick: pickChallenge, onStart: () => start(), onDemo: () => start({ mock: S.mock }),
  onPreview: startPreview, onStop: stopPreview,
  onSettings: () => { stopPreview(); settings.open(); }, onBack: toTitle, onTake: openTake, onDelete: t => takes.remove(t.id).catch(() => toast('刪除失敗')),
});

// ── Preview in song select ────────────────────────────────────────────────
// The song's best-known phrase: a short clip of the backing, sung live by the
// chosen voice from the chosen level, as the demonstration would.
async function startPreview(id) {
  const p = parseChallenge(id);
  if (!p || scene !== 'songs' || !available(id)) return;
  const me = preview = { chart: hookChart(buildChart(id), p.song.hook), timer: 0, voiced: false };
  picker.setPreview({ id, chart: me.chart });
  const [from, to] = p.song.hook, url = new URL(`assets/${previewFile(p.song)}`, document.baseURI).href;
  try { await unlock(); await rig.load(url); } catch { if (preview === me) { stopPreview(); toast('試聽讀不到'); } return; }
  if (preview !== me) return;
  engine.releaseAll();
  rig.startSong({ fromMs: from - PREVIEW_LEAD_MS, toMs: to, audio: { type: 'backing', url, startOffsetMs: from - PREVIEW_LEAD_MS } });
  me.timer = setInterval(() => {
    const ms = rig.clock.soundMs(performance.now()), s = mockPlayerState(me.chart, ms, MOCK_STYLES.maestro);
    rig.synth.setPitch(s.midi);
    if (s.voiced !== me.voiced) { me.voiced = s.voiced; if (s.voiced) rig.synth.voiceOn(); else rig.synth.voiceOff(); }
    if (ms > to + 600) stopPreview();
  }, 4);
}
function stopPreview() {
  if (!preview) return;
  const { timer, voiced } = preview;
  preview = null;
  if (timer) { clearInterval(timer); rig.stopSong(); }
  if (voiced) rig.synth.voiceOff();
  picker.setPreview(null);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopPreview(); });
window.addEventListener('pagehide', stopPreview);

let auditionTimer = 0;
async function audition(id) {
  await unlock();
  if (scene !== 'songs') return;
  const seq = seqNo;
  const s = rig.synth, prev = S.voice;
  s.setPreset(id);
  const t = rig.ctx.currentTime + 0.05;
  const tune = [[69, 0, true], [76, 0.45], [76, 0.55], [72, 1.0, false], [72, 1.15, true], [72.25, 1.4], [71.75, 1.5], [72.2, 1.6], [71.8, 1.7], [72, 1.8], [64, 2.2], [81, 2.6]];
  for (const [m, dt, v] of tune) { s.setPitch(m, t + dt); if (v === true) s.voiceOn(t + dt); if (v === false) s.voiceOff(t + dt); }
  s.voiceOff(t + 2.9);
  clearTimeout(auditionTimer); auditionTimer = setTimeout(() => { if (seq === seqNo) { s.setPreset(prev === id ? id : S.voice); s.setPitch(engine.out.midi); } }, 3100);
}

// ── Details ───────────────────────────────────────────────────────────────
const fmt = (v, d = 0, unit = '') => (v == null || !Number.isFinite(v) ? '—' : `${v.toFixed(d)}${unit}`);
const signedMs = v => (v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(Math.round(v))} ms`);
function showDetails(profile = null) {
  const outer = $('details'), { log: lastLog, chart: lastChart } = last, box = h('div', { class: 'sheet list' });
  const res = profile && lastChart.notes.length ? rejudge(lastLog, lastChart, profile) : last.result;
  const graph = h('canvas', { width: 1400, height: 360 });
  const meta = lastLog.meta;
  box.append(
    h('h3', {}, lastChart.title),
    h('div', { class: 'sub' }, `${lastChart.subtitle || ''}　${MODEL_INFO[meta.model].label}・${VOICES[meta.voice].label}・評分 ${JUDGE_PROFILES[res ? res.summary.profile : meta.judge].label}`),
    graph,
  );
  if (res) {
    const s = res.summary;
    box.append(
      h('div', { class: 'stats' },
        stat(fmt(s.inTune * 100, 0, '%'), '音準時間（容許範圍內）'),
        stat(fmt(s.meanAbsCents, 0, ' ¢'), '平均音準偏差'),
        stat(`${s.clean} / ${s.notes}`, `乾淨的音符（另有 ${s.rough} 粗糙、${s.sour} 走音、${s.miss} 漏奏）`),
        stat(signedMs(s.onsetMeanMs), `平均起音時機（${s.onsetHit} 次可判定${s.onsetSpreadMs != null ? `，離散 ${Math.round(s.onsetSpreadMs)} ms` : ''}）`),
        stat(signedMs(s.releaseMeanMs), `平均收音時機（需停 ${s.releasesNeeded}，準時 ${s.releaseHit}）`),
        stat(fmt(s.overrunMs / 1000, 1, ' s'), '忘記停止的聲音'),
        stat(fmt(s.unexpectedMs / 1000, 1, ' s'), `非預期發聲（${s.unexpectedSegments} 段）`),
        s.longStability != null ? stat(fmt(s.longStability, 0, ' ¢'), '長音穩定度（標準差，越小越穩）') : null,
        stat(String(s.vibratoNotes), '辨識到顫音的音符'),
        stat(fmt(s.coverage * 100, 0, '%'), '音符完成程度（發聲覆蓋）'),
      ),
      h('div', { class: 'scores' }, Object.entries(SCORING_METHODS).map(([k, m]) => h('div', {}, h('b', {}, fmt(s.scores[k], 0)), h('p', {}, `${m.label}：${m.describe}`)))),
      h('div', { class: 'inline' }, '換個評分標準再算一次：', ...Object.entries(JUDGE_PROFILES).map(([id, j]) => h('button', { class: 'mini', onclick: () => showDetails(id) }, j.label))),
    );
  } else box.append(h('p', { class: 'note' }, `自由演奏 ${fmt((lastLog.frames.t.at(-1) - lastLog.frames.t[0]) / 1000, 1)} 秒，沒有判定。`));
  box.append(h('div', { class: 'inline' }, h('button', { class: 'mini', onclick: downloadLog }, '下載演奏紀錄 JSON')));
  box.prepend(h('button', { class: 'round x', 'aria-label': '關閉細節', html: icon('close'), onclick: hideDetails }));
  outer.replaceChildren(box);
  outer.hidden = false; box.querySelector('.x').focus({ preventScroll: true });
  drawGraph(graph, res);
}
function stat(v, label) { return h('div', { class: 'stat' }, h('b', {}, v), h('span', {}, label)); }
function hideDetails() { const d = $('details'); if (d.hidden) return; d.hidden = true; d.replaceChildren(); const b = $('encore').querySelector('[data-act="details"]'); if (b) b.focus({ preventScroll: true }); }
$('details').addEventListener('click', e => { if (e.target === $('details')) hideDetails(); });

// Whole-take view: target notes and the actual pitch the player produced.
function drawGraph(cv, res) {
  const g = cv.getContext('2d'), w = cv.width, hh = cv.height, f = last.log.frames, cs = getComputedStyle(document.documentElement), lastChart = last.chart;
  const ink = cs.getPropertyValue('--ink').trim(), acc = cs.getPropertyValue('--accent').trim(), dim = cs.getPropertyValue('--dim').trim();
  const notes = lastChart.notes;
  const t0 = notes.length ? notes[0].startMs - 400 : f.t[0], t1 = notes.length ? notes.at(-1).endMs + 600 : f.t.at(-1);
  const voicedMidis = f.midi.filter((m, i) => f.v[i] && f.t[i] >= t0 && f.t[i] <= t1);
  const lo = Math.min(...notes.map(n => Math.min(n.midi, n.toMidi ?? n.midi)), ...voicedMidis, 70) - 2;
  const hi = Math.max(...notes.map(n => Math.max(n.midi, n.toMidi ?? n.midi)), ...voicedMidis, 70) + 2;
  const X = t => 20 + (t - t0) / (t1 - t0) * (w - 40), Y = m => hh - 16 - (m - lo) / (hi - lo) * (hh - 32);
  g.clearRect(0, 0, w, hh);
  g.strokeStyle = dim; g.globalAlpha = 0.25; g.lineWidth = 1;
  for (let m = Math.ceil(lo); m <= hi; m++) if (m % 12 === 9) { g.beginPath(); g.moveTo(0, Y(m)); g.lineTo(w, Y(m)); g.stroke(); }
  g.globalAlpha = 1;
  notes.forEach((n, i) => {
    const r = res && res.results[i];
    g.fillStyle = r ? (r.grade === 'clean' ? acc : r.grade === 'miss' ? dim : ink) : ink;
    g.globalAlpha = r && r.grade === 'clean' ? 0.55 : 0.28;
    g.beginPath(); g.moveTo(X(n.startMs), Y(n.midi) - 5); g.lineTo(X(n.endMs), Y(n.toMidi ?? n.midi) - 5); g.lineTo(X(n.endMs), Y(n.toMidi ?? n.midi) + 5); g.lineTo(X(n.startMs), Y(n.midi) + 5); g.fill();
  });
  g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 2.5; g.lineJoin = 'round';
  let open = false;
  for (let i = 0; i < f.t.length; i++) {
    if (f.t[i] < t0 || f.t[i] > t1 || !f.v[i]) { if (open) g.stroke(); open = false; continue; }
    if (!open) { g.beginPath(); g.moveTo(X(f.t[i]), Y(f.midi[i])); open = true; } else g.lineTo(X(f.t[i]), Y(f.midi[i]));
  }
  if (open) g.stroke();
}

function downloadLog() {
  const lastLog = last.log;
  const blob = new Blob([JSON.stringify(lastLog)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `bravo-tamaco-${lastLog.meta.chart}-${Date.now()}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

let toastEl = null, toastTimer = 0;
function toast(msg) { hideToast(); toastEl = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(toastEl); toastTimer = setTimeout(hideToast, 3500); }
function hideToast() { clearTimeout(toastTimer); if (toastEl) { toastEl.remove(); toastEl = null; } }

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  engine.releaseAll();
  if (scene === 'play') { if (hold()) { if (!waking()) showWake(); } else if (!maw.busy) quit(); } else if (scene === 'replay') endReplay(); else if (scene === 'encore') { encore.skip(performance.now(), true); hall.hush(); }
});
window.addEventListener('blur', () => engine.releaseAll());

// ── Boot ──────────────────────────────────────────────────────────────────
applySlider(); applyTheme(); setScene('title'); applyModel();
const songReady = loadSongs().then(() => { if (!available(S.challenge)) S.challenge = 'scale'; if (scene === 'title') { chart = buildChart(S.challenge); applyModel(); } });
songReady.then(() => { list = programme(new Date(), s => (songData.has(s.id) ? buildSongChart(s, 'full', songData.get(s.id)) : null)); if (!hum) tune = null; });
if (URLOPT.replay) openGuest(URLOPT.replay); else askForSound(); // a shared replay opens the sound with its own button
setInterval(tick, 5);
requestAnimationFrame(frame);
window.__otama = { engine, rig, guard, bus, sim, body, encore, entrance, records, takes, picker, settings, maw, hall, get bis() { return bis; }, get scene() { return scene; }, get running() { return running; }, get lesson() { return lesson && lesson.core; }, teach, get hum() { return hum; }, get tune() { return tune; }, get turn() { return turn; }, set turn(n) { turn = n; tune = null; }, get last() { return last; }, get chart() { return chart; }, get settingsState() { return S; }, start, finish, toSongs, startReplay: () => startReplay(last, 'encore'), openGuest, setChallenge: pickChallenge, set: setSetting };
