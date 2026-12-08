/** @typedef {string | number | Node | null | undefined | false} Child */

/**
 * 生辰資料只透過文字節點顯示，避免把暱稱或匯入資料當成標記。
 * @template {keyof HTMLElementTagNameMap} Tag
 * @param {Tag} tag
 * @param {Record<string, string | boolean | number | undefined | null>} attrs
 * @param {...Child} children
 * @returns {HTMLElementTagNameMap[Tag]}
 */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children) {
    if (child !== null && child !== undefined && child !== false) {
      node.append(child instanceof Node ? child : String(child));
    }
  }
  return node;
}

/** @param {string} name */
export const idFor = (name) => `${name}-${crypto.randomUUID()}`;

/** 記下 root 內目前聚焦的 data-key 元素，重繪後還原。同一個 data-key 可能出現在多處，以 aria-label 區分。
 * @param {Element} root */
export function rememberFocus(root) {
  const active = document.activeElement;
  const key = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
  const label = active instanceof Element ? active.getAttribute('aria-label') : null;
  return () => {
    if (!key) return;
    const matches = /** @type {(HTMLElement | SVGElement)[]} */ ([...root.querySelectorAll('[data-key]')])
      .filter((node) => node.getAttribute('data-key') === key);
    (matches.find((node) => node.getAttribute('aria-label') === label) ?? matches[0])?.focus();
  };
}
