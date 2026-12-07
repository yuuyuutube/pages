// 插畫只使用專案手寫的固定向量。所有使用者文字交給 DOM 文字節點。
/** @param {string} markup @returns {SVGSVGElement} */
function illustration(markup) {
  const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const art = document.importNode(parsed.documentElement, true);
  if (!(art instanceof SVGSVGElement)) throw new Error('插畫格式錯誤。');
  return art;
}

export function face() {
  return illustration(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#ffe800"/>
    <path d="M10 27c0-9 6-15 14-15s14 6 14 15v6H10z" fill="#0078bf"/>
    <ellipse cx="24" cy="28" rx="10" ry="8" fill="#f3e3cf"/>
    <circle cx="21" cy="26" r="1.1" fill="#24221f"/><circle cx="27" cy="26" r="1.1" fill="#24221f"/>
    <path d="M22 30q2 2 4 0" fill="none" stroke="#24221f" stroke-width="1" stroke-linecap="round"/>
    <circle cx="18.5" cy="29" r="1.6" fill="#ff48b0" opacity=".55"/><circle cx="29.5" cy="29" r="1.6" fill="#ff48b0" opacity=".55"/>
  </svg>`);
}

/** 櫃台小鳥的頭像，和 face() 同尺寸、同畫法。 */
export function birdFace() {
  return illustration(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#0078bf"/>
    <path d="M22.5 13.5q.5-4.5 4.5-5-1.5 2.5-.5 5z" fill="#fffdf7"/>
    <path d="M31 31q6 1.5 9.5-3-1.5 6-9 8z" fill="#fffdf7"/>
    <circle cx="24" cy="26" r="12.5" fill="#fffdf7"/>
    <path d="M12 23.5l-5.2 1.9q-1.3.6 0 1.2L12 28.5z" fill="#e5829b"/>
    <circle cx="18" cy="24" r="1.7" fill="#24221f"/>
    <circle cx="20" cy="29.5" r="1.8" fill="#ff48b0" opacity=".5"/>
    <path d="M25.5 30.5q4.5-3.5 9.5-1-3 5.5-9.5 1z" fill="#ebe4d6"/>
  </svg>`);
}

export function kioskArt() {
  return illustration(`<svg class="kiosk-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 420" aria-hidden="true">
    <defs>
      <pattern id="sky-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#0078bf" opacity=".3"/></pattern>
      <pattern id="ink-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#24221f" opacity=".24"/></pattern>
    </defs>
    <g class="art-back" opacity=".95">
      <path d="M163 302V161a174 174 0 0 1 348 0v141Z" fill="#f1ece1"/>
      <path d="M194 302V164a143 143 0 0 1 286 0v138Z" fill="none" stroke="#d8d4ca" stroke-dasharray="1 6" stroke-linecap="round"/>
      <path d="M163 217h348m-174-195v280" stroke="#ded8cc" stroke-width="1"/>
      <circle cx="337" cy="164" r="110" fill="url(#sky-dots)" opacity=".32"/>
      <circle cx="387" cy="117" r="69" fill="#ffe800"/>
      <circle cx="405" cy="120" r="53" fill="url(#sky-dots)" style="mix-blend-mode:multiply"/>
      <path d="M239 91c0 17 7 24 24 24-17 0-24 7-24 24 0-17-7-24-24-24 17 0 24-7 24-24z" fill="#ff48b0"/>
      <path d="M194 188c0 10 4 14 14 14-10 0-14 4-14 14 0-10-4-14-14-14 10 0 14-4 14-14z" fill="#0078bf"/>
      <path d="M473 156c0 10 4 14 14 14-10 0-14 4-14 14 0-10-4-14-14-14 10 0 14-4 14-14z" fill="#0078bf"/>
      <circle cx="474" cy="109" r="3" fill="#ff48b0"/><circle cx="275" cy="61" r="3" fill="#0078bf"/>
    </g>
    <g class="book-prop">
      <ellipse cx="173" cy="351" rx="70" ry="8" fill="#24221f" opacity=".12"/>
      <path d="M111 328h116v22H111q-10 0-10-11t10-11" fill="#0078bf"/>
      <path d="M151 331h77v16h-77q-8 0-8-8t8-8" fill="#fbfaf6"/>
      <path d="M158 337h67m-67 4h67" stroke="#d8d4ca"/>
      <path d="M117 304h106v24H117q-9 0-9-12t9-12" fill="#ff48b0"/>
      <path d="M136 307h89v17h-89q-7 0-7-8t7-9" fill="#fbfaf6"/>
      <path d="M142 313h78m-78 5h78" stroke="#d8d4ca"/>
      <path d="m121 302 20-47 70 30-10 21h-70z" fill="#ffe800"/>
      <path d="m145 268 47 20m-50-14 41 18" stroke="#24221f" opacity=".28"/>
      <path d="M174 285v29l8-7 8 7v-22z" fill="#0078bf"/>
    </g>
    <g class="kiosk-clerk">
      <ellipse cx="342" cy="352" rx="94" ry="13" fill="#24221f" opacity=".14"/>
      <path d="M281 344c-6-50 15-72 59-72 45 0 65 21 60 72z" fill="#0078bf"/>
      <path d="M295 345h91l-8-49-17-11-19 13-20-11-17 10z" fill="#ff48b0"/>
      <path d="M321 312h41v29h-41z" fill="#0078bf" opacity=".9"/>
      <path d="M302 330q-29 5-34-3t19-22l15 10zM380 330q29 5 34-3t-19-22l-15 10z" fill="#f3e3cf"/>
      <path d="M254 230c-6-55 19-96 63-105 48-10 100 13 110 67 7 25 3 59-10 78-20 26-137 28-154-7-5-9-8-20-9-33" fill="#ff48b0" transform="translate(6 4)"/>
      <path d="M250 228c-6-55 19-96 63-105 48-10 100 13 110 67 8 29 1 63-13 82-20 26-133 25-151-10-5-9-8-20-9-34" fill="#0078bf"/>
      <path d="M250 228c-6-55 19-96 63-105 48-10 100 13 110 67 8 29 1 63-13 82-20 26-133 25-151-10-5-9-8-20-9-34" fill="url(#ink-dots)" opacity=".5"/>
      <path d="M275 236c0-31 17-51 36-56l25 15 23-15c27 4 42 28 42 55 0 35-25 51-63 51-37 0-63-15-63-50" fill="#f3e3cf"/>
      <path d="M304 143c-3-11 8-20 19-19 10 1 10 13 5 18 9-6 20-1 23 5-9 11-17 16-27 13-7-2-15-7-20-17" fill="#ffe800"/>
      <circle cx="324" cy="244" r="1.8" fill="#24221f"/><circle cx="351" cy="244" r="1.8" fill="#24221f"/>
      <g class="clerk-eyes" fill="#24221f"><circle cx="321" cy="226" r="4.8"/><circle cx="354" cy="226" r="4.8"/></g>
      <path d="M332 240q6 7 12 0" class="clerk-mouth" fill="none" stroke="#24221f" stroke-width="2" stroke-linecap="round"/>
      <ellipse class="clerk-voice" cx="338" cy="242" rx="5" ry="3.5" fill="#24221f"/>
      <ellipse cx="299" cy="238" rx="10" ry="5" fill="#ff48b0" opacity=".49"/>
      <ellipse cx="377" cy="238" rx="10" ry="5" fill="#ff48b0" opacity=".49"/>
    </g>
    <g class="bird-prop">
      <ellipse cx="517" cy="351" rx="58" ry="8" fill="#24221f" opacity=".13"/>
      <path d="M468 338h100v12H468z" fill="#533048"/>
      <path d="M470 335h96v5h-96z" fill="#dba866"/>
      <g class="bird-body">
      <path d="M472 277c0-15 10-25 24-25 14 0 22 7 26 20 6 16 16 28 32 33q5 2 1 5c-11 11-28 18-43 18-24 0-39-16-40-39Z" fill="#fffdf7"/>
      <path d="M477 273q2-1 2 2l-1 12q0 3-3 1l-16-7q-3-2 0-3Z" fill="#e5829b"/>
      <circle cx="491" cy="273" r="3.4" fill="#24221f"/>
      <path d="m507 323-1 12m17-10-1 10m-21 0h9m8 0h9" fill="none" stroke="#c8748b" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    </g>
    <path d="M164 369h353" stroke="#24221f" stroke-opacity=".27" stroke-dasharray="2 7" stroke-linecap="round"/>
  </svg>`);
}

export function birthCardArt() {
  return illustration(`<svg class="birth-card-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 152 110" aria-hidden="true">
    <rect x="27" y="25" width="96" height="64" fill="#ff48b0" transform="rotate(8 75 57)"/>
    <rect x="20" y="19" width="105" height="68" fill="#fbfaf6" stroke="#24221f" transform="rotate(-5 73 53)"/>
    <circle cx="85" cy="53" r="17" fill="#ffe800"/><circle cx="74" cy="51" r="14" fill="#0078bf" style="mix-blend-mode:multiply"/>
    <path d="M31 34h20m-19 8h13m54 27h14" fill="none" stroke="#24221f" stroke-width="2"/>
    <path d="M136 10v24m-12-12h24M19 82v16m-8-8h16" stroke="#0078bf" stroke-width="2"/>
  </svg>`);
}
