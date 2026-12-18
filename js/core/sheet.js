// 著色紙的版面幾何（單位：mm，A4 橫向）與定位記號編碼。
// 每張紙四角各有一個 ArUco 記號：記號 ID = 角色代碼 * 4 + 角落(0左上 1右上 2右下 3左下)。
// 拍照後只要找到其中三個以上，就能知道是哪個角色，也能把紙「拉正」。

export const PAGE = { w: 297, h: 210 };
export const MARKER = 22;            // 記號黑框邊長（7 格 × 約 3.1mm）
const EDGE = 8;                      // 記號離紙邊的距離
export const MARKER_CELLS = 7;

// 四個記號的左上角位置
export const MARKER_POS = [
  [EDGE, EDGE],                                      // 0 左上
  [PAGE.w - EDGE - MARKER, EDGE],                    // 1 右上
  [PAGE.w - EDGE - MARKER, PAGE.h - EDGE - MARKER],  // 2 右下
  [EDGE, PAGE.h - EDGE - MARKER],                    // 3 左下
];

// 著色區（角色畫在這裡），比例 1.6 : 1，對應角色圖的 1000 × 625 座標。
// 上下兩條記號帶（y 8–30、180–202）中間整塊都給著色區，左右可以超過記號。
export const BOX = { x: 30.9, y: 31.5, w: 235.2, h: 147 };
export const ART = { w: 1000, h: 625 };
export const TEX = { w: 1024, h: 640 };

export function markerId(code, corner) { return code * 4 + corner; }
export function decodeMarker(id) { return { code: Math.floor(id / 4), corner: id % 4 }; }

// 某個記號的四個角（依記號本身方向：左上、右上、右下、左下）在紙上的 mm 座標
export function markerCorners(corner) {
  const [x, y] = MARKER_POS[corner];
  return [[x, y], [x + MARKER, y], [x + MARKER, y + MARKER], [x, y + MARKER]];
}

// 由 js-aruco 的字典產生記號 SVG 內容（不含外層 svg）
export function markerSVG(id, x, y, size) {
  const dict = new window.AR.Dictionary('ARUCO');
  const bits = dict.codeList[id];
  const c = size / MARKER_CELLS;
  let s = `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#000"/>`;
  for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) {
    if (bits[r * 5 + k] === '1') s += `<rect x="${x + (k + 1) * c}" y="${y + (r + 1) * c}" width="${c + 0.02}" height="${c + 0.02}" fill="#fff"/>`;
  }
  return s;
}

// 座號塗格（十位 0–3、個位 0–9），圓心 mm 座標；外面有一個方框 SEATBOX
export const SEATBOX = { x: 46, y: 181, w: 89, h: 20 };
export const SEAT = {
  r: 2.8,
  tens: [0, 1, 2, 3].map((d) => ({ d, x: 59 + d * 8, y: 186.5 })),
  ones: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => ({ d, x: 59 + d * 8, y: 195.5 })),
};
// 手寫姓名欄（右下，「姓名」兩個字在方框前面）
export const NAMEBOX = { x: 184, y: 181, w: 80, h: 20 };
// 角色簡介（右上）
export const INTROBOX = { x: 160, y: 9, w: 104, h: 20 };
