// 森林場景的角色（代碼 61–70）
import { circle, ellipse, ribbon, mx, my, leg, legMotion, f } from '../../core/shapes.js';

// ---------- 松鼠 ----------
const squirrel = {
  code: 61, id: 'squirrel', name: '松鼠', en: 'Squirrel',
  tip: '松鼠有一條蓬蓬的大尾巴，秋天會把堅果藏起來留到冬天吃。',
  outline: [
    leg(470, 522, 450, 566), leg(600, 652, 450, 566),                                                   // 腳
    'M440 420C330 440 262 360 280 260C300 160 400 110 470 150C520 180 500 240 450 230C410 220 380 260 400 320C410 360 440 380 460 390Z', // 尾巴
    'M420 400C420 330 480 290 560 290C640 290 680 340 680 400C680 450 640 480 580 480L470 480C440 475 420 440 420 400Z', // 身體
    'M690 244L700 180L736 236Z',                                                                        // 耳朵
    ellipse(712, 300, 80, 70),                                                                          // 頭
    circle(668, 420, 34),                                                                               // 抱著的堅果
  ],
  details: ['M310 260C330 200 380 166 430 170', 'M640 400C620 380 640 370 660 384', 'M650 398L688 398'],
  dots: [circle(740, 286, 10), circle(790, 306, 7)],
  rings: [],
  size: 1.8, depth: 0.1, radius: 75,
  behavior: { type: 'walk', speed: 1.3, hop: true },
  motion: `
    float tail = smoothstep(${mx(450)}, ${mx(300)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(450)}, ${my(420)}), sin(t * 3.0) * 0.08), tail);
  `,
};

// ---------- 兔子 ----------
const rabbit = {
  code: 62, id: 'rabbit', name: '兔子', en: 'Rabbit',
  tip: '兔子的長耳朵可以轉來轉去聽聲音，後腳很有力，一跳就好遠。',
  outline: [
    'M380 490L560 490C594 490 604 520 582 532L380 532Z',                                                // 後腳
    leg(600, 650, 450, 540),                                                                            // 前腳
    circle(300, 380, 42),                                                                               // 尾巴
    ellipse(470, 400, 172, 120),                                                                        // 身體
    ribbon([[662, 252], [642, 150], [640, 60]], 52, 40),                                                // 耳朵
    ribbon([[712, 252], [722, 150], [742, 70]], 52, 40),
    circle(690, 322, 86),                                                                               // 頭
  ],
  details: ['M650 220L642 110', 'M716 220L728 120', 'M770 336Q760 350 744 346', 'M380 440C420 470 470 480 520 470'],
  dots: [circle(720, 300, 10), circle(774, 330, 9)],
  rings: [],
  size: 1.8, depth: 0.1, radius: 80,
  behavior: { type: 'walk', speed: 1.2, hop: true },
  motion: `
    float ear = smoothstep(${my(240)}, ${my(120)}, p.y);
    p.x += sin(t * 2.5 + p.x * 3.0) * 0.02 * ear;
  `,
};

// ---------- 刺蝟 ----------
// 背上的刺：半圓形外圍一高一低的鋸齒
const spikes = (() => {
  const cx = 470, cy = 440, n = 26;
  let d = '';
  for (let i = 0; i <= n * 2; i++) {
    const a = Math.PI + (i / (n * 2)) * Math.PI, r = i % 2 ? 236 : 196;
    d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * r * 1.05) + ' ' + f(cy + Math.sin(a) * r * 0.9);
  }
  return d + 'Z';
})();
const hedgehogLegs = [
  { x0: 330, x1: 370, px: 350, py: 450, ph: 0 }, { x0: 400, x1: 440, px: 420, py: 450, ph: 3.14 },
  { x0: 540, x1: 580, px: 560, py: 450, ph: 3.14 }, { x0: 610, x1: 650, px: 630, py: 450, ph: 0 },
];
const hedgehog = {
  code: 63, id: 'hedgehog', name: '刺蝟', en: 'Hedgehog',
  tip: '刺蝟背上有好多尖刺，害怕的時候會縮成一顆刺球保護自己。',
  outline: [
    ...hedgehogLegs.map((l) => leg(l.x0, l.x1, 440, 520)),
    spikes,                                                                                             // 刺
    'M240 440C240 380 340 330 470 330C600 330 690 380 700 440C700 470 680 486 650 486L280 486C252 484 240 466 240 440Z', // 身體
    'M640 370C700 366 760 396 806 420C786 446 712 458 656 446Z',                                        // 臉
    circle(812, 420, 16),                                                                               // 鼻子
  ],
  details: ['M300 300L330 340', 'M380 250L400 300', 'M470 230L470 290', 'M560 250L540 300', 'M630 296L604 336', 'M360 400Q470 380 580 400'],
  dots: [circle(720, 404, 9)],
  rings: [],
  size: 1.6, depth: 0.12, radius: 90,
  behavior: { type: 'walk', speed: 0.5 },
  motion: legMotion(hedgehogLegs, 7, 0.3) + `
    float nose = smoothstep(${mx(760)}, ${mx(820)}, p.x);
    p.y += sin(t * 8.0) * 0.006 * nose;
  `,
};

// ---------- 梅花鹿 ----------
const deerLegs = [
  { x0: 300, x1: 342, px: 321, py: 378, ph: 0 }, { x0: 364, x1: 406, px: 385, py: 378, ph: 3.14 },
  { x0: 600, x1: 642, px: 621, py: 378, ph: 3.14 }, { x0: 664, x1: 706, px: 685, py: 378, ph: 0 },
];
const deer = {
  code: 64, id: 'deer', name: '梅花鹿', en: 'Sika Deer',
  tip: '梅花鹿身上有白色斑點，看起來像一朵朵梅花。公鹿頭上有分叉的角。',
  outline: [
    ...deerLegs.map((l) => leg(l.x0, l.x1, 360, 600)),
    'M284 250C244 234 230 268 262 290Z',                                                                // 尾巴
    'M270 300C270 230 380 200 500 200C620 200 710 220 730 290C746 350 700 390 640 396L330 396C290 390 270 350 270 300Z', // 身體
    'M646 262C676 200 696 150 726 118L800 148C780 200 762 252 724 302Z',                                // 脖子
    ribbon([[770, 104], [760, 50], [730, 12]], 16, 12), ribbon([[762, 60], [800, 30]], 12, 10),         // 角
    ribbon([[800, 108], [820, 56], [850, 22]], 16, 12), ribbon([[818, 62], [858, 60]], 12, 10),
    'M732 114C700 72 700 40 724 28C746 58 758 90 758 110Z',                                             // 耳朵
    'M720 122C760 90 822 96 852 130C882 150 920 166 930 186C934 206 910 216 880 212C840 206 790 200 760 190C730 176 712 150 720 122Z', // 頭
  ],
  details: ['M890 206Q878 214 862 210', 'M640 230C600 260 590 320 600 370'],
  dots: [circle(814, 150, 9), circle(920, 190, 7)],
  rings: [circle(360, 270, 14), circle(420, 250, 14), circle(480, 270, 14), circle(540, 248, 14), circle(600, 270, 14), circle(450, 320, 14), circle(530, 320, 14)],
  size: 2.5, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 0.9 },
  motion: legMotion(deerLegs, 5, 0.32) + `
    float head = smoothstep(${mx(680)}, ${mx(740)}, p.x) * smoothstep(${my(300)}, ${my(220)}, p.y);
    p.y += sin(t * 5.0) * 0.012 * head;
  `,
};

// ---------- 貓頭鷹 ----------
const owl = {
  code: 65, id: 'owl', name: '貓頭鷹', en: 'Owl',
  tip: '貓頭鷹的大眼睛在晚上也看得很清楚，頭可以轉到背後去喔！',
  outline: [
    'M356 300C280 330 236 420 270 510C320 490 360 430 376 360Z',                                        // 左翅膀
    'M644 300C720 330 764 420 730 510C680 490 640 430 624 360Z',                                        // 右翅膀
    'M380 130L360 40L450 100Z', 'M620 130L640 40L550 100Z',                                             // 耳羽
    ellipse(500, 380, 150, 186),                                                                        // 身體
    ellipse(500, 210, 156, 120),                                                                        // 頭
    ellipse(460, 572, 30, 16), ellipse(540, 572, 30, 16),                                               // 爪子
  ],
  details: ['M486 250L514 250L500 280Z', 'M440 380Q470 400 500 380Q530 400 560 380', 'M440 440Q470 460 500 440Q530 460 560 440', 'M440 500Q470 520 500 500Q530 520 560 500'],
  dots: [circle(444, 204, 18), circle(556, 204, 18)],
  rings: [circle(444, 204, 44), circle(556, 204, 44)],
  size: 2.0, depth: 0.1, radius: 85, faceCamera: true,
  behavior: { type: 'swim', speed: 1.3, yRange: [0.5, 5], turn: 0.7 },
  motion: `
    // 兩邊翅膀上下拍
    float lw = smoothstep(${mx(380)}, ${mx(340)}, p.x);
    float rw = smoothstep(${mx(620)}, ${mx(660)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(370)}, ${my(330)}), sin(t * 6.0) * 0.5), lw);
    p = mix(p, rotZ(p, vec2(${mx(630)}, ${my(330)}), -sin(t * 6.0) * 0.5), rw);
  `,
};

export default [squirrel, rabbit, hedgehog, deer, owl];
