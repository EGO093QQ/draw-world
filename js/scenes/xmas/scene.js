// Merry LXmas 場景（限時活動，手工布偶風）：一張手作風背景圖，放在 3D 空間最後面。
//   天空（麋鹿飛的地方）→ 遠景雪山丘 → 後景雪地（聖誕樹、小房子）→ 中景鐵軌（小火車）→ 前景雪地（薑餅人、雪人）
// 動畫：棉花雲飄過、布剪雪花一閃一閃、山丘小燈閃爍、雪花一直緩緩飄落、小火車沿著鐵軌開過去還會冒煙。
import * as THREE from '../../lib/three.module.min.js';
import { createLayered, createFallers, IMG_H } from '../../core/layered.js';

const rand = (a, b) => a + Math.random() * (b - a);

// 兩條雪地步道：前景（薑餅人、雪人，z≈1）與後景（聖誕樹、小房子，z≈-3.5）
export const LANES = [
  { y: -4.3, x: [-9, 9], z: [0.3, 1.5] },
  { y: -2.2, x: [-12, 12], z: [-4.0, -3.0] },
];
const RAIL_ROW = 712, TRAIN_Z = -1;   // 鐵軌在原圖的高度、小火車的深度
// 學生畫的小火車跑的鐵軌（鏡頭在預設位置時，原圖第 712 列在 z = -1 的高度）
export const RAIL = { y: -3.58, z: -0.9, x: [-15, 15] };

// 布剪的雪花／小雪球
function flakeTexture(shape) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  if (shape) {
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, ex = 32 + Math.cos(a) * 26, ey = 32 + Math.sin(a) * 26;
      g.beginPath(); g.moveTo(32, 32); g.lineTo(ex, ey); g.stroke();
      const mx = 32 + Math.cos(a) * 16, my = 32 + Math.sin(a) * 16;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a + s * 0.8) * 9, my + Math.sin(a + s * 0.8) * 9); g.stroke(); }
    }
  } else {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.65, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 布偶風的小火車（車頭在右邊，往右開）。畫布 1440×300，200 px = 1 單位
const TW = 1440, TH = 300, PPU = 200;
const WHEELS = [[100, 34], [340, 34], [540, 34], [780, 34], [960, 34], [1060, 34], [1200, 44], [1320, 44]];
function trainTexture() {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const g = c.getContext('2d');
  g.lineJoin = 'round';
  const felt = (path, light, dark, y0, y1) => {
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, light); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.fill(path);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.stroke(path);
  };
  const stitch = (path) => { g.save(); g.strokeStyle = 'rgba(255,255,245,.85)'; g.lineWidth = 2.4; g.setLineDash([9, 7]); g.stroke(path); g.restore(); };
  const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const box = (x, y, w, h, r, light, dark, inset = 9) => { felt(rr(x, y, w, h, r), light, dark, y, y + h); stitch(rr(x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(2, r - inset))); };
  const win = (x, y, w, h) => { box(x, y, w, h, 12, '#fff3b0', '#ffd25a', 6); g.fillStyle = 'rgba(160,90,0,.25)'; g.fillRect(x + w / 2 - 2, y + 6, 4, h - 12); };
  // 連結桿
  g.fillStyle = '#5a4636'; g.fillRect(400, 228, 80, 12); g.fillRect(840, 228, 80, 12);
  // 後面：藍色客車
  box(20, 86, 400, 34, 14, '#ffffff', '#dfe8f2');                 // 積雪車頂
  box(30, 112, 380, 140, 18, '#5aa6e8', '#2f78c4');
  win(64, 138, 76, 62); win(178, 138, 76, 62); win(292, 138, 76, 62);
  // 中間：綠色貨車＋禮物
  box(500, 70, 110, 96, 10, '#ff6b6b', '#d93a3a'); box(620, 96, 90, 70, 10, '#ffd84a', '#e8a91e'); box(720, 60, 104, 106, 10, '#b98bff', '#8456d8');
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(549, 70, 12, 96); g.fillRect(500, 112, 110, 12); g.fillRect(659, 96, 12, 70); g.fillRect(766, 60, 12, 106); g.fillRect(720, 106, 104, 12);
  box(470, 150, 380, 102, 16, '#56c46e', '#2e9448');
  // 車頭：紅色
  box(900, 40, 230, 30, 12, '#ffffff', '#dfe8f2');                // 積雪車頂
  box(910, 64, 200, 188, 16, '#ef5a4a', '#c23a2e');               // 駕駛室
  win(944, 92, 126, 74);
  box(1100, 126, 270, 126, 40, '#ef5a4a', '#c23a2e');             // 鍋爐
  box(1172, 96, 56, 40, 16, '#ffd24a', '#e0a020', 6);             // 汽笛蓋
  box(1270, 34, 56, 100, 10, '#4a4a58', '#2c2c36', 6);            // 煙囪
  box(1256, 22, 84, 28, 10, '#4a4a58', '#2c2c36', 6);
  g.fillStyle = '#ffd24a'; [1150, 1240].forEach((x) => g.fillRect(x, 126, 14, 126));
  felt(new Path2D('M1360 206L1428 262L1360 262Z'), '#ffd24a', '#e0a020', 206, 262);   // 排障器
  g.beginPath(); g.arc(1368, 160, 18, 0, Math.PI * 2); g.fillStyle = '#fff6c0'; g.fill(); g.strokeStyle = '#e0a020'; g.lineWidth = 5; g.stroke();
  // 底盤
  g.fillStyle = '#3c3440'; g.fillRect(30, 246, 380, 14); g.fillRect(470, 246, 380, 14); g.fillRect(910, 246, 460, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function wheelTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fillStyle = '#3c3440'; g.fill();
  g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.fillStyle = '#d9473a'; g.fill();
  g.strokeStyle = '#3c3440'; g.lineWidth = 9;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 - Math.cos(a) * 46, 64 - Math.sin(a) * 46); g.stroke(); }
  g.beginPath(); g.arc(64, 64, 13, 0, Math.PI * 2); g.fillStyle = '#ffd24a'; g.fill();
  g.strokeStyle = 'rgba(255,255,245,.8)'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.arc(64, 64, 53, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#a9c6e4');
  scene.add(new THREE.HemisphereLight('#ffffff', '#b8c8e0', 2.5));
  const sun = new THREE.DirectionalLight('#fff6e8', 1.6);
  sun.position.set(-4, 9, 8); scene.add(sun);

  const bg = createLayered(scene, camera, {
    base: new URL('./art/', import.meta.url),
    layers: [{ name: 'back', chan: [1, 0, 0], z: -55, order: -3 }],
    props: [
      { file: 'cloud0.webp', x: 1, y: 264, w: 151, h: 71, mode: 'drift', speed: 6 },
      { file: 'cloud1.webp', x: 1, y: 38, w: 231, h: 154, mode: 'drift', speed: 9 },
      { file: 'cloud2.webp', x: 1408, y: 7, w: 263, h: 173, mode: 'drift', speed: 7 },
      { file: 'cloud3.webp', x: 1546, y: 260, w: 126, h: 73, mode: 'drift', speed: 10 },
      { file: 'flake0.webp', x: 227, y: 203, w: 38, h: 41, pivot: [245, 223], mode: 'twinkle', speed: 0.9, pulse: 0.12 },
      { file: 'flake1.webp', x: 281, y: 42, w: 66, h: 73, pivot: [312, 78], mode: 'twinkle', speed: 1.25, pulse: 0.12 },
      { file: 'flake2.webp', x: 1313, y: 32, w: 60, h: 65, pivot: [1342, 63], mode: 'twinkle', speed: 1.6, pulse: 0.12 },
      { file: 'flake3.webp', x: 1350, y: 233, w: 55, h: 59, pivot: [1376, 262], mode: 'twinkle', speed: 1.95, pulse: 0.12 },
    ],
    swayAmp: 0, rayAmp: 0.9,   // 山丘上的小燈閃爍（sway.png 的 B）
  });
  const back = bg.layers.back;
  // 原圖上某一列（像素）→ 深度 z 的世界 y 座標
  const rowY = (row, z) => {
    const y = back.position.y + (0.5 - row / IMG_H) * back.scale.y;
    return camera.position.y + (y - camera.position.y) * (camera.position.z - z) / (camera.position.z - back.position.z);
  };
  const halfW = (z) => (camera.position.z - z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;

  // ---- 一直緩緩飄落的雪 ----
  const snowMats = [flakeTexture(false), flakeTexture(true)].map((map) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false }));
  const snow = Array.from({ length: 140 }, (_, i) => {
    const s = new THREE.Sprite(snowMats[i % 5 === 0 ? 1 : 0]);
    s.userData = { seed: rand(0, 100), vy: rand(0.35, 0.8), size: i % 5 === 0 ? rand(0.16, 0.26) : rand(0.06, 0.15) };
    s.scale.setScalar(s.userData.size); scene.add(s);
    return s;
  });
  let snowReady = false;
  const resetFlake = (s, top) => {
    const z = rand(-14, 4);
    s.position.set(rand(-1.1, 1.1) * halfW(z), top ? rowY(rand(-60, 0), z) : rowY(rand(0, 941), z), z);
  };

  // ---- 新朋友出現時噴一小撮雪 ----
  const sparkle = createFallers(scene, { materials: [new THREE.MeshBasicMaterial({ map: flakeTexture(true), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })], size: [0.3, 0.3], count: 30, drift: 0, fall: 0.5 });

  // ---- 小火車 ----
  const train = new THREE.Group(); train.position.z = TRAIN_Z; scene.add(train);
  const body = new THREE.Mesh(new THREE.PlaneGeometry(TW / PPU, TH / PPU), new THREE.MeshBasicMaterial({ map: trainTexture(), alphaTest: 0.5, side: THREE.DoubleSide }));
  body.position.y = TH / PPU / 2; train.add(body);
  const wmat = new THREE.MeshBasicMaterial({ map: wheelTexture(), alphaTest: 0.5 });
  const wheels = WHEELS.map(([x, r]) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.2 / PPU, r * 2.2 / PPU), wmat);
    w.position.set((x - TW / 2) / PPU, (4 + r) / PPU, 0.01);   // 輪子底部貼著鐵軌
    w.userData.r = r / PPU; train.add(w); return w;
  });
  const puffMat = new THREE.SpriteMaterial({ map: flakeTexture(false), transparent: true, depthWrite: false, fog: false });
  const puffs = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(puffMat.clone()); s.visible = false; s.userData.life = -1; scene.add(s); return s; });
  const TRAIN_SPEED = 1.7;
  let trainX = null, wait = 2, nextPuff = 0, prev = 0;

  return {
    update(t, _dt, creatures = []) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      bg.update(t);
      sparkle.update(t, dt);
      if (!snowReady) { snow.forEach((s) => resetFlake(s, false)); snowReady = true; }
      for (const s of snow) {
        const u = s.userData;
        s.position.y -= u.vy * dt;
        s.position.x += Math.sin(t * 0.8 + u.seed) * 0.25 * dt + 0.06 * dt;
        if (s.position.y < rowY(980, s.position.z)) resetFlake(s, true);
      }
      // 小火車：從左邊開進來，開出右邊後等一下再來
      const hw = halfW(TRAIN_Z), len = TW / PPU;
      // 有學生畫的小火車在跑時，布偶小火車就先收起來（鐵軌讓給大家的火車）
      const kidsTrain = creatures.some((c) => !c.dying && c.ch.behavior.type === 'rail');
      if (kidsTrain) { trainX = null; wait = 3; }
      if (trainX === null) { wait -= dt; if (wait <= 0 && !kidsTrain) trainX = -hw - len / 2 - 0.5; }
      else {
        trainX += TRAIN_SPEED * dt;
        if (trainX > hw + len / 2 + 1) { trainX = null; wait = rand(6, 12); }
      }
      train.visible = trainX !== null;
      if (train.visible) {
        train.position.set(trainX, rowY(RAIL_ROW, TRAIN_Z) + Math.abs(Math.sin(t * 9)) * 0.015, TRAIN_Z);
        for (const w of wheels) w.rotation.z = -trainX / w.userData.r;
        nextPuff -= dt;
        if (nextPuff <= 0) {
          const P = puffs.find((p) => p.userData.life < 0);
          if (P) { P.userData.life = 0; P.visible = true; P.position.set(trainX + (1298 - TW / 2) / PPU, train.position.y + (TH - 22) / PPU, TRAIN_Z - 0.05); }
          nextPuff = rand(0.25, 0.4);
        }
      }
      for (const P of puffs) {
        const L = P.userData; if (L.life < 0) continue;
        L.life += dt; const u = L.life / 2.6;
        if (u >= 1) { L.life = -1; P.visible = false; continue; }
        P.position.y += dt * 0.55; P.position.x -= dt * 0.5;
        P.scale.setScalar(0.25 + u * 0.7);
        P.material.opacity = Math.min(1, L.life * 4) * (1 - u) * 0.85;
      }
    },
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(10, Math.ceil(n / 4)); j++) {
        sparkle.launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0, 0.5), pos.z + rand(-0.2, 0.4)), true, pos.y - 1.5);
      }
    },
  };
}
