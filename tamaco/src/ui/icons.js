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
  save: '<path d="M12 4.5v10M8 11l4 4 4-4"/><path d="M5 15.500v3.500h14v-3.500"/>',
  check: '<path d="M5.500 12.500l4.200 4.200 8.800-9.400"/>',
  chart: '<path d="M4.500 15c2-6 4-6 5.500-1.500s3.500 3.500 4.500-1.500 2.500-5 5-4.500"/><path d="M4.500 19.500h15"/>',
  sound: '<path d="M4.500 9.500v5h3.500l4.500 4v-13l-4.500 4z"/><path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.500a7.800 7.800 0 0 1 0 11"/>',
  share: '<path d="M12 14.500v-10M8 8l4-4 4 4"/><path d="M8 11.500H5.500v8h13v-8H16"/>',
  link: '<path d="M10.200 13.800a3.600 3.600 0 0 0 5.100 0l3-3a3.600 3.600 0 0 0-5.100-5.100l-1.200 1.200"/><path d="M13.800 10.200a3.600 3.600 0 0 0-5.100 0l-3 3a3.600 3.600 0 0 0 5.100 5.100l1.200-1.200"/>',
  copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="1.500"/><path d="M15.500 8.500v-4h-11v11h4"/>',
  trash: '<path d="M5.500 7.500h13M10 7.500v-2h4v2M7.500 7.500l.8 11.500h7.400l.8-11.500"/>',
};
export const icon = name => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;
