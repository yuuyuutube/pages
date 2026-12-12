import { progressEvents, saveField, snapshot } from '../cloud/local.js';

/** @type {AudioContext | undefined} */
let context;

export function soundEnabled() { return snapshot().sound?.value === true; }

for (const type of ['change', 'edit']) {
  progressEvents.addEventListener(type, () => window.dispatchEvent(new Event('oracle:soundchange')));
}

export function toggleSound() {
  const enabled = !soundEnabled();
  saveField('sound', enabled);
  tapSound();
  return enabled;
}

export function resetSound() {
  saveField('sound', false);
}

export function tapSound() {
  if (!soundEnabled() || typeof AudioContext !== 'function') return;
  try {
    context ??= new AudioContext();
    void context.resume().catch(() => {});
    const voice = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime;
    voice.type = 'triangle';
    voice.frequency.setValueAtTime(188, start);
    voice.frequency.exponentialRampToValueAtTime(85, start + .09);
    volume.gain.setValueAtTime(.07, start);
    volume.gain.exponentialRampToValueAtTime(.001, start + .12);
    voice.connect(volume).connect(context.destination);
    voice.start();
    voice.stop(start + .13);
  } catch { /* 聲音缺席時不影響操作。 */ }
}
