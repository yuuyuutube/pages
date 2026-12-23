// Song picker. Every song is drawn from its own level data: one bar per note,
// at its pitch and length, so 輕鬆 and 原譜 visibly differ.
import { icon } from './icons.js';
import { parseChallenge, challengeId } from '../core/songs.js';

const SHORT = { free: '自由', scale: '音階', glide: '滑音', long: '長音' };
const clock = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function contour(chart) {
  const W = 168, H = 52, t = 3, a = chart.notes[0].startMs, b = chart.notes[chart.notes.length - 1].endMs;
  const lo = chart.lowMidi, span = Math.max(1, chart.highMidi - lo);
  const bars = chart.notes.map(n => {
    const x = (n.startMs - a) / (b - a) * W, w = Math.max(2, (n.endMs - n.startMs) / (b - a) * W - 0.4);
    return `<rect x="${x.toFixed(1)}" y="${((1 - (n.midi - lo) / span) * (H - t)).toFixed(1)}" width="${w.toFixed(1)}" height="${t}" rx="${Math.min(1.5, w / 2).toFixed(1)}"/>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bars.join('')}</svg>`;
}

export class SongPicker {
  constructor(el, opts) {
    Object.assign(this, { el, ...opts }); this.level = 'simplified'; this.current = null;
    el.addEventListener('keydown', e => this.key(e));
    el.addEventListener('pointerdown', e => { if (e.target === el) this.close(); });
  }
  get isOpen() { return !this.el.hidden; }

  open(id) {
    this.back = document.activeElement;
    const p = parseChallenge(id);
    if (p) this.level = p.level.id;
    this.current = id; this.el.hidden = false; this.render(); this.focusCurrent();
  }
  close() {
    if (!this.isOpen) return;
    this.el.hidden = true; this.el.replaceChildren();
    if (this.back && this.back.focus && this.back !== document.body) { this.back.focus(); this.back.blur(); }
  }
  pick(id) {
    const p = parseChallenge(id);
    if (p) this.level = p.level.id;
    this.current = id; this.onPick(id);
    const top = this.el.querySelector('.list').scrollTop;
    this.render(); this.el.querySelector('.list').scrollTop = top;
  }
  focusCurrent() { const b = this.el.querySelector('.list [aria-checked="true"]') || this.el.querySelector('.list button'); if (b) b.focus(); }

  render() {
    const cur = parseChallenge(this.current), radio = on => `role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}"`;
    const songs = this.songs.map(s => {
      const id = challengeId(s.id, this.level), c = this.chartOf(id), on = !!cur && cur.song === s;
      return `<button class="song" data-id="${id}" ${radio(on)}${c ? '' : ' disabled'}>${c ? contour(c) : '<i></i>'}<span><b>${s.title}</b><small>${s.composer}</small></span><time>${c ? clock(c.playToMs - c.playFromMs) : ''}</time></button>`;
    });
    const drills = this.exercises.map(x => `<button data-id="${x.id}" aria-label="${x.label}" ${radio(x.id === this.current)}>${SHORT[x.id]}</button>`);
    const levels = this.levels.map(l => `<button data-level="${l.id}" ${radio(l.id === this.level)}>${l.label}</button>`);
    const credit = cur && cur.song.credit;
    this.el.innerHTML = `<div class="sheet">
      <div class="list" role="radiogroup" aria-label="曲目">${songs.join('')}<div class="drills" role="presentation">${drills.join('')}</div></div>
      ${credit ? `<div class="credit"><a href="${credit.url}" target="_blank" rel="noopener">${credit.text}</a></div>` : ''}
      <div class="foot">
        <div class="levels${cur ? '' : ' off'}" role="radiogroup" aria-label="難度">${levels.join('')}</div>
        <button class="round" data-act="close" aria-label="關閉">${icon('close')}</button>
        <button class="round" data-act="demo" aria-label="自動示範"${this.current === 'free' ? ' disabled' : ''}>${icon('auto')}</button>
        <button class="go" data-act="start">${icon('play')}演奏</button>
      </div></div>`;
    for (const b of this.el.querySelectorAll('button')) b.onclick = () => this.act(b.dataset);
  }
  act({ id, level, act }) {
    if (id) { this.pick(id); this.focusCurrent(); }
    else if (level) {
      const cur = parseChallenge(this.current);
      if (cur) this.pick(challengeId(cur.song.id, level));
      this.el.querySelector(`[data-level="${this.level}"]`).focus();
    } else if (act === 'close') this.close();
    else if (act === 'demo') this.onDemo();
    else if (act === 'start') this.onStart();
  }
  key(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    const group = e.target.closest('[role="radiogroup"]');
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (group && step) {
      e.preventDefault();
      const all = [...group.querySelectorAll('button:not(:disabled)')];
      this.act(all[(all.indexOf(e.target) + step + all.length) % all.length].dataset);
    } else if (e.key === 'Enter' && group && group.classList.contains('list')) { e.preventDefault(); this.onStart(); }
    else if (e.key === 'Tab') {
      const all = [...this.el.querySelectorAll('button:not(:disabled):not([tabindex="-1"]), a')], i = all.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    }
  }
}
