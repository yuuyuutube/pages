// Settings, opened from song select. What a player needs comes first; the
// research controls stay available, folded away under 進階.
import { MODEL_INFO, MODEL_DEFAULTS } from '../core/models.js';
import { RANGES, CURVES } from '../core/pitch.js';
import { JUDGE_PROFILES } from '../core/judge.js';
import { SLIDER_PRESETS } from '../core/slider-sim.js';
import { VOICES, VOICE_IDS } from '../audio/voices.js';
import { MOCK_STYLES } from '../input/adapters.js';
import { CharacterBody } from '../character/body.js';
import { h, choices, slider, toggle, trapTab } from './dom.js';
import { icon } from './icons.js';

// Plain words for how the hand becomes pitch, easiest first.
const FEEL = ['magnetic', 'continuous', 'virtuoso'];
const FEEL_NOTE = { magnetic: '靠近音符時，輕輕幫你對準', continuous: '手滑到哪，就唱到哪', virtuoso: '間距像真的琴弦，最難也最自由' };
const pct = v => `${Math.round(v * 100)}`;

export class Settings {
  // app: { S, themes, save, set(key, value), param(key, value), resetParams(), audition(id), chart(), teach() }
  constructor(el, app) {
    Object.assign(this, { el, app, deep: false });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } else trapTab(el, e); });
    el.addEventListener('click', e => { if (e.target === el) this.close(); });
  }
  get isOpen() { return !this.el.hidden; }
  open() { this.back = document.activeElement; this.el.hidden = false; this.render(); this.el.querySelector('[data-act="close"]').focus(); }
  close() { if (!this.isOpen) return; this.el.hidden = true; this.el.replaceChildren(); if (this.back && this.back.isConnected) this.back.focus(); this.onClose && this.onClose(); }

  // Re-render in place: keep the scroll position and the focused choice.
  refresh() {
    if (!this.isOpen) return;
    const list = this.el.querySelector('.list'), top = list.scrollTop, a = document.activeElement;
    const group = a && a.closest('[role="radiogroup"]'), name = group && group.getAttribute('aria-label');
    this.render(); this.el.querySelector('.list').scrollTop = top;
    if (name) { const b = this.el.querySelector(`[aria-label="${name}"] [aria-checked="true"]`); if (b) b.focus({ preventScroll: true }); }
  }
  render() {
    const { app } = this, S = app.S, mp = S.params[S.model];
    const set = k => v => { app.set(k, v); this.refresh(); };
    const level = k => v => app.set('levels', { ...S.levels, [k]: v });
    const group = (title, ...kids) => h('section', {}, h('h2', {}, title), ...kids);
    const list = h('div', { class: 'list' },
      group('舞台', choices('舞台', app.themes.map(t => ({ id: t.id, label: t.label, node: this.thumb(t) })), S.theme, set('theme'), 'stages')),
      group('慣用手', choices('慣用手', [{ id: 'left', label: '左手' }, { id: 'right', label: '右手' }], S.hand, set('hand'), 'row')),
      group('演奏方式', choices('演奏方式', FEEL.map(id => ({ id, label: MODEL_INFO[id].label, note: FEEL_NOTE[id] })), S.model, set('model'), 'cards')),
      group('音色', h('div', { class: 'voices' }, choices('音色', VOICE_IDS.map(id => ({ id, label: VOICES[id].label })), S.voice, v => { set('voice')(v); app.audition(v); }, 'cards'))),
      group('評分', choices('評分', Object.entries(JUDGE_PROFILES).map(([id, j]) => ({ id, label: j.label })), S.judge, set('judge'), 'row')),
      group('音量',
        slider('全部', S.levels.master, 0, 1, 0.01, pct, level('master')),
        slider('樂器', S.levels.synth, 0, 1.5, 0.01, pct, level('synth')),
        slider('伴奏', S.levels.backing, 0, 1, 0.01, pct, level('backing')),
        slider('觀眾', S.levels.fx, 0, 1, 0.01, pct, level('fx'))),
      h('button', { class: 'mini teach', 'data-act': 'teach', onclick: () => app.teach() }, '重看教學'),
      h('button', { class: 'fold', 'aria-expanded': String(this.deep), onclick: () => { this.deep = !this.deep; this.refresh(); this.el.querySelector('.fold').focus({ preventScroll: true }); } }, '進階'),
      this.deep ? this.advanced(S, mp, set, group) : null);
    this.el.replaceChildren(h('div', { class: 'sheet' }, h('button', { class: 'round x', 'data-act': 'close', 'aria-label': '關閉設定', html: icon('close'), onclick: () => this.close() }), list));
  }
  advanced(S, mp, set, group) {
    const { app } = this, param = k => v => app.param(k, v), param2 = k => v => { app.param(k, v); this.refresh(); };
    return h('div', { class: 'deep' },
      group(`演奏方式：${MODEL_INFO[S.model].label}`,
        h('p', { class: 'note' }, MODEL_INFO[S.model].summary),
        choices('音域', Object.values(RANGES).map(r => ({ id: r.id, label: r.label })), mp.range, param2('range'), 'row'),
        choices('映射曲線', Object.entries(CURVES).map(([id, c]) => ({ id, label: c.label })), mp.curve, param2('curve'), 'row'),
        h('p', { class: 'note' }, CURVES[mp.curve].hint),
        slider('靈敏度', mp.sensitivity, 0.6, 2.5, 0.05, v => `×${v.toFixed(2)}`, param('sensitivity')),
        slider('音高輔助', mp.assist, 0, 0.95, 0.05, v => (v ? `${pct(v)}%` : '關'), param('assist')),
        slider('吸附半徑', mp.assistRadius, 0.2, 2, 0.05, v => v.toFixed(2), param('assistRadius')),
        slider('滑音平滑', mp.smoothing, 0, 1, 0.05, v => (v ? `${pct(v)}%` : '無'), param('smoothing')),
        slider('彎音幅度', mp.bendCents, 0, 200, 5, v => `${v}¢`, param('bendCents')),
        toggle('向下為高音', mp.invert, param('invert')),
        h('button', { class: 'mini', onclick: () => { app.resetParams(MODEL_DEFAULTS[S.model]); this.refresh(); } }, '恢復預設')),
      group('嘴與顫音',
        slider('嘴巴開合', S.mouth, 0, 1, 0.01, v => `${pct(v)}%`, v => app.set('mouth', v)),
        slider('自動顫音', S.vibrato, 0, 40, 1, v => (v ? `${v}¢` : '關'), v => app.set('vibrato', v)),
        h('p', { class: 'note' }, VOICES[S.voice].note)),
      group('觸控',
        choices('觸控版面', [{ id: 'auto', label: '自動' }, { id: 'on', label: '開啟' }, { id: 'off', label: '關閉' }], S.touch, set('touch'), 'row'),
        choices('觸控方式', [{ id: 'two-hand', label: '雙手' }, { id: 'one-hand', label: '單手' }], S.scheme, set('scheme'), 'row')),
      group('示範', choices('示範', Object.entries(MOCK_STYLES).map(([id, m]) => ({ id, label: m.label })), S.mock, set('mock'), 'row')),
      group('模擬滑桿', choices('模擬滑桿', Object.entries(SLIDER_PRESETS).map(([id, s]) => ({ id, label: s.label })), S.slider, set('slider'), 'cards'),
        h('p', { class: 'note' }, '只模擬解析度、更新頻率、延遲與抖動，不是實體裝置的實測效能。')));
  }
  // A live miniature of the stage, drawn by the art direction itself.
  thumb(theme) {
    const w = 640, hh = 400, cv = h('canvas', { width: 320, height: 200 }), ctx = cv.getContext('2d'), keep = theme.state;
    ctx.scale(320 / w, 200 / hh);
    const chart = this.app.chart(), t0 = chart.notes.length ? chart.notes[0].startMs + 900 : 0, body = new CharacterBody();
    let pose; for (let i = 0; i < 40; i++) pose = body.update({ dtMs: 16, pitchNorm: 0.5, midi: 72, voiced: true, mouth: 0.8 });
    theme.state = null;
    theme.draw(ctx, { w, h: hh, t: 0, songMs: t0, chart: chart.notes.length ? chart : null, range: RANGES['g3-d6'], curve: 'semitone', player: { position: 0.5, midi: 72, voiced: true, mouth: 0.8, cents: null, targetMidi: null }, live: null, pose, trail: [], countdown: 0, title: '', peek: null }, theme.layout(w, hh));
    theme.state = keep;
    return cv;
  }
}
