// 角色之間的互動：打招呼、歡迎新作品、不疊在一起、同伴結隊，以及各場景自己的特色互動。
//
// 做法：每隻角色平常照 world.js 的行為走；互動開始時，角色會拿到一段「劇本」（c.act），
// 劇本由好幾個小動作（走過去、跳、停下來看、騎上去…）接起來，演完再回到平常的行為。
// 各場景的特色互動寫在 js/scenes/<場景>/interactions.js，用這裡提供的小動作組合。
import * as THREE from '../lib/three.module.min.js';
import { maskCanvas } from './art.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const ANGLE = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- 頭上冒出的小圖示 ----------
const ICONS = {};
function iconTexture(kind) {
  if (ICONS[kind]) return ICONS[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const outline = (fill) => { g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); };
  g.beginPath();
  if (kind === 'heart') {
    g.moveTo(64, 108); g.bezierCurveTo(20, 78, 10, 52, 22, 34); g.bezierCurveTo(34, 16, 58, 20, 64, 40);
    g.bezierCurveTo(70, 20, 94, 16, 106, 34); g.bezierCurveTo(118, 52, 108, 78, 64, 108); g.closePath();
    outline('#ff5f8f');
    g.beginPath(); g.ellipse(40, 44, 8, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
  } else if (kind === 'note') {
    g.moveTo(52, 92); g.lineTo(52, 24); g.lineTo(98, 14); g.lineTo(98, 80);
    g.lineWidth = 22; g.strokeStyle = '#fff'; g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#7b52d6'; g.stroke();
    for (const [x, y] of [[38, 94], [84, 82]]) { g.beginPath(); g.ellipse(x, y, 17, 13, -0.4, 0, 7); outline('#7b52d6'); }
  } else if (kind === 'wow') {
    g.arc(64, 64, 50, 0, 7); outline('#ffd23c');
    g.fillStyle = '#e8402f'; g.font = '900 78px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 64, 68);
  } else if (kind === 'sweat') {
    g.moveTo(64, 10); g.bezierCurveTo(78, 40, 100, 62, 100, 82); g.arc(64, 82, 36, 0, Math.PI); g.bezierCurveTo(28, 62, 50, 40, 64, 10); g.closePath();
    outline('#5ab4ff');
    g.beginPath(); g.ellipse(50, 84, 7, 12, 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill();
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 54, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(64 + r * Math.cos(a), 66 + r * Math.sin(a)); }
    g.closePath(); outline('#ffc928');
  } else if (kind === 'zzz') {
    g.fillStyle = '#6c8cff'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, x, y, s] of [['Z', 44, 84, 1], ['z', 84, 46, 0.75]]) { g.font = `900 ${54 * s}px sans-serif`; g.strokeText(t, x, y); g.fillText(t, x, y); }
  } else if (kind === 'angry') {
    g.lineWidth = 0;
    for (let i = 0; i < 4; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(10, -14); g.quadraticCurveTo(26, -6, 40, -16); g.lineTo(40, 16); g.quadraticCurveTo(26, 6, 10, 14); g.closePath(); outline('#ff4a3a'); g.restore(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (ICONS[kind] = t);
}

let glowTex;
function glow() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}
let ballTex;
function ball() {
  if (ballTex) return ballTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(26, 24, 2, 32, 32, 30);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#e2ebf6'); gr.addColorStop(0.9, '#8ea6c4'); gr.addColorStop(1, 'rgba(110,135,170,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
  ballTex = new THREE.CanvasTexture(c); ballTex.colorSpace = THREE.SRGBColorSpace;
  return ballTex;
}

// ---------- 角色輪廓：找出背上、頭頂、尾巴的位置 ----------
const SIL = new WeakMap();
const MW = 200, MH = 125;
function silhouette(ch) {
  if (SIL.has(ch)) return SIL.get(ch);
  const d = maskCanvas(ch, MW, MH, 0).getContext('2d').getImageData(0, 0, MW, MH).data;
  const fill = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) fill[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  const top = new Int16Array(MW).fill(-1), bot = new Int16Array(MW).fill(-1);
  for (let x = 0; x < MW; x++) for (let y = 0; y < MH; y++) if (fill[y * MW + x]) { if (top[x] < 0) top[x] = y; bot[x] = y; }
  const s = { fill, top, bot };
  SIL.set(ch, s);
  return s;
}
// 角色畫布座標（1000×625）→ 模型座標
const LX = (sx) => sx / 1000 - 0.5, LY = (sy) => 0.3125 - sy / 1000;
// 在畫布 x 範圍 [from, to]（0~1，0 = 尾巴、1 = 頭）裡找最高的一點，回傳模型座標
function peak(ch, from = 0, to = 1) {
  const S = silhouette(ch);
  let bx = -1, by = 1e9;
  for (let x = Math.floor(from * (MW - 1)); x <= Math.ceil(to * (MW - 1)); x++) if (S.top[x] >= 0 && S.top[x] < by) { by = S.top[x]; bx = x; }
  if (bx < 0) return { x: 0, y: 0.2 };
  return { x: LX(bx * 5 + 2.5), y: LY(by * 5) };
}
// 在畫布 x 位置（0~1）那一直排的中間點
function middle(ch, at) {
  const S = silhouette(ch);
  for (let k = 0; k < MW; k++) for (const x of [Math.round(at * (MW - 1)) + k, Math.round(at * (MW - 1)) - k]) {
    if (x >= 0 && x < MW && S.top[x] >= 0) return { x: LX(x * 5 + 2.5), y: LY((S.top[x] + S.bot[x]) / 2 * 5) };
  }
  return { x: 0, y: 0 };
}
// 輪廓裡隨機一點
function inside(ch) {
  const S = silhouette(ch);
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(Math.random() * MW), y = Math.floor(Math.random() * MH);
    if (S.fill[y * MW + x]) return { x: LX(x * 5), y: LY(y * 5) };
  }
  return { x: 0, y: 0 };
}

export function createSocial(ctx) {
  const { three, scene, creatures, laneOf, pickTarget } = ctx;
  const B = scene.bounds;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  let clock = 0;
  const later = [];          // [時間, 函式]
  const emotes = [];         // 頭上的小圖示
  const parts = [];          // 小特效（雪球、水滴、閃光…）

  // ---------- 角色的基本資料 ----------
  const T = (c) => c.ch.behavior.type;
  const ON_GROUND = new Set(['walk', 'stand', 'rail', 'scuttle']);
  const isGround = (c) => ON_GROUND.has(T(c)) && (T(c) !== 'walk' || !!scene.walk);
  const movable = (c) => !['stand', 'rail', 'cable'].includes(T(c));
  const scl = (c) => c.group.scale.x;
  const alive = (c) => c && !c.dying && creatures.includes(c);
  const lane = (c) => (T(c) === 'walk' || T(c) === 'stand' ? (c.lane || 0) : -1);
  const laneBox = (c) => (T(c) === 'walk' || T(c) === 'stand') && scene.walk ? laneOf(c) : null;
  // 腳踩地時，角色中心應該在的高度（飛的角色回傳 null）
  function groundY(c, s = scl(c)) {
    const t = T(c);
    if ((t === 'walk' || t === 'stand') && scene.walk) return laneOf(c).y - c.minY * s;
    if (t === 'scuttle') return (c.ch.behavior.floor ?? B.y[0]) - c.minY * s;
    if (t === 'rail' && scene.rail) return scene.rail.y - c.minY * s;
    return null;
  }
  const dirOf = (c) => (Math.cos(c.yaw || 0) >= 0 ? 1 : -1);   // 面向右 = 1
  const height = (c) => (c.maxY - c.minY) * scl(c);
  const halfW = (c) => 0.45 * scl(c);
  const topY = (c) => c.group.position.y + c.maxY * scl(c);
  const age = (c) => clock - c.bornAt;
  const free = (c) => alive(c) && !c.act && (c.cool || 0) < clock && age(c) > 2.5;
  const sameLayer = (a, b) => isGround(a) === isGround(b) && (!isGround(a) || lane(a) === lane(b));
  const dist = (a, b) => a.group.position.distanceTo(b.group.position);
  // 角色身上某一點（模型座標）在世界裡的位置
  function world(c, pt) {
    c.mesh.updateWorldMatrix(true, false);
    return new THREE.Vector3(pt.x, pt.y, 0).applyMatrix4(c.mesh.matrixWorld);
  }

  // ---------- 角色身上的姿勢與移動 ----------
  function turnTo(c, wantYaw, dt, rate = 4) {
    if (c.ch.faceCamera) { c.mesh.rotation.y = Math.sin(clock * 0.4 + c.wobble) * 0.3; return; }
    c.yaw += ANGLE(wantYaw - c.yaw) * Math.min(1, dt * rate);
    c.mesh.rotation.y = c.yaw;
  }
  const faceX = (c, x, dt, rate) => turnTo(c, x >= c.group.position.x ? 0 : Math.PI, dt, rate);
  const faceVel = (c, v, dt) => { if (Math.hypot(v.x, v.z) > 0.05) turnTo(c, Math.atan2(-v.z * 0.5, v.x), dt, 3); };
  const animate = (c, dt, k = 1) => { c.mat.userData.phase.value += dt * k; };
  // 把位置限制在可以活動的範圍
  function keepIn(c, p) {
    const W = laneBox(c);
    if (W) { p.x = clamp(p.x, W.x[0] - 1, W.x[1] + 1); p.z = clamp(p.z, W.z[0], W.z[1]); return p; }
    // 互動時飛的角色可以飛低一點（例如停到地上動物的背上），只限制不要飛出畫面
    p.x = clamp(p.x, B.x[0] - 2, B.x[1] + 2); p.y = clamp(p.y, -6, B.y[1] + 1); p.z = clamp(p.z, B.z[0], B.z[1]);
    return p;
  }
  // 往目標移動一步，回傳剩下的距離
  function moveToward(c, target, speed, dt, s, lift = 0) {
    const p = c.group.position, g = groundY(c, s);
    tmp.subVectors(target, p);
    if (g != null) tmp.y = 0;
    const d = tmp.length();
    if (d > 1e-4) {
      const stepLen = Math.min(d, speed * dt);
      tmp.multiplyScalar(stepLen / d);
      p.add(tmp);
      c.vel.copy(tmp).divideScalar(Math.max(dt, 1e-3));
      faceVel(c, c.vel, dt);
    } else c.vel.multiplyScalar(0.8);
    keepIn(c, p);
    if (g != null) p.y = g + lift;
    if (!c.ch.faceCamera) {
      const h = Math.hypot(c.vel.x, c.vel.z) || 1;
      c.mesh.rotation.z = g != null ? 0 : clamp(Math.atan2(c.vel.y, h) * 0.6, -0.5, 0.5);
    } else c.mesh.rotation.z = clamp(-c.vel.x * 0.08, -0.2, 0.2);
    return Math.max(0, d - speed * dt);
  }
  function hold(c, dt, s, bob = true) {
    const p = c.group.position, g = groundY(c, s);
    c.vel.multiplyScalar(1 - Math.min(1, dt * 4));
    if (g != null) p.y = g;
    else if (bob) p.y += Math.sin(clock * 2 + c.wobble) * 0.15 * dt;
  }

  // ---------- 小動作（劇本的一格） ----------
  // 每個小動作：{ dur, init(c, st, s), tick(c, dt, k, st, s) → true 表示提早結束 }
  const xOf = (who) => (typeof who === 'number' ? who : who.group ? who.group.position.x : who.x);
  const S = {
    // 停下來（可以看著某人、抬頭、扭一扭）
    wait(dur, o = {}) {
      return { dur, tick(c, dt, k, st, s) {
        hold(c, dt, s, o.bob !== false);
        if (o.face) faceX(c, xOf(o.face), dt);
        else if (c.ch.faceCamera) c.mesh.rotation.y = Math.sin(clock * 0.4 + c.wobble) * 0.3;
        const look = o.look ? o.look * Math.sin(Math.min(1, k * 4) * Math.PI / 2) : 0;
        c.mesh.rotation.z = look + (o.wiggle ? Math.sin(st.t * 18) * o.wiggle : 0);
        if (o.squash) c.mesh.scale.set(1 + o.squash * Math.sin(st.t * 14) ** 2, 1 - o.squash * Math.sin(st.t * 14) ** 2, 1);
        animate(c, dt, o.anim ?? 0.3);
      } };
    },
    // 原地跳 n 下
    hop(n = 1, h = 0.45, per = 0.5, o = {}) {
      return { dur: n * per + 0.05, init(c, st) { st.y = c.group.position.y; }, tick(c, dt, k, st, s) {
        const g = groundY(c, s), base = g ?? st.y;
        const u = st.t / per, f = u % 1;
        c.group.position.y = base + (u < n ? Math.sin(f * Math.PI) * h : 0);
        c.vel.multiplyScalar(0.9);
        if (o.face) faceX(c, xOf(o.face), dt);
        c.mesh.rotation.z = o.spin ? -dirOf(c) * f * Math.PI * 2 * (u < n ? 1 : 0) : (o.wiggle ? Math.sin(st.t * 16) * o.wiggle : 0);
        animate(c, dt, 1);
      } };
    },
    // 走（游、飛）到某個點：to 是函式，每一格重新算（目標會動也可以）
    go(to, mul = 1.2, o = {}) {
      return { dur: o.timeout ?? 6, tick(c, dt, k, st, s) {
        const t = to(c);
        if (!t) return true;
        const hopLift = c.ch.behavior.hop ? Math.abs(Math.sin(st.t * Math.PI / 0.45)) * 0.35 : 0;
        const left = moveToward(c, t, c.ch.behavior.speed * mul, dt, s, hopLift);
        animate(c, dt, 1.2);
        if (o.face && left < (o.near ?? 0.25) + 0.3) faceX(c, xOf(o.face), dt);
        return !o.endless && left < (o.near ?? 0.25);
      } };
    },
    // 跳（飛）一個拋物線到某個點
    arc(to, dur = 0.8, lift = 1) {
      return { dur, init(c, st) { st.from = c.group.position.clone(); }, tick(c, dt, k, st, s) {
        const t = to(c, s); if (!t) return true;
        const e = ease(Math.min(1, k));
        const p = c.group.position;
        p.lerpVectors(st.from, t, e);
        p.y += Math.sin(Math.min(1, k) * Math.PI) * lift;
        faceX(c, t.x + (t.x === st.from.x ? dirOf(c) * 0.01 : 0), dt, 8);
        c.mesh.rotation.z = 0;
        animate(c, dt, 1.5);
      } };
    },
    // 騎在別人身上 / 停在別人身上：spot(mount, rider) 回傳位置
    ride(mount, spot, dur, o = {}) {
      return { dur, tick(c, dt, k, st, s) {
        const t = spot(mount, c, s);
        c.group.position.copy(t);
        if (o.bounce) c.group.position.y += Math.abs(Math.sin(st.t * o.bounce)) * 0.05;
        if (!mount.ch.faceCamera && !c.ch.faceCamera && !o.keepFacing) { c.yaw = mount.yaw; c.mesh.rotation.y = c.yaw; }
        else if (o.face != null) faceX(c, o.face, dt);
        c.mesh.rotation.z = (o.wiggle ? Math.sin(st.t * 10) * o.wiggle : 0) + (mount.ch.faceCamera ? 0 : mount.mesh.rotation.z);
        c.vel.copy(mount.vel);
        animate(c, dt, o.anim ?? 0.3);
        return o.until && o.until();
      } };
    },
    // 追 / 逃
    chase(prey, dur, mul = 1.6) {
      return S.go((c) => prey.group.position, mul, { timeout: dur, endless: true });
    },
    flee(from, dur, mul = 2) {
      return S.go((c) => {
        const p = c.group.position;
        tmp2.subVectors(p, from.group.position);
        if (isGround(c)) { tmp2.y = 0; tmp2.z *= 0.2; }
        if (tmp2.lengthSq() < 1e-4) tmp2.set(dirOf(c), 0, 0);
        tmp2.setLength(3).add(p);
        // 撞到邊邊就往上或往裡面閃
        const W = laneBox(c), bx = W ? W.x : B.x;
        if (tmp2.x < bx[0] || tmp2.x > bx[1]) { tmp2.x = clamp(tmp2.x, bx[0], bx[1]); if (!isGround(c)) tmp2.y += 2; }
        return tmp2.clone();
      }, mul, { timeout: dur, endless: true });
    },
    // 跟在帶頭的後面
    follow(leader, idx, dur, mul = 1.6) {
      const side = idx % 2 ? 1 : -1;
      return S.go((c) => {
        const L = leader.group.position, d = dirOf(leader);
        const gap = (halfW(leader) + halfW(c)) * 0.9 + 0.2;
        const t = new THREE.Vector3(L.x - d * gap * (idx + 1) * 0.85, L.y, L.z);
        if (isGround(c)) t.z += side * 0.25 * (idx + 1);
        else { t.y += side * 0.55 * Math.ceil((idx + 1) / 2); t.z += side * 0.4; }
        return t;
      }, mul, { timeout: dur, endless: true });
    },
    // 直直往某個方向衝
    dash(dx, dy, dur, mul = 2.2) {
      return { dur, init(c, st) { st.v = new THREE.Vector3(dx, dy, 0).normalize(); }, tick(c, dt, k, st, s) {
        const sp = c.ch.behavior.speed * mul * Math.min(1, st.t * 2.5);
        tmp.copy(st.v).multiplyScalar(sp).add(c.group.position);
        moveToward(c, tmp, sp, dt, s);
        animate(c, dt, 2);
      } };
    },
    // 沿著一條路線飛：at(k) 回傳 k（0~1）時的位置
    path(at, dur) {
      return { dur, init(c, st) { st.prev = c.group.position.clone(); }, tick(c, dt, k, st, s) {
        const p = c.group.position;
        p.copy(at(k, c, s));
        c.vel.subVectors(p, st.prev).divideScalar(Math.max(dt, 1e-3));
        st.prev.copy(p);
        faceVel(c, c.vel, dt);
        const h = Math.hypot(c.vel.x, c.vel.z) || 1;
        c.mesh.rotation.z = c.ch.faceCamera ? clamp(-c.vel.x * 0.06, -0.2, 0.2) : clamp(Math.atan2(c.vel.y, h) * 0.6, -0.5, 0.5);
        animate(c, dt, 1.3);
      } };
    },
    // 縮成一顆球滾一下（穿山甲、刺蝟）
    curl(dur, roll = 1.6) {
      return { dur, init(c, st) { st.x0 = c.group.position.x; st.d = -dirOf(c); }, tick(c, dt, k, st, s) {
        const p = c.group.position, g = groundY(c, s) ?? p.y;
        const ball = Math.sin(Math.min(1, k * 5) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 5) * Math.PI / 2);
        const move = ease(clamp((k - 0.15) / 0.7, 0, 1));
        p.x = st.x0 + st.d * roll * move;
        keepIn(c, p);
        const r = 0.28 * s;
        c.mesh.scale.set(1 - 0.35 * ball, 1 - 0.1 * ball, 1);
        c.mesh.rotation.z = -st.d * move * (roll / r) * ball;
        p.y = g + ball * (r - (-c.minY * s) * 0.6);
        animate(c, dt, 0.2);
      } };
    },
    // 冒出小圖示（不佔時間）
    say(kind, delay = 0) { return { dur: 0, init(c) { emote(c, kind, delay); } }; },
    // 任意動作
    custom(dur, tick, init) { return { dur, init, tick }; },
    // 什麼都不做，只是讓其他人先做（只停一下，原本的姿勢不變）
    pause(dur) { return S.wait(dur, { bob: true }); },
  };

  // ---------- 劇本 ----------
  function play(c, steps, partners = [], o = {}) {
    if (!alive(c)) return;
    if (c.act) endAct(c, true);
    c.act = { steps: steps.filter(Boolean), i: -1, partners, o };
    c.cool = clock + 999;
    next(c, scl(c));
  }
  function next(c, s) {
    const A = c.act;
    A.i++;
    if (A.i >= A.steps.length) return endAct(c);
    A.st = { t: 0 };
    const step = A.steps[A.i];
    step.init && step.init(c, A.st, s);
    if (!step.dur) next(c, s);
  }
  function endAct(c, silent) {
    const A = c.act;
    c.act = null;
    c.mesh.scale.set(1, 1, 1);
    c.cool = clock + (A && A.o.cool != null ? A.o.cool : rand(6, 12));
    if (silent) return;
    const p = c.group.position, g = groundY(c);
    // 還在空中的話先落地
    if (g != null && Math.abs(p.y - g) > 0.03 && movable(c)) {
      const y0 = p.y;
      play(c, [S.custom(0.35, (cc, dt, k) => { cc.group.position.y = y0 + (groundY(cc) - y0) * ease(k); cc.mesh.rotation.z *= 0.8; })], [], { cool: c.cool - clock });
      return;
    }
    if (c.ch.faceCamera) c.mesh.rotation.z = 0;
    c.target = pickTarget(c);
    if (c.pause != null) c.pause = 0;
    if (A && A.o.done) A.o.done();
  }
  // 由 world.js 每一格呼叫；回傳 true 表示這隻角色這一格由劇本控制
  function run(c, dt, now, s) {
    const A = c.act;
    if (!A) return false;
    if (A.partners.some((o) => !alive(o))) { endAct(c); return !!c.act; }
    const step = A.steps[A.i];
    A.st.t += dt;
    const k = step.dur ? A.st.t / step.dur : 1;
    const early = step.tick ? step.tick(c, dt, Math.min(1, k), A.st, s) : false;
    if (early || k >= 1) next(c, s);
    return true;
  }

  // ---------- 頭上的小圖示 ----------
  function emote(c, kind, delay = 0) {
    const m = new THREE.SpriteMaterial({ map: iconTexture(kind), transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 });
    const sp = new THREE.Sprite(m); sp.renderOrder = 12; sp.scale.setScalar(0.001);
    three.add(sp);
    emotes.push({ c, sp, m, t: -delay, x: rand(-0.15, 0.15) });
  }
  function updateEmotes(dt) {
    for (let i = emotes.length - 1; i >= 0; i--) {
      const E = emotes[i];
      E.t += dt;
      const gone = E.t > 1.8 || !creatures.includes(E.c);
      if (gone) { three.remove(E.sp); E.m.dispose(); emotes.splice(i, 1); continue; }
      if (E.t < 0) continue;
      const pop = E.t < 0.25 ? Math.sin(E.t / 0.25 * Math.PI * 0.75) / 0.707 : 1;
      const size = 0.95 * Math.min(1.2, pop);
      E.sp.scale.setScalar(Math.max(0.001, size));
      E.m.opacity = E.t > 1.4 ? (1.8 - E.t) / 0.4 : 1;
      const p = E.c.group.position;
      E.sp.position.set(p.x + E.x, topY(E.c) + 0.6 + E.t * 0.25, p.z + 0.3);
    }
  }

  // ---------- 小特效 ----------
  const fx = {
    // 雪球、水滴之類：從 from 飛到 to（to 可以是角色），到了呼叫 hit
    throw(from, to, o = {}) {
      const m = new THREE.SpriteMaterial({ map: o.tex === 'glow' ? glow() : ball(), color: o.color || '#ffffff', transparent: true, depthWrite: false, fog: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });
      const sp = new THREE.Sprite(m); sp.scale.setScalar(o.size || 0.35); sp.renderOrder = 11;
      three.add(sp);
      parts.push({ kind: 'throw', sp, m, t: 0, dur: o.dur || 0.8, from: from.clone(), to, lift: o.lift ?? 1.2, hit: o.hit });
    },
    // 一團粒子往某個方向噴（水花、星星）
    spray(at, dir, n, o = {}) {
      for (let i = 0; i < n; i++) {
        const m = new THREE.SpriteMaterial({ map: o.tex === 'ball' ? ball() : glow(), color: o.color || '#8fd3ff', transparent: true, depthWrite: false, fog: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending });
        const sp = new THREE.Sprite(m); sp.scale.setScalar(rand(0.6, 1) * (o.size || 0.25)); sp.renderOrder = 11;
        sp.position.copy(at);
        three.add(sp);
        const v = dir.clone().multiplyScalar(rand(0.7, 1.2)).add(new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-0.5, 0.5)).multiplyScalar(o.spread ?? 0.6));
        parts.push({ kind: 'drop', sp, m, t: -(o.stagger ? i * o.stagger : 0), dur: o.life || 1.2, v, grav: o.grav ?? 5, at: at.clone() });
      }
    },
    // 一直跟著某個角色的特效：update(now) 每格呼叫，回傳 false 就移除
    attach(obj, update, dispose) { three.add(obj); parts.push({ kind: 'live', obj, update, dispose }); },
    glow, ball,
  };
  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const P = parts[i];
      let done = false;
      if (P.kind === 'throw') {
        P.t += dt;
        const k = Math.min(1, P.t / P.dur);
        const to = P.to.group ? P.to.group.position.clone().setY(P.to.group.position.y + (P.to.maxY + P.to.minY) * 0.5 * scl(P.to)) : P.to;
        P.sp.position.lerpVectors(P.from, to, k);
        P.sp.position.y += Math.sin(k * Math.PI) * P.lift;
        if (k >= 1) { done = true; P.hit && P.hit(); }
      } else if (P.kind === 'drop') {
        P.t += dt;
        if (P.t < 0) { P.sp.visible = false; continue; }
        P.sp.visible = true;
        P.v.y -= P.grav * dt;
        P.sp.position.addScaledVector(P.v, dt);
        P.m.opacity = 1 - P.t / P.dur;
        done = P.t > P.dur;
      } else if (P.kind === 'live') {
        done = P.update(dt) === false;
        if (done) { three.remove(P.obj); P.dispose && P.dispose(); }
        else continue;
      }
      if (done && P.sp) { three.remove(P.sp); P.m.dispose(); }
      if (done) parts.splice(i, 1);
    }
  }

  // ---------- 給各場景用的工具 ----------
  // 騎在 mount 背上的位置：from~to 是 mount 輪廓的 x 範圍（0 = 尾、1 = 頭），在那範圍最高點坐下
  function seat(from, to, o = {}) {
    return (mount, rider, s) => {
      const pk = o.at ? o.at : peak(mount.ch, from, to);
      const w = world(mount, { x: pk.x + (o.dx || 0), y: pk.y + (o.dy || 0) });
      w.y -= rider.minY * s * (o.sink ?? 0.8);
      w.z = mount.group.position.z + (o.dz ?? 0.15);
      return w;
    };
  }
  // 抓在 mount 某一點（例如火箭尾巴）：rider 的中心放在那裡，往後拖一點
  function grab(at, o = {}) {
    return (mount, rider, s) => {
      const md = middle(mount.ch, at);
      const w = world(mount, md);
      w.x -= dirOf(mount) * (halfW(rider) * (o.back ?? 0.8));
      w.y -= (rider.maxY + rider.minY) * 0.5 * s;
      w.z = mount.group.position.z + (o.dz ?? 0.1);
      return w;
    };
  }
  // 地上角色走到 x 的位置（保持在自己的步道）
  const spotX = (c, x, dz = 0) => { const p = c.group.position.clone(); p.x = x; p.z += dz; return keepIn(c, p); };

  // 騎上去 / 停上去：先靠近、跳上去、待一陣子、再下來
  function rideOn(rider, mount, spot, dur, o = {}) {
    const steps = [];
    if (isGround(rider)) {
      steps.push(S.go((c) => spotX(c, mount.group.position.x - dirOf(mount) * (halfW(mount) + halfW(c)) * 0.55), 1.4, { timeout: 3, near: 0.3 }));
      steps.push(S.arc((c, s) => spot(mount, c, s), 0.7, height(mount) * 0.6 + 0.4));
    } else {
      steps.push(S.go((c) => spot(mount, c, scl(c)).add(new THREE.Vector3(-dirOf(mount) * 0.6, 0.8, 0)), o.fly ?? 2.4, { timeout: 5, near: 0.35 }));
      steps.push(S.arc((c, s) => spot(mount, c, s), 0.5, 0.3));
    }
    steps.push(S.say(o.icon || 'note'));
    if (o.mountIcon) steps.push(S.custom(0, null, () => alive(mount) && emote(mount, o.mountIcon, 0.3)));
    steps.push(S.ride(mount, spot, dur, o));
    if (o.end) steps.push(S.say(o.end));
    if (isGround(rider)) {
      steps.push(S.arc((c, s) => { const p = spotX(c, mount.group.position.x + dirOf(mount) * (halfW(mount) + halfW(c) + 0.2)); p.y = groundY(c, s); return p; }, 0.7, 0.9));
    } else steps.push(S.go((c) => c.group.position.clone().add(new THREE.Vector3(dirOf(c) * 3, 1.5, 0)), 1.2, { timeout: 1.5 }));
    play(rider, steps, [mount]);
    mount.cool = clock + dur + 8;
  }
  // 追逐：追的追不到，被追的逃走
  function chase(pred, prey, dur = 3.5, o = {}) {
    play(pred, [S.say(o.predIcon || 'angry'), S.chase(prey, dur, o.predMul ?? 1.7), S.wait(1.2, { face: prey }), S.say('sweat'), S.wait(0.8)], [prey]);
    play(prey, [S.wait(0.25, { face: pred }), S.say('wow'), S.flee(pred, dur + 0.3, o.preyMul ?? 2.1), S.wait(0.6, { face: pred }), S.say(o.preyIcon || 'note')], [pred]);
  }
  // 地上的影子（跟著角色）
  function shadow(c, dur) {
    const m = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthWrite: false, fog: false });
    const disk = new THREE.Mesh(new THREE.CircleGeometry(1, 40), m);
    disk.rotation.x = -Math.PI / 2; disk.renderOrder = 1;
    let t = 0;
    fx.attach(disk, (dt) => {
      t += dt; if (t > dur || !alive(c)) return false;
      const W = laneBox(c), p = c.group.position;
      disk.position.set(p.x, (W ? W.y : p.y + c.minY * scl(c)) + 0.02, p.z + 0.1);
      disk.scale.set(halfW(c) * 1.25, halfW(c) * 0.8, 1);
      m.opacity = 0.3 * Math.min(1, t / 0.6, (dur - t) / 0.6);
    }, () => { m.dispose(); disk.geometry.dispose(); });
  }
  // 光束：從 top 角色的底部照到 bottom 的位置
  function beam(top, groundAt, dur, color = '#c8ff9a') {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1, 1, 32, 1, true), m);
    cone.renderOrder = 9;
    let t = 0;
    fx.attach(cone, (dt) => {
      t += dt; if (t > dur || !alive(top)) return false;
      const p = top.group.position, y0 = p.y + top.minY * scl(top) * 0.7, y1 = groundAt();
      const h = Math.max(0.3, y0 - y1);
      cone.position.set(p.x, (y0 + y1) / 2, p.z + 0.05);
      cone.scale.set(halfW(top) * 0.9, h, halfW(top) * 0.9);
      m.opacity = (0.32 + 0.08 * Math.sin(t * 12)) * Math.min(1, t / 0.4, (dur - t) / 0.4);
    }, () => { m.dispose(); cone.geometry.dispose(); });
  }
  // 一閃一閃的小光點，灑在角色身上（例如聖誕樹的燈變更亮）
  function sparkle(c, dur, n = 18, colors = ['#fff6a0', '#ff8ae0', '#8fe0ff', '#ffd23c', '#a6ff8a']) {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.SpriteMaterial({ map: glow(), color: pick(colors), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const sp = new THREE.Sprite(m); g.add(sp);
      pts.push({ sp, m, at: inside(c.ch), ph: Math.random() * 6, sp0: rand(0.25, 0.45) });
    }
    let t = 0;
    fx.attach(g, (dt) => {
      t += dt; if (t > dur || !alive(c)) return false;
      const fade = Math.min(1, t / 0.5, (dur - t) / 0.5);
      for (const P of pts) {
        const w = world(c, P.at); w.z += 0.25;
        P.sp.position.copy(w);
        const tw = 0.5 + 0.5 * Math.sin(t * 7 + P.ph);
        P.sp.scale.setScalar(P.sp0 * (0.5 + tw) * scl(c) / 3);
        P.m.opacity = fade * (0.4 + 0.6 * tw);
      }
    }, () => pts.forEach((P) => P.m.dispose()));
  }

  const api = {
    rideOn, chase, shadow, beam, sparkle,
    S, fx, play, facePair, emote, seat, grab, spotX, world, peak, middle, inside,
    rand, pick, clamp, isGround, movable, groundY, dirOf, height, halfW, topY, scl, lane, laneBox, free, alive, dist, sameLayer,
    get now() { return clock; }, creatures, scene, three,
    after(t, fn) { later.push([clock + t, fn]); },
    byCode: (codes) => creatures.filter((c) => alive(c) && codes.includes(c.ch.code)),
  };

  // ---------- 共通互動 ----------
  const anyMover = (c) => movable(c);
  const GENERIC = [
    {
      // 打招呼：兩隻靠近時停下來面對面，各跳一下，冒出愛心或音符
      id: 'greet', a: anyMover, b: anyMover, chance: 0.07, gap: 5,
      range: (A, B) => (A.size + B.size) * 0.42 + 0.5,
      start(X, A, B) {
        const [L, R] = A.group.position.x <= B.group.position.x ? [A, B] : [B, A];
        const spots = facePair(L, R);
        for (const [me, you, at, d] of [[L, R, spots[0], 0], [R, L, spots[1], 0.25]]) {
          X.play(me, [X.S.go(() => at, 1.3, { timeout: 1.6, face: you }), X.S.wait(0.2 + d, { face: you }), X.S.say(pick(['heart', 'note'])), X.S.hop(2, isGround(me) ? 0.4 : 0.3, 0.45, { face: you }), X.S.wait(0.7, { face: you })], [you]);
        }
      },
    },
    {
      // 同伴結隊：同一種角色排成一小隊走一段
      id: 'group', a: anyMover, chance: 0.04, gap: 12,
      when: (X, A) => mates(A).length > 0,
      start(X, A) {
        const team = mates(A).slice(0, 4), dur = rand(8, 12);
        A.cool = clock + dur;
        X.emote(A, 'note');
        team.forEach((m, i) => X.play(m, [X.S.say('heart', 0.3 + i * 0.3), X.S.follow(A, i, dur)], [A]));
      },
    },
  ];
  // 兩隻角色面對面站好的位置（L 在左、R 在右）
  function facePair(L, R, gapMul = 1.05) {
    const pl = L.group.position, pr = R.group.position;
    const mid = pl.clone().add(pr).multiplyScalar(0.5);
    const gap = (halfW(L) + halfW(R)) * gapMul;
    const a = mid.clone(), b = mid.clone();
    a.x -= gap / 2; b.x += gap / 2;
    if (isGround(L)) a.z = pl.z; else a.y = mid.y + (pl.y - mid.y) * 0.3;
    if (isGround(R)) b.z = pr.z; else b.y = mid.y + (pr.y - mid.y) * 0.3;
    if (!isGround(L) && !isGround(R)) { a.z = b.z = mid.z; }
    return [keepIn(L, a), keepIn(R, b)];
  }
  function mates(A) {
    return creatures.filter((o) => o !== A && free(o) && o.ch.code === A.ch.code && sameLayer(o, A) && dist(o, A) < 12)
      .sort((a, b) => dist(a, A) - dist(b, A));
  }

  // 各場景自己的互動（js/scenes/<id>/interactions.js）
  let rules = GENERIC;
  import(`../scenes/${scene.id}/interactions.js`).then((m) => {
    const own = (m.default ? m.default(api) : []).map((r) => ({ ...r, own: true }));
    rules = [...GENERIC, ...own];
  }).catch(() => {});

  const codeMatch = (sel, c) => (!sel ? true : typeof sel === 'function' ? sel(c) : sel.includes(c.ch.code));
  function rangeOf(r, A, Bc) { return typeof r.range === 'function' ? r.range(A, Bc) : (r.range ?? 4); }
  function candidates(r, loose) {
    const list = creatures.filter((c) => (loose ? alive(c) && !c.act : free(c)));
    const as = list.filter((c) => codeMatch(r.a, c));
    if (!r.b) return as.filter((A) => loose || !r.when || r.when(api, A)).map((A) => [A]);
    const out = [];
    for (const A of as) for (const Bc of list) {
      if (A === Bc || !codeMatch(r.b, Bc)) continue;
      if (!r.anyLane && isGround(A) && isGround(Bc) && !sameLayer(A, Bc)) continue;
      if (!r.b || r.mixed || r.own || sameLayer(A, Bc)) {
        if (!loose && dist(A, Bc) > rangeOf(r, A, Bc)) continue;
        if (!loose && r.when && !r.when(api, A, Bc)) continue;
        out.push([A, Bc]);
      }
    }
    return out;
  }
  let rareCool = 0;
  function startRule(r, pair) {
    r.next = clock + (r.gap ?? 5);
    if (r.rare) rareCool = clock + (r.rareGap ?? 30);
    r.start(api, ...pair);
  }
  // 測試、示範用：立刻演出某個互動
  function force(id) {
    const r = rules.find((x) => x.id === id);
    if (!r) return false;
    const c = candidates(r, true).sort((x, y) => (x[1] ? dist(x[0], x[1]) : 0) - (y[1] ? dist(y[0], y[1]) : 0));
    if (!c.length) return false;
    startRule(r, c[0]);
    return true;
  }

  // ---------- 不疊在一起 ----------
  function separate(dt) {
    const walkers = creatures.filter((c) => alive(c) && !c.act && T(c) === 'walk' && scene.walk);
    for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) {
      const a = walkers[i], b = walkers[j];
      if (lane(a) !== lane(b)) continue;
      const pa = a.group.position, pb = b.group.position;
      const dx = pb.x - pa.x, dz = pb.z - pa.z, need = (halfW(a) + halfW(b)) * 0.75;
      if (Math.abs(dx) > need + 1 || Math.abs(dz) > 0.6) continue;
      // 面對面走過來：小的跳過去，大的往旁邊讓
      const closing = (a.vel.x - b.vel.x) * Math.sign(dx);
      if (closing > 0.3 && Math.abs(dx) < need + 0.6 && free(a) && free(b) && clock > (a.dodge || 0) && clock > (b.dodge || 0)) {
        a.dodge = b.dodge = clock + 4;
        const [small, big] = a.size <= b.size ? [a, b] : [b, a];
        if (small.size < big.size * 0.85 || Math.random() < 0.5) {
          const d = Math.sign(big.group.position.x - small.group.position.x) || 1;
          const land = spotX(small, big.group.position.x + d * (halfW(big) + halfW(small) + 0.3));
          play(small, [S.arc((c, s) => { land.y = groundY(c, s); return land; }, 0.9, height(big) * 0.9 + 0.3)], [], { cool: 3 });
        } else {
          const W = laneOf(a);
          a.target && (a.target.z = dz > 0 ? W.z[0] : W.z[1]);
          b.target && (b.target.z = dz > 0 ? W.z[1] : W.z[0]);
        }
        continue;
      }
      // 停下來疊在一起：慢慢往旁邊推開
      if (Math.abs(dx) < need && Math.abs(dz) < 0.45) {
        const push = (need - Math.abs(dx)) * dt * 0.8 * (Math.sign(dx) || 1);
        pa.x -= push; pb.x += push;
        const W = laneOf(a), zp = dt * 0.3 * (Math.sign(dz) || 1);
        pa.z = clamp(pa.z - zp, W.z[0], W.z[1]); pb.z = clamp(pb.z + zp, W.z[0], W.z[1]);
      }
    }
    // 飛的、游的：太近就輕輕分開
    const fliers = creatures.filter((c) => alive(c) && !c.act && movable(c) && !isGround(c));
    for (let i = 0; i < fliers.length; i++) for (let j = i + 1; j < fliers.length; j++) {
      const a = fliers[i], b = fliers[j], pa = a.group.position, pb = b.group.position;
      tmp.subVectors(pb, pa); const d = tmp.length(), need = (a.size + b.size) * 0.3;
      if (d < need && d > 1e-3) { tmp.multiplyScalar((need - d) / d * dt * 0.6); pa.sub(tmp); pb.add(tmp); }
    }
  }

  // ---------- 新作品出場：附近的角色轉頭看、跳一下 ----------
  const recentAdds = [];
  function onAdd(c) {
    c.bornAt = clock;
    recentAdds.push(clock);
    while (recentAdds.length && recentAdds[0] < clock - 3) recentAdds.shift();
    if (recentAdds.length > 3) return;       // 一次載入很多（重新整理頁面）時不歡迎
    api.after(1.2, () => welcome(c));
  }
  function welcome(c) {
    if (!alive(c)) return;
    const near = creatures.filter((o) => o !== c && alive(o) && !o.act && movable(o) && age(o) > 1 && dist(o, c) < 8)
      .sort((a, b) => dist(a, c) - dist(b, c)).slice(0, 4);
    near.forEach((o, i) => play(o, [S.wait(0.15 + i * 0.25, { face: c }), S.say(pick(['wow', 'star', 'heart'])), S.hop(1, 0.5, 0.55, { face: c }), S.wait(1.2, { face: c })], [c], { cool: 4 }));
  }

  // ---------- 每一格 ----------
  let acc = 0, auto = true;
  function tick(dt) {
    clock += dt;
    for (let i = later.length - 1; i >= 0; i--) if (later[i][0] <= clock) { const f = later[i][1]; later.splice(i, 1); f(); }
    separate(dt);
    updateEmotes(dt);
    updateParts(dt);
    acc += dt;
    if (acc < 0.25 || !auto) return;
    const step = acc; acc = 0;
    const alive_ = creatures.filter((c) => alive(c) && movable(c));
    const busy = alive_.filter((c) => c.act).length;
    if (busy > Math.max(3, alive_.length * 0.5)) return;
    const order = rules.slice().sort(() => Math.random() - 0.5);
    for (const r of order) {
      if ((r.next || 0) > clock || (r.rare && rareCool > clock)) continue;
      const list = candidates(r);
      if (!list.length) continue;
      const p = 1 - Math.pow(1 - (r.chance ?? 0.08), step * list.length);
      if (Math.random() < p) { startRule(r, pick(list)); break; }
    }
  }

  return { run, tick, onAdd, force, api, setAuto(v) { auto = v; }, get rules() { return rules; } };
}
