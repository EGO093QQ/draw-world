// 森林場景（手工布偶風）：用一張手作風背景圖拆成好幾個圖層，放在 3D 空間不同深度。
//   遠景（樹林、山、霧、草地）→ 中景（左右的香菇、石頭花叢，會擋住後面那條路的動物）
//   → 前景（左右大樹幹、下方草叢花朵與石頭，會擋住前面那條路的動物）
// 動畫：上面的樹葉與草叢花朵隨風擺、草地上的光斑閃動、葉子偶爾飄落、兩隻布蝴蝶飛來飛去。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 草地上兩條路：前方（z≈1）與後方（z≈-3.5）
export const LANES = [
  { y: -4.24, x: [-6.5, 6], z: [0.4, 1.6] },
  { y: -0.98, x: [-7.5, 8], z: [-3.9, -3.1] },
];

// 布蝴蝶的一片翅膀
function wingTexture(c1, c2) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(8, 32, 4, 8, 32, 60); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(2, 30); g.bezierCurveTo(20, -6, 66, 0, 58, 26); g.bezierCurveTo(54, 34, 40, 34, 34, 34);
  g.bezierCurveTo(52, 40, 50, 64, 30, 60); g.bezierCurveTo(16, 58, 6, 44, 2, 34); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)';
  for (const [x, y, r] of [[40, 16, 5], [30, 48, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,240,.9)'; g.lineWidth = 1.6; g.setLineDash([4, 3]);
  g.beginPath(); g.moveTo(8, 30); g.bezierCurveTo(22, 4, 58, 6, 52, 26); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#6fae8a');
  scene.add(new THREE.HemisphereLight('#fbfff0', '#5f8a40', 2.4));
  const sun = new THREE.DirectionalLight('#fff4d6', 1.7);
  sun.position.set(2, 10, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'mid', chan: [0, 1, 0], z: -1.2, order: -1 },    // 左右的香菇、石頭花叢
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },    // 大樹幹、下方草叢花朵
    ],
    swayAmp: 2.6, rayAmp: 0.14,
  });

  // ---- 飄落的葉子 ----
  const mat = (map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#2f4a10', emissiveIntensity: 0.25 });
  const leaves = createFallers(scene, { materials: [feltTexture('#b9e05a', '#5d9a22'), feltTexture('#7cc25a', '#2f7a3a'), feltTexture('#d4ea7a', '#7aa832')].map(mat), size: [0.52, 0.26] });
  const floor = (z) => bg.toWorld(0.5, 1.05, z).y;
  function dropLeaf() {
    const z = rand(-3, 6);
    leaves.launch(bg.toWorld(rand(0, 1), rand(-0.04, 0.12), z), false, floor(z));
  }

  // ---- 布蝴蝶 ----
  const flies = [['#ffe36e', '#ff9a3c'], ['#f0b6ff', '#9a5bff']].map(([c1, c2], i) => {
    const wm = new THREE.MeshLambertMaterial({ map: wingTexture(c1, c2), side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#444', emissiveIntensity: 0.3 });
    const g = new THREE.Group();
    const wings = [1, -1].map((sx) => {
      const pivot = new THREE.Group();
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), wm);
      w.position.x = 0.31; pivot.add(w); pivot.scale.x = sx; g.add(pivot);
      return pivot;
    });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.4, 4, 8), new THREE.MeshLambertMaterial({ color: '#5a3b2a' }));
    body.rotation.z = Math.PI / 2; g.add(body);
    g.rotation.x = -0.9;
    scene.add(g);
    return { g, wings, seed: i * 10 + rand(0, 5), home: i ? [0.82, 0.72] : [0.18, 0.7], z: i ? 4.6 : 5.2 };
  });

  let nextDrop = 1, prev = 0;
  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      nextDrop -= dt;
      if (nextDrop <= 0) { dropLeaf(); nextDrop = rand(1, 3.5); }
      leaves.update(t, dt);
      for (const f of flies) {
        const s = f.seed;
        const u = f.home[0] + Math.sin(t * 0.21 + s) * 0.12 + Math.sin(t * 0.53 + s * 2) * 0.05;
        const v = f.home[1] + Math.sin(t * 0.37 + s * 3) * 0.1 + Math.sin(t * 2.1 + s) * 0.01;
        const p = bg.toWorld(u, v, f.z);
        const dx = p.x - f.g.position.x;
        f.g.position.copy(p);
        if (Math.abs(dx) > 1e-4) f.g.rotation.y += ((dx > 0 ? 0 : Math.PI) - f.g.rotation.y) * Math.min(1, dt * 3);
        const flap = 0.25 + 1.1 * Math.abs(Math.sin(t * 9 + s));
        f.wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * flap));
      }
    },
    // 新朋友出現時：噴出一小撮葉子
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(8, Math.ceil(n / 5)); j++) {
        leaves.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0.2, 0.8), pos.z + rand(-0.2, 0.4)), true, floor(pos.z));
      }
    },
  };
}
