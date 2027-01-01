// The share dialog: the picture of the result first. The replay is uploaded,
// and gets its link, only when the player asks for one.
import { h } from './dom.js';
import { icon } from './icons.js';

const touch = () => window.matchMedia('(pointer: coarse)').matches;

export class ShareDialog {
  constructor(el) {
    this.el = el; this.image = null;
    el.addEventListener('click', e => { if (e.target === el) this.close(); });
  }
  get isOpen() { return !this.el.hidden; }
  // take.link is kept on the take, so the same one is never uploaded twice.
  // own: false for somebody else's take, where only the link is passed on.
  open({ take, blob, name, upload, own = true }) {
    this.close();
    this.back = document.activeElement;
    const file = new File([blob], name, { type: 'image/png' });
    this.image = URL.createObjectURL(blob);
    const line = this.line = h('p', { role: 'status' }), row = h('div', { class: 'acts' });
    const btn = (ic, label, fn, cls = 'round') => h('button', { class: cls, html: cls === 'go' ? `${icon(ic)}${label}` : `${icon(ic)}<small>${label}</small>`, onclick: fn });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] });
    const save = own && btn('save', '下載圖片', () => { const a = h('a', { href: this.image, download: name }); document.body.append(a); a.click(); a.remove(); });
    const sendFile = own && canFile && btn('share', '分享圖片', () => navigator.share({ files: [file] }).catch(() => {}));
    const make = btn('link', '製作網址', () => this.make(), 'go');
    const copyLink = async () => { await navigator.clipboard.writeText(take.link); copy.innerHTML = `${icon('check')}<small>已複製</small>`; };
    const sendLink = () => navigator.share({ url: take.link });
    const copy = btn('copy', '複製網址', () => copyLink().catch(() => getSelection().selectAllChildren(line))); // no clipboard: select it for them
    const send = navigator.share && btn('share', '分享網址', () => sendLink().catch(() => {}));
    const show = () => {
      if (take.link) line.textContent = take.link.replace(/^https?:\/\//, '');
      make.hidden = !!take.link; copy.hidden = !take.link; if (send) send.hidden = !take.link;
    };
    const mine = this.image;
    this.make = async () => {
      make.disabled = true; line.classList.add('busy'); line.textContent = '正在製作網址';
      try {
        take.link = await (take.linking = take.linking || upload());
        show();
      } catch (e) {
        line.textContent = e.status === 429 ? '現在太多人分享，等一下再試' : '網址沒有做好，再試一次';
      }
      take.linking = null; make.disabled = false; line.classList.remove('busy');
      if (this.image !== mine) return; // closed meanwhile
      (take.link ? send || copy : make).focus({ preventScroll: true });
      // Go on with what they wanted; after a long wait the browser may refuse, then they press once more.
      if (take.link) (send && touch() ? sendLink() : copyLink()).catch(() => {});
    };
    row.append(...[save, sendFile, make, copy, send].filter(Boolean));
    this.el.replaceChildren(h('button', { class: 'round x', 'aria-label': '關閉', html: icon('close'), onclick: () => this.close() }), h('img', { src: this.image, alt: '成績圖', draggable: 'false' }), line, row);
    show();
    this.el.hidden = false;
    this.el.querySelector('.x').focus({ preventScroll: true });
    if (take.linking) this.make(); // closed during the upload and opened again
  }
  close() {
    if (!this.image) return;
    this.el.hidden = true; this.el.replaceChildren();
    URL.revokeObjectURL(this.image); this.image = null;
    if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true });
  }
}
