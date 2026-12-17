// 學校操場場景（手工布偶風）：用一張手作風背景圖拆成兩個圖層，放在 3D 空間不同深度。
//   遠景（教學大樓、司令台、樹、花叢、跑道、籃球場）→ 中景（左右兩個籃球架）
// 動畫：國旗台上的紅旗飄動、兩邊的樹與花叢隨風擺、樹葉偶爾飄落；新朋友出現時灑彩色紙花。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 兩條路：前方在籃球場上（z≈1），後方在跑道上（z≈-3.5，會被籃球架擋住）
export const LANES = [
  { y: -4.12, x: [-9, 9], z: [0.4, 1.6] },
  { y: -0.08, x: [-13, 13], z: [-3.9, -3.1] },
];

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#7cc84a');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#86a860', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.8);
  sun.position.set(-4, 10, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'hoops', chan: [0, 1, 0], z: -1.2, order: -1 },   // 左右兩個籃球架
    ],
    props: [
      { file: 'flag.webp', x: 835, y: 56, w: 82, h: 62, pivot: [840, 62], mode: 'flag', speed: 3.2 },
    ],
    swayAmp: 2.4,
  });

  // ---- 樹葉（從兩邊的樹飄下來）與彩色紙花 ----
  const mat = (map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#3a5a10', emissiveIntensity: 0.25 });
  const leaves = createFallers(scene, { materials: [feltTexture('#9fd34a', '#4f8a1e'), feltTexture('#b9e05a', '#5d9a22')].map(mat), size: [0.4, 0.2], count: 12 });
  const basic = (map) => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4 });
  const confetti = createFallers(scene, {
    materials: [['#ff6b6b', '#e03a3a'], ['#ffd93c', '#f0a91a'], ['#5fb6ff', '#2a74e0'], ['#7be07b', '#2fa84a'], ['#ff9ad5', '#e05aa8']]
      .map(([a, b]) => basic(feltTexture(a, b, { petal: true }))),
    size: [0.26, 0.15], count: 40, fall: 0.45,
  });
  const floor = (z) => bg.toWorld(0.5, 1.05, z).y;
  function dropLeaf() {
    const z = rand(-5, -2);
    leaves.launch(bg.toWorld(Math.random() < 0.5 ? rand(0, 0.12) : rand(0.88, 1), rand(0.2, 0.3), z), false, bg.toWorld(0, 0.5, z).y);
  }

  let nextDrop = 2, prev = 0;
  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      nextDrop -= dt;
      if (nextDrop <= 0) { dropLeaf(); nextDrop = rand(2.5, 6); }
      leaves.update(t, dt); confetti.update(t, dt);
    },
    // 新朋友出現時：灑出彩色紙花
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(14, Math.ceil(n / 3)); j++) {
        confetti.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0.2, 0.8), pos.z + rand(-0.2, 0.4)), true, floor(pos.z));
      }
    },
  };
}
