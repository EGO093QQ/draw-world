// 3D 世界：場景環境（由各場景提供）＋ 學生角色的出生、游動、退場。
import * as THREE from '../lib/three.module.min.js';
import { getCharacter } from './registry.js';
import { getKind, makeMaterial, textureFrom, timeUniform } from './creature.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function labelSprite(text) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = '700 44px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 48;
  c.width = w; c.height = 72;
  g.font = font;
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath(); g.roundRect(2, 2, w - 4, 68, 34); g.fill();
  g.fillStyle = '#0d2238'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillText(text, w / 2, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(w / 72 * 0.42, 0.42, 1);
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
  camera.position.set(0, 0.2, 12.5);
  camera.lookAt(0, -0.2, -2);
  const env = scene.createEnvironment(three, camera, renderer);
  const B = scene.bounds;
  const creatures = [];

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // 畫面變窄時把鏡頭拉遠，讓整個場景都看得到
    camera.position.z = 12.5 * Math.max(1, (16 / 9) / camera.aspect * 0.85);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  function pickTarget(c) {
    const b = c.ch.behavior, y = b.yRange || [B.y[0], B.y[1]];
    return new THREE.Vector3(rand(B.x[0], B.x[1]), rand(y[0], y[1]), rand(B.z[0], B.z[1]));
  }

  async function add(rec) {
    const ch = getCharacter(rec.code);
    if (!ch) return null;
    const existing = rec.owner ? creatures.find((c) => c.owner === rec.owner) : null;
    const canvas = await toCanvas(rec.image);
    const kind = getKind(ch, quality);
    const tex = textureFrom(canvas);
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
    c.target = pickTarget(c);
    c.vel.set(Math.sign(c.target.x - group.position.x) * b.speed, 0, 0);
    c.yaw = c.vel.x >= 0 ? 0 : Math.PI;
    group.scale.setScalar(0.001);
    three.add(group);
    if (rec.name && opts.labels !== false) {
      c.label = labelSprite(rec.name);
      three.add(c.label);
      c.labelUntil = c.born + (opts.labelSeconds || 12);
    }
    env.burst && env.burst(group.position, 40);
    creatures.push(c);
    if (existing) remove(existing.id);
    const alive = creatures.filter((x) => !x.dying);
    if (alive.length > max) remove(alive[0].id);
    return c;
  }

  function remove(id) {
    const c = creatures.find((x) => x.id === id && !x.dying);
    if (c) c.dying = performance.now() / 1000;
  }

  function dispose(c) {
    three.remove(c.group);
    c.mat.dispose(); c.tex.dispose();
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
    if (c.label) {
      if (now > c.labelUntil) { three.remove(c.label); c.label.material.map.dispose(); c.label.material.dispose(); c.label = null; }
      else { c.label.position.copy(c.group.position); c.label.position.y += c.size * 0.36 + 0.3; c.label.material.opacity = Math.min(1, (c.labelUntil - now) / 1.5); }
    }

    const speed = b.speed;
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
    c.mat.userData.speed.value = 0.6 + c.vel.length() / Math.max(0.3, speed) * 0.4;
  }

  let last = performance.now() / 1000, paused = false;
  function frame() {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last); last = now;
    if (!paused) {
      timeUniform.value = now;
      for (let i = creatures.length - 1; i >= 0; i--) step(creatures[i], dt, now);
      env.update && env.update(now, dt);
    }
    renderer.render(three, camera);
  }
  if (opts.manual) frame(); else renderer.setAnimationLoop(frame);

  return {
    add, remove, creatures, renderer, camera, three, frame,
    clear() { creatures.forEach((c) => (c.dying = performance.now() / 1000)); },
    setPaused(v) { paused = v; },
    stepFor(seconds) { const n = Math.round(seconds * 30); for (let i = 0; i < n; i++) { last -= 1 / 30; } },
  };
}
