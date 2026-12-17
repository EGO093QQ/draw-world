// 木柵茶山場景（手工布偶風）：用一張手作風背景圖拆成好幾個圖層，放在 3D 空間不同深度。
//   遠中景（天空、山、茶亭、茶園、後方步道）→ 掛在線上的雲朵、太陽（會輕輕擺動）
//   → 兩條步道中間的茶樹與石牆（會擋住後方步道的動物）→ 前景茶葉、茶籃（會擋住前方步道的動物）
// 茶樹、茶葉、樹枝、繡球花用同一個「風」的扭動場，所以圖層之間不會錯開。另外有布做的茶葉偶爾飄落。
import * as THREE from '../../lib/three.module.min.js';

const rand = (a, b) => a + Math.random() * (b - a);
const IMG_W = 1672, IMG_H = 941, IMG_ASPECT = IMG_W / IMG_H;
const art = (f) => new URL(`./art/${f}`, import.meta.url).href;

// 圖層深度（z）：動物走在 z≈1（前方步道）與 z≈-3.5（後方步道）
const Z = { back: -55, hedge: -1.2, front: 3.6 };
// 掛在天上的布偶雲和太陽：圖片位置（像素）與擺動支點
const PROPS = [
  { file: 'cloud0.webp', x: 710, y: 0, w: 246, h: 191, pivot: [833, -80], swing: 0.022, speed: 0.75 },
  { file: 'cloud1.webp', x: 1079, y: 0, w: 225, h: 197, pivot: [1191, -80], swing: 0.02, speed: 0.62 },
  { file: 'cloud2.webp', x: 1533, y: 0, w: 139, h: 167, pivot: [1603, -80], swing: 0.025, speed: 0.83 },
  { file: 'sun3.webp', x: 1304, y: 0, w: 212, h: 155, pivot: [1410, 62], swing: 0.06, speed: 0.45, pulse: 0.035 },
];

const loader = new THREE.TextureLoader();
function tex(file, srgb) {
  const t = loader.load(art(file));
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  return t;
}

// 茶葉圖（畫在 canvas 上）
function leafTexture(light, dark) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, light); gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(6, 32);
  g.bezierCurveTo(36, 2, 92, 2, 124, 30);
  g.bezierCurveTo(92, 60, 36, 62, 6, 32); g.fill();
  g.strokeStyle = 'rgba(40,80,10,.55)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(8, 32); g.quadraticCurveTo(64, 28, 122, 30); g.stroke();
  g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { const x = 26 + i * 18; g.beginPath(); g.moveTo(x, 31); g.lineTo(x + 12, 14 + i); g.moveTo(x, 31); g.lineTo(x + 12, 48 - i); g.stroke(); }
  // 布偶風：沿著葉緣的白色縫線
  g.strokeStyle = 'rgba(255,255,240,.9)'; g.lineWidth = 2; g.setLineDash([6, 5]);
  g.beginPath(); g.moveTo(14, 32);
  g.bezierCurveTo(40, 10, 90, 10, 114, 30);
  g.bezierCurveTo(90, 52, 40, 54, 14, 32); g.stroke(); g.setLineDash([]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const layerVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
// 所有背景圖層共用同一個扭動場：sway 圖越白的地方（葉子）擺得越多，石頭、欄杆、茶亭不動
const layerFrag = `
uniform sampler2D map, masks, sway; uniform vec3 chan; uniform float t;
varying vec2 vUv;
void main(){
  vec2 uv = vUv;
  float w = texture2D(sway, uv).r;
  float gust = 0.6 + 0.4 * sin(t * 0.37) * sin(t * 0.23 + 1.0);
  vec2 d = vec2(sin(t * 1.6 + uv.x * 38.0 + uv.y * 21.0) + 0.45 * sin(t * 2.7 + uv.y * 64.0 - uv.x * 9.0),
                0.55 * sin(t * 1.25 + uv.x * 27.0 - uv.y * 13.0));
  uv += d * w * gust * vec2(2.6 / ${IMG_W}.0, 2.2 / ${IMG_H}.0);
  float a = dot(texture2D(masks, uv).rgb, chan);
  if (a < 0.004) discard;
  gl_FragColor = vec4(texture2D(map, uv).rgb, a);
}`;

export function createEnvironment(scene, camera) {
  scene.background = new THREE.Color('#2aa6f0');
  scene.add(new THREE.HemisphereLight('#fffaf0', '#86a860', 2.4));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.8);
  sun.position.set(-6, 10, 8); scene.add(sun);

  const color = tex('color.webp'), masks = tex('masks.png'), sway = tex('sway.png');
  const time = { value: 0 };
  const plane = new THREE.PlaneGeometry(1, 1);
  const layers = [];
  function addLayer(mat, z) {
    const m = new THREE.Mesh(plane, mat);
    m.position.z = z; m.userData.z = z; m.frustumCulled = false;
    scene.add(m); layers.push(m); return m;
  }
  // 三個由同一張圖切出的圖層（masks.png：R=全部、G=中間茶樹以下、B=前景）
  const mk = (chan) => new THREE.ShaderMaterial({
    uniforms: { map: { value: color }, masks: { value: masks }, sway: { value: sway }, chan: { value: new THREE.Vector3(...chan) }, t: time },
    vertexShader: layerVert, fragmentShader: layerFrag, transparent: true, depthWrite: false,
  });
  const back = addLayer(mk([1, 0, 0]), Z.back); back.renderOrder = -3;
  addLayer(mk([0, 1, 0]), Z.hedge).renderOrder = -1;
  addLayer(mk([0, 0, 1]), Z.front).renderOrder = 0;

  // 雲和太陽：掛在背景圖層上，單位是原圖像素（左上為原點、往下為正）
  const px = new THREE.Group();
  px.position.set(-0.5, 0.5, 0.001); px.scale.set(1 / IMG_W, -1 / IMG_H, 1);
  back.add(px);
  const props = PROPS.map((P, i) => {
    const pivot = new THREE.Group(); pivot.position.set(P.pivot[0], P.pivot[1], 0); px.add(pivot);
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: tex(P.file, true), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.scale.set(P.w, -P.h, 1);   // 抵消上面的 y 翻轉，圖片才不會上下顛倒
    m.position.set(P.x + P.w / 2 - P.pivot[0], P.y + P.h / 2 - P.pivot[1], 0);
    m.renderOrder = -2; pivot.add(m);
    return { P, pivot, phase: i * 1.7 };
  });

  // 每個圖層都剛好鋪滿畫面（像 CSS 的 cover），從鏡頭看起來就是原本那張圖
  let lastKey = '';
  function fitLayers() {
    const key = `${camera.position.x},${camera.position.y},${camera.position.z},${camera.aspect},${camera.fov}`;
    if (key === lastKey) return; lastKey = key;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    for (const m of layers) {
      const d = camera.position.z - m.userData.z;
      const vh = 2 * d * tan, vw = vh * camera.aspect;
      const [w, h] = vw / vh > IMG_ASPECT ? [vw, vw / IMG_ASPECT] : [vh * IMG_ASPECT, vh];
      m.scale.set(w * 1.002, h * 1.002, 1);
      m.position.set(camera.position.x, camera.position.y, m.userData.z);
    }
  }
  // 畫面上的位置（0~1，左上為 0）→ 深度 z 的世界座標
  function toWorld(u, v, z) {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = camera.position.z - z, hh = d * tan, hw = hh * camera.aspect;
    return new THREE.Vector3(camera.position.x + (u * 2 - 1) * hw, camera.position.y + (1 - v * 2) * hh, z);
  }

  // ---- 飄落的茶葉 ----
  const leafMats = [leafTexture('#b9e05a', '#5d9a22'), leafTexture('#9fd34a', '#4f8a1e'), leafTexture('#d4ea7a', '#7aa832')]
    .map((map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.4, emissive: '#3a5a10', emissiveIntensity: 0.25 }));
  const leafGeo = new THREE.PlaneGeometry(0.52, 0.26);
  const leaves = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(leafGeo, leafMats[i % 3]);
    m.visible = false; scene.add(m);
    leaves.push({ m, alive: false, vel: new THREE.Vector3(), spin: new THREE.Vector3(), seed: rand(0, 100), floor: 0 });
  }
  function launch(pos, burst) {
    const L = leaves.find((l) => !l.alive); if (!L) return;
    L.alive = true; L.m.visible = true; L.m.position.copy(pos);
    L.m.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    L.vel.set(burst ? rand(-1.2, 1.2) : rand(0.15, 0.5), burst ? rand(1.2, 2.6) : rand(-0.2, 0), burst ? rand(-0.3, 0.3) : 0);
    L.spin.set(rand(-2, 2), rand(-3, 3), rand(-2, 2));
    L.floor = toWorld(0.5, 1.05, pos.z).y;
  }
  // 從左上角的大樹、畫面上方隨機掉下來
  function dropLeaf() {
    const fromTree = Math.random() < 0.7;
    const u = fromTree ? rand(0.02, 0.48) : rand(0.0, 1.0);
    const v = fromTree ? rand(0.02, 0.12) : -0.04;
    launch(toWorld(u, v, rand(-0.8, 6.5)), false);
  }
  let nextDrop = 1.5, prev = 0;

  return {
    update(t) {
      const dt = prev ? Math.min(0.05, t - prev) : 0; prev = t;
      fitLayers();
      time.value = t;
      for (const { P, pivot, phase } of props) {
        pivot.rotation.z = Math.sin(t * P.speed + phase) * P.swing;
        if (P.pulse) pivot.scale.setScalar(1 + Math.sin(t * 1.3) * P.pulse);
        else pivot.position.y = P.pivot[1] + Math.sin(t * P.speed * 1.6 + phase) * 2.5;
      }
      nextDrop -= dt;
      if (nextDrop <= 0) { dropLeaf(); nextDrop = rand(1.2, 4.5); }
      for (const L of leaves) {
        if (!L.alive) continue;
        const p = L.m.position;
        // 往下飄、左右晃、會翻轉
        L.vel.y += (-0.55 - L.vel.y) * dt * 1.2;
        L.vel.x += (0.35 + Math.sin(t * 1.3 + L.seed) * 0.6 - L.vel.x) * dt * 0.8;
        L.vel.z *= 1 - dt;
        p.addScaledVector(L.vel, dt);
        p.x += Math.sin(t * 2.2 + L.seed) * dt * 0.6;
        L.m.rotation.x += L.spin.x * dt; L.m.rotation.y += L.spin.y * dt; L.m.rotation.z += L.spin.z * dt;
        if (p.y < L.floor) { L.alive = false; L.m.visible = false; }
      }
    },
    // 新朋友出現時：噴出一小撮茶葉
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(8, Math.ceil(n / 5)); j++) launch(new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0.2, 0.8), pos.z + rand(-0.2, 0.4)), true);
    },
  };
}
