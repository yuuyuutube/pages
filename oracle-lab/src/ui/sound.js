const key = 'oracle-lab:sound';
let enabled = false;
/** @type {AudioContext | undefined} */
let context;
try { enabled = localStorage.getItem(key) === 'on'; } catch { /* 偏好不可用時保持靜音。 */ }
window.addEventListener('storage', (event) => {
  if (event.key !== key && event.key !== null) return;
  enabled = event.newValue === 'on';
  window.dispatchEvent(new Event('oracle:soundchange'));
});

export function soundEnabled() { return enabled; }

export function toggleSound() {
  enabled = !enabled;
  try {
    if (enabled) localStorage.setItem(key, 'on');
    else localStorage.removeItem(key);
  } catch { /* 拒絕持久化時，本次操作仍有效。 */ }
  tapSound();
  return enabled;
}

export function resetSound() {
  enabled = false;
  try { localStorage.removeItem(key); } catch { /* 儲存功能受限制。 */ }
}

export function tapSound() {
  if (!enabled || typeof AudioContext !== 'function') return;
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
