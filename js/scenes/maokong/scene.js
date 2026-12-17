// 貓空纜車場景（手工布偶風）：用一張手作風背景圖拆成好幾個圖層，放在 3D 空間不同深度。
//   遠中景（天空、山、茶園、涼亭、櫻花樹）→ 飄過的雲、太陽 → 纜車塔（圓形馬達會轉）
//   → 前景（左上大樹、下方茶葉與花）
// 另外：大樹、茶園、櫻花隨風搖，櫻花瓣與葉子偶爾飄落，兩隻布蝴蝶在下方飛來飛去。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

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
  scene.background = new THREE.Color('#4cb6ec');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#86a860', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.8);
  sun.position.set(6, 10, 8); scene.add(sun);

  // 纜車在 z -4 / -4.6 的纜線上，所以纜車塔放在它們後面
  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'towers', chan: [0, 1, 0], z: -5.2, order: -1 },
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },
    ],
    props: [
      { file: 'cloud0.webp', x: 550, y: 45, w: 264, h: 125, mode: 'drift', speed: 7 },
      { file: 'cloud1.webp', x: 1059, y: 87, w: 291, h: 142, mode: 'drift', speed: 5 },
      { file: 'sun.webp', x: 1243, y: 0, w: 335, h: 222, pivot: [1407, 78], mode: 'sun', speed: 0.4 },
      // 纜車塔上的圓形馬達（滑輪），跟著纜線一起轉
      { file: 'pulley0.webp', layer: 'towers', x: 19, y: 270, w: 51, h: 51, pivot: [44, 295], mode: 'spin', speed: 1.2 },
      { file: 'pulley1.webp', layer: 'towers', x: 147, y: 271, w: 51, h: 51, pivot: [172, 296], mode: 'spin', speed: 1.2 },
      { file: 'pulley2.webp', layer: 'towers', x: 1493, y: 270, w: 51, h: 51, pivot: [1518, 295], mode: 'spin', speed: 1.2 },
      { file: 'pulley3.webp', layer: 'towers', x: 1621, y: 270, w: 51, h: 51, pivot: [1646, 295], mode: 'spin', speed: 1.2 },
    ],
  });

  // ---- 飄落的櫻花瓣與葉子 ----
  const mat = (map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#553344', emissiveIntensity: 0.2 });
  const basic = (map) => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4 });
  const petals = createFallers(scene, { materials: [feltTexture('#ffd3e6', '#f58fb8', { petal: true }), feltTexture('#ffe4ef', '#f7a6c6', { petal: true })].map(basic), size: [0.3, 0.17], count: 24, fall: 0.4 });
  const leaves = createFallers(scene, { materials: [feltTexture('#b9e05a', '#5d9a22'), feltTexture('#8fcf4a', '#3f7a1e')].map(mat), size: [0.5, 0.25], count: 12 });
  const floor = (z) => bg.toWorld(0.5, 1.05, z).y;
  function drop() {
    if (Math.random() < 0.65) {
      // 從櫻花樹飄下來
      const z = rand(-3, 0);
      petals.launch(bg.toWorld(rand(0.61, 0.76), rand(0.64, 0.72), z), false, floor(z));
    } else {
      // 從左上角的大樹掉下來
      const z = rand(-0.5, 6);
      leaves.launch(bg.toWorld(rand(0.0, 0.33), rand(0.02, 0.15), z), false, floor(z));
    }
  }

  // ---- 布蝴蝶 ----
  const flies = [['#ffe36e', '#ff9a3c'], ['#9ed8ff', '#6b7cff']].map(([c1, c2], i) => {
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
    return { g, wings, seed: i * 10 + rand(0, 5), home: i ? [0.8, 0.8] : [0.22, 0.76], z: i ? 4.6 : 5.2 };   // 在前景圖層（z 3.6）前面飛
  });

  let nextDrop = 1, prev = 0;
  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      nextDrop -= dt;
      if (nextDrop <= 0) { drop(); nextDrop = rand(0.8, 3); }
      petals.update(t, dt); leaves.update(t, dt);
      for (const f of flies) {
        const s = f.seed;
        const u = f.home[0] + Math.sin(t * 0.21 + s) * 0.13 + Math.sin(t * 0.53 + s * 2) * 0.05;
        const v = f.home[1] + Math.sin(t * 0.37 + s * 3) * 0.08 + Math.sin(t * 2.1 + s) * 0.01;
        const p = bg.toWorld(u, v, f.z);
        const dx = p.x - f.g.position.x;
        f.g.position.copy(p);
        if (Math.abs(dx) > 1e-4) f.g.rotation.y += ((dx > 0 ? 0 : Math.PI) - f.g.rotation.y) * Math.min(1, dt * 3);
        const flap = 0.25 + 1.1 * Math.abs(Math.sin(t * 9 + s));
        f.wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * flap));
      }
    },
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(8, Math.ceil(n / 5)); j++) {
        petals.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(-0.2, 0.6), pos.z + rand(-0.2, 0.4)), true, floor(pos.z));
      }
    },
  };
}
