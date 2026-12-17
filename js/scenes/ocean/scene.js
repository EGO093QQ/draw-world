// 海洋場景（手工布偶風）：用一張手作風背景圖拆成兩個圖層，放在 3D 空間不同深度。
//   遠中景（海水、光束、遠方珊瑚剪影、沙地）→ 前景（左右兩邊的岩石、珊瑚、海草、貝殼）
// 動畫：上方海浪微微起伏、光束閃動、海草與珊瑚隨水流擺動、泡泡不時從下面往上飄。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 一顆泡泡：透明圓、亮邊、白色反光點
function bubbleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 18, 32, 32, 31);
  gr.addColorStop(0, 'rgba(220,245,255,0.10)'); gr.addColorStop(0.75, 'rgba(230,250,255,0.35)'); gr.addColorStop(0.95, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.beginPath(); g.ellipse(22, 20, 7, 4.5, -0.7, 0, 7); g.fill();
  g.beginPath(); g.arc(42, 44, 2.5, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#1b86cf');
  scene.fog = new THREE.Fog(new THREE.Color('#2a8fd0'), 18, 60);
  scene.add(new THREE.HemisphereLight('#e6fbff', '#3a6a80', 2.6));
  const sun = new THREE.DirectionalLight('#fff6dc', 1.6);
  sun.position.set(3, 10, 6); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [
      { name: 'back', chan: [1, 0, 0], z: -55, order: -3 },
      { name: 'front', chan: [0, 0, 1], z: 3.6, order: 0 },   // 左右兩邊的岩石、珊瑚、海草
    ],
    swayAmp: 2.6, waveAmp: 4.5, rayAmp: 0.12,
  });

  // ---- 泡泡 ----
  const bmat = new THREE.SpriteMaterial({ map: bubbleTexture(), transparent: true, depthWrite: false, fog: false });
  const bubbles = [];
  for (let i = 0; i < 80; i++) {
    const s = new THREE.Sprite(bmat.clone()); s.visible = false; scene.add(s);
    bubbles.push({ s, alive: false, vy: 0, seed: 0, r: 0, top: 0 });
  }
  function spawn(pos, r = rand(0.06, 0.16)) {
    const b = bubbles.find((x) => !x.alive); if (!b) return;
    b.alive = true; b.s.visible = true; b.s.position.copy(pos);
    b.vy = rand(0.7, 1.2) * (0.7 + r * 3); b.seed = rand(0, 100); b.r = r;
    b.top = bg.toWorld(0.5, 0.09, pos.z).y;  // 到海浪那裡就破掉
    b.s.scale.setScalar(r * 2); b.s.material.opacity = 0;
  }
  // 泡泡從哪裡冒出來：沙地上隨機、左右兩邊的海綿與貝殼會一串一串冒
  const vents = [[0.04, 0.74], [0.89, 0.76], [0.93, 0.76], [0.21, 0.9], [0.8, 0.9]];
  let nextBubble = 0.5, nextStream = 3, stream = null, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      nextBubble -= dt; nextStream -= dt;
      if (nextBubble <= 0) {
        const z = rand(-6, 2.5);
        spawn(bg.toWorld(rand(0.05, 0.95), 0.93, z));
        nextBubble = rand(0.4, 1.4);
      }
      if (nextStream <= 0) { const [u, v] = vents[Math.floor(Math.random() * vents.length)]; stream = { u, v, n: Math.floor(rand(5, 10)), next: 0, z: rand(2.4, 3.2) }; nextStream = rand(4, 9); }
      if (stream && (stream.next -= dt) <= 0) {
        spawn(bg.toWorld(stream.u + rand(-0.006, 0.006), stream.v, stream.z), rand(0.05, 0.11));
        stream.next = rand(0.12, 0.3);
        if (--stream.n <= 0) stream = null;
      }
      for (const b of bubbles) {
        if (!b.alive) continue;
        const p = b.s.position;
        p.y += b.vy * dt;
        p.x += Math.sin(t * 2.4 + b.seed) * dt * 0.35;
        b.s.scale.setScalar(b.r * 2 * (1 + 0.05 * Math.sin(t * 6 + b.seed)));
        const fadeIn = Math.min(1, b.s.material.opacity + dt * 2);
        b.s.material.opacity = p.y > b.top - 0.3 ? Math.max(0, (b.top - p.y) / 0.3) : fadeIn;
        if (p.y >= b.top) { b.alive = false; b.s.visible = false; }
      }
    },
    // 新朋友出現時：冒出一團泡泡
    burst(pos, n = 20) {
      for (let k = 0; k < Math.min(14, n); k++) spawn(new THREE.Vector3(pos.x + rand(-0.6, 0.6), pos.y + rand(-0.4, 0.4), pos.z + rand(-0.3, 0.3)), rand(0.05, 0.14));
    },
  };
}
