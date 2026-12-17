// 大草原場景（手工布偶風）：用一張手作風背景圖拆成兩個圖層，放在 3D 空間不同深度。
//   遠中景（天空、紫色山丘、金黃草原、樹叢、紅土地）→ 前景（下面左右兩堆石頭和草叢）
// 動畫：小雲慢慢飄過、太陽輕晃、黃草與樹叢隨風擺、偶爾有一小群鳥從天上飛過。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 兩條紅土步道：前方（z≈1）與後方（z≈-3.5）
export const LANES = [
  { y: -4.36, x: [-8, 8], z: [0.4, 1.6] },
  { y: -1.96, x: [-13, 13], z: [-3.9, -3.1] },
];

// 遠方的小鳥（布剪的 V 字）
function birdTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#3b2f3a';
  g.beginPath(); g.moveTo(4, 18); g.quadraticCurveTo(36, 8, 64, 40); g.quadraticCurveTo(92, 8, 124, 18);
  g.quadraticCurveTo(92, 22, 64, 54); g.quadraticCurveTo(36, 22, 4, 18); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#3aa6e6');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c89a50', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.9);
  sun.position.set(6, 10, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },   // 下面左右兩堆石頭和草叢
    ],
    props: [
      { file: 'cloud0.webp', x: 80, y: 146, w: 253, h: 48, mode: 'drift', speed: 7 },
      { file: 'cloud1.webp', x: 627, y: 241, w: 153, h: 31, mode: 'drift', speed: 11 },
      { file: 'cloud2.webp', x: 1467, y: 280, w: 182, h: 37, mode: 'drift', speed: 6 },
      { file: 'sun.webp', x: 1242, y: 0, w: 379, h: 285, pivot: [1432, 105], mode: 'sun', speed: 0.35, swing: 0.09 },
    ],
    swayAmp: 2.6,
  });

  // ---- 草屑（新朋友出現時噴一小撮）----
  const mat = (map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#5a4010', emissiveIntensity: 0.25 });
  const grass = createFallers(scene, { materials: [feltTexture('#f5d35a', '#d89a24', { vein: 'rgba(120,80,10,.5)' }), feltTexture('#e8c04a', '#b8801a', { vein: 'rgba(120,80,10,.5)' })].map(mat), size: [0.42, 0.16], count: 24 });

  // ---- 一小群鳥 ----
  const bmat = new THREE.MeshBasicMaterial({ map: birdTexture(), transparent: true, depthWrite: false, alphaTest: 0.3 });
  const birds = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), bmat); m.visible = false; scene.add(m); return m; });
  let flock = null, nextFlock = 6, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      grass.update(t, dt);
      nextFlock -= dt;
      if (nextFlock <= 0 && !flock) {
        const dir = Math.random() < 0.5 ? 1 : -1, z = -18;
        const p = bg.toWorld(dir > 0 ? -0.08 : 1.08, rand(0.12, 0.3), z);
        const n = 3 + Math.floor(Math.random() * 3);
        flock = { p, dir, n, sp: rand(2.2, 3), end: bg.toWorld(dir > 0 ? 1.15 : -0.15, 0, z).x };
        birds.forEach((b, i) => (b.visible = i < n));
        nextFlock = rand(14, 26);
      }
      if (flock) {
        flock.p.x += flock.dir * flock.sp * dt;
        flock.p.y += Math.sin(t * 0.7) * 0.2 * dt;
        for (let i = 0; i < flock.n; i++) {
          const b = birds[i], k = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
          b.position.set(flock.p.x - flock.dir * k * 1.1, flock.p.y + side * k * 0.55 + Math.sin(t * 1.5 + i) * 0.08, flock.p.z);
          b.scale.set(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i * 0.9)), 1);
        }
        if ((flock.end - flock.p.x) * flock.dir < -6) { flock = null; birds.forEach((b) => (b.visible = false)); }
      }
    },
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(8, Math.ceil(n / 5)); j++) {
        grass.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0, 0.5), pos.z + rand(-0.2, 0.4)), true, pos.y - 1.5);
      }
    },
  };
}
