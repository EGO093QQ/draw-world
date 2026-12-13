// 產生角色輪廓用的小工具（座標都在 1000 × 625 的角色畫布上）

export const f = (n) => Math.round(n * 10) / 10;

export function circle(cx, cy, r) {
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
}

export function ellipse(cx, cy, rx, ry) {
  return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
}

// 沿著中心線畫一條由粗變細的帶子（觸手、腕足）。pts: [[x,y],...]，w0→w1 寬度
export function ribbon(pts, w0, w1, roundTip = true) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  let d = `M${f(L[0][0])} ${f(L[0][1])}`;
  for (let i = 1; i < n; i++) d += `L${f(L[i][0])} ${f(L[i][1])}`;
  if (roundTip) {
    const r = w1 / 2;
    d += `A${f(r)} ${f(r)} 0 0 0 ${f(R[n - 1][0])} ${f(R[n - 1][1])}`;
  }
  for (let i = n - 1; i >= 0; i--) d += `L${f(R[i][0])} ${f(R[i][1])}`;
  return d + 'Z';
}

// 由「起點、起始方向、長度、彎曲」積分出一條曲線（用在捲曲的觸手）
export function curl(x, y, angle, length, bend, steps = 40, wiggle = 0, wfreq = 3) {
  const pts = [[x, y]];
  const ds = length / steps;
  for (let i = 1; i <= steps; i++) {
    const s = i / steps;
    const a = angle + bend * s * s + wiggle * Math.sin(s * Math.PI * wfreq);
    x += Math.cos(a) * ds; y += Math.sin(a) * ds;
    pts.push([x, y]);
  }
  return pts;
}

export function polyline(pts) {
  return pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1])).join('');
}

// 角色畫布座標 → 模型座標（寬 = 1，原點在中心，y 向上），給動作程式用
export const mx = (sx) => ((sx - 500) / 1000).toFixed(4);
export const my = (sy) => ((312.5 - sy) / 1000).toFixed(4);
