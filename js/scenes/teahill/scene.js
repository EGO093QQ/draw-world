// 木柵茶山場景（手工布偶風）：用一張手作風背景圖拆成好幾個圖層，放在 3D 空間不同深度。
//   遠中景（天空、山、茶亭、茶園、後方步道）→ 掛在線上的雲朵、太陽（會輕輕擺動）
//   → 兩條步道中間的茶樹與石牆（會擋住後方步道的動物）→ 前景茶葉、茶籃（會擋住前方步道的動物）
// 茶樹、茶葉、樹枝、繡球花隨風輕擺；另外有布做的茶葉偶爾飄落。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#2aa6f0');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#86a860', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.8);
  sun.position.set(-6, 10, 8); scene.add(sun);

  // 動物走在 z≈1（前方步道）與 z≈-3.5（後方步道）
  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'hedge', chan: [0, 1, 0], z: -1.2, order: -1 },   // 兩條步道中間的茶樹與石牆
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },     // 前景茶葉、茶籃
    ],
    props: [
      { file: 'cloud0.webp', x: 710, y: 0, w: 246, h: 191, pivot: [833, -80], swing: 0.022, speed: 0.75 },
      { file: 'cloud1.webp', x: 1079, y: 0, w: 225, h: 197, pivot: [1191, -80], swing: 0.02, speed: 0.62 },
      { file: 'cloud2.webp', x: 1533, y: 0, w: 139, h: 167, pivot: [1603, -80], swing: 0.025, speed: 0.83 },
      { file: 'sun3.webp', x: 1304, y: 0, w: 212, h: 155, pivot: [1410, 62], mode: 'sun', speed: 0.45 },
    ],
  });

  // ---- 飄落的茶葉 ----
  const leafMats = [feltTexture('#b9e05a', '#5d9a22'), feltTexture('#9fd34a', '#4f8a1e'), feltTexture('#d4ea7a', '#7aa832')]
    .map((map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#3a5a10', emissiveIntensity: 0.25 }));
  const leaves = createFallers(scene, { materials: leafMats, size: [0.52, 0.26] });
  const floor = (z) => bg.toWorld(0.5, 1.05, z).y;
  // 從左上角的大樹、畫面上方隨機掉下來
  function dropLeaf() {
    const fromTree = Math.random() < 0.7;
    const z = rand(-0.8, 6.5);
    const p = bg.toWorld(fromTree ? rand(0.02, 0.48) : rand(0, 1), fromTree ? rand(0.02, 0.12) : -0.04, z);
    leaves.launch(p, false, floor(z));
  }
  let nextDrop = 1.5, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      nextDrop -= dt;
      if (nextDrop <= 0) { dropLeaf(); nextDrop = rand(1.2, 4.5); }
      leaves.update(t, dt);
    },
    // 新朋友出現時：噴出一小撮茶葉
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(8, Math.ceil(n / 5)); j++) {
        leaves.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0.2, 0.8), pos.z + rand(-0.2, 0.4)), true, floor(pos.z));
      }
    },
  };
}
