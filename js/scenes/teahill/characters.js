// 木柵茶山場景的角色（代碼 21–30）
import { circle, ellipse, ribbon, mx, my, leg, legMotion } from '../../core/shapes.js';

// ---------- 山羌 ----------
const muntjacLegs = [
  { x0: 300, x1: 342, px: 321, py: 378, ph: 0 }, { x0: 364, x1: 406, px: 385, py: 378, ph: 3.14 },
  { x0: 600, x1: 642, px: 621, py: 378, ph: 3.14 }, { x0: 664, x1: 706, px: 685, py: 378, ph: 0 },
];
const muntjac = {
  code: 21, id: 'muntjac', name: '山羌', en: 'Formosan Muntjac',
  tip: '山羌是台灣最小的鹿，叫聲像狗叫。公山羌有短短的角。',
  outline: [
    ...muntjacLegs.map((l) => leg(l.x0, l.x1, 360, 592)),
    'M270 300C270 230 380 200 500 200C620 200 710 220 730 290C746 350 700 390 640 396L330 396C290 390 270 350 270 300Z', // 身體
    'M284 250C244 234 230 268 262 290Z',                                                                              // 尾巴
    'M646 262C676 200 696 150 726 118L800 148C780 200 762 252 724 302Z',                                              // 脖子
    'M720 122C760 90 822 96 852 130C882 150 920 166 930 186C934 206 910 216 880 212C840 206 790 200 760 190C730 176 712 150 720 122Z', // 頭
    'M732 114C700 72 700 40 724 28C746 58 758 90 758 110Z',                                                           // 耳朵
    ribbon([[790, 108], [794, 62], [786, 24]], 16, 12),                                                               // 角
    ribbon([[793, 74], [818, 58]], 12, 10),
  ],
  details: ['M766 124L806 164', 'M890 206Q878 214 862 210', 'M640 230C600 260 590 320 600 370'],
  dots: [circle(814, 150, 9), circle(920, 190, 7)],
  rings: [],
  size: 2.4, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 0.9 },
  motion: legMotion(muntjacLegs, 5, 0.32) + `
    float head = smoothstep(${mx(680)}, ${mx(740)}, p.x) * smoothstep(${my(300)}, ${my(220)}, p.y);
    p.y += sin(t * 5.0) * 0.012 * head;
  `,
};

// ---------- 穿山甲 ----------
const pangolinLegs = [
  { x0: 384, x1: 444, px: 414, py: 440, ph: 0 }, { x0: 464, x1: 524, px: 494, py: 440, ph: 3.14 },
  { x0: 600, x1: 660, px: 630, py: 440, ph: 3.14 }, { x0: 680, x1: 740, px: 710, py: 440, ph: 0 },
];
const scales = [];
for (const [y, x0, x1] of [[270, 400, 680], [320, 340, 720], [370, 320, 740], [420, 330, 740]])
  for (let x = x0; x < x1; x += 60) scales.push(`M${x} ${y}q30 34 60 0`);
const pangolin = {
  code: 22, id: 'pangolin', name: '穿山甲', en: 'Formosan Pangolin',
  tip: '穿山甲全身有像瓦片一樣的鱗片，遇到危險會捲成一顆球。',
  outline: [
    ...pangolinLegs.map((l) => leg(l.x0, l.x1, 430, 560)),
    'M340 330C268 340 176 380 116 448C104 468 112 490 134 486C204 442 284 412 356 404Z',                           // 尾巴
    'M300 380C300 280 400 220 530 220C660 220 740 280 760 360C770 420 730 460 660 466L370 466C320 456 300 420 300 380Z', // 身體
    'M736 318C780 298 830 308 870 338C900 358 930 378 946 396C930 410 880 410 840 404C790 396 750 380 736 350Z',  // 頭
  ],
  details: [...scales, 'M200 420q20 30 40 0', 'M260 390q20 30 40 0', 'M150 452q16 24 32 0'],
  dots: [circle(842, 344, 8)],
  rings: [],
  size: 2.4, depth: 0.1, radius: 85,
  behavior: { type: 'walk', speed: 0.5 },
  motion: legMotion(pangolinLegs, 4, 0.28) + `
    float tail = smoothstep(${mx(340)}, ${mx(140)}, p.x);
    p.y += sin(t * 2.0) * 0.02 * tail;
  `,
};

// ---------- 白鼻心 ----------
const civetLegs = [
  { x0: 300, x1: 354, px: 327, py: 410, ph: 0 }, { x0: 372, x1: 426, px: 399, py: 410, ph: 3.14 },
  { x0: 580, x1: 634, px: 607, py: 410, ph: 3.14 }, { x0: 652, x1: 706, px: 679, py: 410, ph: 0 },
];
const civet = {
  code: 23, id: 'civet', name: '白鼻心', en: 'Masked Palm Civet',
  tip: '白鼻心的鼻子到額頭有一條白線，尾巴又長又蓬，晚上才出來找果子吃。',
  outline: [
    ...civetLegs.map((l) => leg(l.x0, l.x1, 400, 592)),
    ribbon([[300, 300], [200, 318], [120, 300], [60, 250]], 60, 44),                                                 // 長尾巴
    'M270 330C270 250 380 220 510 220C640 220 720 250 740 320C750 380 710 420 650 424L340 424C290 414 270 380 270 330Z', // 身體
    'M700 252C740 212 820 206 870 236C900 254 940 270 960 290C966 306 950 320 920 320C880 320 820 328 780 324C730 318 700 292 700 252Z', // 頭
    'M738 238C726 192 742 160 770 148C786 180 790 212 782 238Z',                                                     // 耳朵
  ],
  details: [
    'M778 226C834 236 900 262 954 288', 'M790 250C846 260 900 280 944 304', // 白鼻線
    'M190 296L206 340', 'M130 280L150 320', 'M86 254L114 284',              // 尾巴環紋
  ],
  dots: [circle(826, 278, 9), circle(958, 298, 8)],
  rings: [circle(826, 278, 18)],
  size: 2.5, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 0.8 },
  motion: legMotion(civetLegs, 4.5, 0.3) + `
    float tail = smoothstep(${mx(300)}, ${mx(100)}, p.x);
    p.y += sin(t * 2.5 + p.x * 3.0) * 0.02 * tail;
  `,
};

// ---------- 臺北樹蛙 ----------
const frog = {
  code: 24, id: 'treefrog', name: '臺北樹蛙', en: 'Taipei Tree Frog',
  tip: '臺北樹蛙是綠色的，冬天下雨的晚上會在茶園附近叫。腳趾有吸盤喔！',
  outline: [
    'M312 470C300 360 380 272 520 262C640 252 742 300 762 380C772 440 742 480 682 490L362 500C332 498 314 488 312 470Z', // 身體
    circle(700, 282, 58),                                                                                          // 眼睛凸起
    'M330 420C360 356 462 356 504 418C524 470 482 502 420 502C358 502 320 472 330 420Z',                           // 大腿
    'M380 496L566 496C604 496 612 528 584 540L380 540C350 540 350 496 380 496Z',                                   // 後腳
    circle(594, 530, 20), circle(560, 548, 16),                                                                    // 吸盤
    ribbon([[640, 440], [656, 496], [668, 536]], 42, 32),                                                          // 前腳
    circle(694, 548, 17), circle(652, 554, 17),
  ],
  details: ['M762 392C722 412 670 412 628 398', 'M400 396L428 470', 'M450 384L470 456', 'M500 300C560 290 620 300 660 330'],
  dots: [circle(712, 278, 17)],
  rings: [circle(708, 278, 34)],
  size: 1.5, depth: 0.12, radius: 90,
  behavior: { type: 'walk', speed: 1.2, hop: true },
  motion: `
    float throat = smoothstep(${mx(640)}, ${mx(720)}, p.x) * smoothstep(${my(400)}, ${my(450)}, p.y);
    p.z += (0.5 + 0.5 * sin(t * 7.0)) * 0.03 * throat;
  `,
};

// ---------- 臺灣獼猴 ----------
const monkeyLegs = [
  { x0: 300, x1: 356, px: 328, py: 392, ph: 0 }, { x0: 378, x1: 434, px: 406, py: 392, ph: 3.14 },
  { x0: 600, x1: 656, px: 628, py: 392, ph: 3.14 }, { x0: 676, x1: 732, px: 704, py: 392, ph: 0 },
];
const monkey = {
  code: 25, id: 'macaque', name: '臺灣獼猴', en: 'Formosan Macaque',
  tip: '臺灣獼猴是台灣唯一的野生猴子，有紅紅的臉，很愛吃水果。',
  outline: [
    ...monkeyLegs.map((l) => leg(l.x0, l.x1, 380, 592)),
    'M278 282C232 262 202 222 198 172C216 160 234 170 238 200C246 236 268 250 292 256Z',                            // 尾巴
    'M270 330C260 250 360 200 500 200C630 200 720 230 750 300C770 360 730 400 680 410L320 410C286 396 272 366 270 330Z', // 身體
    circle(738, 198, 28),                                                                                          // 耳朵
    ellipse(792, 222, 92, 86),                                                                                     // 頭
    'M836 196C880 194 906 226 902 260C896 292 864 304 830 292Z',                                                   // 臉（口鼻）
  ],
  details: ['M786 152C830 144 874 164 886 198', 'M832 198L874 196', 'M862 278Q876 286 888 276', 'M560 220C540 280 540 340 560 400'],
  dots: [circle(852, 214, 8), circle(890, 246, 5)],
  rings: [circle(738, 198, 13)],
  size: 2.4, depth: 0.09, radius: 75,
  behavior: { type: 'walk', speed: 1.0 },
  motion: legMotion(monkeyLegs, 5, 0.34) + `
    float tail = smoothstep(${mx(290)}, ${mx(220)}, p.x);
    p.x += sin(t * 3.0) * 0.015 * tail;
  `,
};

// ---------- 大赤鼯鼠 ----------
const squirrel = {
  code: 26, id: 'flyingsquirrel', name: '大赤鼯鼠', en: 'Red Giant Flying Squirrel',
  tip: '大赤鼯鼠手腳之間有一層皮膜，張開就能在樹林間滑翔。（這張是從下面往上看的樣子）',
  outline: [
    ribbon([[350, 312], [250, 312], [150, 322], [60, 316]], 92, 72),                                               // 蓬鬆尾巴
    'M352 210L680 172C702 170 714 188 706 206L690 312L706 420C714 438 702 456 680 454L352 414C330 412 322 392 334 378L362 312L334 246C322 230 330 212 352 210Z', // 皮膜
    circle(694, 180, 26), circle(694, 446, 26), circle(346, 222, 24), circle(346, 402, 24),                       // 手腳
    circle(742, 252, 26), circle(742, 372, 26),                                                                    // 耳朵
    ellipse(764, 312, 86, 70),                                                                                     // 頭
    ellipse(846, 312, 34, 26),                                                                                     // 鼻子
  ],
  details: ['M380 312L680 312', 'M520 296L680 196', 'M520 328L680 428', 'M480 296L360 226', 'M480 328L360 398', 'M876 312L866 312'],
  dots: [circle(800, 284, 10), circle(800, 340, 10), circle(872, 312, 7)],
  rings: [],
  size: 2.4, depth: 0.05, radius: 60,
  behavior: { type: 'swim', speed: 1.3, yRange: [1.5, 6], turn: 0.6 },
  motion: `
    float skin = smoothstep(${mx(330)}, ${mx(380)}, p.x) * smoothstep(${mx(720)}, ${mx(680)}, p.x);
    p.z += sin(t * 3.0 + p.x * 4.0) * 0.03 * skin * abs(p.y) * 6.0;
    float tail = smoothstep(${mx(350)}, ${mx(120)}, p.x);
    p.y += sin(t * 2.4 + p.x * 5.0) * 0.02 * tail;
  `,
};

export default [muntjac, pangolin, civet, frog, monkey, squirrel];
