// PERFORMANCE LAB: wires adapters, engine, audio, character and art
// directions together, plus the lab panel and results.
import { InputBus } from '../core/input.js';
import { PerformanceEngine } from '../core/engine.js';
import { MODEL_IDS, MODEL_INFO, MODEL_DEFAULTS } from '../core/models.js';
import { RANGES, CURVES, midiToPosition } from '../core/pitch.js';
import { scaleChallenge, glideChallenge, longToneChallenge, freePlay } from '../core/chart.js';
import { SONGS, LEVELS, challengeId, parseChallenge, buildSongChart } from '../core/songs.js';
import { JUDGE_PROFILES, SCORING_METHODS } from '../core/judge.js';
import { rejudge } from '../core/rejudge.js';
import { stateAt } from '../core/recorder.js';
import { SliderSimulator, SLIDER_PRESETS } from '../core/slider-sim.js';
import { AudioRig } from '../audio/rig.js';
import { VOICES, VOICE_IDS } from '../audio/voices.js';
import { CharacterBody } from '../character/body.js';
import { MouseAdapter, KeyboardAdapter, TouchAdapter, mockPlayerState, MOCK_STYLES } from '../input/adapters.js';
import { icon } from './icons.js';
import { parseUrlOptions } from './url-options.js';
import { SongPicker } from './picker.js';
import concert from '../render/themes/concert.js';
import toy from '../render/themes/toy.js';
import textbook from '../render/themes/textbook.js';
import arthouse from '../render/themes/arthouse.js';
import television from '../render/themes/television.js';

const THEMES = [concert, toy, textbook, arthouse, television];
// Song Packages, relative to the page. In the repository this is the shared
// ../songs/ folder; a deployment may point the meta tag at its own copy.
const SONG_BASE = new URL((document.querySelector('meta[name="otama-song-base"]') || {}).content || '../songs/', document.baseURI);
const STORE = 'otama-virtuoso:settings:v1';
const $ = id => document.getElementById(id);

// ── Settings ──────────────────────────────────────────────────────────────
const defaults = {
  theme: 'concert', model: 'continuous', params: JSON.parse(JSON.stringify(MODEL_DEFAULTS)), voice: 'tama',
  challenge: 'turkish-simplified', judge: 'standard', slider: 'off', mouth: 0.6, vibrato: 0,
  levels: { master: 0.9, backing: 0.75, synth: 1 }, touch: 'auto', scheme: 'two-hand', hand: 'right', mock: 'maestro',
};
// URL options (?hand=left, ?mode=auto, ?touch=on) override saved settings for
// this visit only; save() keeps the stored value for keys a URL pinned until
// the player changes that setting in the panel.
const URLOPT = parseUrlOptions(location.search);
const AUTO = URLOPT.mode === 'auto';
const stored = load();
if (URLOPT.song) URLOPT.challenge = challengeId(URLOPT.song, URLOPT.level || 'simplified');
const pinned = new Set(['hand', 'touch', 'challenge'].filter(k => URLOPT[k]));
let S = { ...stored, ...Object.fromEntries([...pinned].map(k => [k, URLOPT[k]])) };
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s) return { ...defaults, ...s, params: { ...defaults.params, ...(s.params || {}) }, levels: { ...defaults.levels, ...(s.levels || {}) } }; } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(defaults));
}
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
function challengeLabel(id) {
  const p = parseChallenge(id);
  if (p) return `${p.song.title}・${p.level.label}`;
  const x = EXERCISES.find(e => e.id === id);
  return x ? `${x.label}・${x.note}` : '';
}
const available = id => { const p = parseChallenge(id); return p ? songData.has(p.song.id) : EXERCISES.some(e => e.id === id); };
function buildChart(id) {
  const p = parseChallenge(id);
  if (p && songData.has(p.song.id)) return buildSongChart(p.song, p.level.id, songData.get(p.song.id));
  return (EXERCISES.find(e => e.id === id) || EXERCISES[0]).build();
}
function pickChallenge(id) {
  S.challenge = id; unpin('challenge'); save();
  if (phase === 'idle') { chart = buildChart(id); lastResult = null; applyModel(); }
  renderPanel(); updateTransport();
}

// ── Core objects ──────────────────────────────────────────────────────────
const canvas = $('stage'), ctx = canvas.getContext('2d');
const rig = new AudioRig(), bus = new InputBus(), body = new CharacterBody();
const engine = new PerformanceEngine({ timeOf: perf => timeOf(perf) });
const sim = new SliderSimulator();
let theme = THEMES.find(t => t.id === S.theme) || THEMES[0];
let chart = buildChart('free'), phase = 'idle', freeStart = performance.now();
let lastResult = null, lastLog = null, lastChart = null, replay = null, demo = null;
let W = 0, H = 0, L = null, lastFrame = performance.now(), snap = null;

function timeOf(perf) {
  if (rig.clock && rig.clock.running) return rig.clock.soundMs(perf);
  if (chart.kind === 'free') return perf - freeStart;
  return null;
}

bus.use(ev => sim.push(ev));
bus.on(ev => { if (phase !== 'replay') engine.handle(ev); });
engine.onVoice(on => { if (!on && phase === 'idle') { /* noodling */ } });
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
  const u = theme.ui, r = document.documentElement.style;
  for (const [k, v] of Object.entries({ bg: u.bg, ink: u.ink, dim: u.dim, accent: u.accent, panel: u.panel, line: u.line, font: u.font })) r.setProperty(`--${k}`, v);
  document.querySelector('meta[name=theme-color]').content = u.bg;
  theme.state = null;
  resize();
  if (rig.ctx) rig.setLevels({ reverb: theme.reverb });
  if (lastLog && !$('results').hidden) showResults();
}

// ── Adapters ──────────────────────────────────────────────────────────────
new MouseAdapter(canvas, { getAxis: () => L.axis, getMouth: () => engine.state.mouth }).start(bus);
new KeyboardAdapter({ getPosition: () => engine.state.position, getMouth: () => engine.state.mouth, onCommand: command, isBlocked: () => picker.isOpen }).start(bus);
new TouchAdapter({ ribbon: $('ribbon'), pad: $('pad'), getScheme: () => S.scheme, getMouth: () => S.mouth }).start(bus);
bus.emit({ kind: 'mouth', value: S.mouth, source: 'ui' });

function command(e) {
  if (e.repeat) return false;
  const k = e.key.toLowerCase();
  if (k === 'r') { start(); return true; }
  if (k === 'escape') { if (!$('results').hidden && phase === 'idle') { hideResults(); return true; } stop(); return true; }
  if (k === 'l') { togglePanel(); return true; }
  if (k === 's') { openPicker(); return true; }
  if (k === 'p' && lastLog) { startReplay(); return true; }
  if (/^[1-5]$/.test(k)) { theme = THEMES[Number(k) - 1]; S.theme = theme.id; save(); applyTheme(); renderPanel(); return true; }
  if (k === 'm') { S.model = MODEL_IDS[(MODEL_IDS.indexOf(S.model) + 1) % 3]; save(); applyModel(); renderPanel(); toast(`控制模型：${MODEL_INFO[S.model].name}`); return true; }
  return false;
}

// ── Flow ──────────────────────────────────────────────────────────────────
async function unlock() {
  await rig.unlock();
  rig.synth.setPreset(S.voice);
  engine.setInstrument(rig.synth);
  applyAudio();
}

let startSeq = 0; // a newer start / stop / song choice cancels one still loading
async function start({ mock = null } = {}) {
  const seq = ++startSeq;
  picker.close();
  await unlock();
  await songReady;
  if (seq !== startSeq) return;
  stopAll(false);
  hideResults();
  chart = buildChart(S.challenge);
  if (chart.audio.type === 'backing') {
    try { toast('載入伴奏…'); await rig.load(chart.audio.url); hideToast(); }
    catch (e) { toast(`伴奏載入失敗，改用節拍器：${e.message}`); chart.audio = { type: 'metronome', beats: Math.ceil(chart.playToMs / chart.beatMs) }; }
    if (seq !== startSeq) return;
  }
  engine.setChart(chart, S.judge);
  applyModel();
  body.setOutcome(null);
  if (chart.kind === 'free') freeStart = performance.now();
  else rig.startSong({ fromMs: chart.playFromMs, toMs: chart.playToMs, audio: chart.audio, beatMs: chart.beatMs });
  engine.begin({
    chart: chart.id, title: chart.title, model: S.model, params: modelParams(), voice: S.voice, theme: theme.id,
    judge: S.judge, slider: S.slider, input: mock ? `mock:${mock}` : 'human', song: chart.song || null, userAgent: navigator.userAgent,
  });
  demo = mock ? { style: MOCK_STYLES[mock], voiced: false } : null;
  phase = 'play';
  document.body.classList.add('playing');
  updateTransport();
}

function stopAll(showResult = true) {
  if (phase === 'replay') { endReplay(); return; }
  if (phase !== 'play') return;
  if (demo) { bus.emit({ kind: 'voice', value: false, holder: 'mock', source: 'mock' }); demo = null; }
  const out = engine.end({ endedAt: new Date().toISOString() });
  rig.stopSong();
  phase = 'idle';
  document.body.classList.remove('playing');
  if (out && out.log) {
    lastLog = out.log; lastChart = chart; lastResult = out.result;
    if (out.result) {
      const it = out.result.summary.inTune;
      body.setOutcome(it > 0.7 ? 'bravo' : it > 0.35 ? 'fine' : 'flop');
    } else body.setOutcome('fine');
    if (showResult) showResults();
  }
  if (chart.kind !== 'free') chart = buildChart(S.challenge);
  updateTransport();
}
const stop = () => { startSeq++; hideToast(); stopAll(true); };

async function startReplay() {
  if (!lastLog || !lastChart) return;
  const seq = ++startSeq;
  await unlock();
  if (lastChart.audio.type === 'backing') { try { await rig.load(lastChart.audio.url); } catch { /* replay without backing */ } }
  if (seq !== startSeq) return;
  stopAll(false);
  engine.releaseAll();
  hideResults();
  phase = 'replay'; chart = lastChart; live = null; applyModel();
  const t = lastLog.frames.t;
  if (chart.kind === 'free') rig.startSong({ fromMs: t[0], toMs: t[t.length - 1] + 300, audio: { type: 'none' } });
  else rig.startSong({ fromMs: chart.playFromMs, toMs: chart.playToMs, audio: chart.audio, beatMs: chart.beatMs });
  replay = { voiced: false, timer: setInterval(driveReplay, 4), endMs: t[t.length - 1] + 300, trail: [] };
  rig.synth.setPreset(lastLog.meta.voice);
  updateTransport();
}
function driveReplay() {
  const ms = rig.clock.soundMs(performance.now());
  const st = stateAt(lastLog, ms);
  if (st) {
    rig.synth.setPitch(st.midi);
    if (st.voiced !== replay.voiced) { replay.voiced = st.voiced; if (st.voiced) rig.synth.voiceOn(); else rig.synth.voiceOff(); }
    rig.synth.setMouth(st.mouth);
  }
  if (ms > replay.endMs) endReplay();
}
function endReplay() {
  if (!replay) return;
  clearInterval(replay.timer); rig.synth.voiceOff(); rig.stopSong(); replay = null;
  phase = 'idle'; rig.synth.setPreset(S.voice);
  chart = buildChart(S.challenge); applyModel();
  updateTransport();
}

// ── Frame loop ────────────────────────────────────────────────────────────
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  L = theme.layout(W, H);
  // Keep the score clear of the touch neck.
  if (document.body.classList.contains('touchmode')) { if (S.hand === 'left') L.left = Math.max(L.left, 112); else L.right = Math.min(L.right, W - 112); }
}
window.addEventListener('resize', resize);
window.visualViewport && window.visualViewport.addEventListener('resize', resize);

// Control tick: sampling, judging and logging run on a 5 ms timer, so they do
// not depend on the display refresh rate. Rendering only reads the result.
let live = null;
function tick() {
  const now = performance.now();
  if (phase === 'replay') return;
  if (demo && phase === 'play') driveDemo(now);
  snap = engine.frame(now);
  live = snap.live;
  if (phase === 'play' && chart.kind !== 'free' && snap.songMs != null && snap.songMs >= chart.playToMs) stop();
}
setInterval(tick, 5);

function frame(now) {
  const dt = now - lastFrame; lastFrame = now;
  let player, songMs, trail = engine.trail;
  if (phase === 'replay' && replay) {
    songMs = rig.clock.soundMs(now);
    const st = stateAt(lastLog, songMs) || { position: 0.5, midi: 69, voiced: false, mouth: 0.5, cents: null, targetMidi: null };
    player = { ...st };
    if (!replay.trail.length || replay.trail[replay.trail.length - 1].t < songMs) replay.trail.push({ t: songMs, midi: st.midi, voiced: st.voiced });
    trail = replay.trail;
  } else {
    if (!snap) snap = engine.frame(now);
    songMs = snap.songMs;
    player = { position: snap.position, midi: snap.midi, voiced: snap.voiced, mouth: snap.mouth, cents: snap.cents, targetMidi: snap.targetMidi };
  }
  const heard = rig.clock && rig.clock.running ? rig.clock.heardMs(now) : songMs;
  const showChart = chart.kind !== 'free';
  const viewMs = phase === 'idle' && showChart ? chart.notes[0].startMs - 1500 : heard != null ? heard : now - freeStart;
  const pose = body.update({ dtMs: dt, pitchNorm: player.position, midi: player.midi, voiced: player.voiced, mouth: player.mouth });
  const beatsLeft = showChart && phase === 'play' && songMs != null ? Math.ceil((chart.notes[0].startMs - songMs) / chart.beatMs) : 0;
  const model = engine.model;
  const vm = {
    w: W, h: H, t: now / 1000, songMs: viewMs, chart: showChart ? chart : null,
    range: model.range, curve: model.params.curve, player, live, pose,
    trail: phase === 'idle' && showChart ? [] : trail,
    countdown: beatsLeft > 0 && beatsLeft <= 4 ? beatsLeft : 0,
    title: chart.title, peek: phase === 'play' && engine.judge ? k => engine.judge.peek(k) : lastResult && phase !== 'play' ? k => lastResult.results[k] : null,
  };
  theme.draw(ctx, vm, L);
  updateTouchMarks(player);
  requestAnimationFrame(frame);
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
  $('touchLayer').hidden = !on;
  $('touchLayer').className = `touch ${S.hand === 'left' ? 'left' : ''}`;
  document.body.classList.toggle('touchmode', on);
  updateTouchHints();
  resize();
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

// ── Transport ─────────────────────────────────────────────────────────────
function updateTransport() {
  const playing = phase === 'play';
  $('startBtn').innerHTML = `${icon(playing ? 'restart' : 'play')}<span class="l">${playing ? '重來' : '演奏'}</span> <kbd>R</kbd>`;
  $('stopBtn').innerHTML = `${icon('stop')}<span class="l">${chart.kind === 'free' && playing ? '結束錄製' : '停止'}</span> <kbd>Esc</kbd>`;
  $('replayBtn').innerHTML = `${icon('ear')}<span class="l">${phase === 'replay' ? '重播中' : '聆聽我的演奏'}</span> <kbd>P</kbd>`;
  $('replayBtn').disabled = !lastLog || phase === 'replay';
  $('demoBtn').innerHTML = `${icon('auto')}<span class="l">自動示範</span>`;
  $('demoBtn').disabled = chart.kind === 'free' && S.challenge === 'free';
  $('songBtn').innerHTML = `${icon('songs')}<span class="l">選歌</span> <kbd>S</kbd>`;
  $('nowLabel').textContent = `${challengeLabel(S.challenge)}　${MODEL_INFO[S.model].name}　${VOICES[S.voice].label}　${theme.label}`;
}
const blurAfter = fn => e => { fn(); e.currentTarget.blur(); };
$('startBtn').onclick = blurAfter(() => start());
$('stopBtn').onclick = blurAfter(stop);
$('replayBtn').onclick = blurAfter(startReplay);
$('demoBtn').onclick = blurAfter(() => start({ mock: S.mock }));
$('songBtn').onclick = blurAfter(openPicker);
$('panelBtn').innerHTML = icon('sliders');
$('panelBtn').onclick = blurAfter(togglePanel);
$('gateBtn').onclick = async () => {
  try { await unlock(); } catch (e) { toast(e.message); }
  $('gate').remove();
  if (AUTO) startAuto();
  else if (!URLOPT.song) openPicker();
};

// ── Song picker ───────────────────────────────────────────────────────────
const picker = new SongPicker($('picker'), {
  songs: SONGS, levels: LEVELS, exercises: EXERCISES,
  chartOf: id => (available(id) ? buildChart(id) : null),
  onPick: pickChallenge,
  onStart: () => start(),
  onDemo: () => start({ mock: S.mock }),
});
async function openPicker() {
  if (picker.isOpen) return;
  startSeq++; hideToast();
  engine.releaseAll();
  stopAll(false); hideResults(); $('panel').hidden = true;
  await songReady;
  picker.open(S.challenge);
  if (songError) toast(songError);
}
// ?mode=auto: the 開始 button (still needed — browsers only allow sound after
// a tap) goes straight into the automatic performer on a song chart.
async function startAuto() {
  await songReady;
  if (S.challenge === 'free') pickChallenge(available('turkish-simplified') ? 'turkish-simplified' : 'scale');
  start({ mock: S.mock });
}
if (AUTO) {
  $('gateBtn').textContent = '開始自動演奏';
  $('gateNote').textContent = '自動演奏模式：按下後由自動演奏者示範整首曲子，隨時可按「停止」或「演奏」自己接手。';
  $('demoBtn').classList.add('primary'); $('startBtn').classList.remove('primary');
}

function togglePanel() { const p = $('panel'); p.hidden = !p.hidden; if (!p.hidden) renderPanel(); }

// ── Lab panel ─────────────────────────────────────────────────────────────
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v); }
  for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
function choices(items, current, pick, row = false) {
  return h('div', { class: `choices${row ? ' row' : ''}` }, items.map(it => h('button', { class: 'choice', 'aria-pressed': String(it.id === current), disabled: it.disabled, onclick: e => { pick(it.id); e.currentTarget.blur(); } }, it.label, it.note ? h('small', {}, it.note) : null)));
}
function slider(label, value, min, max, step, fmt, set) {
  const out = h('output', {}, fmt(value));
  const input = h('input', { type: 'range', min, max, step, value, oninput: e => { const v = Number(e.target.value); out.textContent = fmt(v); set(v); } });
  return h('div', { class: 'field' }, h('label', {}, label), input, out);
}
function select(label, value, options, set) {
  const sel = h('select', { onchange: e => set(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  return h('div', { class: 'field' }, h('label', {}, label), sel);
}
function renderPanel() {
  const p = $('panel'); if (p.hidden) return;
  p.replaceChildren();
  const append = p.append.bind(p);
  p.append = (...kids) => append(...kids.filter(k => k != null));
  const mp = S.params[S.model], setP = (k, v) => { mp[k] = v; save(); applyModel(); };
  p.append(
    h('h2', {}, '曲目與挑戰'),
    h('button', { class: 'mini', onclick: openPicker }, challengeLabel(S.challenge)),
    songError ? h('p', { class: 'note warn' }, songError) : null,

    h('h2', {}, '演奏控制模型'),
    choices(MODEL_IDS.map(id => ({ id, label: MODEL_INFO[id].name, note: MODEL_INFO[id].label })), S.model, id => { S.model = id; save(); applyModel(); renderPanel(); updateTransport(); }, true),
    h('p', { class: 'note' }, MODEL_INFO[S.model].summary),
    select('音域', mp.range, Object.values(RANGES).map(r => [r.id, `${r.label}（${r.semitones} 半音）`]), v => { setP('range', v); renderPanel(); }),
    select('映射曲線', mp.curve, Object.entries(CURVES).map(([k, c]) => [k, c.label]), v => { setP('curve', v); renderPanel(); }),
    h('p', { class: 'note' }, CURVES[mp.curve].hint),
    slider('靈敏度', mp.sensitivity, 0.6, 2.5, 0.05, v => `×${v.toFixed(2)}`, v => setP('sensitivity', v)),
    slider('音高輔助', mp.assist, 0, 0.95, 0.05, v => (v ? `${Math.round(v * 100)}%` : '關'), v => setP('assist', v)),
    slider('吸附半徑', mp.assistRadius, 0.2, 2, 0.05, v => `${v.toFixed(2)} 半音`, v => setP('assistRadius', v)),
    slider('滑音平滑', mp.smoothing, 0, 1, 0.05, v => (v ? `${Math.round(v * 100)}%` : '無'), v => setP('smoothing', v)),
    slider('彎音幅度', mp.bendCents, 0, 200, 5, v => `${v}¢`, v => setP('bendCents', v)),
    h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: mp.invert, onchange: e => setP('invert', e.target.checked) }), '反轉方向（向下為高音，像真的琴頸）'),
    h('div', { class: 'inline' }, h('button', { class: 'mini', onclick: () => { S.params[S.model] = { ...MODEL_DEFAULTS[S.model] }; save(); applyModel(); renderPanel(); } }, '恢復此模型預設')),

    h('h2', {}, '音色研究'),
    h('div', { class: 'choices' }, VOICE_IDS.map(id => h('div', { style: 'display:flex;gap:6px;align-items:center' },
      h('button', { class: 'choice', style: 'flex:1', 'aria-pressed': String(id === S.voice), onclick: () => { S.voice = id; save(); applyAudio(); renderPanel(); updateTransport(); } }, VOICES[id].label, h('small', {}, VOICES[id].origin)),
      h('button', { class: 'mini', title: '試聽', 'aria-label': `試聽 ${VOICES[id].label}`, onclick: () => audition(id) }, '試聽')))),
    h('p', { class: 'note' }, VOICES[S.voice].note),
    slider('嘴巴開合', S.mouth, 0, 1, 0.01, v => `${Math.round(v * 100)}%`, v => { S.mouth = v; save(); bus.emit({ kind: 'mouth', value: v, source: 'ui' }); }),
    slider('自動顫音', S.vibrato, 0, 40, 1, v => (v ? `${v}¢` : '關'), v => { S.vibrato = v; save(); applyAudio(); }),
    h('p', { class: 'note' }, '自動顫音預設關閉：遊戲中的顫音應該來自玩家的手。開啟只用於比較音色。滑鼠滾輪或按住 W 也能改變嘴巴。'),

    h('h2', {}, '藝術方向'),
    choices(THEMES.map((t, i) => ({ id: t.id, label: `${i + 1}　${t.label}`, note: t.name })), theme.id, id => { theme = THEMES.find(t => t.id === id); S.theme = id; save(); applyTheme(); renderPanel(); updateTransport(); }),
    h('p', { class: 'note' }, theme.blurb),

    h('h2', {}, '判定'),
    choices(Object.entries(JUDGE_PROFILES).map(([id, j]) => ({ id, label: j.label, note: `±${j.toleranceCents}¢` })), S.judge, id => { S.judge = id; save(); engine.setProfile(id); renderPanel(); }, true),

    h('h2', {}, '模擬滑桿（研究用）'),
    choices(Object.entries(SLIDER_PRESETS).map(([id, s]) => ({ id, label: s.label })), S.slider, id => { S.slider = id; save(); applySlider(); renderPanel(); }),
    h('p', { class: 'note' }, '只模擬解析度、更新頻率、延遲與抖動等能力，用來比較控制模型；不是 MasterHUB 或 Pico 的實測效能。'),

    h('h2', {}, '輸入與音量'),
    select('觸控版面', S.touch, [['auto', '自動（觸控裝置開啟）'], ['on', '開啟'], ['off', '關閉']], v => { S.touch = v; unpin('touch'); save(); applyTouch(); }),
    select('觸控方式', S.scheme, [['two-hand', '雙手：琴頸＋嘴發聲'], ['one-hand', '單手：按琴頸即發聲']], v => { S.scheme = v; save(); updateTouchHints(); }),
    select('慣用手', S.hand, [['right', '右手琴頸'], ['left', '左手琴頸']], v => { S.hand = v; unpin('hand'); save(); applyTouch(); }),
    select('自動示範', S.mock, Object.entries(MOCK_STYLES).map(([k, m]) => [k, m.label]), v => { S.mock = v; save(); }),
    slider('總音量', S.levels.master, 0, 1, 0.01, v => `${Math.round(v * 100)}`, v => { S.levels.master = v; save(); applyAudio(); }),
    slider('伴奏', S.levels.backing, 0, 1, 0.01, v => `${Math.round(v * 100)}`, v => { S.levels.backing = v; save(); applyAudio(); }),
    slider('樂器', S.levels.synth, 0, 1.5, 0.01, v => `${Math.round(v * 100)}`, v => { S.levels.synth = v; save(); applyAudio(); }),
    h('p', { class: 'note' }, '鍵盤：Space 發聲、W 張嘴、↑↓ 移動音高、Shift 微調、R 重來、Esc 停止、P 重播、M 切換模型、1–5 藝術方向、L 設定。'),
  );
}

async function audition(id) {
  await unlock();
  if (phase === 'play') return;
  const s = rig.synth, prev = S.voice;
  s.setPreset(id);
  const t = rig.ctx.currentTime + 0.05;
  const seq = [[69, 0, true], [76, 0.45], [76, 0.55], [72, 1.0, false], [72, 1.15, true], [72.25, 1.4], [71.75, 1.5], [72.2, 1.6], [71.8, 1.7], [72, 1.8], [64, 2.2], [81, 2.6]];
  for (const [m, dt, v] of seq) { s.setPitch(m, t + dt); if (v === true) s.voiceOn(t + dt); if (v === false) s.voiceOff(t + dt); }
  s.voiceOff(t + 2.9);
  setTimeout(() => { if (phase !== 'play') { s.setPreset(prev === id ? id : S.voice); s.setPitch(engine.out.midi); } }, 3100);
}

// ── Results ───────────────────────────────────────────────────────────────
const fmt = (v, d = 0, unit = '') => (v == null || !Number.isFinite(v) ? '—' : `${v.toFixed(d)}${unit}`);
const signedMs = v => (v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(Math.round(v))} ms`);
function showResults(profile = null) {
  const box = $('results');
  const res = profile && lastLog && lastChart && lastChart.notes.length ? rejudge(lastLog, lastChart, profile) : lastResult;
  box.replaceChildren();
  const graph = h('canvas', { width: 1400, height: 360 });
  const meta = lastLog.meta;
  box.append(
    h('h3', {}, lastChart.title),
    h('div', { class: 'sub' }, `${lastChart.subtitle || ''}　${MODEL_INFO[meta.model].name}・${VOICES[meta.voice].label}・判定 ${JUDGE_PROFILES[res ? res.summary.profile : meta.judge].label}`),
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
      h('div', { class: 'inline' }, '換判定重新計算同一次演奏：', ...Object.entries(JUDGE_PROFILES).map(([id, j]) => h('button', { class: 'mini', onclick: () => showResults(id) }, j.label))),
    );
  } else box.append(h('p', { class: 'note' }, `自由演奏 ${fmt((lastLog.frames.t.at(-1) - lastLog.frames.t[0]) / 1000, 1)} 秒，沒有判定。`));
  box.append(h('div', { class: 'acts' },
    h('button', { class: 'mini primary', onclick: () => start() }, '再演奏一次（R）'),
    h('button', { class: 'mini', onclick: startReplay }, '聆聽我的演奏（P）'),
    h('button', { class: 'mini', onclick: openPicker }, '選歌（S）'),
    h('button', { class: 'mini', onclick: downloadLog }, '下載演奏紀錄 JSON'),
    h('button', { class: 'mini', onclick: hideResults }, '關閉'),
  ));
  box.hidden = false;
  drawGraph(graph, res);
}
function stat(v, label) { return h('div', { class: 'stat' }, h('b', {}, v), h('span', {}, label)); }
function hideResults() { $('results').hidden = true; }

// Whole-take view: target notes and the actual pitch the player produced.
function drawGraph(cv, res) {
  const g = cv.getContext('2d'), w = cv.width, hh = cv.height, f = lastLog.frames, cs = getComputedStyle(document.documentElement);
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
  const blob = new Blob([JSON.stringify(lastLog)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `otama-${lastLog.meta.chart}-${Date.now()}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

let toastEl = null;
function toast(msg) { hideToast(); toastEl = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(toastEl); setTimeout(hideToast, 3500); }
function hideToast() { if (toastEl) { toastEl.remove(); toastEl = null; } }

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (phase === 'play') stop(); engine.releaseAll(); } });
window.addEventListener('blur', () => engine.releaseAll());

// ── Boot ──────────────────────────────────────────────────────────────────
applyModel(); applySlider(); applyTheme(); applyTouch();
updateTransport();
const songReady = loadSongs().then(() => { if (!available(S.challenge)) S.challenge = 'scale'; if (phase === 'idle') { chart = buildChart(S.challenge); applyModel(); } renderPanel(); updateTransport(); });
requestAnimationFrame(frame);
window.__otama = { engine, rig, bus, sim, body, get phase() { return phase; }, get lastLog() { return lastLog; }, get lastResult() { return lastResult; }, start, stop, replay: () => startReplay(), setChallenge: pickChallenge, get chart() { return chart; }, picker, setTheme: id => { theme = THEMES.find(t => t.id === id); applyTheme(); } };
