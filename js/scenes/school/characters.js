// 學校操場場景的角色（代碼 71–80）
import { circle, ellipse, ribbon, mx, my, leg, legMotion, wingMotion } from '../../core/shapes.js';

// 小朋友走路：兩隻腳輪流擺
const kidLegs = (a, b, w, py) => [
  { x0: a, x1: a + w, px: a + w / 2, py, ph: 0 }, { x0: b, x1: b + w, px: b + w / 2, py, ph: 3.14 },
];
const armSwing = `
    float la = smoothstep(${mx(380)}, ${mx(350)}, p.x) * smoothstep(${my(290)}, ${my(330)}, p.y);
    float ra = smoothstep(${mx(620)}, ${mx(650)}, p.x) * smoothstep(${my(290)}, ${my(330)}, p.y);
    p = mix(p, rotZ(p, vec2(${mx(372)}, ${my(280)}), sin(t * 5.0) * 0.25), la);
    p = mix(p, rotZ(p, vec2(${mx(628)}, ${my(280)}), -sin(t * 5.0) * 0.25), ra);
`;

// ---------- 男生 ----------
const boyLegs = kidLegs(404, 530, 66, 470);
const boy = {
  code: 71, id: 'boy', name: '男生', en: 'Boy',
  tip: '畫一個自己或好朋友！衣服、頭髮、鞋子都可以設計成你喜歡的樣子。',
  outline: [
    ...boyLegs.map((l) => leg(l.x0, l.x1, 460, 586)),
    ellipse(432, 592, 46, 20), ellipse(568, 592, 46, 20),                                               // 鞋子
    ribbon([[374, 272], [334, 350], [324, 426]], 52, 44), circle(322, 440, 28),                         // 手
    ribbon([[626, 272], [666, 350], [676, 426]], 52, 44), circle(678, 440, 28),
    'M380 404L620 404L620 476L516 476L500 446L484 476L380 476Z',                                        // 短褲
    'M410 248L590 248C620 248 640 268 640 298L640 418L360 418L360 298C360 268 380 248 410 248Z',        // 上衣
    circle(406, 160, 22), circle(594, 160, 22),                                                         // 耳朵
    circle(500, 150, 96),                                                                               // 頭
    'M404 140C398 70 448 40 500 40C560 40 602 70 598 140C570 112 530 102 500 108C470 102 432 112 404 140Z', // 頭髮
  ],
  details: ['M404 140C432 112 470 102 500 108C530 102 570 112 598 140', 'M470 190Q500 214 530 190', 'M460 248L500 284L540 248', 'M500 284L500 418'],
  dots: [circle(466, 150, 10), circle(534, 150, 10)],
  rings: [],
  size: 2.2, depth: 0.1, radius: 70,
  behavior: { type: 'walk', speed: 1.0 },
  motion: legMotion(boyLegs, 5, 0.22) + armSwing,
};

// ---------- 女生 ----------
const girlLegs = kidLegs(420, 524, 56, 490);
const girl = {
  code: 72, id: 'girl', name: '女生', en: 'Girl',
  tip: '畫一個自己或好朋友！可以幫她換髮型、畫上漂亮的裙子。',
  outline: [
    ...girlLegs.map((l) => leg(l.x0, l.x1, 480, 586)),
    ellipse(444, 592, 42, 18), ellipse(556, 592, 42, 18),                                               // 鞋子
    'M396 160C384 72 440 36 500 36C560 36 616 72 604 160L622 258C594 270 572 252 566 232L434 232C428 252 406 270 378 258Z', // 頭髮
    circle(374, 110, 30), circle(626, 110, 30),                                                         // 髮圈
    ribbon([[378, 280], [340, 356], [330, 424]], 48, 40), circle(328, 438, 26),                         // 手
    ribbon([[622, 280], [660, 356], [670, 424]], 48, 40), circle(672, 438, 26),
    'M392 396L608 396L664 500L336 500Z',                                                                // 裙子
    'M418 256L582 256C610 256 628 276 628 304L628 404L372 404L372 304C372 276 390 256 418 256Z',        // 上衣
    circle(500, 150, 92),                                                                               // 頭
    'M412 140C420 82 460 62 500 62C540 62 580 82 588 140C560 120 520 110 470 118C450 122 430 128 412 140Z', // 瀏海
  ],
  details: ['M412 140C430 128 450 122 470 118C520 110 560 120 588 140', 'M472 190Q500 212 528 190', 'M380 450L620 450', 'M470 256Q500 286 530 256', 'M410 180C404 210 396 236 384 256', 'M590 180C596 210 604 236 616 256'],
  dots: [circle(466, 152, 10), circle(534, 152, 10)],
  rings: [circle(500, 150, 92)],
  size: 2.2, depth: 0.1, radius: 70,
  behavior: { type: 'walk', speed: 1.0 },
  motion: legMotion(girlLegs, 5, 0.22) + armSwing + `
    float skirt = smoothstep(${my(400)}, ${my(500)}, p.y) * smoothstep(${my(510)}, ${my(490)}, p.y);
    p.x += sin(t * 5.0) * 0.01 * skirt;
  `,
};

// ---------- 校狗 ----------
const dogLegs = [
  { x0: 310, x1: 360, px: 335, py: 390, ph: 0 }, { x0: 380, x1: 430, px: 405, py: 390, ph: 3.14 },
  { x0: 580, x1: 630, px: 605, py: 390, ph: 3.14 }, { x0: 650, x1: 700, px: 675, py: 390, ph: 0 },
];
const dog = {
  code: 73, id: 'dog', name: '校狗', en: 'School Dog',
  tip: '很多學校都有校狗陪大家上學，幫牠畫上你喜歡的毛色和項圈！',
  outline: [
    ...dogLegs.map((l) => leg(l.x0, l.x1, 380, 590)),
    ribbon([[292, 300], [242, 250], [232, 186]], 26, 18),                                               // 尾巴
    'M280 320C280 260 350 240 450 240L620 240C680 240 710 270 710 320C710 370 680 400 630 400L330 400C300 395 280 365 280 320Z', // 身體
    ellipse(752, 236, 92, 80),                                                                          // 頭
    'M800 226C850 226 890 246 896 272C890 298 850 304 810 294Z',                                       // 嘴巴
    'M700 186C668 196 658 258 680 300C712 300 722 248 722 196Z',                                        // 耳朵
  ],
  details: ['M690 290C700 320 704 350 700 380', 'M860 286Q848 296 832 292'],
  dots: [circle(784, 214, 10), circle(894, 262, 10)],
  rings: [circle(700, 336, 14)],
  size: 2.0, depth: 0.09, radius: 70,
  behavior: { type: 'walk', speed: 1.2 },
  motion: legMotion(dogLegs, 6, 0.32) + `
    // 搖尾巴
    float tail = smoothstep(${mx(296)}, ${mx(250)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(292)}, ${my(300)}), sin(t * 10.0) * 0.25), tail);
  `,
};

// ---------- 麻雀 ----------
const sparrow = {
  code: 74, id: 'sparrow', name: '麻雀', en: 'Sparrow',
  tip: '麻雀常在校園裡跳來跳去找東西吃，臉頰上有一塊黑色的斑。',
  outline: [
    'M440 330L320 300L330 360L440 350Z',                                                                // 尾巴
    'M430 320C460 260 560 240 640 252C720 266 760 300 760 336C740 376 660 392 580 386C500 380 450 360 430 320Z', // 身體
    circle(762, 270, 64),                                                                               // 頭
    'M816 262L870 280L816 296Z',                                                                        // 嘴
    'M520 290C500 190 560 100 690 66C680 140 672 210 650 280Z',                                         // 翅膀
  ],
  details: ['M560 250C590 180 630 130 680 100', 'M600 260C620 210 650 170 690 140', 'M740 300Q760 316 784 310'],
  dots: [circle(784, 256, 10)],
  rings: [circle(774, 300, 14)],
  size: 1.6, depth: 0.06, radius: 55,
  behavior: { type: 'swim', speed: 2.4, yRange: [1, 5.5], turn: 1.6 },
  motion: wingMotion(510, 700, 290, 600, 12, 0.7, -0.2),
};

// ---------- 紙飛機 ----------
const plane = {
  code: 75, id: 'paperplane', name: '紙飛機', en: 'Paper Airplane',
  tip: '下課的時候摺一架紙飛機，看誰的飛得最遠！可以在機翼上畫圖案。',
  outline: [
    'M110 240L910 300L300 330Z',                                                                        // 上面的機翼
    'M300 300L910 300L340 440Z',                                                                        // 下面的機身
  ],
  details: ['M300 300L910 300', 'M300 318L340 440'],
  dots: [],
  rings: [],
  size: 2.4, depth: 0.05, radius: 40,
  behavior: { type: 'swim', speed: 2.6, yRange: [0.5, 5.5], turn: 0.7 },
  motion: `
    // 機翼尾端被風吹得微微抖
    float tail = smoothstep(${mx(400)}, ${mx(110)}, p.x);
    p.y += sin(t * 8.0) * 0.01 * tail;
  `,
};

export default [boy, girl, dog, sparrow, plane];
