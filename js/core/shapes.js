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

// 一隻腳（上方平、下方圓頭）
export function leg(x0, x1, top, bottom) {
  const r = (x1 - x0) / 2;
  return `M${x0} ${top}L${x1} ${top}L${x1} ${bottom - r}A${r} ${r} 0 0 1 ${x0} ${bottom - r}Z`;
}

// 四隻腳輪流擺動的動作程式。legs: [{x0,x1,px,py,ph}]（角色畫布座標）
export function legMotion(legs, speed = 4, amp = 0.35) {
  return legs.map((l) => `
    {
      float w = smoothstep(${my(l.py - 10)}, ${my(l.py + 25)}, p.y) * smoothstep(${mx(l.x0 - 12)}, ${mx(l.x0 + 6)}, p.x) * smoothstep(${mx(l.x1 + 12)}, ${mx(l.x1 - 6)}, p.x);
      p = mix(p, rotZ(p, vec2(${mx(l.px)}, ${my(l.py)}), sin(t * ${speed.toFixed(1)} + ${l.ph.toFixed(2)}) * ${amp}), w);
    }`).join('');
}

// 翅膀上下拍：x0–x1、y 比 rootY 高的部分繞 (px, rootY) 旋轉
export function wingMotion(x0, x1, rootY, px, speed = 9, amp = 0.7, bias = -0.2) {
  return `
    {
      float wing = smoothstep(${my(rootY)}, ${my(rootY - 40)}, p.y) * smoothstep(${mx(x0 - 20)}, ${mx(x0 + 20)}, p.x) * smoothstep(${mx(x1 + 20)}, ${mx(x1 - 20)}, p.x);
      p = mix(p, rotZ(p, vec2(${mx(px)}, ${my(rootY)}), sin(t * ${speed.toFixed(1)}) * ${amp} + ${bias}), wing);
      p.z += sin(t * ${speed.toFixed(1)}) * 0.05 * wing;
    }`;
}

// 斜斜舉起的一隻翅膀上下拍（給描出來的線稿用）：
//   a→b 是翅膀根部的斜線（畫布座標，a 在左下、b 在右上），線的左上方算翅膀；
//   再用 xMin / xMax / yMax 把尾巴、頭切掉。翅膀繞 pivot 轉，bias 往下拍多一點。
export function wingFlap({ a, b, pivot, xMin = -1000, xMax = 2000, yMax = 2000, speed = 9, amp = 0.3, bias = 0.15 }) {
  return `
    {
      vec2 wa = vec2(${mx(a[0])}, ${my(a[1])});
      vec2 wd = normalize(vec2(${mx(b[0])}, ${my(b[1])}) - wa);
      float wing = smoothstep(-0.015, 0.025, dot(p.xy - wa, vec2(-wd.y, wd.x)))
        * smoothstep(${mx(xMax + 20)}, ${mx(xMax - 20)}, p.x) * smoothstep(${mx(xMin - 20)}, ${mx(xMin + 20)}, p.x)
        * smoothstep(${my(yMax + 15)}, ${my(yMax - 15)}, p.y);
      float fl = sin(t * ${speed.toFixed(1)});
      p = mix(p, rotZ(p, vec2(${mx(pivot[0])}, ${my(pivot[1])}), fl * ${amp} + ${bias}), wing);
      p.z += fl * 0.04 * wing;
    }`;
}
