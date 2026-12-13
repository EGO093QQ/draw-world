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
  // 在格點上取樣遮罩（遮罩畫大一點再取樣，避免細觸手漏掉）
  const S = 4;
  const mc = maskCanvas(ch, VX * S, VY * S, 6).getContext('2d').getImageData(0, 0, VX * S, VY * S).data;
  const inside = new Uint8Array(VX * VY);
  for (let y = 0; y < VY; y++) for (let x = 0; x < VX; x++) {
    let on = 0;
    for (let a = 0; a < S && !on; a++) for (let b = 0; b < S; b++) if (mc[(((y * S + a) * VX * S) + x * S + b) * 4] > 100) { on = 1; break; }
    inside[y * VX + x] = on;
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
      const t = Math.min(1, dist[i] / R);
      const z = depth * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
      pos.push(x / GX - 0.5, (GY / 2 - y) / GX, side ? -z : z);
      uv.push(x / GX, 1 - y / GY);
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
    map: texture, alphaMap: kind.alpha, alphaTest: 0.5, side: THREE.DoubleSide,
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
      .replace('#include <begin_vertex>', `vec3 p = position; float t = uTime * uSpeed + uPhase;\n${ch.motion || ''}\nvec3 transformed = p;`);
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
