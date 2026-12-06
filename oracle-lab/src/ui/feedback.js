import { config } from '../app/config.js';

/** @type {ReturnType<typeof setTimeout> | undefined} */
let timeout;

/** @param {string} message */
export function announce(message) {
  const status = document.getElementById('announcement');
  if (!status) return;
  clearTimeout(timeout);
  status.textContent = message;
  timeout = setTimeout(() => { status.textContent = ''; }, config.motion.toastMs);
}
