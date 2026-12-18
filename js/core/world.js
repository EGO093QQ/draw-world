// 3D 世界：場景環境（由各場景提供）＋ 學生角色的出生、游動、退場。
import * as THREE from '../lib/three.module.min.js';
import { getCharacter } from './registry.js';
import { getKind, makeMaterial, textureFrom, timeUniform, padTexture } from './creature.js';
import { createFx } from './fx.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 名牌：文字＋（沒有打字姓名時）手寫姓名圖
function labelSprite(text, img) {
  const H = 64, pad = 22;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = '700 40px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  g.font = font;
  const tw = text ? Math.ceil(g.measureText(text).width) : 0;
  const iw = img ? Math.round(img.width * (H - 10) / img.height) : 0;
  const w = pad * 2 + tw + (tw && iw ? 12 : 0) + iw;
  c.width = Math.max(w, H); c.height = H;
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath(); g.roundRect(1, 1, c.width - 2, H - 2, H / 2); g.fill();
  if (text) { g.font = font; g.fillStyle = '#0d2238'; g.textBaseline = 'middle'; g.fillText(text, pad, H / 2 + 2); }
  if (img) g.drawImage(img, pad + tw + (tw ? 12 : 0), 5, iw, H - 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(c.width / H * 0.46, 0.46, 1);
  s.renderOrder = 10;
  return s;
}

async function toCanvas(src) {
  if (src instanceof HTMLCanvasElement) return src;
  let blob = src;
  if (typeof src === 'string') blob = await (await fetch(src)).blob();
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d').drawImage(bmp, 0, 0);
  bmp.close && bmp.close();
  return c;
}

export function createWorld(container, scene, opts = {}) {
  const max = opts.max || 80;
  const quality = opts.quality || (max > 150 ? 'low' : 'high');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const three = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 200);
  const CAM = scene.camera || { pos: [0, 0.2, 12.5], look: [0, -0.2, -2] };
  camera.position.set(...CAM.pos);
  const look = new THREE.Vector3(...CAM.look);
  camera.lookAt(look);
  const env = scene.createEnvironment(three, camera, renderer);
  const B = scene.bounds;
  const creatures = [];

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // 畫面變窄時把鏡頭拉遠，讓整個場景都看得到
    camera.position.z = CAM.pos[2] * Math.max(1, (16 / 9) / camera.aspect * 0.85);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // 走路的範圍：場景可以用 walk.lanes 指定好幾條步道，每隻角色固定走其中一條
  const laneOf = (c) => (scene.walk.lanes ? scene.walk.lanes[c.lane || 0] : scene.walk);

  function pickTarget(c) {
    const b = c.ch.behavior, y = b.yRange || [B.y[0], B.y[1]];
    if (b.type === 'walk' && scene.walk) { const W = laneOf(c); return new THREE.Vector3(rand(W.x[0], W.x[1]), W.y, rand(W.z[0], W.z[1])); }
    return new THREE.Vector3(rand(B.x[0], B.x[1]), rand(y[0], y[1]), rand(B.z[0], B.z[1]));
  }

  // 固定不動的角色（聖誕樹、小房子）：找一個離同一條步道上其他固定角色最遠的位置
  function spotFor(c, W) {
    const others = creatures.filter((o) => !o.dying && o.ch.behavior.type === 'stand' && o.lane === c.lane).map((o) => o.group.position.x);
    let best = rand(W.x[0], W.x[1]), bestD = -1;
    for (let i = 0; i < 16 && others.length; i++) {
      const x = rand(W.x[0], W.x[1]), d = Math.min(...others.map((o) => Math.abs(o - x)));
      if (d > bestD) { bestD = d; best = x; }
    }
    return best;
  }

  async function add(rec) {
    const ch = getCharacter(rec.code);
    if (!ch) return null;
    const existing = rec.owner ? creatures.find((c) => c.owner === rec.owner) : null;
    const canvas = await toCanvas(rec.image);
    const kind = getKind(ch, quality);
    const tex = textureFrom(padTexture(ch, canvas));
    const mat = makeMaterial(kind, tex);
    const mesh = new THREE.Mesh(kind.geometry, mat);
    mesh.rotation.order = 'YZX';
    const group = new THREE.Group();
    group.add(mesh);
    const size = ch.size * rand(0.9, 1.1);
    const c = {
      id: rec.id, owner: rec.owner, name: rec.name, ch, group, mesh, mat, tex, size,
      vel: new THREE.Vector3(rand(-1, 1), 0, 0), target: null, yaw: 0, born: performance.now() / 1000, dying: 0,
      wobble: Math.random() * 10,
    };
    const b = ch.behavior;
    const yr = b.yRange || B.y;
    group.position.set(rec.spawnAt ? rec.spawnAt.x : rand(-5, 5), rand(yr[0], yr[1]), rand(-1, 1.2));
    if (!kind.geometry.boundingBox) kind.geometry.computeBoundingBox();
    c.minY = kind.geometry.boundingBox.min.y; c.maxY = kind.geometry.boundingBox.max.y;
    if ((b.type === 'walk' || b.type === 'stand') && scene.walk) {
      // 角色可以用 behavior.lane 指定走哪一條步道
      if (scene.walk.lanes) c.lane = b.lane ?? Math.floor(Math.random() * scene.walk.lanes.length);
      const W = laneOf(c);
      group.position.set(rand(W.x[0], W.x[1]), W.y, rand(W.z[0], W.z[1]));
      if (b.type === 'stand') group.position.x = spotFor(c, W);
      c.pause = 0;
    }
    if (b.type === 'rail' && scene.rail) {
      // 火車：排在鐵軌上，跟其他火車錯開
      const R = scene.rail, others = creatures.filter((o) => !o.dying && o.ch.behavior.type === 'rail').map((o) => o.group.position.x);
      let best = rand(R.x[0] * 0.6, R.x[1] * 0.6), bestD = -1;
      for (let i = 0; i < 16 && others.length; i++) {
        const x = rand(R.x[0] * 0.6, R.x[1] * 0.6), d = Math.min(...others.map((o) => Math.abs(o - x)));
        if (d > bestD) { bestD = d; best = x; }
      }
      group.position.set(best, R.y, R.z);
    }
    if (b.type === 'cable' && scene.cables) { c.cable = Math.floor(Math.random() * scene.cables.length); c.s = rand(0.1, 0.9); }
    c.target = pickTarget(c);
    c.vel.set(Math.sign(c.target.x - group.position.x) * b.speed, 0, 0);
    c.yaw = c.vel.x >= 0 ? 0 : Math.PI;
    group.scale.setScalar(0.001);
    if (ch.fx) c.fx = createFx(ch, c);
    three.add(group);
    c.rec = rec;
    if (rec.nameImg) { try { c.nameCanvas = await toCanvas(rec.nameImg); } catch {} }
    setLabel(c);
    env.burst && env.burst(group.position, 40);
    creatures.push(c);
    if (existing) remove(existing.id);
    const alive = creatures.filter((x) => !x.dying);
    if (alive.length > max) remove(alive[0].id);
    return c;
  }

  // 依目前設定重畫名牌（opts.labelFor(rec) 回傳 { text, useImage } 或 null）
  function setLabel(c) {
    if (c.label) { three.remove(c.label); c.label.material.map.dispose(); c.label.material.dispose(); c.label = null; }
    const L = opts.labelFor ? opts.labelFor(c.rec) : (c.rec.name ? { text: c.rec.name } : null);
    if (!L || (!L.text && !(L.useImage && c.nameCanvas))) return;
    c.label = labelSprite(L.text, L.useImage ? c.nameCanvas : null);
    three.add(c.label);
  }
  function refreshLabels() { creatures.forEach((c) => !c.dying && setLabel(c)); }
  function update(id, patch) {
    const c = creatures.find((x) => x.id === id && !x.dying);
    if (c) { Object.assign(c.rec, patch); setLabel(c); }
  }

  function remove(id) {
    const c = creatures.find((x) => x.id === id && !x.dying);
    if (c) c.dying = performance.now() / 1000;
  }

  function dispose(c) {
    three.remove(c.group);
    c.mat.dispose(); c.tex.dispose();
    if (c.fx) c.fx.dispose();
    if (c.label) { three.remove(c.label); c.label.material.map.dispose(); c.label.material.dispose(); }
    creatures.splice(creatures.indexOf(c), 1);
  }

  const tmp = new THREE.Vector3();
  function step(c, dt, now) {
    const b = c.ch.behavior, p = c.group.position;
    const age = now - c.born;
    // 出生：放大彈出；退場：縮小
    let s = c.size * Math.min(1, age / 1.2) * (1 + 0.25 * Math.sin(Math.min(1, age / 1.2) * Math.PI));
    if (c.dying) { const k = 1 - (now - c.dying) / 1.2; if (k <= 0) { dispose(c); return; } s *= k; }
    c.group.scale.setScalar(Math.max(0.001, s));
    if (c.label) { c.label.position.copy(c.group.position); c.label.position.y += c.size * 0.34 + 0.28; c.label.material.opacity = c.dying ? 0 : Math.min(1, age); }

    if (c.fx) c.fx.update(now, dt);
    const speed = b.speed;
    if (b.type === 'stand' && scene.walk) {
      // 固定在地上不動（動作只有自己身上的小動畫）
      p.y = laneOf(c).y - c.minY * s;
      c.mesh.rotation.set(0, 0, 0);
      c.mat.userData.phase.value += dt;
      return;
    }
    if (b.type === 'rail' && scene.rail) {
      // 火車：沿著鐵軌一直往右開，開出畫面後從左邊再開進來
      const R = scene.rail;
      p.x += speed * dt;
      if (p.x > R.x[1]) p.x = R.x[0];
      p.y = R.y - c.minY * s + Math.abs(Math.sin(now * 9 + c.wobble)) * 0.012;
      p.z = R.z;
      c.mesh.rotation.set(0, 0, 0);
      c.mat.userData.phase.value += dt;
      return;
    }
    if (b.type === 'cable' && scene.cables) {
      // 纜車：沿纜線前進，到站換另一條線回程
      let cb = scene.cables[c.cable];
      const len = Math.hypot(cb.to[0] - cb.from[0], cb.to[1] - cb.from[1], cb.to[2] - cb.from[2]);
      c.s += speed * dt / len;
      if (c.s > 1) { c.s = 0; c.cable = (c.cable + 1) % scene.cables.length; cb = scene.cables[c.cable]; }
      p.set(cb.from[0] + (cb.to[0] - cb.from[0]) * c.s, cb.from[1] + (cb.to[1] - cb.from[1]) * c.s, cb.from[2] + (cb.to[2] - cb.from[2]) * c.s);
      if (cb.sag) p.y -= cb.sag * 4 * c.s * (1 - c.s);   // 纜線中間會往下垂
      p.y -= c.maxY * s * 0.97;
      c.mesh.rotation.y = 0;
      c.mesh.rotation.z = Math.sin(now * 1.1 + c.wobble) * 0.04;
      c.mat.userData.phase.value += dt;
      return;
    }
    if (b.type === 'walk' && scene.walk) {
      // 在地上走：走到目標，有時停下來休息
      const W = laneOf(c);
      if (c.pause > 0) { c.pause -= dt; c.vel.multiplyScalar(1 - Math.min(1, dt * 4)); }
      else {
        tmp.subVectors(c.target, p); tmp.y = 0;
        if (tmp.length() < 0.6) { c.target = pickTarget(c); if (Math.random() < 0.5) c.pause = rand(1, 4); }
        tmp.setLength(speed);
        c.vel.lerp(tmp, Math.min(1, dt * 1.5));
      }
      let lift = 0;
      if (b.hop) {
        // 青蛙：一跳一停。跳在空中時才前進
        c.hopT = (c.hopT || 0) + dt;
        const u = c.hopT % 1.4;
        const air = u < 0.5 && c.pause <= 0;
        if (air) lift = Math.sin((u / 0.5) * Math.PI) * 0.7;
        p.addScaledVector(c.vel, air ? dt * 2.8 : 0);
      } else p.addScaledVector(c.vel, dt);
      p.x = clamp(p.x, W.x[0] - 1, W.x[1] + 1); p.z = clamp(p.z, W.z[0], W.z[1]);
      const moving = b.hop ? 0 : c.vel.length() / speed;
      p.y = W.y - c.minY * s + Math.abs(Math.sin(now * 4.5 + c.wobble)) * 0.04 * moving + lift;
      if (c.vel.length() > 0.08) {
        const want = Math.atan2(-c.vel.z * 0.5, c.vel.x);
        let d = want - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
        c.yaw += d * Math.min(1, dt * 2.5);
      }
      c.mesh.rotation.y = c.yaw; c.mesh.rotation.z = 0;
      c.mat.userData.phase.value += dt * (0.15 + moving * 0.85);
      return;
    }
    if (p.distanceTo(c.target) < 1.2 || Math.random() < dt * 0.05) c.target = pickTarget(c);
    if (b.type === 'drift') {
      // 水母：一縮一放往上漂，慢慢沉
      const pulse = Math.max(0, Math.sin((now + c.wobble) * 2.4 * 0.5 * 2));
      c.vel.y += (pulse * 1.2 - 0.35) * dt;
      c.vel.x += (Math.sign(c.target.x - p.x) * 0.25 - c.vel.x) * dt * 0.3;
      c.vel.z += (Math.sign(c.target.z - p.z) * 0.15 - c.vel.z) * dt * 0.3;
      c.vel.y *= 1 - dt * 0.8;
    } else if (b.type === 'crawl') {
      // 章魚：在海底附近慢慢移動，偶爾往上噴一下
      if (Math.random() < dt * 0.08) c.vel.y = rand(1.2, 2.2);
      c.vel.y -= dt * 0.7;
      c.vel.x += (Math.sign(c.target.x - p.x) * speed - c.vel.x) * dt * 0.5;
      c.vel.z += ((c.target.z - p.z) * 0.1 - c.vel.z) * dt * 0.5;
    } else {
      tmp.subVectors(c.target, p);
      tmp.z *= 0.6; tmp.y *= 0.8;
      tmp.setLength(speed);
      c.vel.lerp(tmp, Math.min(1, dt * (b.turn || 1) * 0.6));
    }
    p.addScaledVector(c.vel, dt);
    const yr = b.yRange || B.y;
    if (p.y < yr[0]) { p.y = yr[0]; c.vel.y = Math.abs(c.vel.y) * 0.3; }
    if (p.y > yr[1]) { p.y = yr[1]; c.vel.y = -Math.abs(c.vel.y) * 0.3; }
    p.x = clamp(p.x, B.x[0] - 2, B.x[1] + 2); p.z = clamp(p.z, B.z[0], B.z[1]);

    if (c.ch.faceCamera) {
      c.mesh.rotation.y = Math.sin(now * 0.4 + c.wobble) * 0.35;
      c.mesh.rotation.z = clamp(-c.vel.x * 0.12, -0.25, 0.25);
    } else {
      const want = Math.atan2(-c.vel.z, c.vel.x);
      let d = want - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      c.yaw += d * Math.min(1, dt * 2.5);
      c.mesh.rotation.y = c.yaw;
      const h = Math.hypot(c.vel.x, c.vel.z) || 1;
      c.mesh.rotation.z = clamp(Math.atan2(c.vel.y, h) * 0.7, -0.5, 0.5) + Math.sin(now * 3 + c.wobble) * 0.02;
    }
    c.mat.userData.phase.value += dt * (0.6 + Math.min(1.5, c.vel.length() / Math.max(0.3, speed)) * 0.4);
  }

  let last = performance.now() / 1000, paused = false;
  function frame() {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last); last = now;
    if (!paused) {
      timeUniform.value = now;
      for (let i = creatures.length - 1; i >= 0; i--) step(creatures[i], dt, now);
      env.update && env.update(now, dt, creatures);
    }
    renderer.render(three, camera);
  }
  if (opts.manual) frame(); else renderer.setAnimationLoop(frame);

  return {
    add, remove, update, refreshLabels, creatures, renderer, camera, three, frame,
    clear() { creatures.forEach((c) => (c.dying = performance.now() / 1000)); },
    setPaused(v) { paused = v; },
  };
}
