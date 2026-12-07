// 出生地預設清單：選了城市就自動帶入經緯度與 IANA 時區。
// 台灣各縣市取縣市政府所在地（臺北市沿用市府公布的地理中心），國外取城市中心，皆為約略值，
// 精度約 0.01°（約 1 公里），對排盤影響不到一分鐘；要更精確可以在表單裡手動改。

/** @typedef {{ name: string, longitude: number, latitude: number, timeZone: string }} PresetCity */
/** @typedef {{ id: string, name: string, aliases?: string[], cityLabel: string, cities: PresetCity[] }} PresetCountry */

/** @param {string} timeZone @param {[string, number, number][]} rows @returns {PresetCity[]} */
const cities = (timeZone, rows) => rows.map(([name, longitude, latitude]) => ({ name, longitude, latitude, timeZone }));

/** @type {PresetCountry[]} */
export const countries = [
  { id: 'tw', name: '台灣', aliases: ['臺灣'], cityLabel: '縣市', cities: cities('Asia/Taipei', [
    ['臺北市', 121.555556, 25.087222], ['新北市', 121.4628, 25.0120], ['基隆市', 121.7404, 25.1315],
    ['桃園市', 121.3010, 24.9937], ['新竹市', 120.9686, 24.8066], ['新竹縣', 121.0129, 24.8270],
    ['苗栗縣', 120.8214, 24.5602], ['臺中市', 120.6469, 24.1618], ['彰化縣', 120.5442, 24.0757],
    ['南投縣', 120.6839, 23.9025], ['雲林縣', 120.5274, 23.6992], ['嘉義市', 120.4491, 23.4813],
    ['嘉義縣', 120.3328, 23.4590], ['臺南市', 120.1850, 22.9920], ['高雄市', 120.3119, 22.6209],
    ['屏東縣', 120.4880, 22.6830], ['宜蘭縣', 121.7530, 24.7300], ['花蓮縣', 121.6044, 23.9910],
    ['臺東縣', 121.1470, 22.7560], ['澎湖縣', 119.5660, 23.5710], ['金門縣', 118.3170, 24.4330],
    ['連江縣', 119.9500, 26.1600],
  ]) },
  { id: 'cn', name: '中國', aliases: ['中國大陸', '大陸'], cityLabel: '城市', cities: cities('Asia/Shanghai', [
    ['北京', 116.4074, 39.9042], ['上海', 121.4737, 31.2304], ['廣州', 113.2644, 23.1291],
    ['深圳', 114.0579, 22.5431], ['廈門', 118.0894, 24.4798], ['福州', 119.2965, 26.0745],
    ['杭州', 120.1551, 30.2741], ['南京', 118.7969, 32.0603], ['成都', 104.0665, 30.5723],
    ['重慶', 106.5516, 29.5630],
  ]) },
  { id: 'hk', name: '香港', cityLabel: '城市', cities: cities('Asia/Hong_Kong', [['香港', 114.1694, 22.3193]]) },
  { id: 'mo', name: '澳門', cityLabel: '城市', cities: cities('Asia/Macau', [['澳門', 113.5439, 22.1987]]) },
  { id: 'jp', name: '日本', cityLabel: '城市', cities: cities('Asia/Tokyo', [
    ['東京', 139.6917, 35.6895], ['大阪', 135.5023, 34.6937], ['京都', 135.7681, 35.0116],
    ['名古屋', 136.9066, 35.1815], ['福岡', 130.4017, 33.5904], ['札幌', 141.3545, 43.0618],
    ['沖繩（那霸）', 127.6809, 26.2124],
  ]) },
  { id: 'kr', name: '韓國', aliases: ['南韓', '大韓民國'], cityLabel: '城市', cities: cities('Asia/Seoul', [
    ['首爾', 126.9780, 37.5665], ['釜山', 129.0756, 35.1796],
  ]) },
  { id: 'sg', name: '新加坡', cityLabel: '城市', cities: cities('Asia/Singapore', [['新加坡', 103.8198, 1.3521]]) },
  { id: 'my', name: '馬來西亞', cityLabel: '城市', cities: cities('Asia/Kuala_Lumpur', [
    ['吉隆坡', 101.6869, 3.1390], ['檳城', 100.3327, 5.4141], ['新山', 103.7414, 1.4927],
  ]) },
  { id: 'th', name: '泰國', cityLabel: '城市', cities: cities('Asia/Bangkok', [
    ['曼谷', 100.5018, 13.7563], ['清邁', 98.9853, 18.7883],
  ]) },
  { id: 'vn', name: '越南', cityLabel: '城市', cities: cities('Asia/Ho_Chi_Minh', [
    ['河內', 105.8342, 21.0278], ['胡志明市', 106.6297, 10.8231],
  ]) },
  { id: 'ph', name: '菲律賓', cityLabel: '城市', cities: cities('Asia/Manila', [['馬尼拉', 120.9842, 14.5995]]) },
  { id: 'id', name: '印尼', aliases: ['印度尼西亞'], cityLabel: '城市', cities: [
    ...cities('Asia/Jakarta', [['雅加達', 106.8456, -6.2088]]),
    ...cities('Asia/Makassar', [['峇里島（登巴薩）', 115.2126, -8.6705]]),
  ] },
  { id: 'us', name: '美國', cityLabel: '城市', cities: [
    ...cities('America/New_York', [['紐約', -74.0060, 40.7128], ['波士頓', -71.0589, 42.3601]]),
    ...cities('America/Chicago', [['芝加哥', -87.6298, 41.8781], ['休士頓', -95.3698, 29.7604]]),
    ...cities('America/Los_Angeles', [['洛杉磯', -118.2437, 34.0522], ['舊金山', -122.4194, 37.7749],
      ['西雅圖', -122.3321, 47.6062]]),
    ...cities('Pacific/Honolulu', [['檀香山', -157.8583, 21.3069]]),
  ] },
  { id: 'ca', name: '加拿大', cityLabel: '城市', cities: [
    ...cities('America/Vancouver', [['溫哥華', -123.1207, 49.2827]]),
    ...cities('America/Toronto', [['多倫多', -79.3832, 43.6532], ['蒙特婁', -73.5673, 45.5017]]),
  ] },
  { id: 'gb', name: '英國', cityLabel: '城市', cities: cities('Europe/London', [['倫敦', -0.1276, 51.5072]]) },
  { id: 'fr', name: '法國', cityLabel: '城市', cities: cities('Europe/Paris', [['巴黎', 2.3522, 48.8566]]) },
  { id: 'de', name: '德國', cityLabel: '城市', cities: cities('Europe/Berlin', [
    ['柏林', 13.4050, 52.5200], ['慕尼黑', 11.5820, 48.1351],
  ]) },
  { id: 'au', name: '澳洲', aliases: ['澳大利亞'], cityLabel: '城市', cities: [
    ...cities('Australia/Sydney', [['雪梨', 151.2093, -33.8688]]),
    ...cities('Australia/Melbourne', [['墨爾本', 144.9631, -37.8136]]),
    ...cities('Australia/Brisbane', [['布里斯本', 153.0251, -27.4698]]),
    ...cities('Australia/Perth', [['伯斯', 115.8605, -31.9505]]),
  ] },
  { id: 'nz', name: '紐西蘭', cityLabel: '城市', cities: cities('Pacific/Auckland', [['奧克蘭', 174.7633, -36.8485]]) },
];

/** 台、臺視為同字，方便比對舊資料。 @param {string} text */
const fold = (text) => text.trim().replaceAll('台', '臺');

/** @param {string} id */
export const countryById = (id) => countries.find((country) => country.id === id);

/** @param {string} name */
export const countryByName = (name) => countries.find((country) =>
  [country.name, ...(country.aliases ?? [])].some((alias) => fold(alias) === fold(name)));

/** @param {PresetCountry} country @param {string} name */
export const cityByName = (country, name) => country.cities.find((city) => fold(city.name) === fold(name));

/** 整個國家只有一個時區時回傳它，否則回傳空字串。 @param {PresetCountry} country */
export function countryZone(country) {
  const zones = new Set(country.cities.map((city) => city.timeZone));
  return zones.size === 1 ? [...zones][0] : '';
}

/** 匯出用的出生地文字；香港、新加坡這類國家與城市同名時只寫一次。
 * @param {{ country?: string | null, city?: string | null } | null | undefined} place */
export function placeLabel(place) {
  if (!place) return '';
  const parts = [place.country, place.city].map((part) => (part ?? '').trim()).filter(Boolean);
  return parts.length === 2 && fold(parts[0]) === fold(parts[1]) ? parts[0] : parts.join(' ');
}
