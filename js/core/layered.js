// 分層背景：把一張手工風背景圖（加上遮罩圖）拆成好幾個圖層，放在 3D 空間不同深度。
// 每個圖層都剛好鋪滿畫面（像 CSS 的 cover），從鏡頭看起來就是原本那張圖；
// 角色在圖層之間走動、游動，就會被前面的景物自然擋住。
//
// 美術檔（放在場景的 art/ 資料夾）：
//   color.webp  背景圖本身
//   masks.png   R/G/B 三個遮罩，各圖層用 chan 指定要用哪一個
//   sway.png    R＝葉子隨風搖的強度、G＝海浪起伏、B＝光束閃動（可省略的效果設為 0 即可）
// 會動的小物件（props）另外切成小圖，用原圖像素座標放回去。
import * as THREE from '../lib/three.module.min.js';

export const IMG_W = 1672, IMG_H = 941;
const IMG_ASPECT = IMG_W / IMG_H;
const rand = (a, b) => a + Math.random() * (b - a);

const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
// 所有圖層共用同一個扭動場，所以圖層之間不會錯開
const frag = `
uniform sampler2D map, masks, sway; uniform vec3 chan; uniform float t, swayAmp, waveAmp, rayAmp;
varying vec2 vUv;
void main(){
  vec2 uv = vUv;
  vec3 w = texture2D(sway, uv).rgb;
  float gust = 0.6 + 0.4 * sin(t * 0.37) * sin(t * 0.23 + 1.0);
  vec2 d = vec2(sin(t * 1.6 + uv.x * 38.0 + uv.y * 21.0) + 0.45 * sin(t * 2.7 + uv.y * 64.0 - uv.x * 9.0),
                0.55 * sin(t * 1.25 + uv.x * 27.0 - uv.y * 13.0)) * w.r * gust * swayAmp;
  d += vec2(sin(t * 0.9 + uv.x * 9.0) * 0.7, sin(t * 1.3 + uv.x * 14.0) + 0.5 * sin(t * 0.7 - uv.x * 23.0)) * w.g * waveAmp;
  uv += d * vec2(1.0 / ${IMG_W}.0, 1.0 / ${IMG_H}.0);
  float a = dot(texture2D(masks, uv).rgb, chan);
  if (a < 0.004) discard;
  vec3 col = texture2D(map, uv).rgb;
  col *= 1.0 + w.b * rayAmp * (0.5 + 0.5 * sin(t * 0.55 + uv.x * 24.0 + uv.y * 7.0)) * (0.6 + 0.4 * sin(t * 0.31 + uv.x * 9.0));
  gl_FragColor = vec4(col, a);
}`;

export function createLayered(scene, camera, opts) {
  const loader = new THREE.TextureLoader();
  const tex = (file, srgb) => {
    const t = loader.load(new URL(file, opts.base).href);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    return t;
  };
  const color = tex('color.webp'), masks = tex('masks.png'), sway = tex('sway.png');
  const time = { value: 0 };
  const plane = new THREE.PlaneGeometry(1, 1);
  const layers = {};
  for (const L of opts.layers) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: color }, masks: { value: masks }, sway: { value: sway }, chan: { value: new THREE.Vector3(...L.chan) }, t: time,
        swayAmp: { value: opts.swayAmp ?? 2.4 }, waveAmp: { value: opts.waveAmp ?? 0 }, rayAmp: { value: opts.rayAmp ?? 0 },
      },
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
    });
    const m = new THREE.Mesh(plane, mat);
    m.position.z = L.z; m.renderOrder = L.order; m.frustumCulled = false;
    // 子物件用原圖像素當單位（左上為原點、往下為正）
    const px = new THREE.Group(); px.position.set(-0.5, 0.5, 0.001); px.scale.set(1 / IMG_W, -1 / IMG_H, 1);
    m.add(px); m.userData = { z: L.z, px, order: L.order };
    scene.add(m); layers[L.name] = m;
  }

  // ---- 會動的小物件 ----
  // mode: swing（掛線擺動）、sun（輕轉＋呼吸）、spin（一直轉）、drift（橫向飄過去，循環）、
  //       twinkle（星星一閃一閃）、flag（旗子飄動，pivot 放在旗桿那一邊）
  const props = (opts.props || []).map((P, i) => {
    const host = layers[P.layer || 'back'];
    const pivot = new THREE.Group();
    const pv = P.pivot || [P.x + P.w / 2, P.y + P.h / 2];
    pivot.position.set(pv[0], pv[1], 0); host.userData.px.add(pivot);
    const geo = P.mode === 'flag' ? new THREE.PlaneGeometry(1, 1, 16, 4) : plane;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex(P.file, true), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.scale.set(P.w, -P.h, 1);
    m.position.set(P.x + P.w / 2 - pv[0], P.y + P.h / 2 - pv[1], 0);
    m.renderOrder = host.userData.order + 0.5; pivot.add(m);
    return { P, pivot, pv, phase: i * 1.7, geo, base: P.mode === 'flag' ? Float32Array.from(geo.attributes.position.array) : null };
  });

  let lastKey = '';
  function fit() {
    const key = `${camera.position.x},${camera.position.y},${camera.position.z},${camera.aspect},${camera.fov}`;
    if (key === lastKey) return; lastKey = key;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    for (const m of Object.values(layers)) {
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

  return {
    layers, toWorld,
    update(t) {
      fit();
      time.value = t;
      for (const { P, pivot, pv, phase, geo, base } of props) {
        const sp = P.speed ?? 0.6;
        if (P.mode === 'spin') pivot.rotation.z = t * sp;
        else if (P.mode === 'twinkle') {
          // 星星：一下亮一下暗（只會變大不會變小，原圖才不會露出來）
          const k = Math.pow(0.5 + 0.5 * Math.sin(t * sp + phase), 3);
          pivot.scale.setScalar(1 + k * (P.pulse ?? 0.22));
          pivot.rotation.z = Math.sin(t * sp * 0.5 + phase) * 0.12;
        } else if (P.mode === 'flag') {
          // 旗子：波浪從旗桿往外傳，越外面擺越大
          const pos = geo.attributes.position;
          for (let j = 0; j < pos.count; j++) {
            const x = base[j * 3], y = base[j * 3 + 1], u = x + 0.5;
            const w = Math.sin(t * sp - u * 5.5 + phase);
            pos.setXYZ(j, x - u * 0.05 * (1 - Math.cos(t * sp * 0.5)), y + w * 0.13 * u, w * 0.05 * u);
          }
          pos.needsUpdate = true;
        }
        else if (P.mode === 'sun') { pivot.rotation.z = Math.sin(t * sp + phase) * (P.swing ?? 0.06); pivot.scale.setScalar(1 + Math.sin(t * 1.3) * (P.pulse ?? 0.035)); }
        else if (P.mode === 'drift') {
          // 慢慢往右飄，飄出畫面後從左邊再出現
          const span = IMG_W + P.w * 1.2;
          let x = pv[0] + t * sp + P.w * 0.6;
          x = ((x % span) + span) % span - P.w * 0.6;
          pivot.position.set(x, pv[1] + Math.sin(t * 0.5 + phase) * 4, 0);
        } else {
          pivot.rotation.z = Math.sin(t * sp + phase) * (P.swing ?? 0.02);
          pivot.position.y = pv[1] + Math.sin(t * sp * 1.6 + phase) * 2.5;
        }
      }
    },
  };
}

// 飄落的小東西（茶葉、花瓣）：從上面慢慢飄下，會翻轉；burst 會往上噴一小撮
export function createFallers(scene, { materials, size, count = 26, drift = 0.35, fall = 0.55 }) {
  const geo = new THREE.PlaneGeometry(size[0], size[1]);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, materials[i % materials.length]);
    m.visible = false; scene.add(m);
    items.push({ m, alive: false, vel: new THREE.Vector3(), spin: new THREE.Vector3(), seed: rand(0, 100), floor: 0 });
  }
  return {
    launch(pos, burst, floor) {
      const L = items.find((l) => !l.alive); if (!L) return;
      L.alive = true; L.m.visible = true; L.m.position.copy(pos);
      L.m.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
      L.vel.set(burst ? rand(-1.2, 1.2) : rand(0.15, 0.5), burst ? rand(1.2, 2.6) : rand(-0.2, 0), burst ? rand(-0.3, 0.3) : 0);
      L.spin.set(rand(-2, 2), rand(-3, 3), rand(-2, 2));
      L.floor = floor;
    },
    update(t, dt) {
      for (const L of items) {
        if (!L.alive) continue;
        const p = L.m.position;
        L.vel.y += (-fall - L.vel.y) * dt * 1.2;
        L.vel.x += (drift + Math.sin(t * 1.3 + L.seed) * 0.6 - L.vel.x) * dt * 0.8;
        L.vel.z *= 1 - dt;
        p.addScaledVector(L.vel, dt);
        p.x += Math.sin(t * 2.2 + L.seed) * dt * 0.6;
        L.m.rotation.x += L.spin.x * dt; L.m.rotation.y += L.spin.y * dt; L.m.rotation.z += L.spin.z * dt;
        if (p.y < L.floor) { L.alive = false; L.m.visible = false; }
      }
    },
  };
}

// 布偶風的葉子／花瓣圖（畫在 canvas 上，沿邊有白色縫線）
export function feltTexture(light, dark, { petal = false, vein = 'rgba(40,80,10,.55)' } = {}) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, light); gr.addColorStop(1, dark);
  const shape = (k) => {
    g.beginPath();
    if (petal) { g.moveTo(10 + k, 32); g.bezierCurveTo(30, 4 + k, 104 - k, 2 + k, 118 - k, 24); g.quadraticCurveTo(108 - k, 32, 118 - k, 40); g.bezierCurveTo(104 - k, 62 - k, 30, 60 - k, 10 + k, 32); }
    else { g.moveTo(6 + k, 32); g.bezierCurveTo(36, 2 + k, 92, 2 + k, 124 - k, 30); g.bezierCurveTo(92, 60 - k, 36, 62 - k, 6 + k, 32); }
  };
  g.fillStyle = gr; shape(0); g.fill();
  if (!petal) {
    g.strokeStyle = vein; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(8, 32); g.quadraticCurveTo(64, 28, 122, 30); g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,240,.9)'; g.lineWidth = 2; g.setLineDash([6, 5]);
  shape(9); g.stroke(); g.setLineDash([]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
