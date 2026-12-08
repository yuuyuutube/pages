/** @param {Blob} blob @param {string} filename */
export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** 手機上優先開啟系統分享面板分享圖片；沒有原生分享、不能分享檔案或被瀏覽器拒絕時改為下載。
 * 使用者自己取消分享不改下載。 @param {Blob} blob @param {string} filename
 * @returns {Promise<'shared' | 'cancelled' | 'downloaded'>} */
export async function shareImage(blob, filename) {
  const phone = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const file = phone && typeof File === 'function' ? new File([blob], filename, { type: blob.type || 'image/png' }) : null;
  if (file && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
    }
  }
  download(blob, filename);
  return 'downloaded';
}

/** 匯出檔案：PNG 走分享（手機），其他格式直接下載。 @param {Blob} blob @param {string} filename */
export async function saveExport(blob, filename) {
  if (filename.endsWith('.png')) return await shareImage(blob, filename);
  download(blob, filename);
  return 'downloaded';
}

/** @param {CanvasRenderingContext2D} ctx @param {SVGElement} svg
 * @param {number} x @param {number} y @param {number} width @param {number} height */
export async function paintSvg(ctx, svg, x, y, width, height) {
  const markup = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    ctx.drawImage(image, x, y, width, height);
  } finally {
    URL.revokeObjectURL(url);
  }
}
