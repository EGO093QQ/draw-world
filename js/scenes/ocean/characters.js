// 海洋場景的五種角色。
// 每個角色＝一組輪廓（印在著色紙上、也決定 3D 形狀）＋細節線＋動作程式＋行為參數。
// 新增角色：複製一個區塊、給新的 code（全系統不可重複，1~255）、畫輪廓即可。
import { circle, ellipse, ribbon, curl, polyline, mx, my } from '../../core/shapes.js';

// ---------- 小丑魚 ----------
const clownfish = {
  code: 1, id: 'clownfish', name: '小丑魚', en: 'Clownfish',
  tip: '橘色身體配白色條紋，條紋邊可以畫黑色喔！',
  outline: [
    // 身體（頭朝右）
    'M860 318C860 210 720 150 520 152C350 154 240 225 195 305C245 390 360 462 520 462C720 462 860 420 860 318Z',
    // 尾鰭
    'M215 305C165 240 120 180 62 162C92 240 92 372 62 452C125 432 172 372 215 322Z',
    // 背鰭
    'M300 205C318 120 400 78 480 112C520 70 610 82 668 168L600 172L400 182Z',
    // 臀鰭
    'M360 430C372 505 448 540 520 506C548 488 566 468 572 448Z',
    // 腹鰭
    'M610 445C598 520 640 560 680 535C690 505 680 470 668 448Z',
  ],
  details: [
    'M712 166C664 252 664 372 718 452', 'M660 158C610 252 610 372 664 458',  // 頭後條紋
    'M498 154C536 250 536 370 494 462', 'M438 158C476 252 476 368 432 460',  // 中間條紋
    'M262 246C290 286 290 340 262 382',                                     // 尾巴條紋
    'M690 330C660 360 640 400 640 420',                                     // 胸鰭
    'M852 330Q832 344 812 334',                                             // 嘴
  ],
  dots: [circle(770, 278, 13)],
  rings: [circle(770, 278, 28)],
  size: 1.7, depth: 0.065, radius: 70,
  behavior: { type: 'swim', speed: 1.4, yRange: [-2.5, 3.0], turn: 1.6 },
  motion: `
    float w = smoothstep(0.12, -0.46, p.x);
    p.z += sin(p.x * 11.0 - t * 10.0) * 0.06 * w;
  `,
};

// ---------- 鯊魚 ----------
const sharkTail = 'M205 300C160 255 98 160 40 82C88 200 112 280 120 318C102 372 82 420 58 478C122 428 172 372 212 335Z';
const shark = {
  code: 2, id: 'shark', name: '鯊魚', en: 'Shark',
  tip: '背是灰藍色、肚子是白色，也可以畫成彩色鯊魚！',
  outline: [
    'M965 322C925 262 790 226 620 222C450 218 300 248 175 304C300 372 460 400 640 396C800 392 920 372 965 322Z',
    sharkTail,
    'M470 236C510 175 548 120 572 82C592 150 612 200 650 232Z',          // 背鰭
    'M640 382C600 445 548 505 488 548C578 528 664 474 724 388Z',          // 胸鰭
    'M272 282L298 238L330 276Z',                                          // 第二背鰭
    'M300 352L322 392L352 360Z',                                          // 臀鰭
  ],
  details: [
    'M955 336C820 352 520 362 250 318',          // 肚子分界
    'M760 280C770 300 770 330 760 350', 'M738 284C748 304 748 332 738 352', 'M716 288C726 308 726 334 716 354', // 鰓
    'M915 352Q880 368 846 356',                  // 嘴
  ],
  dots: [circle(865, 296, 10)],
  rings: [circle(865, 296, 19)],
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
  outline: [
    'M240 335C262 170 440 98 560 104C690 110 780 200 790 335C700 390 330 390 240 335Z', // 殼
    'M772 300C808 256 884 244 926 284C956 314 934 356 884 358C840 362 800 350 772 342Z', // 頭
    'M690 350C726 420 690 520 560 598C602 520 604 440 598 368Z',                        // 前鰭
    'M332 352C300 404 240 432 172 444C214 402 254 372 290 342Z',                        // 後鰭
    'M250 322L190 338L252 352Z',                                                         // 尾巴
  ],
  details: [
    'M262 300C380 268 640 266 770 300',
    'M390 132C372 200 372 260 380 285', 'M520 106C512 180 512 240 516 274', 'M650 124C664 190 668 246 660 280',
    'M300 230C340 220 380 222 392 230', 'M640 230C680 222 720 226 752 240',
    'M300 340C380 360 640 362 760 340',
    'M660 420C640 450 620 480 600 520', 'M630 400C610 430 590 460 580 480',
    'M900 330Q884 340 870 334',
  ],
  dots: [circle(880, 290, 9)],
  rings: [circle(880, 290, 17)],
  size: 3.0, depth: 0.075, radius: 85,
  behavior: { type: 'swim', speed: 0.8, yRange: [-1.5, 2.5], turn: 0.6 },
  motion: `
    // 前鰭上下划水
    float a1 = sin(t * 2.2) * 0.45;
    float w1 = smoothstep(${my(352)}, ${my(392)}, p.y) * smoothstep(${mx(545)}, ${mx(585)}, p.x) * smoothstep(${mx(760)}, ${mx(720)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(655)}, ${my(358)}), a1), w1);
    // 後鰭
    float a2 = sin(t * 2.2 + 1.2) * 0.35;
    float w2 = smoothstep(${my(340)}, ${my(372)}, p.y) * smoothstep(${mx(345)}, ${mx(320)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(312)}, ${my(345)}), a2), w2);
    // 頭輕輕點
    float w3 = smoothstep(${mx(770)}, ${mx(820)}, p.x);
    p.y += sin(t * 1.1) * 0.012 * w3;
  `,
};

// ---------- 章魚 ----------
const octoArms = [];
const octoSuckers = [];
for (let i = 0; i < 6; i++) {
  const k = i - 2.5;
  const bx = 500 + k * 58;
  const dir = Math.PI / 2 - k * 0.5;
  const bend = (k < 0 ? 1 : -1) * 2.6;
  const pts = curl(bx, 352, dir, 300 - Math.abs(k) * 10, bend, 44);
  octoArms.push(ribbon(pts, 66, 16));
  for (let s = 8; s < 40; s += 7) octoSuckers.push(circle(pts[s][0], pts[s][1], 9 - s * 0.12));
}
const octopus = {
  code: 4, id: 'octopus', name: '章魚', en: 'Octopus',
  tip: '每一隻腳都能畫不同的花紋！',
  outline: [
    'M500 52C650 52 728 160 712 270C704 330 660 362 640 378L360 378C340 362 296 330 288 270C272 160 350 52 500 52Z',
    ...octoArms,
  ],
  details: [...octoSuckers, 'M460 330Q500 352 540 330'],
  dots: [circle(432, 262, 15), circle(568, 262, 15)],
  rings: [ellipse(432, 256, 34, 40), ellipse(568, 256, 34, 40)],
  size: 2.3, depth: 0.085, radius: 75, faceCamera: true,
  behavior: { type: 'crawl', speed: 0.6, yRange: [-3.3, -1.0], turn: 1 },
  motion: `
    float d = max(0.0, ${my(360)} - p.y);
    p.x += sin(d * 13.0 - t * 3.2 + p.x * 9.0) * 0.18 * d;
    p.z += cos(d * 9.0 - t * 2.6 + p.x * 7.0) * 0.12 * d;
    float hw = smoothstep(${my(380)}, ${my(300)}, p.y);
    p.xy *= 1.0 + sin(t * 1.6) * 0.03 * hw;
  `,
};

// ---------- 水母 ----------
const jellyParts = [];
for (let i = 0; i < 3; i++) {
  const bx = 430 + i * 70;
  const pts = [];
  for (let s = 0; s <= 40; s++) {
    const u = s / 40;
    pts.push([bx + Math.sin(u * Math.PI * 3 + i * 1.7) * 26 * (0.4 + u), 290 + u * 300]);
  }
  jellyParts.push(ribbon(pts, 46, 16));
}
for (let i = 0; i < 6; i++) {
  const bx = 285 + i * 86 + (i > 2 ? 0 : 0);
  if (bx > 410 && bx < 590) continue;
  const pts = [];
  for (let s = 0; s <= 40; s++) {
    const u = s / 40;
    pts.push([bx + Math.sin(u * Math.PI * 2.4 + i) * 18 * u, 296 + u * 270]);
  }
  jellyParts.push(ribbon(pts, 14, 8));
}
const jellyfish = {
  code: 5, id: 'jellyfish', name: '水母', en: 'Jellyfish',
  tip: '試試看漸層色，水母在海裡會發光喔！',
  outline: [
    'M250 300C250 120 380 46 500 46C620 46 750 120 750 300C708 324 664 292 625 318C588 292 540 324 500 302C460 324 412 292 375 318C336 292 292 324 250 300Z',
    ...jellyParts,
  ],
  details: ['M310 220C380 150 620 150 690 220', 'M380 120C420 96 470 90 500 90'],
  dots: [],
  rings: [circle(430, 220, 14), circle(570, 220, 14), circle(500, 180, 14)],
  size: 2.2, depth: 0.07, radius: 80, faceCamera: true, glow: true,
  behavior: { type: 'drift', speed: 0.45, yRange: [-1.5, 3.4], turn: 1 },
  motion: `
    float pulse = sin(t * 2.4);
    float bell = smoothstep(${my(330)}, ${my(200)}, p.y);
    p.x *= 1.0 + pulse * 0.09 * bell;
    p.y += pulse * -0.015 * bell;
    float d = max(0.0, ${my(300)} - p.y);
    p.x += sin(d * 12.0 - t * 2.4 + p.x * 6.0) * 0.12 * d;
    p.z += cos(d * 8.0 - t * 2.0) * 0.08 * d;
  `,
};

export default [clownfish, shark, turtle, octopus, jellyfish];
