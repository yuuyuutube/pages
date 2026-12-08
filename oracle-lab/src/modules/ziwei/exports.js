import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { glossary, knowledgeSource, palaceLabel } from './knowledge.js';

/** @typedef {import('./engine.js').ZiweiResult} ZiweiResult */
/** @typedef {import('./engine.js').DateLayers} DateLayers */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {'本命'|'大限'|'流年'|'小限'|'流月'|'流日'|'流時'} ZiweiLayer */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {ZiweiResult} result @param {DateLayers} moment @param {ZiweiLayer} active @param {Profile} profile @param {ExportPrivacy} privacy */
export function makeShare(result, moment, active, profile, privacy) {
  const { original, normalized, ...chart } = result;
  const { year: lunarYear, age, startDate, endDate, decadal, yearly, ...dated } = moment;
  return {
    ...chart, activeLayer: active, year: { year: lunarYear, age, startDate, endDate, decadal, yearly }, moment: dated,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: original.date, civilDate: normalized.civilDate, effectiveDate: normalized.effectiveDate, lunar: normalized.lunar } : {}),
      ...(privacy.includeBirthTime ? { time: original.time } : {}),
      ...(privacy.includeBirthTime || result.completeness === 'candidates' ? { calculationHour: normalized.hour.label } : {}),
      ...(privacy.includeBirthPlace ? { place: original.place } : {}),
    },
    glossary, references: [knowledgeSource, result.ruleset.source],
  };
}

/** @param {{type: string; star: string; branch: string | null}[]} list */
const sihuaLine = (list) => list.map(({ type, star, branch }) => `${type}${star}（${branch ?? '未定位'}）`).join('、');
/** @param {{branch: string; names: string[]}[]} stars */
const flowLine = (stars) => stars.map(({ branch, names }) => `${branch}${names.join('・')}`).join('、') || '無';

/** @param {Share} share @param {ZiweiLayer} layer */
export function layerOf(share, layer) {
  return {
    本命: null, 大限: share.year.decadal, 流年: share.year.yearly, 小限: share.moment.smallLimit,
    流月: share.moment.monthly, 流日: share.moment.daily, 流時: share.moment.hourly,
  }[layer];
}

/** @param {Share} share */
export function markdown(share) {
  const { data, year, moment, ruleset } = share;
  return [
    '# 紫微斗數', '',
    `- 引擎 ${share.engine.id} ${share.engine.version} / Schema ${share.schemaVersion}`,
    `- 規則 ${ruleset.id} ${ruleset.version}`, `- 完整度 ${share.completeness}`,
    `- ${ruleset.year}，${ruleset.lateZi}，${ruleset.leapMonth}，${ruleset.age}`,
    `- ${ruleset.flows}`,
    `- 四化表 ${ruleset.sihua.label}：${ruleset.sihua.note}`,
    `- 選取圖層 ${share.activeLayer}`, '',
    '## 經允許匯出的生辰欄位', '', '    ' + JSON.stringify(share.includedBirthDetails), '',
    '## 本命', '',
    `- 命宮 ${data.soulBranch} · 身宮 ${data.bodyBranch} · ${data.bureau} · 命主 ${data.soulStar} · 身主 ${data.bodyStar}`,
    ...data.palaces.map(({ name, stem, branch, stars }) =>
      `- ${palaceLabel(name)} ${stem}${branch}：${stars.map(({ name, category, brightness, transformation }) =>
        `${name}（${[category, brightness, transformation].filter(Boolean).join('、')}）`).join('、') || '無已列星曜'}`),
    '', '## 生年四化', '', ...data.natalTransformations.map(({ type, star, branch }) => `- ${type} ${star} · ${branch}`),
    '', '## 大限', '',
    ...data.schedule.map(({ startAge, endAge, startYear, endYear, palace, stem, branch }) =>
      `- 虛歲 ${startAge}–${endAge}（農曆年 ${startYear}–${endYear}）· 本命${palaceLabel(palace)} ${stem}${branch}`),
    '', '## 所選大限與流年', '',
    `- 農曆年 ${year.year}（公曆 ${year.startDate} 至 ${year.endDate} 前）· 虛歲 ${year.age}`,
    `- 大限命宮 ${year.decadal?.ganzhi ?? '無對應大限'} · 流年命宮 ${year.yearly.ganzhi}`,
    ...(year.decadal ? ['- 大限四化 ' + sihuaLine(year.decadal.transformations), '- 大限流曜 ' + flowLine(year.decadal.stars)] : []),
    '- 流年四化 ' + sihuaLine(year.yearly.transformations),
    '- 流年流曜 ' + flowLine(year.yearly.stars),
    '', '## 所選日期的小限、流月、流日與流時', '',
    `- 查詢 ${moment.date} ${moment.clock}（排盤日 ${moment.effectiveDate}，農曆 ${moment.lunar.year} 年${moment.lunar.leap ? '閏' : ''}${moment.lunar.month} 月 ${moment.lunar.day} 日，${moment.hour.label}）`,
    ...(/** @type {const} */ ([['小限', moment.smallLimit], ['流月', moment.monthly], ['流日', moment.daily], ['流時', moment.hourly]])).map(([name, layer]) =>
      `- ${name} ${layer.ganzhi} · 命宮在${layer.anchorBranch} · 四化 ${sihuaLine(layer.transformations)}${name === '小限' ? '' : ` · 流曜 ${flowLine(layer.stars)}`}`),
    '', '## 時間圖層宮位', '',
    ...(year.decadal ? ['- 大限 ' + year.decadal.byBranch.map(({ branch, name }) => `${branch}${name}`).join('、')] : []),
    '- 流年 ' + year.yearly.byBranch.map(({ branch, name }) => `${branch}${name}`).join('、'),
    ...(/** @type {const} */ ([['小限', moment.smallLimit], ['流月', moment.monthly], ['流日', moment.daily], ['流時', moment.hourly]]))
      .map(([name, layer]) => `- ${name} ` + layer.byBranch.map(({ branch, name: palace }) => `${branch}${palace}`).join('、')),
    '', '## 宮干飛化與自化', '',
    ...data.flights.map(({ branch, stem, flows, outward, inward }) => `- ${branch}宮 ${stem}干：${flows.map(({ type, star, target }) => `${type}${star}→${target ?? '未定位'}`).join('、')}`
      + (outward.length ? `；離心自化 ${outward.map(({ type, star }) => star + type).join('、')}` : '')
      + (inward.length ? `；向心自化 ${inward.map(({ type, star, from }) => `${star}${type}（由${from}）`).join('、')}` : '')),
    '', '## 格局對照', '',
    ...(data.patterns.length ? data.patterns.map(({ name, rule, stars, palaces }) => `- ${name}：${rule} 符合星曜 ${stars.join('、')}，宮位 ${palaces.join('、')}`) : ['- 沒有符合本站收錄條件的格局']),
    '', '## 更多星曜', '',
    ...data.palaces.map(({ branch, extras }) => `- ${branch}：${extras.map(({ name, group }) => `${name}（${group}）`).join('、')}`),
    '', '## 警告', '', ...share.warnings.map(({ message }) => `- ${message}`),
    '', '## 術語', '', ...Object.entries(share.glossary).map(([name, body]) => `- ${name}：${body}`),
    '', '## 來源', '', ...share.references, '',
  ].join('\n');
}

/** @param {Share} share */
async function makePng(share) {
  const canvas = document.createElement('canvas');
  const base = 1000;
  canvas.width = base * 2;
  canvas.height = 1010 * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, base, 1010);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(18, 18, base - 36, 974);
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('紫微斗數 · ' + share.activeLayer, 38, 68);
  ctx.font = '19px sans-serif';
  ctx.fillText(`命宮 ${share.data.soulBranch} · 身宮 ${share.data.bodyBranch} · ${share.data.bureau}`, 39, 102);
  const visible = layerOf(share, share.activeLayer);
  const positions = [['巳','午','未','申'], ['辰','','','酉'], ['卯','','','戌'], ['寅','丑','子','亥']];
  const marks = visible?.transformations ?? share.data.natalTransformations;
  for (const [row, rowPositions] of positions.entries()) {
    for (const [column, branch] of rowPositions.entries()) {
      const palace = share.data.palaces.find((item) => item.branch === branch);
      if (!palace) continue;
      const x = 39 + column * 232;
      const y = 147 + row * 192;
      ctx.fillStyle = branch === (visible?.anchorBranch ?? share.data.soulBranch) ? '#dce8ed' : '#eee9df';
      ctx.fillRect(x, y, 222, 180);
      ctx.fillStyle = '#24221f';
      ctx.font = 'bold 20px sans-serif';
      const name = visible?.byBranch.find((item) => item.branch === branch)?.name ?? palace.name;
      ctx.fillText(`${name} ${palace.stem}${branch}${palace.isBody ? '・身' : ''}`, x + 10, y + 27);
      const stars = palace.stars.map((star) => `${star.name}${star.brightness ?? ''}`);
      ctx.font = '15px sans-serif';
      for (let i = 0; i < stars.length; i += 3) ctx.fillText(stars.slice(i, i + 3).join('　'), x + 10, y + 52 + i / 3 * 21, 202);
      ctx.fillStyle = '#195775';
      ctx.font = 'bold 14px sans-serif';
      const labels = marks.filter((mark) => mark.branch === branch).map(({ type, star }) => `${type}${star}`);
      labels.forEach((label, i) => ctx.fillText(label, x + 10 + Math.floor(i / 2) * 102, y + 145 + i % 2 * 18));
    }
  }
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`本命命主 ${share.data.soulStar}`, 306, 449);
  ctx.fillText(`本命身主 ${share.data.bodyStar}`, 306, 488);
  ctx.font = '18px sans-serif';
  ctx.fillText(`選取農曆年 ${share.year.year}　虛歲 ${share.year.age}`, 306, 535);
  if (visible) ctx.fillText(`${share.activeLayer} ${visible.ganzhi} · 命宮在${visible.anchorBranch}`, 306, 568);
  if (['小限', '流月', '流日', '流時'].includes(share.activeLayer)) ctx.fillText(`查詢 ${share.moment.date} ${share.moment.clock}`, 306, 590);
  ctx.font = '15px sans-serif';
  ctx.fillText(`四化表 ${share.ruleset.sihua.label}`, 306, 640, 380);
  ctx.font = '18px sans-serif';
  if (share.completeness === 'candidates') {
    ctx.fillStyle = '#914571';
    ctx.fillText('候選命盤・' + share.includedBirthDetails.calculationHour, 306, 610);
  }
  const permitted = [
    share.includedBirthDetails.nickname,
    share.includedBirthDetails.date ? share.includedBirthDetails.civilDate : null,
    share.includedBirthDetails.time?.precision !== 'unknown' ? share.includedBirthDetails.time?.value : null,
    placeLabel(share.includedBirthDetails.place) || null,
  ].filter(Boolean).join('  /  ');
  ctx.fillStyle = '#6b615d';
  ctx.font = '16px sans-serif';
  if (permitted) ctx.fillText(permitted, 39, 130, 920);
  ctx.fillText(`ORACLE LAB   ·   ${share.ruleset.lateZi}   ·   iztro 2.6.2`, 39, 951);
  return await /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {ZiweiResult} result @param {DateLayers} moment @param {ZiweiLayer} active @param {Profile} profile @param {AbortSignal} signal */
export function openZiweiExports(result, moment, active, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const topic = field('想問的問題', { type: 'text', placeholder: '選填', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = { png: ['PNG', '分享圖 PNG'], md: ['Markdown', 'Markdown'], json: ['JSON', 'JSON'], ai: ['複製 AI', '複製 AI 解盤資料'] };
  const actions = Object.entries(formats).map(([format, [label, name]]) => {
    const trigger = button(label, 'outline', async () => {
      error.hidden = true;
      trigger.disabled = true;
      try {
        const share = makeShare(result, moment, active, profile, privacy);
        if (format === 'ai') {
          const prompt = '請依已有紫微斗數排盤解釋術語與傳統取象，保留警告、候選時辰及所有未確定欄位。請勿自行重排命盤、編造資料或以此作確定預言。';
          await navigator.clipboard.writeText(prompt + (topic.input.value.trim() ? '\n我的問題：' + topic.input.value.trim() : '') + '\n\n' + markdown(share));
        } else {
          const blob = format === 'png' ? await makePng(share)
            : new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
              { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(blob, `oracle-lab-ziwei.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '紫微資料已複製。' : '紫微資料打包好囉。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '這次匯出沒有完成。';
        error.hidden = false;
      } finally {
        trigger.disabled = false;
      }
    });
    trigger.setAttribute('aria-label', name);
    return trigger;
  });
  const dialog = openDialog({
    title: '匯出紫微', signal, content: el('div', { class: 'dialog-body zi-export' },
      ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
      topic.node, error, el('div', { class: 'inline-tools' }, ...actions)),
  });
}
