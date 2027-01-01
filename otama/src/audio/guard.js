// Keeps the sound alive when the player leaves the browser and comes back.
//
// iOS interrupts the AudioContext, and on return it can be stuck, never answer
// resume(), or claim to be running while silent. Page code cannot tell, so on
// iPhone and iPad every return asks for one tap, and that tap swaps in a new
// context. Elsewhere the player is asked only when the clock really stands still.
export const isIOS = (nav = globalThis.navigator) => !!nav && (/iP(hone|ad|od)/.test(nav.userAgent) || (/Mac/.test(nav.platform || '') && nav.maxTouchPoints > 1));

export class SoundGuard {
  // busy(): a piece is sounding, so the context must not be swapped.
  // onAsk(): a tap is needed before sound can be trusted.
  constructor(rig, { busy, onAsk, ios = isIOS(), wait = ms => new Promise(r => setTimeout(r, ms)), hidden = () => document.hidden }) {
    Object.assign(this, { rig, busy, onAsk, ios, wait, hidden, stale: false });
    // Calls, Siri or a headset can interrupt the sound without leaving the page.
    rig.onState = state => { if (state !== 'running') this.verify(); };
  }
  listen() {
    // Capture: runs before the button's own handler, so the sound is ready for it.
    for (const t of ['touchend', 'click', 'keydown']) window.addEventListener(t, () => this.gesture(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.comeBack(); });
    window.addEventListener('pageshow', e => { if (e.persisted) this.comeBack(); });
  }
  gesture() {
    const { rig } = this;
    if (!rig.ctx) return;
    if ((this.stale || rig.ctx.state === 'interrupted') && !this.busy()) { this.stale = false; rig.renew(); this.resume(); }
    else if (rig.ctx.state === 'running') return;
    else this.resume();
    this.verify();
  }
  async comeBack() {
    const ctx = this.rig.ctx;
    if (!ctx) return;
    if (this.ios) {
      this.stale = true;
      this.onAsk();
      await Promise.race([ctx.suspend().catch(() => {}), this.wait(300)]);
      if (ctx !== this.rig.ctx || this.hidden()) return;
    }
    this.resume();
    this.verify();
  }
  // Is time really moving? If not, the context is not to be trusted.
  async verify() {
    const ctx = this.rig.ctx;
    await this.wait(300);
    const t = ctx.currentTime;
    await this.wait(300);
    if (ctx !== this.rig.ctx || this.hidden()) return;
    if (ctx.state !== 'running' || ctx.currentTime === t) { this.stale = true; this.onAsk(); }
  }
  // After a gesture: wait until time moves. false = tap again, for another new context.
  async opened(tries = 38) {
    const ctx = this.rig.ctx, t = ctx.currentTime;
    for (let i = 0; i < tries; i++) { if (ctx.state === 'running' && ctx.currentTime > t) return true; await this.wait(40); }
    if (ctx === this.rig.ctx) this.stale = true;
    return false;
  }
  resume() { const c = this.rig.ctx; if (c.state !== 'running') c.resume().catch(() => {}); }
}
