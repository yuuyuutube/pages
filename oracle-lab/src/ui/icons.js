const paths = {
  heart: 'M12 20 4.8 13C.2 8.3 7 3.1 12 8c5-4.9 11.8.3 7.2 5Z',
  handshake: 'm2 11 4-6 4 2m12 4-4-6-4 2h-3L8 10q-1 2 2 2l2-2 6 5-3 4-2-1-1 1-2-1-1 1-4-4-3-4m16 4 4-4m-6 6-3-3m0 4-2-2',
  question: 'M9 8a3 3 0 1 1 5 2.2c-1.5 1-2 2-2 3.8m0 3h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z',
  home: 'M3 11.2 12 4l9 7.2M5.5 10v9h13v-9M10 19v-5h4v5',
  profile: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1Z',
  gallery: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  pillars: 'M3.5 5h4v14h-4zM10 5h4v14h-4zM16.5 5h4v14h-4zM4 10h3m3 4h4m3-4h3',
  stars: 'M12 3v12m-6-6h12m-10.5-4.5 9 9m0-9-9 9M5 16v5m-2.5-2.5h5M19 15v5m-2.5-2.5h5',
  compass: 'M12 3 19 5l2 7-2 7-7 2-7-2-2-7 2-7zM9 10l7-2-2 7-6 2z',
  timeline: 'M3.5 17.5h17M6 17.5v-4m6 4V6m6 11.5v-7M4 6h4m8 0h4',
  flask: 'M9 4h6m-5 0v6l-5 8a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-8V4M8 15h8',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10',
  mute: 'M4 9h4l5-4v14l-5-4H4zM16 10l4 4m0-4-4 4',
  chevron: 'm6 9 6 6 6-6',
  right: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6-6-6 6 6 6',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12 4 4L19 6',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5m0-8h.01',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 1 1 8 0v3',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3a12 12 0 0 1 0 18a12 12 0 0 1 0-18Z',
  pencil: 'M5 16 15 6l3 3-10 10H5zM14 7l3 3m1-4 1-1',
  copy: 'M9 8h10v12H9zM6 16H4V4h10v2',
  pin: 'm9 4 6 0-1 5 3 4v1H7v-1l3-4zM12 14v6',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 10v6m4-6v6',
  import: 'M12 4v12m-4-4 4 4 4-4M4 16v4h16v-4',
  export: 'M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4',
  play: 'm8 5 12 7-12 7z',
  skip: 'm5 6 10 6-10 6zM18 6v12',
  card: 'M3 6h18v12H3zM7 10h4m-4 4h10',
  book: 'M12 6c-2.5-2-5.5-2-9-1v13c3.5-1 6.5-1 9 1 2.5-2 5.5-2 9-1V5c-3.5-1-6.5-1-9 1Zm0 0v13',
  swap: 'M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4',
  fiction: 'M4 5h16v6a8 8 0 0 1-16 0zM8 10h2m4 0h2m-6 4q2 2 4 0',
  thread: 'M5 18a3 3 0 1 1 0-6c4 0 4 6 8 6s5-8 1-9-6 3-2 4 6-1 7-5',
  group: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7 0a2.5 2.5 0 1 0 0-5M3 19v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1m2-6a4 4 0 0 1 4 4v2',
  moon: 'M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5Z',
  bodygraph: 'm12 3 3 5H9l3-5Zm0 5v3m-3 0h6v5H9zm-5 7h4v4H4zm12 0h4v4h-4zM9 15l-2 3m8-3 2 3',
};

/** @param {string} name @returns {SVGSVGElement} */
export function icon(name) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', 'icon');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', paths[/** @type {keyof typeof paths} */ (name)] ?? paths.info);
  svg.append(path);
  return svg;
}
