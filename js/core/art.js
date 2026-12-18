// 把角色定義畫出來：著色紙用的 SVG、遮罩、示範用自動上色圖。
import { ART } from './sheet.js';

const OUT = 14;    // 外框線寬（只露出外側一半）
const DET = 5;     // 細節線寬

// 著色紙上的角色 SVG 內容（座標 = 角色畫布 1000×625）
export function characterSVG(ch) {
  const o = ch.outline;
  let s = '';
  s += o.map((d) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${OUT}" stroke-linejoin="round"/>`).join('');
  s += o.map((d) => `<path d="${d}" fill="#fff"/>`).join('');
  const det = [...(ch.details || []), ...(ch.rings || [])];
  s += det.map((d) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${DET}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  s += (ch.dots || []).map((d) => `<path d="${d}" fill="#000"/>`).join('');
  // 從線稿圖描出來的黑線（整塊填黑，中間的洞用 evenodd 挖空）
  s += (ch.ink || []).map((d) => `<path d="${d}" fill="#000" fill-rule="evenodd"/>`).join('');
  return s;
}

// 遮罩：角色範圍（含外框線）＝ 白色，其餘透明黑。w×h 畫布。
export function maskCanvas(ch, w, h, extra = 0) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.scale(w / ART.w, h / ART.h);
  g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  g.lineWidth = OUT + extra; g.lineJoin = 'round';
  for (const d of ch.outline) { const p = new Path2D(d); g.fill(p); g.stroke(p); }
  return c;
}

// 示範用：自動上色（隨機顏色）的角色圖，大小 w×h
export function demoTexture(ch, w, h, seed = Math.random()) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.scale(w / ART.w, h / ART.h);
  let r = seed * 9973;
  const rnd = () => ((r = (r * 16807 + 11) % 2147483647) / 2147483647);
  const hue0 = rnd() * 360;
  const col = (i) => `hsl(${(hue0 + i * (60 + rnd() * 90)) % 360} ${65 + rnd() * 30}% ${50 + rnd() * 15}%)`;
  g.lineJoin = 'round';
  g.lineWidth = OUT; g.strokeStyle = '#111';
  ch.outline.forEach((d) => g.stroke(new Path2D(d)));
  ch.outline.forEach((d, i) => { g.fillStyle = col(i); g.fill(new Path2D(d)); });
  // 幾道彩色條紋
  g.save();
  const clip = new Path2D(); ch.outline.forEach((d) => clip.addPath(new Path2D(d)));
  g.clip(clip);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = col(i + 3); g.globalAlpha = 0.85;
    const x = 120 + rnd() * 760;
    g.beginPath(); g.ellipse(x, 312, 24 + rnd() * 30, 320, (rnd() - 0.5) * 0.5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.globalAlpha = 1;
  g.lineWidth = DET; g.strokeStyle = '#111'; g.lineCap = 'round';
  [...(ch.details || []), ...(ch.rings || [])].forEach((d) => g.stroke(new Path2D(d)));
  g.fillStyle = '#111';
  (ch.dots || []).forEach((d) => g.fill(new Path2D(d)));
  (ch.ink || []).forEach((d) => g.fill(new Path2D(d), 'evenodd'));
  return c;
}
