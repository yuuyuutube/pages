// Scene change: the performer's face fills the screen, shuts its mouth, and
// opens it again on the next scene. The lens is the same shape as the mouth in
// render/kit.js, so every art direction gets it in its own colours.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const inOut = t => t * t * (3 - 2 * t);

export class Maw {
  constructor(el) { this.el = el; this.busy = false; }
  draw(o, cast) {
    const W = window.innerWidth, H = window.innerHeight, m = Math.min(W, H), cx = W / 2, cy = H * 0.56;
    const a = m * 0.17 + (W * 1.35 - m * 0.17) * o ** 1.4, up = H * 1.9 * o, down = m * 0.02 * (1 - o) + H * 1.9 * o;
    const lens = `M${cx - a} ${cy}Q${cx} ${cy - up} ${cx + a} ${cy}Q${cx} ${cy + down} ${cx - a} ${cy}Z`;
    const eye = Math.max(0, 1 - o * 5), ex = m * 0.13, ey = cy - m * 0.2;
    this.el.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><path fill-rule="evenodd" fill="${cast.head}" d="M0 0H${W}V${H}H0Z${lens}"/><path d="${lens}" fill="none" stroke="${cast.mouth}" stroke-width="${m * 0.018}" stroke-linejoin="round"/><g fill="${cast.eye}" opacity="${eye}"><ellipse cx="${cx - ex}" cy="${ey}" rx="${m * 0.022}" ry="${m * 0.024}"/><ellipse cx="${cx + ex}" cy="${ey}" rx="${m * 0.022}" ry="${m * 0.024}"/></g></svg>`;
  }
  run(from, to, ms, cast) {
    return new Promise(done => {
      const t0 = performance.now();
      const step = () => {
        const u = Math.min(1, (performance.now() - t0) / ms);
        this.draw(from + (to - from) * inOut(u), cast());
        if (u < 1) requestAnimationFrame(step); else done();
      };
      step();
    });
  }
  // swap() changes the scene while the mouth is shut. cast() is read live, so
  // the opening half already wears the new scene's colours.
  async wipe(cast, swap) {
    if (this.busy || reduced.matches) { swap(); return; }
    this.busy = true; this.el.hidden = false;
    try {
      await this.run(1, 0, 300, cast);
      swap();
      await new Promise(r => setTimeout(r, 130));
      await this.run(0, 1, 420, cast);
    } finally { this.el.hidden = true; this.el.innerHTML = ''; this.busy = false; }
  }
}
