import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { longitudeLabel } from './engine.js';
import { concepts, houses, planets, pointName, signs } from './knowledge.js';
import { planetPaths, strokeSymbol, zodiacPaths } from './symbols.js';

/** @typedef {import('./engine.js').AstrologyResult} AstrologyResult */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {ReturnType<typeof import('./engine.js').transitsAt>} Transits */
/** @typedef {ReturnType<typeof makeShare>} Share */

/**
 * Latest advanced results viewed on the page. Each entry is optional and replaced when the panel recalculates.
 * @typedef {{
 *   return?: { kind: 'solar' | 'lunar', when: string, location: string, atBirthPlace: boolean, chart: import('./engine.js').NatalChart },
 *   relocation?: { location: string, chart: import('./engine.js').NatalChart },
 *   progressions?: ReturnType<typeof import('./techniques.js').progressions>,
 *   profection?: ReturnType<typeof import('./techniques.js').profection>,
 *   releasing?: { lot: string, periods: ReturnType<typeof import('./techniques.js').zodiacalReleasing> },
 *   directions?: ReturnType<typeof import('./techniques.js').primaryDirections>,
 *   search?: ReturnType<typeof import('./techniques.js').searchAspects>,
 *   synastry?: { partner: string } & ReturnType<typeof import('./techniques.js').synastry>,
 *   composite?: { partner: string, chart: import('./engine.js').NatalChart },
 * }} Techniques
 */

/** Withhold names of the second person and angles that, with a return instant, would reveal the birth place.
 * @param {Techniques | null} techniques @param {ExportPrivacy} privacy */
function shareTechniques(techniques, privacy) {
  if (!techniques) return null;
  const { synastry, composite, ...rest } = techniques;
  /** @template {{ partner: string }} T @param {T} entry @returns {Omit<T, 'partner'> & { partner?: string }} */
  const named = ({ partner, ...entry }) => privacy.includeNickname ? { partner, ...entry } : entry;
  const hidden = rest.return?.atBirthPlace && !privacy.includeBirthPlace;
  return {
    ...rest,
    ...(rest.return && hidden ? { return: { ...rest.return, chart: { ...rest.return.chart, angles: null, cusps: [],
      bodies: rest.return.chart.bodies.map((body) => ({ ...body, house: null })) } } } : {}),
    ...(synastry ? { synastry: named(synastry) } : {}),
    ...(composite ? { composite: named(composite) } : {}),
  };
}

/** @param {AstrologyResult} result @param {number} active @param {Profile} profile
 * @param {ExportPrivacy} privacy @param {Transits | null} transits @param {Techniques | null} [techniques] */
export function makeShare(result, active, profile, privacy, transits, techniques = null) {
  const { normalized, ...record } = result;
  const { date, time, place } = profile.birth;
  const includedBirthDetails = {
    ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
    ...(privacy.includeBirthDate ? { date, solarDate: normalized.solar } : {}),
    ...(privacy.includeBirthTime ? { time } : {}),
    ...(privacy.includeBirthPlace ? { place } : {}),
  };
  if (record.kind === 'window') {
    const { range, ...window } = record;
    return { ...window, includedBirthDetails, ...(privacy.includeBirthTime ? { range } : {}), glossary: concepts };
  }
  const charts = record.charts.map(({ utc, ...chart }) => ({
    ...chart, ...(privacy.includeBirthDate && privacy.includeBirthTime && privacy.includeBirthPlace ? { utc } : {}),
  }));
  return { ...record, charts, activeCandidate: active + 1, includedBirthDetails, transits,
    techniques: shareTechniques(techniques, privacy), glossary: concepts };
}

/** @param {{ from: string, to: string, name: string, deviation: number }[]} items @param {string} left @param {string} right */
const pairLines = (items, left, right) => items.map(({ from, to, name, deviation }) =>
  `- ${left}${pointName(from)}與${right}${pointName(to)} · ${name} · 偏差 ${deviation.toFixed(2)}°`);
/** @param {import('./engine.js').NatalChart} chart */
const chartLines = (chart) => [
  chart.angles ? `- 上升 ${longitudeLabel(chart.angles.ascendant)} · 天頂 ${longitudeLabel(chart.angles.midheaven)}` : '- 上升、天頂與宮位不列出',
  ...chart.bodies.map(({ id, longitude, house }) => `- ${planets[id].name} · ${longitudeLabel(longitude)}${house ? ' · 第' + house + '宮' : ''}`),
];
/** @param {number} instant */
const day = (instant) => new Date(instant).toISOString().slice(0, 10);

/** @param {ReturnType<typeof shareTechniques>} techniques */
function techniqueLines(techniques) {
  if (!techniques) return [];
  const { return: solar, relocation, progressions, profection, releasing, directions, search, synastry, composite } = techniques;
  return [
    ...(solar ? [`## ${solar.kind === 'solar' ? solar.when + ' 年太陽回歸' : '月亮回歸'} ${solar.chart.utc}`, '', `- 地點 ${solar.location}`, ...chartLines(solar.chart), ''] : []),
    ...(relocation ? [`## 遷移盤 · ${relocation.location}`, '', ...chartLines(relocation.chart), ''] : []),
    ...(progressions ? [`## 次限推運與太陽弧 · ${progressions.date}`, '', `- 推運時刻 ${progressions.utc} · 太陽弧 ${progressions.arc.toFixed(3)}°`,
      ...progressions.bodies.map(({ id, longitude }) => `- 推運${planets[id].name} · ${longitudeLabel(longitude)}`),
      ...pairLines(progressions.progressedContacts, '推運', '本命'), ...pairLines(progressions.directedContacts, '太陽弧', '本命'), ''] : []),
    ...(profection ? ['## 年限法', '', ...profection.map(({ age, house, sign, lord }) =>
      `- ${age} 歲 · 第${house}宮 · ${signs[sign].name} · 年主星${planets[lord].name}`), ''] : []),
    ...(releasing ? [`## 黃道釋放（${releasing.lot === 'spirit' ? '精神點' : '福點'}，360 日年）`, '', ...releasing.periods.map(({ sign, start, end }) =>
      `- ${signs[sign].name} · ${day(start)}–${day(end)}`), ''] : []),
    ...(directions ? ['## 主限向運（四軸、黃道式、Naibod）', '', ...directions.map(({ promissor, angle, arc, years }) =>
      `- ${planets[promissor].name}到${pointName(angle)} · 弧 ${arc.toFixed(2)}° · ${years.toFixed(1)} 歲`), ''] : []),
    ...(search ? [`## 精確相位 ${search.from}–${search.to}`, '', ...search.events.map(({ utc, from, to, name, motion }) =>
      `- ${utc.slice(0, 16)} · 行運${pointName(from)}與本命${pointName(to)} · ${name} · ${motion}`), ''] : []),
    ...(synastry ? ['## 雙人比較盤', '', ...pairLines(synastry.aspects, '第一人', '第二人'), ''] : []),
    ...(composite ? ['## 中點組合盤', '', ...chartLines(composite.chart), ''] : []),
  ];
}

/** @param {Share} share */
export function markdown(share) {
  return [
    '# 西洋占星', '', `- ${share.ephemeris.frame} · ${share.ephemeris.id} ${share.ephemeris.version}`,
    `- ${share.ruleset.zodiac} · ${share.ruleset.houseSystem} · ${share.ruleset.id} ${share.ruleset.version}`,
    `- 引擎 ${share.engine.id} ${share.engine.version} · Schema ${share.schemaVersion}`,
    '', '## 可分享的生辰欄位', '', '    ' + JSON.stringify(share.includedBirthDetails), '',
    ...(share.kind === 'window' ? [
      '## 星座取樣', '', `- 取樣點 ${share.sampleCount}${share.range ? ' · 出生地時段 ' + share.range.start + '–' + share.range.end : ''}`,
      ...share.placements.map(({ id, signs: placements }) =>
        `- ${planets[id].name} · ${placements.map((sign) => signs[sign].name).join('、')}`),
    ] : [
      ...share.charts.flatMap(({ utc, angles, cusps, bodies, aspects, elements, modes }, index) => [
        `## ${share.charts.length === 1 ? '本命星盤' : '本命候選 ' + (index + 1)}${share.activeCandidate === index + 1 ? '（目前查看）' : ''}`, '',
        ...(utc ? [`- UTC ${utc}`] : []),
        angles ? `- 上升 ${longitudeLabel(angles.ascendant)} · 天頂 ${longitudeLabel(angles.midheaven)}` : '- 上升、天頂與宮位暫缺',
        ...bodies.map(({ id, longitude, motion, house }) =>
          `- ${planets[id].name} · ${longitudeLabel(longitude)} · ${house ? '第' + house + '宮' : '宮位暫缺'} · ${motion}`),
        ...(cusps.length ? ['', '### 宮位', '', ...cusps.map(({ longitude, number, span }) =>
          `- 第${number}宮 · ${longitudeLabel(longitude)} · 宮寬 ${Number(span.toFixed(2))}° · ${houses[number - 1]}`)] : []),
        '', '### 相位', '',
        ...aspects.map(({ from, to, name, deviation }) => `- ${planets[from].name}與${planets[to].name} · ${name} · 偏差 ${deviation.toFixed(2)}°`),
        '', '### 星體分布', '',
        ...[elements, modes].map((items) => '- ' + items.map(({ name, count }) => name + ' ' + count).join('、')), '',
      ]),
      ...(share.transits ? [
        `## 行運 ${share.transits.utc}（行運對本命，最多 3°）`, '',
        ...share.transits.bodies.map(({ id, longitude, motion }) => `- 行運${planets[id].name} · ${longitudeLabel(longitude)} · ${motion}`),
        ...share.transits.aspects.map(({ from, to, name, deviation }) =>
          `- 行運${planets[from].name}與本命${pointName(to)} · ${name} · 偏差 ${deviation.toFixed(2)}°`), '',
      ] : []),
      ...techniqueLines(share.techniques),
    ]),
    '', '## 注意事項', '', ...share.warnings.map(({ message }) => '- ' + message),
    '- 此資料呈現天文計算與占星的傳統取象。',
    '', '## 術語', '', ...Object.entries(share.glossary).map(([name, text]) => `- ${name}：${text}`),
    '', '## 來源', '', ...share.ruleset.references, '',
  ].join('\n');
}

/** @param {Share} share */
function png(share) {
  const canvas = document.createElement('canvas');
  canvas.width = 1840;
  canvas.height = 1420;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器暫時無法產生圖片。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, 920, 710);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(16, 16, 888, 678);
  ctx.fillStyle = '#292742';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(share.kind === 'instant' ? '西洋占星 · 本命星盤' : '西洋占星 · 星座取樣', 42, 77);
  ctx.font = '17px sans-serif';
  ctx.fillText(`${share.ruleset.zodiac} · ${share.ruleset.houseSystem} · ${share.ephemeris.frame}`, 43, 110);
  const details = share.includedBirthDetails;
  const permitted = [details.nickname, details.solarDate, details.time?.precision === 'unknown' ? '時間不詳' : details.time?.value,
    placeLabel(details.place) || null].filter(Boolean).join('　/　');
  if (permitted) ctx.fillText(permitted, 43, 140, 840);
  const chart = share.kind === 'instant' ? share.charts[share.activeCandidate - 1] : null;
  const x = 270;
  const y = 385;
  const radius = 192;
  const origin = chart?.angles?.ascendant ?? 0;
  /** @param {number} longitude @param {number} r */
  const point = (longitude, r) => {
    const theta = (longitude - origin) * Math.PI / 180;
    return [x - r * Math.cos(theta), y + r * Math.sin(theta)];
  };
  for (const ring of [radius, 155, 90]) {
    ctx.beginPath();
    ctx.arc(x, y, ring, 0, Math.PI * 2);
    ctx.strokeStyle = '#a39aaf';
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  zodiacPaths.forEach((path, index) => {
    const [labelX, labelY] = point(index * 30 + 15, 172);
    strokeSymbol(ctx, path, labelX, labelY, 23);
  });
  if (chart) {
    for (const { from, to, id } of chart.aspects) {
      if (id === 'conjunction') continue;
      const first = chart.bodies.find((body) => body.id === from);
      const second = chart.bodies.find((body) => body.id === to);
      if (!first || !second) continue;
      const [x1, y1] = point(first.longitude, 87);
      const [x2, y2] = point(second.longitude, 87);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = id === 'square' || id === 'opposition' ? '#b58b84' : '#aea1bf';
      ctx.stroke();
    }
    ctx.strokeStyle = '#a39aaf';
    chart.cusps.forEach(({ longitude }) => {
      const [x1, y1] = point(longitude, 90);
      const [x2, y2] = point(longitude, 155);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    /** @type {number[][]} */
    const rings = [];
    chart.bodies.forEach(({ id, longitude }) => {
      let ring = rings.findIndex((values) => values.every((value) => Math.abs(((longitude - value + 540) % 360) - 180) > 13));
      if (ring === -1) ring = rings.push([]) - 1;
      rings[ring].push(longitude);
      const [markerX, markerY] = point(longitude, 136 - 22 * ring);
      const [tickX, tickY] = point(longitude, 153);
      ctx.beginPath();
      ctx.moveTo(tickX, tickY);
      ctx.lineTo(markerX, markerY);
      ctx.stroke();
      ctx.fillStyle = '#fbfaf6';
      ctx.fillRect(markerX - 10, markerY - 12, 20, 24);
      strokeSymbol(ctx, planetPaths[id], markerX, markerY, 18);
    });
  } else {
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#292742';
    ctx.fillText('出生時間未確定', x, y);
  }
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'start';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(chart?.angles ? '上升 ' + longitudeLabel(chart.angles.ascendant) : '星體 · 黃道位置', 482, 186);
  ctx.font = '17px sans-serif';
  if (chart?.angles) ctx.fillText('天頂 ' + longitudeLabel(chart.angles.midheaven), 482, 213);
  const rows = share.kind === 'window'
    ? share.placements.map(({ id, signs: options }) => [id, options.map((index) => signs[index].name).join('／')])
    : share.charts[share.activeCandidate - 1].bodies.map(({ id, longitude, house, motion }) => [id,
      `${longitudeLabel(longitude)}  ${house ? '第' + house + '宮' : ''}  ${motion}`]);
  rows.forEach(([id, value], index) => {
    ctx.fillStyle = index % 2 === 0 ? '#eeeaf1' : '#f5f0eb';
    ctx.fillRect(482, 231 + 34 * index, 396, 30);
    ctx.fillStyle = '#292742';
    ctx.fillText(`${planets[/** @type {keyof typeof planets} */ (id)].name}　${value}`, 493, 252 + 34 * index, 370);
  });
  ctx.fillStyle = '#665a6a';
  ctx.fillText(share.kind === 'window' ? `時間範圍取樣 · ${share.sampleCount} 個時點`
    : share.charts.length > 1 ? `時區回撥候選 ${share.activeCandidate}／${share.charts.length}` : share.ephemeris.id + ' ' + share.ephemeris.version, 43, 644);
  ctx.fillText('ORACLE LAB', 43, 675);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {AstrologyResult} result @param {number} index @param {Profile} profile
 * @param {Transits | null} transits @param {Techniques} techniques @param {AbortSignal} signal */
export function openAstrologyExport(result, index, profile, transits, techniques, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'],
    ['includeBirthPlace', '包含出生地'],
  ]);
  const topic = field('想問的問題', { type: 'text', placeholder: '選填', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const actions = formats.map(([format, label]) => {
    const action = button(label, 'outline', async () => {
      action.disabled = true;
      error.hidden = true;
      try {
        const share = makeShare(result, index, profile, privacy, transits, Object.keys(techniques).length ? techniques : null);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請依以下本命計算及採用的占星規則介紹傳統取象，保留時間與候選的不確定性。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const blob = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(blob, `oracle-lab-astrology.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '星盤解盤資料已複製。' : '星盤資料已匯出。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出未完成，請再試一次。';
        error.hidden = false;
      } finally {
        action.disabled = false;
      }
    });
    return action;
  });
  const dialog = openDialog({ title: '匯出西洋占星', signal,
    content: el('div', { class: 'dialog-body astro-export' },
      el('p', { class: 'astro-meta' }, '星體與軸點仍可能用來推算生辰。分享前可先查看要保留的資料。'),
      ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
      topic.node, error, el('div', { class: 'inline-tools' }, ...actions)),
  });
}
