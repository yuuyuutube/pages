// Character motion: a small spring system driven only by what the player
// actually does (pitch, glide speed, voice, mouth). Pure and time-stepped, so
// every art direction can draw it in its own material.
//
// The name is TAMACO; the look is an original placeholder: a soft round head on a
// springy stem. Nothing here depends on any existing brand's design.

class Spring {
  constructor(value, k, c) { this.x = value; this.v = 0; this.k = k; this.c = c; this.target = value; }
  step(dt) {
    // Semi-implicit Euler, sub-stepped by the caller for stability.
    const a = this.k * (this.target - this.x) - this.c * this.v;
    this.v += a * dt; this.x += this.v * dt;
    return this.x;
  }
  kick(dv) { this.v += dv; }
}

export class CharacterBody {
  constructor() { this.reset(); }
  reset() {
    this.lift = new Spring(0.5, 60, 9);       // stem height from pitch (0 low → 1 high)
    this.squash = new Spring(1, 340, 11);     // head squash (<1 flat, >1 tall)
    this.tilt = new Spring(0, 70, 7);         // lean from glide speed (radians)
    this.lag = new Spring(0, 110, 6);         // head follow-through behind the stem
    this.mouth = new Spring(0, 700, 22);      // visible mouth opening
    this.belt = new Spring(0, 8, 5);          // posture while sustaining
    this.eyes = new Spring(0, 90, 14);        // 0 open → 1 closed
    this.bow = new Spring(0, 40, 7);          // end-of-performance gesture
    this.droop = new Spring(0, 30, 8);
    this.prevMidi = null; this.pitchVel = 0; this.wobble = 0; this.wobblePhase = 0;
    this.voicedFor = 0; this.time = 0; this.blinkAt = 2.5; this.blink = 0;
    this.wasVoiced = false; this.outcome = null; this.outcomeT = 0;
  }
  // outcome: 'bravo' | 'fine' | 'flop' | null
  setOutcome(outcome) { this.outcome = outcome; this.outcomeT = 0; }
  // input: { dtMs, pitchNorm (0..1), midi, voiced, mouth (0..1) }
  update({ dtMs, pitchNorm, midi, voiced, mouth }) {
    const dt = Math.min(0.05, Math.max(0, dtMs / 1000));
    if (dt === 0) return this.pose();
    this.time += dt;
    // Pitch velocity in semitones per second, lightly smoothed.
    if (this.prevMidi !== null && midi != null) {
      const v = (midi - this.prevMidi) / dt;
      const dv = v - this.pitchVel;
      this.pitchVel += dv * Math.min(1, dt * 30);
      // Rapid back-and-forth (vibrato, frantic sliding) feeds a jiggle.
      this.wobble = Math.min(1, this.wobble * Math.exp(-dt * 3) + Math.abs(dv) * dt * 0.012);
    }
    if (midi != null) this.prevMidi = midi;
    this.wobblePhase += dt * (9 + this.wobble * 6);

    if (voiced && !this.wasVoiced) { this.squash.kick(-5.5); this.lag.kick(-0.6); }
    if (!voiced && this.wasVoiced) { this.squash.kick(3.2); }
    this.wasVoiced = voiced;
    this.voicedFor = voiced ? this.voicedFor + dt : 0;

    this.lift.target = pitchNorm;
    this.tilt.target = Math.max(-0.42, Math.min(0.42, -this.pitchVel * 0.012));
    this.lag.target = this.tilt.x * 0.8;
    this.mouth.target = voiced ? 0.25 + 0.75 * mouth : 0;
    this.belt.target = voiced ? Math.min(1, this.voicedFor / 2.2) : 0;
    // Eyes squeeze shut while holding a long note, and blink when idle.
    this.blinkAt -= dt;
    if (this.blinkAt <= 0) { this.blink = 0.12; this.blinkAt = 2.2 + ((this.time * 7.3) % 1) * 3; }
    this.blink = Math.max(0, this.blink - dt);
    let eyes = Math.max(0, (this.belt.x - 0.55) * 1.6);
    if (this.blink > 0) eyes = 1;

    // End gestures.
    this.outcomeT += dt;
    this.bow.target = this.outcome === 'bravo' ? (this.outcomeT < 1.1 ? 1 : 0.15) : this.outcome === 'fine' ? (this.outcomeT < 0.6 ? 0.45 : 0) : 0;
    this.droop.target = this.outcome === 'flop' ? 1 : 0;
    if (this.outcome === 'flop') eyes = Math.max(eyes, 0.55);
    if (this.outcome === 'bravo' && this.outcomeT > 0.2 && this.outcomeT < 1.1) eyes = 1;
    this.eyes.target = eyes;

    const sub = Math.ceil(dt / 0.004), h = dt / sub;
    for (let i = 0; i < sub; i++) for (const s of [this.lift, this.squash, this.tilt, this.lag, this.mouth, this.belt, this.eyes, this.bow, this.droop]) s.step(h);
    return this.pose();
  }
  pose() {
    const breath = Math.sin(this.time * 1.6) * 0.012 * (1 - this.belt.x);
    const jiggle = Math.sin(this.wobblePhase) * this.wobble;
    return {
      lift: this.lift.x * (1 - 0.6 * this.droop.x),
      squash: this.squash.x + breath - 0.1 * this.droop.x,
      tilt: this.tilt.x + jiggle * 0.06,
      lag: this.lag.x + jiggle * 0.08,
      mouth: Math.max(0, this.mouth.x),
      eyes: Math.max(0, Math.min(1, this.eyes.x)),
      belt: this.belt.x,
      bow: this.bow.x,
      droop: this.droop.x,
      wobble: this.wobble,
      jiggle,
      pitchVel: this.pitchVel,
      time: this.time,
    };
  }
}
