// How the house takes a finished piece: read from the flowers alone, so a shared
// replay gets the same reception as the night itself. Numbers only; the people are
// drawn in ui/crowd.js and heard through audio/rig.js.

// clap / stand: the share of the house that does it. cries: how many shout BRAVO!
// sec: how long it lasts. lone: a single person claps, and wishes they had not begun.
const HOUSE = {
  1: { clap: 0, stand: 0, cries: 0, petals: 0, sec: 3.4, lone: true },
  2: { clap: 0.3, stand: 0, cries: 0, petals: 0, sec: 2.5 },
  3: { clap: 0.7, stand: 0, cries: 0, petals: 0, sec: 3 },
  4: { clap: 1, stand: 0.35, cries: 3, petals: 0, sec: 4.2 },
  5: { clap: 1, stand: 1, cries: 8, petals: 46, sec: 6 },
};
// An improvisation has no points (and no flowers): a friendly small hand.
export const cheerOf = flowers => ({ size: flowers || 2, ...HOUSE[flowers || 2] });

// When each BRAVO! goes up, in seconds of the applause; heard and seen together.
export const cryAt = i => 0.35 + i * 0.52;
export const cryCalls = cheer => Array.from({ length: cheer.cries }, (_, i) => ({ at: cryAt(i), kind: 'bravo', people: 1 + i % 3, vol: 0.5, rate: [1, 1.1, 0.92, 1.05][i % 4] }));

// The lone clapper, in seconds: keen, then unsure, then one more for politeness.
export const LONE_CLAPS = [0.15, 0.6, 1.08, 1.75, 2.9];
// 0 = hands together, 1 = apart; at second t of the lone applause.
export function loneHands(t) {
  const near = Math.min(...LONE_CLAPS.map(c => Math.abs(t - c)));
  return Math.min(1, near / 0.2);
}
