// Keep one application while selecting the capabilities of each public origin.
export const formalSiteUrl = 'https://oracle-lab.yuuyuutube.workers.dev/';
export const staticSite = globalThis.location?.hostname === 'yuuyuutube.github.io';

export const birthStorageNotice = staticSite
  ? '靜態站的生辰卡保存在目前瀏覽器。換裝置前可匯出備份。'
  : '訪客和各 LINE 帳號的生辰卡分開保存在目前瀏覽器。LINE 只同步探索進度、導覽紀錄和音效偏好。換裝置時可手動匯出、匯入生辰卡。';
