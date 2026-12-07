/** 開發及研究用虛構人物。全部標記 fiction，並刻意涵蓋各種資料精確度與曆法邊界：
 * 立春當日而時間未知、農曆生日、約略時間、閏日、晚子時、只有時區沒有經緯度。 */

/** @typedef {import('../../core/contracts.js').Profile} Profile */

const stamp = '2026-12-01T00:00:00.000Z';
const taipei = { country: '台灣', city: '臺北市', timeZone: 'Asia/Taipei', latitude: 25.087222, longitude: 121.555556 };

/** @type {Profile[]} */
export const fictionalPeople = [
  { id: 'fiction-qinglan', nickname: '青嵐', tags: ['fiction'],
    birth: { date: { calendar: 'gregorian', date: '1992-04-04' }, time: { precision: 'exact', value: '06:40' },
      place: taipei, traditionalParameter: 'female' } },
  { id: 'fiction-mochuan', nickname: '墨川', tags: ['fiction'],
    birth: { date: { calendar: 'gregorian', date: '1990-02-04' }, time: { precision: 'unknown' },
      place: taipei, traditionalParameter: 'male' } },
  { id: 'fiction-shuoyue', nickname: '朔月', tags: ['fiction'],
    birth: { date: { calendar: 'lunar', year: 1985, month: 8, day: 15, leap: false }, time: { precision: 'approximate', value: '21:00' },
      place: { country: '日本', city: '東京', timeZone: 'Asia/Tokyo', latitude: 35.6895, longitude: 139.6917 }, traditionalParameter: 'female' } },
  { id: 'fiction-runsheng', nickname: '閏生', tags: ['fiction'],
    birth: { date: { calendar: 'gregorian', date: '1996-02-29' }, time: { precision: 'exact', value: '12:30' },
      place: { country: '英國', city: '倫敦', timeZone: 'Europe/London', latitude: 51.5072, longitude: -0.1276 }, traditionalParameter: null } },
  { id: 'fiction-yuanfan', nickname: '遠帆', tags: ['fiction'],
    birth: { date: { calendar: 'gregorian', date: '2001-12-31' }, time: { precision: 'exact', value: '23:20' },
      place: { country: '台灣', city: '', timeZone: 'Asia/Taipei', latitude: null, longitude: null }, traditionalParameter: 'male' } },
].map((person) => ({ schemaVersion: /** @type {const} */ (1), createdAt: stamp, updatedAt: stamp, ...person,
  birth: /** @type {Profile['birth']} */ (person.birth) }));

/** 以既有匯入流程加入；同樣內容重複加入不會產生副本。 */
export function fictionalBackup() {
  return { schemaVersion: /** @type {const} */ (1), profiles: fictionalPeople, activeId: null, defaultId: null };
}
