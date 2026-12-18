// 海洋場景的六種角色（代碼 1–6）。線稿是 EGO 提供的圖，描成路徑放在 lineart.js。
// 新增角色：複製一個區塊、給新的 code（全系統不可重複，1~255）、在 lineart.js 加線稿。
import { mx, my } from '../../core/shapes.js';
import LINE from './lineart.js';

// 某個範圍繞著支點轉（w = 權重運算式）
const turn = (w, px, py, ang) => `{ float w = ${w}; p = mix(p, rotZ(p, vec2(${mx(px)}, ${my(py)}), ${ang}), w); }`;
const art = (id) => ({ outline: LINE[id].outline, ink: LINE[id].ink, details: [], dots: [], rings: [] });

// ---------- 小丑魚 ----------
const clownfish = {
  code: 1, id: 'clownfish', name: '小丑魚', en: 'Clownfish',
  tip: '橘色身體配白色條紋，條紋邊可以畫黑色喔！',
  ...art('clownfish'),
  size: 1.7, depth: 0.065, radius: 70,
  behavior: { type: 'swim', speed: 1.4, yRange: [-2.5, 3.0], turn: 1.6 },
  motion: `
    float w = smoothstep(0.12, -0.46, p.x);
    p.z += sin(p.x * 11.0 - t * 10.0) * 0.06 * w;
  `,
};

// ---------- 鯊魚 ----------
const shark = {
  code: 2, id: 'shark', name: '鯊魚', en: 'Shark',
  tip: '背是灰藍色、肚子是白色，也可以畫成彩色鯊魚！',
  ...art('shark'),
  size: 4.6, depth: 0.045, radius: 60,
  behavior: { type: 'swim', speed: 1.7, yRange: [-1.0, 2.6], turn: 0.7 },
  motion: `
    float w = smoothstep(0.25, -0.48, p.x);
    p.z += sin(p.x * 6.0 - t * 4.5) * 0.07 * w * w;
  `,
};

// ---------- 海龜 ----------
const turtle = {
  code: 3, id: 'turtle', name: '海龜', en: 'Sea turtle',
  tip: '龜殼的每一格都可以塗不同的顏色。',
  ...art('turtle'),
  size: 3.0, depth: 0.075, radius: 85,
  behavior: { type: 'swim', speed: 0.8, yRange: [-1.5, 2.5], turn: 0.6 },
  motion: `
    // 前鰭上下划水
    ${turn(`smoothstep(${my(305)}, ${my(345)}, p.y) * smoothstep(${mx(560)}, ${mx(600)}, p.x) * smoothstep(${mx(790)}, ${mx(760)}, p.x)`, 690, 315, 'sin(t * 2.2) * 0.45')}
    // 後鰭
    ${turn(`smoothstep(${my(290)}, ${my(320)}, p.y) * smoothstep(${mx(270)}, ${mx(230)}, p.x)`, 245, 315, 'sin(t * 2.2 + 1.2) * 0.35')}
    // 頭輕輕點
    float w3 = smoothstep(${mx(750)}, ${mx(800)}, p.x) * smoothstep(${my(300)}, ${my(270)}, p.y);
    p.y += sin(t * 1.1) * 0.012 * w3;
  `,
};

// ---------- 章魚 ----------
const octopus = {
  code: 4, id: 'octopus', name: '章魚', en: 'Octopus',
  tip: '每一隻腳都能畫不同的花紋！',
  ...art('octopus'),
  size: 2.3, depth: 0.085, radius: 75, faceCamera: true,
  behavior: { type: 'crawl', speed: 0.6, yRange: [-3.3, -1.0], turn: 1 },
  motion: `
    float d = max(0.0, ${my(290)} - p.y);
    p.x += sin(d * 13.0 - t * 3.2 + p.x * 9.0) * 0.15 * d;
    p.z += cos(d * 9.0 - t * 2.6 + p.x * 7.0) * 0.12 * d;
    float hw = smoothstep(${my(300)}, ${my(220)}, p.y);
    p.xy *= 1.0 + sin(t * 1.6) * 0.03 * hw;
  `,
};

// ---------- 水母 ----------
const jellyfish = {
  code: 5, id: 'jellyfish', name: '水母', en: 'Jellyfish',
  tip: '試試看漸層色，水母在海裡會發光喔！',
  ...art('jellyfish'),
  size: 2.2, depth: 0.07, radius: 80, faceCamera: true, glow: true,
  behavior: { type: 'drift', speed: 0.45, yRange: [-1.5, 3.4], turn: 1 },
  motion: `
    float pulse = sin(t * 2.4);
    float bell = smoothstep(${my(295)}, ${my(200)}, p.y);
    p.x *= 1.0 + pulse * 0.09 * bell;
    p.y += pulse * -0.015 * bell;
    float d = max(0.0, ${my(285)} - p.y);
    p.x += sin(d * 12.0 - t * 2.4 + p.x * 6.0) * 0.12 * d;
    p.z += cos(d * 8.0 - t * 2.0) * 0.08 * d;
  `,
};

// ---------- 螃蟹：在海底橫著走，走一段停一下，鉗子一開一合 ----------
const crabLegs = (side) => {
  // side = -1 左邊、1 右邊；四隻腳輪流抬起放下
  const out = [];
  const xs = side < 0 ? [mx(330), mx(290)] : [mx(670), mx(710)];
  const rows = [[345, 330, 375], [410, 385, 435], [455, 435, 490], [500, 470, 540]];
  rows.forEach(([py, y0, y1], i) => {
    const px = side < 0 ? 330 : 670;
    out.push(turn(`smoothstep(${xs[0]}, ${xs[1]}, p.x) * smoothstep(${my(y0 - 25)}, ${my(y0)}, p.y) * smoothstep(${my(y1 + 25)}, ${my(y1)}, p.y)`,
      px, py, `sin(t * 6.0 + ${(i * 1.6 + (side > 0 ? 0.8 : 0)).toFixed(1)}) * ${side < 0 ? '-' : ''}0.12`));
  });
  return out.join('\n    ');
};
const crab = {
  code: 6, id: 'crab', name: '螃蟹', en: 'Crab',
  tip: '螃蟹有十隻腳，前面兩隻是大鉗子，走路橫著走！',
  ...art('crab'),
  size: 2.2, depth: 0.08, radius: 70, faceCamera: true,
  behavior: { type: 'scuttle', speed: 1.3, floor: -3.4 },
  motion: `
    // 鉗子一開一合、往上揮
    ${turn(`smoothstep(${my(215)}, ${my(185)}, p.y) * smoothstep(${mx(380)}, ${mx(340)}, p.x)`, 230, 215, 'sin(t * 3.0) * 0.14')}
    ${turn(`smoothstep(${my(215)}, ${my(185)}, p.y) * smoothstep(${mx(620)}, ${mx(660)}, p.x)`, 770, 215, '-sin(t * 3.0) * 0.14')}
    // 左右各四隻腳輪流踏步
    ${crabLegs(-1)}
    ${crabLegs(1)}
    // 眼睛跟著晃一晃
    float ew = smoothstep(${my(215)}, ${my(195)}, p.y) * smoothstep(${mx(370)}, ${mx(390)}, p.x) * smoothstep(${mx(630)}, ${mx(610)}, p.x);
    p.y += sin(t * 5.0) * 0.008 * ew;
  `,
};

export default [clownfish, shark, turtle, octopus, jellyfish, crab];
