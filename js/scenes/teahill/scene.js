// 木柵茶山場景：黃昏的天空、層層茶園梯田爬上山坡、兩旁的樹林、山上的茶館與紅燈籠、螢火蟲。
import * as THREE from '../../lib/three.module.min.js';

const rand = (a, b) => a + Math.random() * (b - a);

function gradientTexture(stops, h = 512) {
  const c = document.createElement('canvas'); c.width = 4; c.height = h;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 4, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function ridge(z, base, amp, color, seed, width = 200) {
  const shape = new THREE.Shape();
  const N = 120, x0 = -width / 2;
  shape.moveTo(x0, base - 30);
  for (let i = 0; i <= N; i++) {
    const x = x0 + (i / N) * width;
    const y = base + amp * (0.55 * Math.sin(x * 0.045 + seed) + 0.3 * Math.sin(x * 0.11 + seed * 2.3) + 0.15 * Math.sin(x * 0.27 + seed * 5.1));
    shape.lineTo(x, y);
  }
  shape.lineTo(x0 + width, base - 30);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color }));
  m.position.z = z;
  return m;
}

function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner); gr.addColorStop(0.35, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createEnvironment(scene) {
  scene.background = gradientTexture([[0, '#6d86c4'], [0.32, '#e9a3a0'], [0.52, '#f8c98d'], [0.66, '#fde6bd'], [1, '#fde6bd']]);
  scene.fog = new THREE.Fog(new THREE.Color('#f3d3a8'), 30, 110);

  scene.add(new THREE.HemisphereLight('#fff4e2', '#7c8f5a', 2.3));
  const sun = new THREE.DirectionalLight('#ffd9a8', 1.9);
  sun.position.set(8, 9, 8); scene.add(sun);

  // ---- 夕陽 ----
  const sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#fff6d8', 'rgba(255,200,120,0)'), fog: false, depthWrite: false }));
  sunDisk.scale.set(16, 16, 1); sunDisk.position.set(22, 9, -100); scene.add(sunDisk);

  // ---- 遠山 ----
  scene.add(ridge(-95, 3, 7, '#b7a3c4', 0.7, 320));
  scene.add(ridge(-70, 0, 6, '#8fa28f', 2.6, 280));
  scene.add(ridge(-48, -2, 5, '#6e9a65', 4.4, 220));

  // ---- 茶園梯田：一層層沿著山坡往上爬 ----
  const bushGeo = new THREE.SphereGeometry(0.6, 12, 8);
  const bushMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const ROWS = 9, PER = 56;
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, ROWS * PER);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const greens = ['#4e9a38', '#5aa843', '#45893a', '#68b24c', '#3f8233'];
  const wallMat = new THREE.MeshLambertMaterial({ color: '#9b7b52' });
  const slopeMat = new THREE.MeshLambertMaterial({ color: '#7a9a4e' });
  let k = 0;
  for (let r = 0; r < ROWS; r++) {
    const z = -4.4 - r * 2.0;
    const y = -3.2 + r * 0.9;
    // 每一層是彎彎的：中間低、兩邊高（像山谷）
    for (let i = 0; i < PER; i++) {
      const x = -36 + i * 1.3 + (r % 2) * 0.6;
      const yy = y + Math.pow(Math.abs(x) / 30, 2) * 2.5 + Math.sin(x * 0.2 + r) * 0.15;
      m4.compose(new THREE.Vector3(x, yy + 0.25, z), q, new THREE.Vector3(1.05, 0.62 + rand(-0.06, 0.08), 0.95));
      bushes.setMatrixAt(k, m4);
      bushes.setColorAt(k, col.set(greens[(i * 3 + r) % greens.length]));
      k++;
    }
    // 梯田的土牆（分段讓它跟著曲線）
    for (let x = -36; x < 36; x += 4) {
      const xm = x + 2, yy = y + Math.pow(Math.abs(xm) / 30, 2) * 2.5;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.05, 1.0, 2.0), r % 2 ? wallMat : slopeMat);
      wall.position.set(xm, yy - 0.45, z); scene.add(wall);
    }
  }
  scene.add(bushes);
  const hill = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshLambertMaterial({ color: '#5f8f48' }));
  hill.rotation.x = -Math.PI / 2 + 0.42; hill.position.set(0, -1, -30); scene.add(hill);

  // ---- 山上的茶館（掛紅燈籠）----
  const house = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: '#8a5a36' });
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 3), new THREE.MeshLambertMaterial({ color: '#efe3c8' }));
  wallW.position.y = 1.3; house.add(wallW);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.8, 1.8, 4, 1), new THREE.MeshLambertMaterial({ color: '#4b4f5a' }));
  roof.rotation.y = Math.PI / 4; roof.scale.z = 0.6; roof.position.y = 3.4; house.add(roof);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, 4), wood); deck.position.y = 0.15; house.add(deck);
  for (const x of [-2.9, 2.9]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.7, 0.3), wood); post.position.set(x, 1.35, 1.6); house.add(post); }
  const lanterns = [];
  const lanternMat = new THREE.MeshBasicMaterial({ color: '#ff4a32' });
  for (const x of [-2.2, -0.7, 0.8, 2.3]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), lanternMat);
    l.scale.y = 1.25; l.position.set(x, 2.45, 1.7); house.add(l); lanterns.push(l);
  }
  house.position.set(13, 4.6, -24.5); house.rotation.y = -0.25; house.scale.setScalar(0.85); scene.add(house);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,120,80,.9)', 'rgba(255,120,80,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.scale.set(8, 3.5, 1); halo.position.set(13, 6.8, -22.5); scene.add(halo);

  // ---- 兩旁的樹林 ----
  const leafMats = ['#2f6b34', '#3b7d3c', '#2a5e33', '#467f3a'].map((c) => new THREE.MeshLambertMaterial({ color: c }));
  const trunkMat = new THREE.MeshLambertMaterial({ color: '#6b4a2e' });
  function tree(x, z, h) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * h, 0.26 * h, h, 6), trunkMat);
    trunk.position.y = h / 2; g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.8, 1.2) * h * 0.55, 1), leafMats[i % 4]);
      b.position.set(rand(-0.5, 0.5) * h, h * rand(0.95, 1.35), rand(-0.4, 0.4) * h); g.add(b);
    }
    g.position.set(x, -3.4, z); scene.add(g);
  }
  for (const [x, z, h] of [[-16, -3, 3.4], [-13.5, -6, 2.8], [-19, -7, 3.6], [-11.5, -9, 2.4], [16.5, -3.5, 3.2], [13.5, -7, 2.6], [19.5, -6, 3.8], [-22, -2, 3.2], [22, -1.5, 3.0]]) tree(x, z, h);

  // ---- 前景：石板步道與草地 ----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 20), new THREE.MeshLambertMaterial({ color: '#7cae55' }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -3.42, 4); scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(120, 4.4), new THREE.MeshLambertMaterial({ color: '#cdb48a' }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, -3.4, -0.4); scene.add(path);
  const stoneMat = new THREE.MeshLambertMaterial({ color: '#b8ab95' });
  for (let x = -24; x < 24; x += 1.6) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.08, 7), stoneMat);
    st.position.set(x + rand(-0.2, 0.2), -3.37, rand(-1.2, 0.4)); st.scale.z = 0.6; scene.add(st);
  }
  const tuftMat = new THREE.MeshLambertMaterial({ color: '#4f8f3a' });
  for (let i = 0; i < 40; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(rand(0.15, 0.3), rand(0.4, 0.9), 5), tuftMat);
    t.position.set(rand(-20, 20), -3.2, Math.random() < 0.5 ? rand(2.2, 6) : rand(-3.6, -2.8)); scene.add(t);
  }

  // ---- 螢火蟲 ----
  const N = 70;
  const fp = new Float32Array(N * 3), seed = new Float32Array(N);
  const home = [];
  for (let i = 0; i < N; i++) {
    home.push(new THREE.Vector3(rand(-18, 18), rand(-3, 3), rand(-8, 3)));
    seed[i] = rand(0, 100);
  }
  const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const flies = new THREE.Points(fGeo, new THREE.PointsMaterial({
    map: glowTexture('#fffbb0', 'rgba(220,255,120,0)'), size: 0.42, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
  scene.add(flies);
  let burstIdx = 0;

  return {
    update(t) {
      for (let i = 0; i < N; i++) {
        const h = home[i], s = seed[i];
        fp[i * 3] = h.x + Math.sin(t * 0.3 + s) * 1.2;
        fp[i * 3 + 1] = h.y + Math.sin(t * 0.5 + s * 1.7) * 0.6;
        fp[i * 3 + 2] = h.z + Math.cos(t * 0.25 + s) * 0.8;
      }
      fGeo.attributes.position.needsUpdate = true;
      flies.material.opacity = 0.75 + 0.25 * Math.sin(t * 2.0);
      const k = 0.85 + 0.15 * Math.sin(t * 3.1);
      lanterns.forEach((l, i) => l.material.color.setRGB(1, 0.29 * k + 0.02 * i, 0.2 * k));
    },
    burst(pos, n = 20) {
      for (let j = 0; j < Math.min(n, 12); j++) {
        const i = burstIdx++ % N;
        home[i].set(pos.x + rand(-1.5, 1.5), pos.y + rand(-0.5, 1.5), pos.z + rand(-0.5, 0.5));
      }
    },
  };
}
