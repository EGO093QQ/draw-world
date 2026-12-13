// 拍照 → 找四角定位方塊 → 透視校正 → 顏色校正 → 角色貼圖。全部在手機瀏覽器內完成，不用 AI。
import { BOX, TEX, ART, PAGE, SEAT, NAMEBOX, markerCorners, decodeMarker } from './sheet.js';
import { getCharacter } from './registry.js';
import { maskCanvas } from './art.js';

// ---------- 小型線性代數 ----------
function solve(A, b) { // 高斯消去，A n×n
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    const p = A[i][i]; if (Math.abs(p) < 1e-12) return null;
    for (let r = i + 1; r < n; r++) {
      const k = A[r][i] / p;
      for (let c = i; c < n; c++) A[r][c] -= k * A[i][c];
      b[r] -= k * b[i];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
    x[i] = s / A[i][i];
  }
  return x;
}

// 由對應點 (src → dst) 以最小平方法求單應矩陣 H（h33 = 1）
export function homography(src, dst) {
  const AtA = Array.from({ length: 8 }, () => new Array(8).fill(0));
  const Atb = new Array(8).fill(0);
  const add = (row, v) => {
    for (let i = 0; i < 8; i++) { Atb[i] += row[i] * v; for (let j = 0; j < 8; j++) AtA[i][j] += row[i] * row[j]; }
  };
  for (let k = 0; k < src.length; k++) {
    const [x, y] = src[k], [u, v] = dst[k];
    add([x, y, 1, 0, 0, 0, -u * x, -u * y], u);
    add([0, 0, 0, x, y, 1, -v * x, -v * y], v);
  }
  const h = solve(AtA, Atb);
  return h && [...h, 1];
}
const applyH = (H, x, y) => {
  const w = H[6] * x + H[7] * y + H[8];
  return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w];
};

// ---------- 讀取照片 ----------
export async function loadImage(file, maxSide = 2000) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { bmp = await createImageBitmap(file); }
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close && bmp.close();
  return c;
}

function detectAt(canvas, side) {
  const s = Math.min(1, side / Math.max(canvas.width, canvas.height));
  const c = document.createElement('canvas');
  c.width = Math.round(canvas.width * s); c.height = Math.round(canvas.height * s);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(canvas, 0, 0, c.width, c.height);
  const det = new window.AR.Detector({ dictionaryName: 'ARUCO', maxHammingDistance: 1 });
  const ms = det.detect(g.getImageData(0, 0, c.width, c.height));
  return ms.map((m) => ({ id: m.id, corners: m.corners.map((p) => [p.x / s, p.y / s]) }));
}

// 找定位方塊並決定角色。回傳 { ch, H(紙mm→照片px), markers } 或丟出錯誤訊息
export function locateSheet(canvas) {
  let best = null;
  for (const side of [1000, 1400, 700, 2000]) {
    const ms = detectAt(canvas, side);
    const groups = new Map();
    for (const m of ms) {
      const { code, corner } = decodeMarker(m.id);
      if (!getCharacter(code)) continue;
      if (!groups.has(code)) groups.set(code, new Map());
      groups.get(code).set(corner, m);
    }
    for (const [code, g] of groups) if (!best || g.size > best.g.size) best = { code, g };
    if (best && best.g.size === 4) break;
  }
  if (!best || best.g.size < 2) throw new Error('找不到著色紙四個角的黑白方塊。請把整張紙拍進畫面，光線亮一點、不要反光。');
  const src = [], dst = [];
  for (const [corner, m] of best.g) {
    const mm = markerCorners(corner);
    for (let i = 0; i < 4; i++) { src.push(mm[i]); dst.push(m.corners[i]); }
  }
  const H = homography(src, dst);
  if (!H) throw new Error('照片角度太斜了，請正對著紙再拍一次。');
  return { ch: getCharacter(best.code), H, found: best.g.size };
}

// 把著色區拉正成 TEX 大小的圖（雙線性取樣）
function pixels(canvas) {
  if (!canvas._px) canvas._px = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
  return canvas._px;
}
export function warpBox(canvas, H, w = TEX.w, h = TEX.h, R = BOX) {
  const src = pixels(canvas);
  const sd = src.data, sw = src.width, sh = src.height;
  const out = new ImageData(w, h), od = out.data;
  for (let y = 0; y < h; y++) {
    const my = R.y + (y + 0.5) * R.h / h;
    for (let x = 0; x < w; x++) {
      const mx = R.x + (x + 0.5) * R.w / w;
      let [u, v] = applyH(H, mx, my);
      u -= 0.5; v -= 0.5;
      const o = (y * w + x) * 4;
      if (u < 0 || v < 0 || u >= sw - 1 || v >= sh - 1) { od[o] = od[o + 1] = od[o + 2] = 255; od[o + 3] = 255; continue; }
      const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0;
      const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      for (let c = 0; c < 3; c++) {
        const a = sd[i00 + c] + (sd[i10 + c] - sd[i00 + c]) * fx;
        const b = sd[i01 + c] + (sd[i11 + c] - sd[i01 + c]) * fx;
        od[o + c] = a + (b - a) * fy;
      }
      od[o + 3] = 255;
    }
  }
  return out;
}

// 顏色校正：用角色外面的白紙估計光線（可不均勻），把紙變白、顏色變鮮豔
export function normalizeColors(img, ch) {
  const w = img.width, h = img.height, d = img.data;
  const m = maskCanvas(ch, w, h, 30).getContext('2d').getImageData(0, 0, w, h).data;
  // 1. 分成 16×10 格，每格取「紙」像素亮度高的那一群當白色
  const GX = 16, GY = 10;
  const white = new Float32Array(GX * GY * 3), ok = new Uint8Array(GX * GY);
  const all = [];
  for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
    const vals = [];
    for (let y = Math.floor(gy * h / GY); y < Math.floor((gy + 1) * h / GY); y += 2)
      for (let x = Math.floor(gx * w / GX); x < Math.floor((gx + 1) * w / GX); x += 2) {
        const i = (y * w + x) * 4;
        if (m[i] > 10) continue;           // 角色範圍內不算
        vals.push([d[i], d[i + 1], d[i + 2], d[i] + d[i + 1] + d[i + 2]]);
      }
    if (vals.length < 20) continue;
    vals.sort((a, b) => b[3] - a[3]);
    const top = vals.slice(0, Math.max(5, vals.length >> 2));
    const k = (gy * GX + gx) * 3;
    for (let c = 0; c < 3; c++) white[k + c] = top.reduce((s, v) => s + v[c], 0) / top.length;
    ok[gy * GX + gx] = 1; all.push(k);
  }
  // 沒有紙的格子用最近的有效格補
  if (!all.length) for (let i = 0; i < GX * GY; i++) { white.fill(235); ok.fill(1); }
  for (let i = 0; i < GX * GY; i++) if (!ok[i]) {
    const ix = i % GX, iy = (i / GX) | 0; let bd = 1e9, bk = all[0];
    for (const k of all) { const j = k / 3, dx = j % GX - ix, dy = ((j / GX) | 0) - iy, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; bk = k; } }
    for (let c = 0; c < 3; c++) white[i * 3 + c] = white[bk + c];
  }
  // 2. 每個像素除以（內插後的）白色；再拉黑點、提高飽和度
  const sample = (fx, fy, c) => {
    fx = Math.min(GX - 1, Math.max(0, fx)); fy = Math.min(GY - 1, Math.max(0, fy));
    const x0 = Math.min(GX - 2, fx | 0), y0 = Math.min(GY - 2, fy | 0), tx = fx - x0, ty = fy - y0;
    const g = (x, y) => white[(y * GX + x) * 3 + c];
    return (g(x0, y0) * (1 - tx) + g(x0 + 1, y0) * tx) * (1 - ty) + (g(x0, y0 + 1) * (1 - tx) + g(x0 + 1, y0 + 1) * tx) * ty;
  };
  const BLACK = 0.18;
  for (let y = 0; y < h; y++) {
    const fy = (y + 0.5) / h * GY - 0.5;
    for (let x = 0; x < w; x++) {
      const fx = (x + 0.5) / w * GX - 0.5, i = (y * w + x) * 4;
      let r = d[i] / Math.max(40, sample(fx, fy, 0));
      let g = d[i + 1] / Math.max(40, sample(fx, fy, 1));
      let b = d[i + 2] / Math.max(40, sample(fx, fy, 2));
      r = (r - BLACK) / (0.96 - BLACK); g = (g - BLACK) / (0.96 - BLACK); b = (b - BLACK) / (0.96 - BLACK);
      const l = 0.3 * r + 0.59 * g + 0.11 * b, S = 1.35;
      r = l + (r - l) * S; g = l + (g - l) * S; b = l + (b - l) * S;
      d[i] = 255 * Math.min(1, Math.max(0, r));
      d[i + 1] = 255 * Math.min(1, Math.max(0, g));
      d[i + 2] = 255 * Math.min(1, Math.max(0, b));
    }
  }
  return img;
}

// 讀座號塗格：每個圓圈裡面有多黑。回傳座號（1–39）或 null
function lumAt(canvas, H, x, y) {
  const { data, width, height } = pixels(canvas);
  const [u, v] = applyH(H, x, y);
  const i = (Math.round(v) * width + Math.round(u)) * 4;
  if (u < 0 || v < 0 || u >= width || v >= height) return 255;
  return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
}
export function readSeat(canvas, H) {
  const r = SEAT.r, inner = [], ring = [];
  for (let a = -1; a <= 1; a += 0.2) for (let b = -1; b <= 1; b += 0.2) if (a * a + b * b <= 1) inner.push([a * r * 0.62, b * r * 0.62]);
  for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; ring.push([Math.cos(t) * r * 1.45, Math.sin(t) * r * 1.45]); }
  const score = (row) => row.map((bb) => {
    const paper = ring.map(([dx, dy]) => lumAt(canvas, H, bb.x + dx, bb.y + dy)).sort((p, q) => p - q);
    const white = paper[Math.floor(paper.length * 0.75)] || 1;
    const m = inner.reduce((s2, [dx, dy]) => s2 + lumAt(canvas, H, bb.x + dx, bb.y + dy), 0) / inner.length;
    return { d: bb.d, dark: 1 - m / white };
  });
  const pick = (row) => {
    const sc = score(row).sort((p, q) => q.dark - p.dark);
    if (sc[0].dark > 0.35 && sc[0].dark - sc[1].dark > 0.15) return sc[0].d;
    if (sc[0].dark > 0.35) return -1; // 塗了不只一個
    return null;
  };
  const t = pick(SEAT.tens), o = pick(SEAT.ones);
  if (o === null || o === -1 || t === -1) return null;
  const seat = (t || 0) * 10 + o;
  return seat > 0 ? seat : null;
}

// 擷取手寫姓名欄（拉正＋自動亮度）
export function nameImage(canvas, H) {
  const w = 408, h = Math.round(408 * NAMEBOX.h / NAMEBOX.w);
  const img = warpBox(canvas, H, w, h, NAMEBOX);
  const d = img.data, lum = [];
  for (let i = 0; i < d.length; i += 16) lum.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
  lum.sort((a, b) => a - b);
  const lo = lum[Math.floor(lum.length * 0.01)], hi = lum[Math.floor(lum.length * 0.7)];
  for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (l - lo) / Math.max(20, hi - lo) * 255)); }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(img, 0, 0);
  return c;
}

// 一條龍：檔案 → { ch, canvas(貼圖) }
export async function processPhoto(file) {
  const photo = file instanceof HTMLCanvasElement ? file : await loadImage(file);
  const { ch, H, found } = locateSheet(photo);
  const img = normalizeColors(warpBox(photo, H), ch);
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  c.getContext('2d').putImageData(img, 0, 0);
  return { ch, canvas: c, found, seat: readSeat(photo, H), nameCanvas: nameImage(photo, H) };
}

// 即時掃描用：只在一個解析度快速找方塊，回傳最多記號的角色與各記號中心（照片像素）
export function quickLocate(canvas, side = 800) {
  const ms = detectAt(canvas, side);
  const groups = new Map();
  for (const m of ms) {
    const { code, corner } = decodeMarker(m.id);
    if (!getCharacter(code)) continue;
    if (!groups.has(code)) groups.set(code, []);
    const cx = m.corners.reduce((s, p) => s + p[0], 0) / 4, cy = m.corners.reduce((s, p) => s + p[1], 0) / 4;
    groups.get(code).push({ corner, cx, cy, corners: m.corners });
  }
  let best = null;
  for (const [code, list] of groups) if (!best || list.length > best.list.length) best = { code, list };
  return best ? { code: best.code, n: best.list.length, markers: best.list } : { code: 0, n: 0, markers: [] };
}
