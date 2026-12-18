// 角色身上的小特效（跟著角色一起動）：彩燈閃爍、窗戶發光、煙囪冒煙。
// 在角色定義裡寫 fx: { lights: [[x, y, r], ...], windows: [[x, y, w, h, 'round'?], ...], smoke: [x, y] }
// 座標都是角色畫布（1000 × 625）上的位置。
import * as THREE from '../lib/three.module.min.js';

const X = (sx) => sx / 1000 - 0.5, Y = (sy) => 0.3125 - sy / 1000;
const rand = (a, b) => a + Math.random() * (b - a);
const LIGHT_COLORS = ['#ff4a4a', '#ffd23c', '#4ade6a', '#5ab4ff', '#ff8ae0'].map((c) => new THREE.Color(c));

let glowTex, puffTex;
function radial(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glow = () => (glowTex ||= radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.85)'], [0.6, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]));
const puff = () => (puffTex ||= radial([[0, 'rgba(250,250,252,.95)'], [0.55, 'rgba(240,242,248,.7)'], [1, 'rgba(240,242,248,0)']]));

export function createFx(ch, c) {
  const fx = ch.fx, z = (ch.depth || 0.06) + 0.012, mats = [], parts = [];

  // 彩燈：一顆一顆輪流亮、換顏色
  const lights = (fx.lights || []).map(([x, y, r], i) => {
    const m = new THREE.SpriteMaterial({ map: glow(), color: LIGHT_COLORS[i % LIGHT_COLORS.length].clone(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
    const s = new THREE.Sprite(m); s.position.set(X(x), Y(y), z); s.scale.setScalar(r * 4.5 / 1000);
    c.mesh.add(s); mats.push(m);
    return { s, m, i, r };
  });

  // 窗戶：暖黃色的光，像爐火一樣微微閃動
  const wins = (fx.windows || []).map(([x, y, w, h, shape], i) => {
    const m = new THREE.MeshBasicMaterial({ color: '#ffc04a', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const geo = shape === 'round' ? new THREE.CircleGeometry(w / 2000, 24) : new THREE.PlaneGeometry(w / 1000, h / 1000);
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(X(x + w / 2), Y(y + h / 2), z); mesh.renderOrder = 2;
    c.mesh.add(mesh); mats.push(m); parts.push(geo);
    // 外面一圈淡淡的光暈
    const hm = new THREE.SpriteMaterial({ map: glow(), color: '#ffb040', blending: THREE.AdditiveBlending, transparent: true, opacity: 0.35, depthWrite: false, fog: false });
    const halo = new THREE.Sprite(hm); halo.position.copy(mesh.position); halo.position.z += 0.005; halo.scale.set(w * 2.6 / 1000, h * 2.6 / 1000, 1);
    c.mesh.add(halo); mats.push(hm);
    return { m, hm, i };
  });

  // 煙：一團一團從煙囪冒出來，往上飄、變大、變淡
  const puffs = [];
  let nextPuff = 0;
  if (fx.smoke) {
    for (let i = 0; i < 9; i++) {
      const m = new THREE.SpriteMaterial({ map: puff(), color: '#aab2c2', transparent: true, depthWrite: false, fog: false });
      const s = new THREE.Sprite(m); s.visible = false; c.group.add(s); mats.push(m);
      puffs.push({ s, m, life: -1, vx: 0 });
    }
  }

  return {
    update(now, dt) {
      for (const L of lights) {
        const k = Math.sin(now * 2.2 + L.i * 2.4);
        const on = k > -0.2 ? 1 : 0.15;                       // 大部分時間亮著，偶爾熄一下
        L.m.opacity = on * (0.75 + 0.25 * Math.sin(now * 9 + L.i));
        if (Math.floor(now / 3 + L.i * 0.37) !== L.cyc) { L.cyc = Math.floor(now / 3 + L.i * 0.37); L.m.color.copy(LIGHT_COLORS[(L.i + L.cyc) % LIGHT_COLORS.length]); }
        L.s.scale.setScalar(L.r * (3.6 + on * 1.6) / 1000);
      }
      for (const W of wins) {
        const f = 0.75 + 0.12 * Math.sin(now * 5.3 + W.i) + 0.08 * Math.sin(now * 13.1 + W.i * 2);
        W.m.opacity = f; W.hm.opacity = f * 0.7;
      }
      if (puffs.length) {
        nextPuff -= dt;
        if (nextPuff <= 0) {
          const P = puffs.find((p) => p.life < 0);
          if (P) { P.life = 0; P.vx = rand(-0.03, 0.01); P.s.position.set(X(fx.smoke[0]) + rand(-0.01, 0.01), Y(fx.smoke[1]), 0); P.s.visible = true; }
          nextPuff = rand(0.45, 0.8);
        }
        for (const P of puffs) {
          if (P.life < 0) continue;
          P.life += dt;
          const u = P.life / 4;
          if (u >= 1) { P.life = -1; P.s.visible = false; continue; }
          P.s.position.y += dt * 0.07; P.s.position.x += (P.vx - 0.025 * u) * dt;
          P.s.scale.setScalar(0.05 + u * 0.16);
          P.m.opacity = Math.min(1, P.life * 3) * (1 - u) * 0.9;
        }
      }
    },
    dispose() { mats.forEach((m) => m.dispose()); parts.forEach((g) => g.dispose()); },
  };
}
