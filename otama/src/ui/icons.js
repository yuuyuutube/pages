// One consistent stroke icon set (24 × 24, 1.6 px, round caps).
const P = {
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  restart: '<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5V8h3.5"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>',
  ear: '<path d="M7 10a5 5 0 1 1 10 0c0 3-2.5 4-3 6.5-.4 2-1.8 3-3.4 3"/><path d="M10 10a2 2 0 1 1 4 0"/>',
  auto: '<circle cx="12" cy="12" r="8"/><path d="M8 13.5c1.2-3 2.5-3 4 0s2.8 3 4 0"/>',
  songs: '<circle cx="7" cy="17" r="2.5"/><path d="M9.5 17V5.5l9-2V15"/><circle cx="16" cy="15" r="2.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  sliders: '<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
};
export const icon = name => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;
