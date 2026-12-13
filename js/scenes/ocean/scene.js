// 海洋場景的背景：漸層海水、光束、沙地與水波光紋、海草、岩石、泡泡。
import * as THREE from '../../lib/three.module.min.js';

const rand = (a, b) => a + Math.random() * (b - a);

function gradientTexture(stops, w = 4, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEnvironment(scene) {
  const FOG = new THREE.Color('#0f6593');
  scene.background = gradientTexture([[0, '#63d2f2'], [0.3, '#2799c9'], [0.56, '#0f6593'], [1, '#0f6593']]);
  scene.fog = new THREE.Fog(FOG, 16, 46);

  scene.add(new THREE.HemisphereLight('#e6fbff', '#3a6a80', 2.6));
  const sun = new THREE.DirectionalLight('#fff6dc', 1.6);
  sun.position.set(3, 10, 6); scene.add(sun);

  // ---- 沙地＋水波光紋 ----
  const floorMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, fogColor: { value: FOG } },
    vertexShader: `varying vec2 vP; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 fogColor; varying vec2 vP; varying float vD;
      float c(vec2 p, float t){ vec2 i = p; float s = 0.; for(int n=0;n<3;n++){ float tt = t*(1.-(3.5/float(n+1))); i = p + vec2(cos(tt-i.x)+sin(tt+i.y), sin(tt-i.y)+cos(tt+i.x)); s += 1./length(vec2(p.x/(sin(i.x+tt)/.005), p.y/(cos(i.y+tt)/.005))); } s/=3.; s = 1.17-pow(s,1.4); return pow(abs(s),8.); }
      void main(){
        vec3 sand = mix(vec3(.93,.84,.62), vec3(.80,.70,.50), smoothstep(-.4,.6,sin(vP.x*1.3)*sin(vP.y*1.7)));
        float k = c(vP*0.55, uTime*0.35);
        vec3 col = sand * (0.5 + 0.7*clamp(k,0.,1.));
        col = mix(col, vec3(.25,.55,.7), 0.35);
        float f = smoothstep(14., 46., vD);
        gl_FragColor = vec4(mix(col, fogColor, f), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(220, 120), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -4.4, -40);
  scene.add(floor);

  // ---- 光束 ----
  const rayTex = gradientTexture([[0, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']], 4, 128);
  const rays = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rand(1.2, 3), 22), new THREE.MeshBasicMaterial({
      map: rayTex, transparent: true, opacity: rand(0.12, 0.25), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide,
    }));
    m.position.set(rand(-14, 14), 3, rand(-14, -6));
    m.rotation.z = rand(-0.35, -0.15);
    m.userData.base = m.material.opacity; m.userData.ph = rand(0, 6);
    scene.add(m); rays.push(m);
  }

  // ---- 海草 ----
  const weedMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, fogColor: { value: FOG } },
    side: THREE.DoubleSide,
    vertexShader: `uniform float uTime; attribute vec3 color; varying vec3 vC; varying float vH; varying float vD;
      void main(){ vec3 p = position; float h = uv.y; vec4 w0 = modelMatrix * vec4(0.,0.,0.,1.);
        p.x += sin(uTime*1.3 + h*3.0 + w0.x) * 0.45 * h * h; p.z += cos(uTime + h*2.0 + w0.z)*0.2*h;
        vC = color; vH = h; vec4 mv = viewMatrix * modelMatrix * vec4(p,1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 fogColor; varying vec3 vC; varying float vH; varying float vD;
      void main(){ vec3 col = vC * (0.55 + 0.6*vH); gl_FragColor = vec4(mix(col, fogColor, smoothstep(16.,46.,vD)),1.);
      #include <colorspace_fragment>
      }`,
  });
  const weedColors = ['#2f9e5b', '#1f7a4c', '#6cbf3f', '#3aa18a'];
  for (let i = 0; i < 26; i++) {
    const h = rand(2.5, 6.5), w = rand(0.25, 0.5);
    const g = new THREE.PlaneGeometry(w, h, 1, 12);
    g.translate(0, h / 2, 0);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / h; pos.setX(k, pos.getX(k) * (1 - y * 0.85)); }
    const col = new THREE.Color(weedColors[i % 4]);
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.count).fill(0).flatMap(() => [col.r, col.g, col.b]), 3));
    const m = new THREE.Mesh(g, weedMat);
    const side = Math.random() < 0.5 ? -1 : 1;
    m.position.set(i < 8 ? rand(-16, 16) : side * rand(8, 16), -4.4, i < 8 ? rand(-15, -9) : rand(-9, 0));
    m.rotation.y = rand(0, Math.PI);
    scene.add(m);
  }

  // ---- 岩石 ----
  const rockMat = new THREE.MeshLambertMaterial({ color: '#56708a', flatShading: true });
  for (let i = 0; i < 9; i++) {
    const r = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.6, 1.8), 0), rockMat);
    r.scale.y = rand(0.4, 0.8);
    r.position.set(rand(-16, 16), -4.3, rand(-14, -2));
    r.rotation.y = rand(0, 3);
    scene.add(r);
  }

  // ---- 泡泡與海中微粒 ----
  const N = 260;
  const bp = new Float32Array(N * 3), bv = new Float32Array(N), bl = new Float32Array(N);
  for (let i = 0; i < N; i++) { bp[i * 3] = rand(-16, 16); bp[i * 3 + 1] = rand(-4.5, 6); bp[i * 3 + 2] = rand(-12, 2); bv[i] = rand(0.3, 1.2); }
  const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  { const g = dot.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(22, 22, 6, 0, 7); g.fill(); }
  const bubbles = new THREE.Points(bGeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.22, transparent: true, depthWrite: false, opacity: 0.8 }));
  scene.add(bubbles);
  let burstIdx = 0;

  return {
    update(t, dt) {
      floorMat.uniforms.uTime.value = t; weedMat.uniforms.uTime.value = t;
      rays.forEach((r) => (r.material.opacity = r.userData.base * (0.6 + 0.4 * Math.sin(t * 0.5 + r.userData.ph))));
      for (let i = 0; i < N; i++) {
        let y = bp[i * 3 + 1] + bv[i] * dt * (bl[i] > 0 ? 2.5 : 1);
        bp[i * 3] += Math.sin(t * 2 + i) * dt * 0.15;
        if (bl[i] > 0) bl[i] -= dt;
        if (y > 7) { y = -4.4; bp[i * 3] = rand(-16, 16); bp[i * 3 + 2] = rand(-12, 2); }
        bp[i * 3 + 1] = y;
      }
      bGeo.attributes.position.needsUpdate = true;
    },
    // 新角色出現時冒一陣泡泡
    burst(pos, n = 30) {
      for (let k = 0; k < n; k++) {
        const i = burstIdx++ % N;
        bp[i * 3] = pos.x + rand(-0.8, 0.8); bp[i * 3 + 1] = pos.y + rand(-0.6, 0.4); bp[i * 3 + 2] = pos.z + rand(-0.5, 0.5);
        bl[i] = 2;
      }
    },
  };
}
