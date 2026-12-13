// 貓空場景：藍天白雲、層層山稜、遠方台北 101、茶園梯田、纜車鐵塔與纜線、山頂貓空站。
import * as THREE from '../../lib/three.module.min.js';

const rand = (a, b) => a + Math.random() * (b - a);

function gradientTexture(stops, h = 512) {
  const c = document.createElement('canvas'); c.width = 4; c.height = h;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 4, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 一條山稜：用幾個正弦波疊出來的輪廓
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

export function createEnvironment(scene) {
  const SKY = new THREE.Color('#cdeaf7');
  scene.background = gradientTexture([[0, '#5fb6ec'], [0.45, '#a9dbf5'], [0.62, '#dff2fb'], [1, '#dff2fb']]);
  scene.fog = new THREE.Fog(SKY, 30, 110);

  scene.add(new THREE.HemisphereLight('#ffffff', '#6f8f5a', 2.3));
  const sun = new THREE.DirectionalLight('#fff3d6', 1.8);
  sun.position.set(-6, 12, 8); scene.add(sun);

  // ---- 遠山（一層比一層近、顏色越來越深）----
  scene.add(ridge(-95, 2, 7, '#9fc3c9', 1.2, 320));
  // 台北 101 與城市（在第二層山後面）
  const city = new THREE.Group();
  const cityMat = new THREE.MeshBasicMaterial({ color: '#8eaab8' });
  for (let i = 0; i < 40; i++) {
    const h = rand(1, 5), w = rand(1, 2.5);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1), cityMat);
    b.position.set(rand(-60, -8), h / 2 - 1, 0); city.add(b);
  }
  const t101 = new THREE.Group();
  for (let k = 0; k < 8; k++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.95, 2.1, 4, 1), new THREE.MeshBasicMaterial({ color: '#7d9cad' }));
    seg.rotation.y = Math.PI / 4; seg.position.y = 4 + k * 2.1; t101.add(seg);
  }
  const base101 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4, 2.6), new THREE.MeshBasicMaterial({ color: '#7d9cad' }));
  base101.position.y = 2; t101.add(base101);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 4, 6), new THREE.MeshBasicMaterial({ color: '#7d9cad' }));
  spire.position.y = 4 + 8 * 2.1 + 1.5; t101.add(spire);
  t101.position.x = -28; city.add(t101);
  city.position.set(0, -1, -80);
  scene.add(city);
  scene.add(ridge(-62, -2, 6, '#86b58f', 3.4, 260));
  scene.add(ridge(-40, -3, 5, '#6aa274', 5.9, 200));

  // ---- 右邊的大山與山頂貓空站 ----
  const hillMat = new THREE.MeshLambertMaterial({ color: '#5d9a5a' });
  const hill = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 16), hillMat);
  hill.scale.set(1.3, 0.75, 0.8); hill.position.set(34, -6, -16); scene.add(hill);
  const hill2 = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), new THREE.MeshLambertMaterial({ color: '#679f5f' }));
  hill2.scale.set(1.4, 0.55, 0.8); hill2.position.set(-34, -7, -18); scene.add(hill2);
  function station(x, y, z, color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 4), new THREE.MeshLambertMaterial({ color: '#f3f1ea' }));
    body.position.y = 1.6; g.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.6, 2, 4, 1), new THREE.MeshLambertMaterial({ color }));
    roof.rotation.y = Math.PI / 4; roof.scale.z = 0.75; roof.position.y = 4.2; g.add(roof);
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.5, 4.1), new THREE.MeshLambertMaterial({ color: '#2f6fb3' }));
    band.position.y = 2.6; g.add(band);
    g.position.set(x, y, z); scene.add(g);
  }
  station(25.5, 2.2, -4.3, '#3c7f4f');   // 貓空站
  station(-25.5, -1.2, -4.3, '#3c7f4f'); // 山下的站

  // ---- 纜線與鐵塔 ----
  const cableMat = new THREE.LineBasicMaterial({ color: '#334' });
  for (const [z, y0, y1] of [[-3.6, 3.0, 6.4], [-5.0, 3.0, 6.4]]) {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-26, y0, z), new THREE.Vector3(26, y1, z)]);
    scene.add(new THREE.Line(g, cableMat));
  }
  const steel = new THREE.MeshLambertMaterial({ color: '#8b96a3' });
  for (const x of [-11, 4]) {
    const t = (x + 24) / 48, top = 3.0 + (6.4 - 3.0) * t;
    const tower = new THREE.Group();
    const h = top + 3.6;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.5), steel);
    leg.position.y = h / 2; tower.add(leg);
    for (let k = 1; k < 6; k++) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.6), steel); br.position.y = (h * k) / 6; tower.add(br); }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 2.4), steel);
    arm.position.y = h + 0.1; tower.add(arm);
    tower.position.set(x, -3.6, -4.3); scene.add(tower);
  }

  // ---- 茶園梯田（一排排圓圓的茶樹）----
  const rows = 4, per = 44;
  const bushGeo = new THREE.SphereGeometry(0.62, 12, 8);
  const bushMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, rows * per);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const greens = ['#4f9a3a', '#5aa843', '#468c35', '#63b04a'];
  let k = 0;
  const wallMat = new THREE.MeshLambertMaterial({ color: '#a7845a' });
  for (let r = 0; r < rows; r++) {
    const z = -4.6 - r * 2.3, y = -3.4 + r * 0.5;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(60, 0.5 + r * 0.5, 2.3), wallMat);
    wall.position.set(0, y - 0.25 - r * 0.25, z); scene.add(wall);
    for (let i = 0; i < per; i++) {
      const x = -28 + i * 1.3 + (r % 2) * 0.6;
      m4.compose(new THREE.Vector3(x, y + 0.25, z), q, new THREE.Vector3(1.05, 0.62 + rand(-0.06, 0.08), 0.95));
      bushes.setMatrixAt(k, m4);
      bushes.setColorAt(k, col.set(greens[(i + r) % 4]));
      k++;
    }
  }
  scene.add(bushes);

  const slope = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshLambertMaterial({ color: '#6fa556' }));
  slope.rotation.x = -Math.PI / 2; slope.position.set(0, -2.0, -45); scene.add(slope);
  // ---- 前景：泥土步道與草地 ----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 20), new THREE.MeshLambertMaterial({ color: '#7fb85a' }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -3.42, 4); scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(120, 4.4), new THREE.MeshLambertMaterial({ color: '#d9bf8c' }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, -3.4, -0.4); scene.add(path);
  // 草叢
  const tuftMat = new THREE.MeshLambertMaterial({ color: '#4f8f3a' });
  for (let i = 0; i < 40; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(rand(0.15, 0.3), rand(0.4, 0.9), 5), tuftMat);
    t.position.set(rand(-20, 20), -3.2, Math.random() < 0.5 ? rand(2.2, 6) : rand(-3.6, -2.8)); scene.add(t);
  }

  // ---- 雲（慢慢飄）----
  const cc = document.createElement('canvas'); cc.width = 256; cc.height = 128;
  { const g = cc.getContext('2d'); g.fillStyle = '#fff';
    for (const [x, y, r] of [[70, 80, 40], [120, 60, 52], [175, 78, 40], [100, 90, 34], [150, 92, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  const cloudTex = new THREE.CanvasTexture(cc);
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: rand(0.75, 0.95), depthWrite: false, fog: false }));
    const w = rand(6, 12); s.scale.set(w, w / 2, 1);
    s.position.set(rand(-45, 45), rand(8, 15), rand(-70, -30));
    s.userData.v = rand(0.15, 0.45);
    scene.add(s); clouds.push(s);
  }

  // ---- 飄落的小葉子 ----
  const N = 60;
  const lp = new Float32Array(N * 3), lv = new Float32Array(N);
  for (let i = 0; i < N; i++) { lp[i * 3] = rand(-18, 18); lp[i * 3 + 1] = rand(-3, 9); lp[i * 3 + 2] = rand(-10, 3); lv[i] = rand(0.3, 0.8); }
  const lGeo = new THREE.BufferGeometry(); lGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lc = document.createElement('canvas'); lc.width = lc.height = 32;
  { const g = lc.getContext('2d'); g.fillStyle = '#8cc63f'; g.beginPath(); g.ellipse(16, 16, 12, 6, 0.6, 0, 7); g.fill(); }
  const leaves = new THREE.Points(lGeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(lc), size: 0.28, transparent: true, depthWrite: false }));
  scene.add(leaves);
  let burstIdx = 0;

  return {
    update(t, dt) {
      for (const c of clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 50) c.position.x = -50; }
      for (let i = 0; i < N; i++) {
        lp[i * 3 + 1] -= lv[i] * dt * 0.6;
        lp[i * 3] += Math.sin(t * 1.5 + i) * dt * 0.4;
        if (lp[i * 3 + 1] < -3.3) { lp[i * 3 + 1] = 9; lp[i * 3] = rand(-18, 18); }
      }
      lGeo.attributes.position.needsUpdate = true;
    },
    burst(pos, n = 20) {
      for (let k = 0; k < n; k++) {
        const i = burstIdx++ % N;
        lp[i * 3] = pos.x + rand(-1, 1); lp[i * 3 + 1] = pos.y + rand(0, 1.5); lp[i * 3 + 2] = pos.z + rand(-0.5, 0.5);
      }
    },
  };
}
