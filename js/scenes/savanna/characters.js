// 大草原場景的角色（代碼 51–60）
import { circle, ellipse, ribbon, mx, my, leg, legMotion } from '../../core/shapes.js';

const fourLegs = (xs, w, py) => xs.map((x, i) => ({ x0: x, x1: x + w, px: x + w / 2, py, ph: i === 0 || i === 3 ? 0 : 3.14 }));

// ---------- 獅子 ----------
const lionLegs = fourLegs([300, 372, 560, 632], 56, 390);
const lion = {
  code: 51, id: 'lion', name: '獅子', en: 'Lion',
  tip: '公獅子有一圈大大的鬃毛，吼聲在好幾公里外都聽得到。',
  outline: [
    ...lionLegs.map((l) => leg(l.x0, l.x1, 380, 596)),
    ribbon([[272, 300], [196, 318], [150, 376]], 20, 16), circle(144, 392, 28),                        // 尾巴
    'M260 320C260 250 360 220 480 220C600 220 650 240 670 280L680 400L320 400C280 390 260 360 260 320Z', // 身體
    circle(724, 250, 128),                                                                              // 鬃毛
    ellipse(752, 266, 78, 72),                                                                          // 臉
    'M800 270C840 268 870 286 868 312C860 334 830 340 804 334Z',                                        // 嘴巴
  ],
  details: ['M624 160L650 196', 'M600 230L640 240', 'M610 320L650 300', 'M690 130L700 170', 'M790 130L780 170', 'M836 320Q826 330 812 326'],
  dots: [circle(786, 240, 10), circle(862, 288, 9)],
  rings: [],
  size: 2.7, depth: 0.09, radius: 80,
  behavior: { type: 'walk', speed: 0.8 },
  motion: legMotion(lionLegs, 4.5, 0.3) + `
    float tail = smoothstep(${mx(270)}, ${mx(130)}, p.x);
    p.y += sin(t * 2.0 + p.x * 4.0) * 0.025 * tail;
  `,
};

// ---------- 長頸鹿 ----------
const giraffeLegs = fourLegs([320, 386, 560, 626], 40, 420);
const giraffe = {
  code: 52, id: 'giraffe', name: '長頸鹿', en: 'Giraffe',
  tip: '長頸鹿是最高的動物，長長的脖子可以吃到樹頂的葉子。',
  outline: [
    ...giraffeLegs.map((l) => leg(l.x0, l.x1, 410, 604)),
    ribbon([[286, 330], [254, 380], [248, 430]], 12, 10),                                               // 尾巴
    'M280 350C280 300 330 280 420 280L600 280C650 280 680 320 680 360C680 410 640 432 600 432L350 432C300 426 280 400 280 350Z', // 身體
    ribbon([[616, 304], [680, 200], [742, 92]], 92, 60),                                                // 脖子
    ribbon([[752, 60], [746, 18]], 14, 14), circle(746, 16, 13),                                        // 角
    'M736 76L698 58L724 98Z',                                                                           // 耳朵
    'M720 70C750 40 810 40 850 60C880 76 900 96 894 116C884 132 850 132 820 126L750 116C720 106 710 90 720 70Z', // 頭
  ],
  details: [],
  dots: [circle(790, 76, 9)],
  rings: [circle(360, 340, 26), circle(440, 320, 22), circle(520, 350, 28), circle(610, 330, 22), circle(420, 396, 18), circle(560, 404, 18), circle(660, 236, 18), circle(700, 168, 15)],
  size: 3.0, depth: 0.07, radius: 70,
  behavior: { type: 'walk', speed: 0.7 },
  motion: legMotion(giraffeLegs, 3.2, 0.25) + `
    // 脖子慢慢前後晃
    float neck = smoothstep(${my(300)}, ${my(100)}, p.y) * smoothstep(${mx(600)}, ${mx(660)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(616)}, ${my(304)}), sin(t * 1.6) * 0.06), neck);
  `,
};

// ---------- 斑馬 ----------
const zebraLegs = fourLegs([300, 370, 560, 630], 48, 390);
const zebra = {
  code: 53, id: 'zebra', name: '斑馬', en: 'Zebra',
  tip: '每一隻斑馬的條紋都不一樣，就像我們的指紋！',
  outline: [
    ...zebraLegs.map((l) => leg(l.x0, l.x1, 380, 600)),
    ribbon([[276, 290], [234, 330], [222, 380]], 16, 10), ellipse(222, 396, 16, 24),                   // 尾巴
    'M270 320C270 250 360 220 480 220L620 220C680 220 700 260 700 300C700 360 670 400 620 400L330 400C290 395 270 365 270 320Z', // 身體
    'M640 240C670 190 700 140 730 110L800 150C770 200 740 260 700 310Z',                                // 脖子
    'M736 96L742 54L766 90Z',                                                                           // 耳朵
    'M720 100C750 80 800 86 830 110C860 140 890 180 896 206C896 226 870 230 850 226C820 216 790 190 770 170C740 150 716 126 720 100Z', // 頭
  ],
  details: [
    'M360 228C340 280 350 340 370 396', 'M430 222C410 280 420 340 440 398', 'M500 220C480 280 490 340 510 398', 'M570 220C550 280 560 340 580 398',
    'M650 228C640 270 650 320 672 360', 'M700 160L752 186', 'M680 210L734 236', 'M780 120L800 150', 'M810 150L826 180',
  ],
  dots: [circle(800, 140, 9), circle(880, 206, 7)],
  rings: [],
  size: 2.5, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 1.0 },
  motion: legMotion(zebraLegs, 5, 0.3) + `
    float tail = smoothstep(${mx(280)}, ${mx(200)}, p.x);
    p.x += sin(t * 3.0) * 0.02 * tail;
  `,
};

// ---------- 大象 ----------
const elephantLegs = fourLegs([290, 380, 540, 630], 76, 410);
const elephant = {
  code: 54, id: 'elephant', name: '大象', en: 'Elephant',
  tip: '大象的長鼻子可以吸水、拿東西，還會用耳朵搧風讓自己涼快。',
  outline: [
    ...elephantLegs.map((l) => leg(l.x0, l.x1, 400, 604)),
    ribbon([[246, 300], [216, 350], [210, 400]], 14, 10),                                               // 尾巴
    'M240 330C240 220 350 170 480 170C610 170 690 220 700 300C706 360 670 420 610 430L320 430C270 420 240 390 240 330Z', // 身體
    circle(724, 252, 104),                                                                              // 頭
    ribbon([[790, 300], [822, 380], [832, 460], [872, 504]], 72, 34),                                   // 鼻子
    'M792 334C822 362 852 372 884 362C862 346 832 336 804 318Z',                                       // 象牙
    'M650 186C596 206 586 316 628 372C676 386 708 344 706 290C704 236 686 194 650 186Z',                // 耳朵
  ],
  details: ['M650 186C596 206 586 316 628 372C676 386 708 344 706 290C704 236 686 194 650 186Z', 'M840 420L870 416', 'M828 380L856 374'],
  dots: [circle(760, 230, 10)],
  rings: [],
  size: 2.9, depth: 0.1, radius: 85,
  behavior: { type: 'walk', speed: 0.55 },
  motion: legMotion(elephantLegs, 3, 0.22) + `
    // 鼻子擺動、耳朵搧
    float trunk = smoothstep(${my(330)}, ${my(450)}, p.y) * smoothstep(${mx(780)}, ${mx(820)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(800)}, ${my(310)}), sin(t * 1.8) * 0.18), trunk);
    float ear = smoothstep(${mx(700)}, ${mx(610)}, p.x) * smoothstep(${mx(590)}, ${mx(620)}, p.x) * smoothstep(${my(400)}, ${my(330)}, p.y);
    p.z += sin(t * 3.0) * 0.05 * ear;
  `,
};

// ---------- 鴕鳥 ----------
const ostrichLegs = [
  { x0: 424, x1: 484, px: 454, py: 350, ph: 0 }, { x0: 516, x1: 576, px: 546, py: 350, ph: 3.14 },
];
const ostrich = {
  code: 55, id: 'ostrich', name: '鴕鳥', en: 'Ostrich',
  tip: '鴕鳥是最大的鳥，不會飛但是跑得超快，一顆蛋比你的拳頭還大！',
  outline: [
    ribbon([[454, 340], [452, 470], [444, 586]], 30, 22), ellipse(462, 592, 34, 14),                   // 腳
    ribbon([[546, 340], [552, 470], [560, 586]], 30, 22), ellipse(578, 592, 34, 14),
    'M310 236C262 198 228 218 238 258C208 270 220 312 262 300Z',                                        // 尾羽
    'M300 260C300 190 400 150 520 160C620 170 660 220 650 280C640 330 580 360 500 360C400 360 300 330 300 260Z', // 身體
    ribbon([[600, 204], [650, 124], [684, 48]], 36, 26),                                                // 脖子
    ellipse(706, 46, 42, 30),                                                                           // 頭
    'M740 38L802 54L740 66Z',                                                                           // 嘴
  ],
  details: ['M360 220C400 250 450 260 500 250', 'M380 280C430 300 490 304 540 290', 'M300 260C280 250 260 252 250 262'],
  dots: [circle(718, 38, 8)],
  rings: [],
  size: 2.6, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 1.4 },
  motion: legMotion(ostrichLegs, 6, 0.35) + `
    // 頭一點一點
    float head = smoothstep(${my(200)}, ${my(60)}, p.y) * smoothstep(${mx(600)}, ${mx(660)}, p.x);
    p.x += sin(t * 6.0) * 0.02 * head;
  `,
};

export default [lion, giraffe, zebra, elephant, ostrich];
