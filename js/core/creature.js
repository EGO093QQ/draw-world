// 把角色輪廓「吹氣」成立體模型：輪廓中間鼓起、邊緣變薄，正反兩面都貼學生畫的圖。
// 同一種角色共用一份模型，每個學生只換貼圖。動作寫在 GPU 上，一千隻也跑得動。
import * as THREE from '../lib/three.module.min.js';
import { ART } from './sheet.js';
import { maskCanvas } from './art.js';

const cache = new Map();
export const timeUniform = { value: 0 };

// 距離轉換（兩趟 chamfer）
function distance(inside, W, H) {
  const INF = 1e6, d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = inside[i] ? INF : 0;
  const s2 = Math.SQRT2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - W] + 1); if (x > 0) v = Math.min(v, d[i - W - 1] + s2); if (x < W - 1) v = Math.min(v, d[i - W + 1] + s2); }
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!d[i]) continue;
    let v = d[i];
    if (x < W - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < H - 1) { v = Math.min(v, d[i + W] + 1); if (x < W - 1) v = Math.min(v, d[i + W + 1] + s2); if (x > 0) v = Math.min(v, d[i + W - 1] + s2); }
    d[i] = v;
  }
  return d;
}

function buildGeometry(ch, GX) {
  const GY = Math.round(GX * ART.h / ART.w);
  const VX = GX + 1, VY = GY + 1;
  // 高解析度遮罩（和著色紙輪廓完全一致，含外框線）
  const S = 6, MW = GX * S, MH = GY * S;
  const mc = maskCanvas(ch, MW, MH, 0).getContext('2d').getImageData(0, 0, MW, MH).data;
  const at = (gx, gy) => { // 格點座標（可為小數）是否在角色裡
    const px = Math.min(MW - 1, Math.max(0, Math.round(gx * S))), py = Math.min(MH - 1, Math.max(0, Math.round(gy * S)));
    return mc[(py * MW + px) * 4 + 3] > 127;
  };
  const inside = new Uint8Array(VX * VY);
  for (let y = 0; y < VY; y++) for (let x = 0; x < VX; x++) inside[y * VX + x] = at(x, y) ? 1 : 0;
  // 外圈的格點：沿著往裡面的方向，找到輪廓的確切位置，把點移到輪廓上（正反兩面在這裡接起來）
  const snapX = new Float32Array(VX * VY), snapY = new Float32Array(VX * VY);
  for (let y = 0; y < VY; y++) for (let x = 0; x < VX; x++) {
    const i = y * VX + x; snapX[i] = x; snapY[i] = y;
    if (inside[i]) continue;
    let sx = 0, sy = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= VX || ny >= VY || !inside[ny * VX + nx]) continue;
      let lo = 0, hi = 1; // 0 = 外面這點，1 = 裡面的鄰點
      for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (at(x + dx * m, y + dy * m)) hi = m; else lo = m; }
      sx += x + dx * hi; sy += y + dy * hi; n++;
    }
    if (n) { snapX[i] = sx / n; snapY[i] = sy / n; }
  }
  // 讓外圈平滑一點（避免鋸齒），貼圖往內縮一點點，邊緣才會是黑色外框線而不是白紙
  const ring = (i) => !inside[i] && (snapX[i] !== i % VX || snapY[i] !== Math.floor(i / VX));
  for (let it = 0; it < 2; it++) {
    const nx = Float32Array.from(snapX), ny = Float32Array.from(snapY);
    for (let i = 0; i < VX * VY; i++) {
      if (!ring(i)) continue;
      const x = i % VX, y = Math.floor(i / VX);
      let ax = snapX[i] * 2, ay = snapY[i] * 2, w = 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= VX || Y >= VY) continue;
        const j = Y * VX + X; if (ring(j)) { ax += snapX[j]; ay += snapY[j]; w++; }
      }
      nx[i] = ax / w; ny[i] = ay / w;
    }
    snapX.set(nx); snapY.set(ny);
  }
  const uvX = Float32Array.from(snapX), uvY = Float32Array.from(snapY);
  for (let i = 0; i < VX * VY; i++) {
    if (!ring(i)) continue;
    const dx = snapX[i] - i % VX, dy = snapY[i] - Math.floor(i / VX), l = Math.hypot(dx, dy) || 1;
    uvX[i] += dx / l * 0.8; uvY[i] += dy / l * 0.8;
  }
  const dist = distance(inside, VX, VY);
  const cell = ART.w / GX;                       // 每格多少「角色單位」
  const R = (ch.radius || 70) / cell;            // 鼓起半徑（格）
  const depth = ch.depth || 0.06;
  const pos = [], uv = [], idx = [];
  const vid = new Int32Array(VX * VY).fill(-1);
  // 只保留有用到的格子
  const used = new Uint8Array(VX * VY);
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
    const i = y * VX + x;
    if (inside[i] || inside[i + 1] || inside[i + VX] || inside[i + VX + 1]) used[i] = used[i + 1] = used[i + VX] = used[i + VX + 1] = 1;
  }
  for (let side = 0; side < 2; side++) {
    const base = pos.length / 3;
    let n = 0;
    const map = new Int32Array(VX * VY).fill(-1);
    for (let y = 0; y < VY; y++) for (let x = 0; x < VX; x++) {
      const i = y * VX + x; if (!used[i]) continue;
      // 最外一圈（外框線那一格）壓平貼在接縫上，往內再用拋物線鼓起：側面看只剩一條細線
      const t = Math.min(1, Math.max(0, dist[i] - 1) / (R - 1));
      const z = depth * t * (2 - t);
      const X = snapX[i], Y = snapY[i];
      pos.push(X / GX - 0.5, (GY / 2 - Y) / GX, side ? -z : z);
      uv.push(uvX[i] / GX, 1 - uvY[i] / GY);
      map[i] = base + n++;
    }
    for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
      const a = map[y * VX + x], b = map[y * VX + x + 1], c = map[(y + 1) * VX + x], d = map[(y + 1) * VX + x + 1];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (!(inside[y * VX + x] || inside[y * VX + x + 1] || inside[(y + 1) * VX + x] || inside[(y + 1) * VX + x + 1])) continue;
      if (side === 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  g.boundingSphere.radius *= 1.6; // 動作會讓模型變形，放大一點避免被裁掉
  return g;
}

export function getKind(ch, quality = 'high') {
  const key = ch.code + quality;
  if (cache.has(key)) return cache.get(key);
  const geometry = buildGeometry(ch, quality === 'high' ? 120 : 64);
  const alpha = new THREE.CanvasTexture(maskCanvas(ch, 512, 320, 0));
  const kind = { ch, geometry, alpha };
  cache.set(key, kind);
  return kind;
}

const COMMON = `
uniform float uTime;
uniform float uPhase;
uniform float uSpeed;
vec3 rotZ(vec3 p, vec2 c, float a) {
  float s = sin(a), co = cos(a); vec2 q = p.xy - c;
  return vec3(c + vec2(q.x * co - q.y * s, q.x * s + q.y * co), p.z);
}
`;

export function makeMaterial(kind, texture) {
  const { ch } = kind;
  const mat = new THREE.MeshLambertMaterial({
    map: texture, side: THREE.FrontSide,
    emissive: ch.glow ? 0xffffff : 0x000000, emissiveMap: ch.glow ? texture : null, emissiveIntensity: ch.glow ? 0.35 : 0,
  });
  const phase = { value: Math.random() * 100 };
  const speed = { value: 1 };
  mat.userData = { phase, speed };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = timeUniform;
    sh.uniforms.uPhase = phase;
    sh.uniforms.uSpeed = speed;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + COMMON)
      .replace('#include <begin_vertex>', `vec3 p = position; float t = uPhase;\n${ch.motion || ''}\nvec3 transformed = p;`);
  };
  mat.customProgramCacheKey = () => 'creature-' + ch.code;
  return mat;
}

export function textureFrom(source) {
  const t = source.isTexture ? source : new THREE.Texture(source);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// 角色外面的白紙塗成深色外框色，模型邊緣（和遠看時的縮圖）才不會透出白邊
const outsideCache = new Map();
export function padTexture(ch, src) {
  const w = src.width, h = src.height, key = ch.code + ':' + w + 'x' + h;
  if (!outsideCache.has(key)) {
    const o = document.createElement('canvas'); o.width = w; o.height = h;
    const g = o.getContext('2d');
    g.fillStyle = '#161616'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(maskCanvas(ch, w, h, -4), 0, 0);
    outsideCache.set(key, o);
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.drawImage(outsideCache.get(key), 0, 0);
  return c;
}
