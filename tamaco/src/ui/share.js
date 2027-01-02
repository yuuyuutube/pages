// The share dialog: the picture of the result first. The replay is uploaded,
// and gets its link, only when the player asks for one.
import { h, choices } from './dom.js';
import { icon } from './icons.js';

const touch = () => window.matchMedia('(pointer: coarse)').matches;

export class ShareDialog {
  constructor(el) {
    this.el = el; this.session = null;
    el.addEventListener('click', e => { if (e.target === el) this.close(); });
  }
  get isOpen() { return !this.el.hidden; }
  // take.link is kept on the take, so the same one is never uploaded twice.
  // pictures: [{ id, label, name, blob, thumb }], the first one ready; blob may be
  // a function that draws it when it is first chosen. They are picked by small
  // round thumbnails (thumb: a URL, else the first picture's face), without words. The choice decides which
  // picture is saved or sent, never the link.
  // own: false for somebody else's take, where only the link is passed on.
  async open({ take, pictures, upload, own = true }) {
    this.close();
    this.back = document.activeElement;
    const session = this.session = {}, urls = this.urls = [];
    const ready = pictures.map(() => null), img = h('img', { draggable: 'false' });
    const load = i => (ready[i] = ready[i] || (async () => {
      const p = pictures[i], blob = typeof p.blob === 'function' ? await p.blob() : p.blob, url = URL.createObjectURL(blob);
      if (this.session === session) urls.push(url); else URL.revokeObjectURL(url);
      return { url, name: p.name, file: new File([blob], p.name, { type: 'image/png' }) };
    })().catch(e => { ready[i] = null; throw e; }));
    let shown = null, wanted = 0, lost = false;
    const line = this.line = h('p', { role: 'status' }), row = h('div', { class: 'acts' });
    const btn = (ic, label, fn, cls = 'round') => h('button', { class: cls, html: `${icon(ic)}<small>${label}</small>`, onclick: fn });
    const canFile = navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] });
    const save = own && btn('save', '下載圖片', () => { const a = h('a', { href: shown.url, download: shown.name }); document.body.append(a); a.click(); a.remove(); }, 'round main');
    const sendFile = own && canFile && btn('share', '分享圖片', () => navigator.share({ files: [shown.file] }).catch(() => {}));
    const make = btn('link', '製作網址', () => this.make()); // kept plain: every link takes up storage
    const copyLink = async () => { await navigator.clipboard.writeText(take.link); copy.innerHTML = `${icon('check')}<small>已複製</small>`; };
    const sendLink = () => navigator.share({ url: take.link });
    const copy = btn('copy', '複製網址', () => copyLink().catch(() => getSelection().selectAllChildren(line))); // no clipboard: select it for them
    const send = navigator.share && btn('share', '分享網址', () => sendLink().catch(() => {}));
    const show = () => {
      if (take.link) line.textContent = take.link.replace(/^https?:\/\//, '');
      make.hidden = !!take.link; copy.hidden = !take.link; if (send) send.hidden = !take.link;
    };
    this.make = async () => {
      make.disabled = true; line.classList.add('busy'); line.textContent = '正在製作網址';
      try {
        take.link = await (take.linking = take.linking || upload());
        show();
      } catch (e) {
        line.textContent = e.status === 429 ? '現在太多人分享，等一下再試' : '網址沒有做好，再試一次';
      }
      take.linking = null; make.disabled = false; line.classList.remove('busy');
      if (this.session !== session) return; // closed meanwhile
      (take.link ? send || copy : make).focus({ preventScroll: true });
      // Go on with what they wanted; after a long wait the browser may refuse, then they press once more.
      if (take.link) (send && touch() ? sendLink() : copyLink()).catch(() => {});
    };
    row.append(...[save, sendFile, make, copy, send].filter(Boolean));
    const mark = i => { for (const [k, b] of [...pick.children].entries()) { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1; } };
    // Saving and sending wait until the chosen picture is the one on screen.
    const hold = on => { for (const b of [save, sendFile]) if (b) b.disabled = on; };
    const choose = async i => {
      wanted = i; mark(i); hold(true); pick.children[i].focus({ preventScroll: true });
      try {
        const p = await load(i);
        if (this.session === session && wanted === i) {
          shown = p; hold(false); img.src = p.url; img.alt = `成績圖：${pictures[i].label}`;
          if (lost) { lost = false; line.textContent = ''; show(); }
        }
      } catch {
        if (this.session !== session || wanted !== i) return;
        wanted = pictures.findIndex((p, k) => ready[k] && shown && p.name === shown.name); mark(wanted); hold(false);
        if (!line.classList.contains('busy')) { lost = true; line.textContent = '這張圖讀不到，再選一次試試'; }
      }
    };
    shown = await load(0); if (this.session !== session) return;
    const dots = pictures.map(({ id, label, thumb }) => ({ id, label, node: h('span', { class: thumb ? null : 'face', style: `background-image: url("${thumb || shown.url}")` }) }));
    const pick = choices('圖片', dots, pictures[0].id, id => choose(pictures.findIndex(p => p.id === id)), 'row pics');
    pick.hidden = pictures.length < 2;
    img.src = shown.url; img.alt = `成績圖：${pictures[0].label}`;
    this.el.replaceChildren(h('button', { class: 'round x', 'aria-label': '關閉', html: icon('close'), onclick: () => this.close() }), img, pick, line, row);
    show();
    this.el.hidden = false;
    this.el.querySelector('.x').focus({ preventScroll: true });
    for (let i = 1; i < pictures.length; i++) load(i).catch(() => {}); // drawn ahead, so that choosing one is instant; choose() reports a failure
    if (take.linking) this.make(); // closed during the upload and opened again
  }
  close() {
    if (!this.session) return;
    this.el.hidden = true; this.el.replaceChildren();
    this.urls.forEach(u => URL.revokeObjectURL(u)); this.session = null;
    if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true });
  }
}
