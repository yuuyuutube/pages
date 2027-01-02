// Song select. Every song is drawn from its own level data: one bar per note,
// at its pitch and length, so 輕鬆 and 原譜 visibly differ. Saved performances
// sit behind the second tab, drawn from the pitch that was really played.
// Choosing a song also plays its best-known phrase: meanwhile its picture shows
// just that phrase, lit note by note. Choosing it again stops.
import { icon } from './icons.js';
import { h, blooms, trapTab } from './dom.js';
import { parseChallenge, challengeId, lengthsOf } from '../core/songs.js';

const SHORT = { free: '自由', scale: '音階', glide: '滑音', long: '長音' };
const clock = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const day = at => { const d = new Date(at); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

function contour(chart) {
  const W = 168, H = 52, t = 3, a = chart.notes[0].startMs, b = chart.notes[chart.notes.length - 1].endMs;
  const lo = chart.lowMidi, span = Math.max(1, chart.highMidi - lo);
  const bars = chart.notes.map(n => {
    const x = (n.startMs - a) / (b - a) * W, w = Math.max(2, (n.endMs - n.startMs) / (b - a) * W - 0.4);
    return `<rect x="${x.toFixed(1)}" y="${((1 - (n.midi - lo) / span) * (H - t)).toFixed(1)}" width="${w.toFixed(1)}" height="${t}" rx="${Math.min(1.5, w / 2).toFixed(1)}"/>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bars.join('')}</svg>`;
}
const fragment = html => document.createRange().createContextualFragment(html);

// The voiced pitch line of a take, thinned to what 168 px can show.
export function takeLine(log) {
  const W = 168, H = 52, f = log.frames, n = f.t.length, a = f.t[0], b = f.t[n - 1], step = Math.max(1, Math.floor(n / 420));
  let lo = 127, hi = 0, d = '', open = false;
  for (let i = 0; i < n; i++) if (f.v[i]) { lo = Math.min(lo, f.midi[i]); hi = Math.max(hi, f.midi[i]); }
  for (let i = 0; i < n; i += step) {
    if (!f.v[i]) { open = false; continue; }
    d += `${open ? 'L' : 'M'}${((f.t[i] - a) / Math.max(1, b - a) * W).toFixed(1)} ${(3 + (1 - (f.midi[i] - lo) / Math.max(1, hi - lo)) * (H - 6)).toFixed(1)}`; open = true;
  }
  return `<svg class="line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}

export class SongPicker {
  constructor(el, opts) {
    Object.assign(this, { el, ...opts }); this.level = 'simplified'; this.length = 'part'; this.current = null; this.tab = 'songs'; this.asking = null; this.heard = null;
    el.addEventListener('keydown', e => this.key(e));
  }
  get isOpen() { return !this.el.hidden; }

  // Level and length stay as chosen from song to song; a song with one length leaves the choice alone.
  follow(id) {
    const p = parseChallenge(id);
    if (p) this.level = p.level.id;
    if (p && p.song.whole) this.length = p.length.id;
  }
  idOf(song, level = this.level, length = this.length) { return challengeId(song.id, level, song.whole ? length : 'part'); }
  open(id, tab = 'songs') {
    this.follow(id);
    this.current = id; this.tab = tab; this.asking = null; this.el.hidden = false; this.render(); this.focusCurrent();
  }
  close() { this.el.hidden = true; this.el.replaceChildren(); }
  pick(id) {
    this.follow(id);
    this.current = id; this.onPick(id);
    const top = this.el.querySelector('.list').scrollTop;
    this.render(); this.el.querySelector('.list').scrollTop = top;
  }
  focusCurrent() { const b = this.el.querySelector('.list [aria-checked="true"]') || this.el.querySelector('.list button'); if (b) b.focus({ preventScroll: false }); }

  // What is being previewed: { id, chart } (chart = the phrase), or null.
  setPreview(p) {
    const was = this.heard; this.heard = p; this.lit = -1;
    if (was && (!p || p.id !== was.id)) this.redraw(was.id);
    if (p) this.redraw(p.id);
  }
  redraw(id) {
    const card = this.el.querySelector(`.song[data-id="${id}"]`), on = !!this.heard && this.heard.id === id;
    if (!card) return;
    card.classList.toggle('heard', on);
    card.querySelector('svg').replaceWith(fragment(contour(on ? this.heard.chart : this.chartOf(id))));
  }
  // Light the notes up to song time ms.
  light(ms) {
    if (!this.heard) return;
    const notes = this.heard.chart.notes; let k = -1;
    while (k + 1 < notes.length && notes[k + 1].startMs <= ms) k++;
    if (k === this.lit) return;
    this.lit = k;
    this.el.querySelectorAll('.song.heard rect').forEach((r, i) => { r.classList.toggle('on', i < k); r.classList.toggle('now', i === k); });
  }

  render() {
    const takes = this.takes();
    if (!takes.length) this.tab = 'songs';
    const tabs = takes.length ? `<div class="tabs" role="tablist">${[['songs', '曲目'], ['takes', '收藏']].map(([id, t]) => `<button role="tab" data-tab="${id}" aria-selected="${this.tab === id}">${t}</button>`).join('')}</div>` : '';
    this.el.innerHTML = `<div class="sheet">${tabs}${this.tab === 'takes' ? '<div class="list takes"></div>' : this.songsHtml()}</div>`;
    if (this.tab === 'takes') this.renderTakes(takes);
    if (this.heard) this.redraw(this.heard.id);
    for (const b of this.el.querySelectorAll('button[data-id],button[data-level],button[data-length],button[data-act],button[data-tab]')) b.onclick = () => this.act(b.dataset);
  }
  songsHtml() {
    const cur = parseChallenge(this.current), radio = on => `role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}"`;
    const songs = this.songs.map(s => {
      const id = this.idOf(s), c = this.chartOf(id), on = !!cur && cur.song === s, best = this.bestOf(id);
      return `<button class="song" data-id="${id}" ${radio(on)}${c ? '' : ' disabled'}>${c ? contour(c) : '<i></i>'}<span><b>${s.title}</b><small>${s.composer}</small></span><span class="end"><time>${c ? clock(c.playToMs - c.playFromMs) : ''}</time>${best ? blooms(best.flowers) : ''}</span></button>`;
    });
    const drills = this.exercises.map(x => `<button data-id="${x.id}" aria-label="${x.label}" ${radio(x.id === this.current)}>${SHORT[x.id]}</button>`);
    const levels = this.levels.map(l => `<button data-level="${l.id}" ${radio(l.id === this.level)}>${l.label}</button>`);
    const lengths = cur && cur.song.whole ? lengthsOf(cur.song).map(l => { const c = this.chartOf(this.idOf(cur.song, this.level, l.id)); return `<button data-length="${l.id}" ${radio(l.id === this.length)}>${l.label}${c ? `<time>${clock(c.playToMs - c.playFromMs)}</time>` : ''}</button>`; }) : [];
    const credit = cur && cur.song.credit;
    return `<div class="list" role="radiogroup" aria-label="曲目">${songs.join('')}<div class="drills" role="presentation">${drills.join('')}</div></div>
      ${credit ? `<div class="credit"><a href="${credit.url}" target="_blank" rel="noopener">${credit.text}</a></div>` : ''}
      ${lengths.length ? `<div class="lengths"><div class="levels" role="radiogroup" aria-label="長度">${lengths.join('')}</div></div>` : ''}
      <div class="foot">
        <div class="levels${cur ? '' : ' off'}" role="radiogroup" aria-label="難度">${levels.join('')}</div>
        <button class="round" data-act="settings">${icon('sliders')}<small>設定</small></button>
        <button class="round" data-act="demo"${this.current === 'free' ? ' disabled' : ''}>${icon('auto')}<small>示範</small></button>
        <button class="go" data-act="start">${icon('play')}演奏</button>
      </div>`;
  }
  // Built as nodes: titles inside saved takes are data, not markup.
  renderTakes(takes) {
    this.el.querySelector('.list').append(...takes.map(t => {
      const row = h('button', { class: 'song', 'data-take': t.id, 'aria-label': `重播 ${t.title}`, onclick: () => this.onTake(t) },
        h('i', { html: takeLine(t.log) }), h('span', {}, h('b', {}, t.title), h('small', {}, t.award)),
        h('span', { class: 'end' }, h('time', {}, day(t.at)), t.flowers ? h('i', { html: blooms(t.flowers) }) : null));
      const ask = this.asking === t.id;
      const del = h('button', { class: `round del${ask ? ' ask' : ''}`, 'data-del': t.id, 'aria-label': ask ? `確定刪除 ${t.title}` : `刪除 ${t.title}`, html: ask ? '<small>刪除？</small>' : icon('trash'),
        onclick: async () => { if (ask) { this.asking = null; await this.onDelete(t); this.render(); this.focusCurrent(); } else { this.asking = t.id; this.render(); this.el.querySelector('.ask').focus(); } },
        onblur: () => { if (ask && this.asking === t.id) { this.asking = null; if (this.isOpen && this.tab === 'takes') setTimeout(() => this.isOpen && this.tab === 'takes' && !this.asking && this.render(), 150); } } });
      return h('div', { class: 'take' }, row, del);
    }));
  }
  act({ id, level, length, act, tab }) {
    if (id) {
      const stop = !!this.heard && this.heard.id === id;
      this.onStop();
      this.pick(id); this.focusCurrent();
      if (!stop) this.onPreview(id);
    }
    else if (level || length) {
      const cur = parseChallenge(this.current);
      const sounding = !!this.heard;
      this.onStop();
      if (cur) this.pick(this.idOf(cur.song, level, length));
      if (sounding && cur) this.onPreview(this.current);
      this.el.querySelector(level ? `[data-level="${this.level}"]` : `[data-length="${this.length}"]`).focus();
    } else if (tab) { this.onStop(); this.tab = tab; this.asking = null; this.render(); this.el.querySelector(`[data-tab="${tab}"]`).focus(); }
    else if (act === 'settings') this.onSettings();
    else if (act === 'demo') this.onDemo();
    else if (act === 'start') this.onStart();
  }
  key(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.onBack(); return; }
    const group = e.target.closest('[role="radiogroup"]');
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (group && step) {
      e.preventDefault();
      const all = [...group.querySelectorAll('button:not(:disabled)')];
      this.act(all[(all.indexOf(e.target) + step + all.length) % all.length].dataset);
    } else if (e.key === 'Enter' && group && group.classList.contains('list')) { e.preventDefault(); this.onStart(); }
    else trapTab(this.el, e);
  }
}
