// 產生一整張著色紙的 SVG（mm 座標，A4 橫向）
// opts.zhuyin = true：文字改用注音圓體（每個國字右邊附注音）
import { PAGE, BOX, ART, MARKER, MARKER_POS, markerId, markerSVG, SEAT, SEATBOX, NAMEBOX, INTROBOX } from './sheet.js';
import { characterSVG } from './art.js';
import { introOf } from './intros.js';

// 字型：一般用「粉圓」圓體，注音模式用「注音粉圓」（在 print.html 以 @font-face 載入）
const FALLBACK = 'Noto Sans TC,PingFang TC,Microsoft JhengHei,sans-serif';
export const FONT_ROUND = 'DW Huninn';
export const FONT_BPMF = 'DW Bpmf Huninn';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 估計一個字的寬度（以字級為單位）：注音字型的全形字寬 1.5 倍
function charW(c, zhuyin) {
  return c.charCodeAt(0) < 0x2e80 ? 0.55 : (zhuyin ? 1.5 : 1);
}
function textW(t, zhuyin) { let w = 0; for (const c of t) w += charW(c, zhuyin); return w; }

// 依寬度斷行；標點不放在行首
const NO_START = '，。！？、；：）」』～…';
function wrap(text, maxW, zhuyin) {
  const lines = [];
  let cur = '', w = 0;
  for (const c of text) {
    const cw = charW(c, zhuyin);
    if (w + cw > maxW && cur && !NO_START.includes(c)) { lines.push(cur); cur = ''; w = 0; }
    cur += c; w += cw;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function sheetSVG(ch, scene, opts = {}) {
  const zy = !!opts.zhuyin;
  const F = `font-family="${zy ? FONT_BPMF : FONT_ROUND},${FONT_ROUND},${FALLBACK}"`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGE.w}mm" height="${PAGE.h}mm" viewBox="0 0 ${PAGE.w} ${PAGE.h}">`;
  s += `<rect width="${PAGE.w}" height="${PAGE.h}" fill="#fff"/>`;
  for (let k = 0; k < 4; k++) s += markerSVG(markerId(ch.code, k), MARKER_POS[k][0], MARKER_POS[k][1], MARKER);

  // 左上：「力行畫世界 - 場景」（灰）；下一行角色名稱（粉圓只有一種粗細，用描邊加粗）＋英文名稱
  s += `<text x="33.5" y="12.6" font-size="4" fill="#8a8a8a" ${F}>力行畫世界 - ${esc(scene.name)}</text>`;
  const tsz = Math.min(12.5, 60 / textW(ch.name, zy));
  const nameEnd = 33 + tsz * textW(ch.name, zy);
  s += `<text x="33" y="27.4" font-size="${tsz}" stroke="#000" stroke-width="${(tsz * 0.045).toFixed(2)}" stroke-linejoin="round" ${F}>${esc(ch.name)}</text>`;
  const esz = Math.min(7.5, (INTROBOX.x - 4 - nameEnd - 3) / (ch.en.length * 0.52));
  s += `<text x="${(nameEnd + 3).toFixed(2)}" y="27.4" font-size="${esz.toFixed(2)}" fill="#444" font-family="${FONT_ROUND},${FALLBACK}">${esc(ch.en)}</text>`;

  // 右上：角色簡介（字級自動縮到放得下）
  const intro = introOf(ch, scene);
  const I = INTROBOX;
  let fs = zy ? 5 : 4.8, lines, lh;
  for (;;) {
    lh = fs * (zy ? 1.45 : 1.5);
    lines = wrap(intro, I.w / fs, zy);
    if (lines.length * lh <= I.h + lh - fs || fs <= 3) break;
    fs -= 0.2;
  }
  const top = I.y + (I.h - (lines.length - 1) * lh - fs) / 2 + fs * 0.88;
  lines.forEach((l, i) => { s += `<text x="${I.x}" y="${(top + i * lh).toFixed(2)}" font-size="${fs.toFixed(2)}" fill="#222" ${F}>${esc(l)}</text>`; });

  // 中間：著色區
  s += `<g transform="translate(${BOX.x} ${BOX.y}) scale(${BOX.w / ART.w})">${characterSVG(ch)}</g>`;

  // 左下：座號塗格（方框，前面「座號」上下置中）
  const B = SEATBOX, lsz = zy ? 4 : 5, cy = B.y + B.h / 2;
  const box = (b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="2" fill="none" stroke="#000" stroke-width="0.5"/>`;
  const label = (t, xEnd) => `<text x="${xEnd}" y="${cy}" font-size="${lsz}" text-anchor="end" dominant-baseline="central" ${F}>${t}</text>`;
  s += box(B) + label('座號', B.x - 2);
  s += `<text x="${B.x + 2}" y="${SEAT.tens[0].y}" font-size="${zy ? 2.5 : 2.8}" fill="#555" dominant-baseline="central" ${F}>十位</text>`;
  s += `<text x="${B.x + 2}" y="${SEAT.ones[0].y}" font-size="${zy ? 2.5 : 2.8}" fill="#555" dominant-baseline="central" ${F}>個位</text>`;
  for (const b of [...SEAT.tens, ...SEAT.ones]) {
    s += `<circle cx="${b.x}" cy="${b.y}" r="${SEAT.r}" fill="none" stroke="#000" stroke-width="0.35"/>`;
    s += `<text x="${b.x}" y="${b.y + 1.05}" font-size="3" text-anchor="middle" fill="#aaa" font-family="sans-serif">${b.d}</text>`;
  }

  // 右下：姓名欄（前面「姓名」上下置中）
  s += box(NAMEBOX) + label('姓名', NAMEBOX.x - 2);

  return s + '</svg>';
}
