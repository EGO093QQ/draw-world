// 宇宙場景（手工布偶風）：用一張手作風背景圖拆成兩個圖層，放在 3D 空間不同深度。
//   遠景（夜空、撕紙星雲、月亮、星星）→ 前景（左下角的地球，太空船會從它後面飛過）
// 動畫：地球慢慢轉、月亮輕輕晃、黃色布星星一閃一閃、小亮點閃爍、偶爾有流星劃過。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 布做的小星星（給新朋友出現時灑星星用）
function starTexture(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const path = (r1, r2) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    g.closePath();
  };
  g.fillStyle = color; g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = 6; path(28, 12); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,240,.9)'; g.lineWidth = 1.6; g.setLineDash([3, 3]); path(21, 9); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 流星：亮亮的頭＋往後漸淡的尾巴
function meteorTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,240,190,.75)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 16); g.lineTo(240, 11); g.arc(240, 16, 5, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#2a1468');
  scene.add(new THREE.HemisphereLight('#f4eeff', '#5a4a9a', 2.6));
  const sun = new THREE.DirectionalLight('#fff6e0', 1.6);
  sun.position.set(-5, 8, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },   // 地球
    ],
    props: [
      { file: 'earth.webp', layer: 'front', x: 5, y: 514, w: 387, h: 387, pivot: [198, 707], mode: 'spin', speed: 0.06 },
      { file: 'moon.webp', x: 1396, y: 50, w: 243, h: 243, pivot: [1517, 171], mode: 'sun', speed: 0.35, swing: 0.05, pulse: 0.02 },
      { file: 'star0.webp', x: 61, y: 403, w: 56, h: 56, pivot: [89, 431], mode: 'twinkle', speed: 1.1 },
      { file: 'star1.webp', x: 83, y: 72, w: 77, h: 78, pivot: [119, 111], mode: 'twinkle', speed: 1.47 },
      { file: 'star2.webp', x: 401, y: 837, w: 52, h: 52, pivot: [426, 864], mode: 'twinkle', speed: 1.84 },
      { file: 'star3.webp', x: 1271, y: 22, w: 58, h: 58, pivot: [1300, 51], mode: 'twinkle', speed: 1.3 },
      { file: 'star4.webp', x: 1537, y: 810, w: 63, h: 61, pivot: [1568, 842], mode: 'twinkle', speed: 1.65 },
      { file: 'star5.webp', x: 1582, y: 510, w: 56, h: 56, pivot: [1608, 538], mode: 'twinkle', speed: 0.95 },
    ],
    swayAmp: 1.6, rayAmp: 0.9,
  });

  // ---- 灑星星 ----
  const basic = (map) => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4 });
  const stars = createFallers(scene, { materials: ['#ffd23c', '#ffe98a', '#fff6cf'].map((c) => basic(starTexture(c))), size: [0.32, 0.32], count: 30, drift: 0, fall: 0.25 });

  // ---- 流星 ----
  const meteor = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.4), new THREE.MeshBasicMaterial({ map: meteorTexture(), transparent: true, depthWrite: false, fog: false }));
  meteor.visible = false; meteor.renderOrder = -2; scene.add(meteor);
  let shoot = null, nextShoot = 4, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      stars.update(t, dt);
      nextShoot -= dt;
      if (nextShoot <= 0 && !shoot) {
        // 從上面某處斜斜地往下劃過去
        const z = -20, a = bg.toWorld(rand(0.25, 0.85), rand(0.02, 0.25), z), dir = Math.random() < 0.5 ? 1 : -1;
        shoot = { p: a, v: new THREE.Vector3(dir * 16, -7, 0), life: 0 };
        meteor.rotation.z = Math.atan2(-7, dir * 16); meteor.visible = true;
        nextShoot = rand(6, 14);
      }
      if (shoot) {
        shoot.life += dt; shoot.p.addScaledVector(shoot.v, dt);
        meteor.position.copy(shoot.p);
        meteor.material.opacity = Math.min(1, shoot.life * 4) * Math.max(0, 1 - shoot.life / 1.3);
        if (shoot.life > 1.3) { shoot = null; meteor.visible = false; }
      }
    },
    // 新朋友出現時：灑出一把星星
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(10, Math.ceil(n / 4)); j++) {
        stars.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(-0.2, 0.5), pos.z + rand(-0.2, 0.4)), true, pos.y - 4);
      }
    },
  };
}
