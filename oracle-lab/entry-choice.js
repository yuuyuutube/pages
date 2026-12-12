import { formalSiteUrl, staticSite } from './src/app/site.js';

if (staticSite) {
  const dialog = document.createElement('dialog');
  dialog.id = 'site-entry-choice';
  dialog.setAttribute('aria-labelledby', 'site-entry-title');
  dialog.innerHTML = `<form method="dialog"><p class="entry-eyebrow">生辰篇｜ORACLE LAB</p><h1 id="site-entry-title">選擇使用方式</h1><p class="entry-intro">登入正式站，或繼續使用這台裝置的靜態版。</p><a class="entry-formal" href="${formalSiteUrl}"><strong>前往正式站</strong><span>支援 LINE 登入</span></a><button class="entry-static" type="submit"><strong>繼續使用靜態站</strong><span>資料儲存在本機瀏覽器，無需登入</span></button></form>`;
  document.body.append(dialog);
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
}
