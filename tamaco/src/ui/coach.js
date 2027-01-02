// Shows what the first lesson (core/lesson.js) asks for: a few words in the
// score, and a fingertip where the hand should be.
import { ease } from '../render/kit.js';

const CUES = { ready: '跟著唱', again: '再一次', end: '就是這樣' };

// needs → words. hand: 'two' (neck and mouth pad), 'one' (the neck also sounds), 'mouse'.
// flip: down is the high end.
export function coachText({ needs, cue }, hand, flip = false) {
  if (needs.includes('stop')) return '放開';
  const pitch = needs.find(n => n === 'up' || n === 'down'), move = hand === 'mouse' ? '移' : '滑';
  const go = pitch && `往${(pitch === 'up') !== flip ? '上' : '下'}${move}`;
  if (go) return needs.includes('voice') ? `按住，${go}` : go;
  if (needs.includes('voice')) return { two: '按住發聲', one: '按住琴頸', mouse: '按住滑鼠' }[hand];
  return CUES[cue] || '';
}

export class Coach {
  constructor(el) {
    this.el = el; [this.slide, this.press] = el.querySelectorAll('i'); this.line = el.querySelector('p');
  }
  hide() { this.el.hidden = true; this.line.textContent = ''; }
  // at: the words' place. slide: { from, to } points for the pitch hand, or null. press: a point, or null.
  show({ text, at, slide, press, still, now }) {
    this.el.hidden = false;
    if (this.line.textContent !== text) this.line.textContent = text;
    this.line.style.left = `${at[0]}px`; this.line.style.top = `${at[1]}px`;
    const put = (i, p) => { i.hidden = !p; if (p) i.style.transform = `translate(${p[0]}px, ${p[1]}px)`; };
    const u = still ? 1 : ease(Math.min(1, (now % 1500) / 900));
    put(this.slide, slide && [slide.to[0], slide.from[1] + (slide.to[1] - slide.from[1]) * u]);
    put(this.press, press);
  }
}
