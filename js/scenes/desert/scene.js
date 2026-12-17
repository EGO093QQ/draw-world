// 沙漠場景（手工布偶風）：用一張手作風背景圖拆成兩個圖層，放在 3D 空間不同深度。
//   遠中景（天空、紙板平頂山、沙丘、仙人掌、沙地）→ 前景（下面左右兩堆紙板岩石）
// 動畫：雲慢慢飄過、太陽輕晃、仙人掌與小草隨風擺、地平線熱氣微微閃、偶爾有風滾草滾過去。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, feltTexture } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 風滾草：一團亂亂的乾樹枝
function tumbleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const a = rand(0, Math.PI * 2), r = rand(10, 54), b = a + rand(1, 2.6);
    g.strokeStyle = ['#8a5a2b', '#b07a3c', '#6e4520', '#c99a58'][i % 4]; g.lineWidth = rand(2, 4.5);
    g.beginPath(); g.arc(64 + rand(-12, 12), 64 + rand(-12, 12), Math.min(r, 50), a, b); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 兩條沙地上的步道：前方（z≈1）與後方（z≈-3.5）。高度依背景圖上沙地的位置算出來
export const LANES = [
  { y: -4.12, x: [-7.5, 7.5], z: [0.4, 1.6] },
  { y: -1.63, x: [-13, 13], z: [-3.9, -3.1] },
];

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#5cc0ea');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c8a060', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.9);
  sun.position.set(6, 10, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },   // 下面左右兩堆紙板岩石
    ],
    props: [
      { file: 'cloud0.webp', x: 67, y: 0, w: 318, h: 169, mode: 'drift', speed: 6 },
      { file: 'cloud1.webp', x: 460, y: 93, w: 198, h: 110, mode: 'drift', speed: 9 },
      { file: 'cloud2.webp', x: 947, y: 39, w: 285, h: 154, mode: 'drift', speed: 5 },
      { file: 'sun.webp', x: 1301, y: 0, w: 365, h: 210, pivot: [1432, 98], mode: 'sun', speed: 0.4, swing: 0.08 },
    ],
    swayAmp: 2.2, rayAmp: 0.08,
  });

  // ---- 沙子（新朋友出現時揚起一小撮）----
  const basic = (map) => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4 });
  const sand = createFallers(scene, { materials: [feltTexture('#f6d08a', '#d9a556', { petal: true }), feltTexture('#efc070', '#c88d40', { petal: true })].map(basic), size: [0.22, 0.13], count: 30, fall: 0.8 });

  // ---- 風滾草：沿著後面的沙地滾過去 ----
  const tumble = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tumbleTexture(), transparent: true, alphaTest: 0.3 }));
  tumble.visible = false; scene.add(tumble);
  let roll = null, nextRoll = 5, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      sand.update(t, dt);
      nextRoll -= dt;
      if (nextRoll <= 0 && !roll) {
        const back = LANES[1], dir = Math.random() < 0.5 ? 1 : -1, r = rand(0.38, 0.55);
        roll = { x: dir > 0 ? back.x[0] - 3 : back.x[1] + 3, dir, r, y: back.y, z: rand(back.z[0], back.z[1]), sp: rand(2.2, 3.2), end: dir > 0 ? back.x[1] + 3 : back.x[0] - 3 };
        tumble.scale.setScalar(r * 2); tumble.visible = true;
        nextRoll = rand(12, 25);
      }
      if (roll) {
        roll.x += roll.dir * roll.sp * dt;
        const hop = Math.abs(Math.sin(roll.x * 1.3)) * 0.35;
        tumble.position.set(roll.x, roll.y + roll.r + hop, roll.z);
        tumble.rotation.z -= roll.dir * roll.sp / roll.r * dt;
        if ((roll.end - roll.x) * roll.dir < 0) { roll = null; tumble.visible = false; }
      }
    },
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(10, Math.ceil(n / 4)); j++) {
        sand.launch(new THREE.Vector3(pos.x + rand(-0.5, 0.5), pos.y + rand(-0.2, 0.3), pos.z + rand(-0.2, 0.4)), true, pos.y - 1.5);
      }
    },
  };
}
