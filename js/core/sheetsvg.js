// 產生一整張著色紙的 SVG（mm 座標，A4 橫向）
import { PAGE, BOX, ART, MARKER, MARKER_POS, markerId, markerSVG, SEAT, NAMEBOX } from './sheet.js';
import { characterSVG } from './art.js';

export function sheetSVG(ch, scene) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGE.w}mm" height="${PAGE.h}mm" viewBox="0 0 ${PAGE.w} ${PAGE.h}">`;
  s += `<rect width="${PAGE.w}" height="${PAGE.h}" fill="#fff"/>`;
  for (let k = 0; k < 4; k++) s += markerSVG(markerId(ch.code, k), MARKER_POS[k][0], MARKER_POS[k][1], MARKER);
  const tsz = Math.min(12, 92 / ch.name.length);
  s += `<text x="46" y="${20 + tsz * 0.85}" font-size="${tsz}" font-weight="800" font-family="Noto Sans TC,PingFang TC,Microsoft JhengHei,sans-serif">${ch.name}</text>`;
  s += `<text x="46.5" y="36" font-size="4.5" fill="#555" font-family="sans-serif">${ch.en}</text>`;
  const F = 'font-family="Noto Sans TC,PingFang TC,Microsoft JhengHei,sans-serif"';
  s += `<rect x="${NAMEBOX.x}" y="${NAMEBOX.y}" width="${NAMEBOX.w}" height="${NAMEBOX.h}" rx="2" fill="none" stroke="#000" stroke-width="0.5"/>`;
  s += `<text x="${NAMEBOX.x + 2}" y="${NAMEBOX.y + 4.5}" font-size="3.5" fill="#777" ${F}>姓名</text>`;
  s += `<g transform="translate(${BOX.x} ${BOX.y}) scale(${BOX.w / ART.w})">${characterSVG(ch)}</g>`;
  // 座號塗格
  s += `<text x="46" y="184" font-size="5" font-weight="800" ${F}>座號</text>`;
  s += `<text x="58" y="181.2" font-size="2.8" fill="#555" ${F}>十位</text><text x="58" y="191.2" font-size="2.8" fill="#555" ${F}>個位</text>`;
  for (const b of [...SEAT.tens, ...SEAT.ones]) {
    s += `<circle cx="${b.x}" cy="${b.y}" r="${SEAT.r}" fill="none" stroke="#000" stroke-width="0.35"/>`;
    s += `<text x="${b.x}" y="${b.y + 1.05}" font-size="3" text-anchor="middle" fill="#aaa" font-family="sans-serif">${b.d}</text>`;
  }
  s += `<text x="68" y="197.5" font-size="2.6" fill="#666" ${F}>例：7 號 → 十位塗 0、個位塗 7。用鉛筆或深色筆塗滿圓圈</text>`;
  const tip = [...ch.tip], L = 25;
  s += `<text x="150" y="180" font-size="3.8" fill="#333" ${F}>${tip.slice(0, L).join('')}</text>`;
  if (tip.length > L) s += `<text x="150" y="185" font-size="3.8" fill="#333" ${F}>${tip.slice(L, 2 * L).join('')}</text>`;
  s += `<text x="150" y="191" font-size="3.2" fill="#666" ${F}>只塗線條裡面・四個角的方塊不要塗・拍照時整張紙入鏡</text>`;
  s += `<text x="252" y="196" font-size="3" fill="#999" text-anchor="end" font-family="sans-serif">力行畫世界 · ${scene.name} #${ch.code}</text>`;
  return s + '</svg>';
}

