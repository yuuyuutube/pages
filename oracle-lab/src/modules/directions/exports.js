import { polarPoint } from '../../core/directions.js';
import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { parameterLabels } from './engine.js';
import { concepts, toneLabels, trigramNotes } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {import('./engine.js').DirectionsResult} DirectionsResult */
/** @typedef {ReturnType<typeof makeShare>} Share */
/** @typedef {ReturnType<ReturnType<typeof import('./house-view.js').housePanel>['snapshot']>} HouseSnapshot */

/**
 * 住宅坐向只有在勾選後才加入，且不含多人疊圖的人物資料。
 * @param {DirectionsResult} result @param {number} active @param {Profile} profile @param {ExportPrivacy} privacy
 * @param {HouseSnapshot | null} [house]
 */
export function makeShare(result, active, profile, privacy, house = null) {
  const { original, normalized, data, ...metadata } = result;
  return {
    ...metadata, activeCandidate: active + 1, timeBasis: normalized.timeBasis,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: original.date, solarDate: normalized.solarDate, lunarDate: normalized.lunarDate } : {}),
      ...(privacy.includeBirthTime ? { time: original.time } : {}),
      ...(privacy.includeBirthPlace ? { place: original.place } : {}),
    },
    charts: data.charts.map(({ year, parameter, raw, home, sectors }) => ({
      ...(privacy.includeBirthDate ? { year } : {}),
      parameter: parameterLabels[parameter],
      raw, home, sectors,
    })),
    ...(house ? { house } : {}),
    glossary: concepts,
  };
}

/** @param {HouseSnapshot} house */
function houseMarkdown(house) {
  const stars = house.flyingStars;
  return [
    '', '## 住宅坐向', '',
    `- ${house.title} · ${house.group}`, `- ${house.ruleset.house}`,
    ...house.sectors.map(({ label, degrees, trigram, relation, tone }) => `- ${label} ${degrees}° · ${trigram}卦 · ${relation}（${toneLabels[tone]}）`),
    ...(stars ? [
      '', `### 玄空飛星 · ${stars.period}運${stars.pattern ? ' · ' + stars.pattern : ''}`, '',
      `- 入住或完工年 ${stars.year}`, ...[stars.ruleset.period, stars.ruleset.stars, stars.ruleset.replacement].map((rule) => '- ' + rule),
      ...stars.palaces.map(({ id, base, mountain, facing, role }) =>
        `- ${id === 'C' ? '中宮' : id}${role === 'sitting' ? '（坐）' : role === 'facing' ? '（向）' : ''} 山星 ${mountain} · 向星 ${facing} · 運星 ${base}`),
      ...stars.notes.map((note) => '- ' + note),
    ] : []),
  ];
}

/** @param {Share} share */
function markdown(share) {
  return [
    '# 八宅命卦', '',
    `- 引擎 ${share.engine.id} ${share.engine.version}，Schema ${share.schemaVersion}`,
    `- 規則 ${share.ruleset.id} ${share.ruleset.version}`,
    `- 時間口徑 ${share.timeBasis}`,
    ...[share.ruleset.year, share.ruleset.center, share.ruleset.relationship].map((rule) => '- ' + rule),
    '', '## 經允許匯出的生辰資料', '', '    ' + JSON.stringify(share.includedBirthDetails),
    ...share.charts.flatMap(({ year, parameter, raw, home, sectors }, i) => [
      '', `## ${share.charts.length > 1 ? '候選盤 ' + (i + 1) : '本命盤'}${i + 1 === share.activeCandidate ? '（目前查看）' : ''}`, '',
      `- ${parameter}${year === undefined ? '' : ' · 立春年 ' + year} · ${home.trigram}卦 ${home.number} · ${home.group} · ${home.element} · 洛書原數 ${raw}`,
      `- 命卦取象 ${trigramNotes[home.trigram]}`,
      ...sectors.map(({ label, degrees, trigram, relation }) =>
        `- ${label} ${degrees}° · ${trigram}卦 · ${relation.name}（${relation.star}／${toneLabels[relation.tone]}／${relation.change}） ${relation.text}`),
    ]),
    ...(share.house ? houseMarkdown(share.house) : []),
    '', '## 術語', '', ...Object.entries(share.glossary).map(([name, body]) => `- ${name}：${body}`),
    '', '## 注意事項', '', ...share.warnings.map(({ message }) => '- ' + message),
    '- 方位解說屬傳統文化取象。', '', '## 來源', '', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share */
function png(share) {
  const { home, raw, year, parameter, sectors } = share.charts[share.activeCandidate - 1];
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1640;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, 800, 820);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(22, 22, 756, 776);
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('八宅命卦', 54, 82);
  ctx.font = '18px sans-serif';
  ctx.fillText(`${parameter}${year === undefined ? '' : ' · 立春年 ' + year} · ${share.charts.length > 1
    ? '候選盤 ' + share.activeCandidate + ' / ' + share.charts.length : '本命方位'}${raw === 5 ? ' · 五寄' + home.trigram : ''}`, 54, 117);
  const details = share.includedBirthDetails;
  const permitted = [details.nickname, details.solarDate, details.time?.precision === 'unknown' ? '時間不詳' : details.time?.value,
    placeLabel(details.place) || null].filter(Boolean).join('　/　');
  if (permitted) ctx.fillText(permitted, 54, 144, 690);

  ctx.translate(400, 450);
  ctx.textAlign = 'center';
  for (const sector of sectors) {
    const start = (sector.degrees - 112.5) * Math.PI / 180;
    const end = start + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 274, start, end);
    ctx.closePath();
    ctx.fillStyle = sector.relation.tone === 'support' ? '#dfe8e0' : '#eeded7';
    ctx.fill();
    ctx.strokeStyle = '#b2a69b';
    ctx.stroke();
    const { x, y } = polarPoint(sector.degrees, 202);
    ctx.fillStyle = '#262525';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText(`${sector.label} · ${sector.trigram}`, x, y - 4);
    ctx.font = '17px sans-serif';
    ctx.fillText(`${sector.relation.name} · ${sector.degrees}°`, x, y + 21);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 103, 0, Math.PI * 2);
  ctx.fillStyle = '#25393b';
  ctx.fill();
  ctx.fillStyle = '#fbfaf6';
  ctx.font = '38px sans-serif';
  ctx.fillText(home.glyph, 0, -33);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(home.trigram + '卦', 0, 12);
  ctx.font = '17px sans-serif';
  ctx.fillText(`${home.group} · ${home.element}`, 0, 48);
  ctx.translate(-400, -450);
  ctx.textAlign = 'start';
  ctx.fillStyle = '#514942';
  ctx.font = '16px sans-serif';
  ctx.fillText('ORACLE LAB · 立春交節換年 · 八宅傳統取象', 54, 768);
  ctx.textAlign = 'end';
  ctx.fillText('青色 傳統吉方 · 暖色 傳統凶方', 746, 768);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/**
 * @param {DirectionsResult} result @param {number} active @param {Profile} profile @param {AbortSignal} signal
 * @param {() => HouseSnapshot} [house]
 */
export function openDirectionsExports(result, active, profile, signal, house) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  let includeHouse = false;
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const topic = field('想問的問題', { type: 'text', placeholder: '選填', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const actions = formats.map(([format, label]) => {
    const trigger = button(label, 'outline', async () => {
      error.hidden = true;
      trigger.disabled = true;
      try {
        const share = makeShare(result, active, profile, privacy, includeHouse && house ? house() : null);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請依下方八宅計算結果說明命卦與各方位的傳統取象。保留計算口徑及候選結果，避免將取象當作事件的預測。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-directions.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '八宅解盤資料已複製。' : '八宅方位資料已匯出。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出沒有完成，請再試一次。';
        error.hidden = false;
      } finally {
        trigger.disabled = false;
      }
    });
    return trigger;
  });
  const dialog = openDialog({ title: '匯出八宅', signal, content: el('div', { class: 'dialog-body directions-export' },
    ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    house ? checkbox('包含住宅坐向與飛星盤', false, (checked) => { includeHouse = checked; }) : null,
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
