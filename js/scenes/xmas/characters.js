// Merry LXmas（限時活動）場景的角色（代碼 81–85）
import { circle, ellipse, ribbon, mx, my, leg } from '../../core/shapes.js';

// 五角星（聖誕樹頂）
const star = (cx, cy, r1, r2) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5;
    d += (i ? 'L' : 'M') + Math.round(cx + Math.cos(a) * r) + ' ' + Math.round(cy + Math.sin(a) * r);
  }
  return d + 'Z';
};
// 某個範圍繞著支點轉（w = 權重運算式）
const turn = (w, px, py, ang) => `{ float w = ${w}; p = mix(p, rotZ(p, vec2(${mx(px)}, ${my(py)}), ${ang}), w); }`;

// ---------- 薑餅人：在雪地蹦蹦跳跳 ----------
const gingerbread = {
  code: 81, id: 'gingerbread', name: '薑餅人', en: 'Gingerbread Man',
  tip: '薑餅人是用薑、肉桂和蜂蜜烤成的餅乾，身上的白線是糖霜畫的。',
  outline: [
    ribbon([[430, 262], [350, 236], [272, 196]], 84, 74),                                             // 左手
    ribbon([[570, 262], [650, 236], [728, 196]], 84, 74),                                             // 右手
    ribbon([[455, 420], [432, 492], [410, 546]], 94, 84),                                             // 左腳
    ribbon([[545, 420], [568, 492], [590, 546]], 94, 84),                                             // 右腳
    'M410 230C410 200 440 196 500 196C560 196 590 200 590 230L596 420C596 452 570 466 500 466C430 466 404 452 404 420Z', // 身體
    circle(500, 128, 96),                                                                             // 頭
  ],
  details: [
    'M462 168Q500 202 538 168',                                                                        // 笑臉
    'M282 166l14 14l14 -14l14 14l14 -14', 'M662 182l14 -14l14 14l14 -14l14 14',                      // 手上的糖霜
    'M386 520l13 12l13 -12l13 12l13 -12l13 12', 'M538 532l13 -12l13 12l13 -12l13 12l13 -12',                      // 腳上的糖霜
    'M452 214Q500 236 548 214',                                                                        // 領口糖霜
  ],
  dots: [circle(464, 112, 13), circle(536, 112, 13)],
  rings: [circle(500, 280, 17), circle(500, 340, 17), circle(500, 400, 17)],
  size: 2.2, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 1.1, hop: true, lane: 0 },
  motion: `
    float kick = sin(t * 7.0);
    ${turn(`smoothstep(${mx(440)}, ${mx(410)}, p.x) * smoothstep(${my(330)}, ${my(300)}, p.y)`, 430, 262, '-kick * 0.35')}
    ${turn(`smoothstep(${mx(560)}, ${mx(590)}, p.x) * smoothstep(${my(330)}, ${my(300)}, p.y)`, 570, 262, '-kick * 0.35')}
    ${turn(`smoothstep(${my(420)}, ${my(460)}, p.y) * smoothstep(${mx(515)}, ${mx(485)}, p.x)`, 455, 430, 'kick * 0.22')}
    ${turn(`smoothstep(${my(420)}, ${my(460)}, p.y) * smoothstep(${mx(485)}, ${mx(515)}, p.x)`, 545, 430, 'kick * 0.22')}
  `,
};

// ---------- 雪人：在雪地搖搖擺擺地移動 ----------
const snowman = {
  code: 82, id: 'snowman', name: '雪人', en: 'Snowman',
  tip: '雪人是用滾大的雪球疊起來的，鼻子常用紅蘿蔔，太陽出來就會慢慢融化。',
  outline: [
    ribbon([[408, 280], [332, 230], [272, 176]], 20, 12),                                             // 左手樹枝
    ribbon([[556, 280], [636, 236], [704, 196]], 20, 12),                                             // 右手樹枝
    circle(480, 476, 136),                                                                            // 下面的雪球
    circle(480, 290, 104),                                                                            // 中間的雪球
    circle(480, 142, 78),                                                                             // 頭
    'M548 128L648 146L548 160Z',                                                                      // 紅蘿蔔鼻子
    'M398 204Q480 238 562 204L568 240Q480 276 392 240Z',                                              // 圍巾
    ribbon([[526, 236], [548, 300], [540, 350]], 40, 36, false),                                      // 圍巾尾巴
    'M396 72L564 72L564 96L396 96Z', 'M426 74L436 14L524 14L534 74Z',                                 // 帽子
  ],
  details: ['M300 202L280 168', 'M660 222L672 186', 'M426 64L534 64', 'M572 142L600 136', 'M540 330L544 344'],
  dots: [circle(496, 120, 10), circle(536, 118, 10), circle(500, 178, 6), circle(518, 184, 6), circle(536, 182, 6)],
  rings: [circle(484, 290, 15), circle(484, 340, 15), circle(484, 430, 17), circle(484, 490, 17)],
  size: 2.6, depth: 0.1, radius: 90,
  behavior: { type: 'walk', speed: 0.45, lane: 0 },
  motion: `
    // 整個身體左右搖擺（繞著底部）
    p = rotZ(p, vec2(${mx(480)}, ${my(612)}), sin(t * 3.2) * 0.13);
    // 樹枝手揮一揮
    ${turn(`smoothstep(${mx(410)}, ${mx(380)}, p.x)`, 408, 280, 'sin(t * 3.2 + 1.0) * 0.25')}
    ${turn(`smoothstep(${mx(556)}, ${mx(586)}, p.x) * smoothstep(${my(300)}, ${my(270)}, p.y)`, 556, 280, '-sin(t * 3.2 + 1.0) * 0.25')}
  `,
};

// ---------- 麋鹿：在天空飛翔，四隻腳做出奔跑動作 ----------
const reindeerLegs = [[330, 0.0], [398, 0.7], [560, 3.14], [628, 3.84]];
const reindeer = {
  code: 83, id: 'reindeer', name: '麋鹿', en: 'Reindeer',
  tip: '傳說聖誕老公公的雪橇是由麋鹿拉著，在聖誕夜飛過天空送禮物。',
  outline: [
    ...reindeerLegs.map(([x]) => leg(x, x + 44, 352, 566)),
    ellipse(296, 268, 30, 20),                                                                        // 尾巴
    'M300 300C300 240 380 220 480 220L600 220C660 220 690 260 690 300C690 350 650 380 600 380L360 380C320 375 300 345 300 300Z', // 身體
    ribbon([[628, 258], [688, 180], [718, 136]], 92, 66),                                             // 脖子
    'M716 96L670 70L700 116Z',                                                                        // 耳朵
    ribbon([[738, 92], [728, 48], [702, 18]], 22, 14), ribbon([[730, 58], [684, 46]], 16, 12),        // 鹿角
    ribbon([[768, 86], [778, 44], [806, 18]], 22, 14), ribbon([[776, 54], [820, 48]], 16, 12),
    'M690 104C720 74 790 74 830 94C870 114 890 134 880 158C870 178 830 176 800 168L730 158C695 148 680 128 690 104Z', // 頭
    circle(884, 150, 22),                                                                             // 紅鼻子
  ],
  details: ['M640 236Q672 262 712 238', 'M560 230Q600 260 640 240', 'M838 160Q852 168 862 164'],
  dots: [circle(800, 110, 10)],
  rings: [circle(676, 262, 14)],                                                                     // 項圈上的鈴鐺
  size: 3.0, depth: 0.08, radius: 70,
  behavior: { type: 'fly', speed: 1.6, turn: 0.8, yRange: [2.4, 5.4] },
  motion: reindeerLegs.map(([x, ph]) => turn(
    `smoothstep(${my(350)}, ${my(380)}, p.y) * smoothstep(${mx(x - 12)}, ${mx(x + 6)}, p.x) * smoothstep(${mx(x + 56)}, ${mx(x + 38)}, p.x)`,
    x + 22, 360, `sin(t * 7.0 + ${ph.toFixed(2)}) * 0.55`)).join('') + `
    // 頭跟著跑步一點一點
    float head = smoothstep(${my(260)}, ${my(140)}, p.y) * smoothstep(${mx(620)}, ${mx(690)}, p.x);
    p.y += sin(t * 7.0) * 0.012 * head;
  `,
};

// ---------- 聖誕樹：固定在雪地上，彩燈閃爍 ----------
const treeLights = [[486, 150], [530, 212], [452, 262], [566, 292], [500, 330], [420, 380], [600, 372], [508, 414], [356, 446], [650, 446], [470, 456], [560, 456]];
const tree = {
  code: 84, id: 'xmastree', name: '聖誕樹', en: 'Christmas Tree',
  tip: '聖誕樹通常是冬天也綠油油的松樹或杉樹，掛上彩燈和裝飾，頂端放一顆星星。',
  outline: [
    'M400 556L600 556L582 614L418 614Z',                                                              // 盆子
    'M456 470L544 470L544 566L456 566Z',                                                              // 樹幹
    'M500 64L604 196L560 196L672 330L624 330L744 482L256 482L376 330L328 330L440 196L396 196Z',      // 樹
    star(500, 62, 50, 22),                                                                            // 星星
  ],
  details: ['M424 226Q500 266 584 222', 'M366 360Q500 410 640 350', 'M404 584L596 584'],
  dots: [],
  rings: treeLights.map(([x, y]) => circle(x, y, 14)),
  size: 3.6, depth: 0.07, radius: 70,
  behavior: { type: 'stand', lane: 1 },
  motion: `
    float top = smoothstep(${my(560)}, ${my(60)}, p.y);
    p = rotZ(p, vec2(${mx(500)}, ${my(614)}), sin(t * 1.1) * 0.012 * top);
  `,
  fx: { lights: treeLights.map(([x, y]) => [x, y, 14]) },
};

// ---------- 小房子：固定在雪地上，窗戶發光、煙囪冒煙 ----------
const house = {
  code: 85, id: 'house', name: '小房子', en: 'Cozy House',
  tip: '下雪的冬天，屋子裡生起暖暖的爐火，煙就從煙囪冒出來。',
  outline: [
    'M584 92L652 92L652 262L584 222Z', 'M572 70L664 70L664 98L572 98Z',                               // 煙囪
    'M304 300L696 300L696 588L304 588Z',                                                              // 牆
    'M248 318C250 300 270 290 290 282L500 120L710 282C730 290 750 300 752 318C740 334 720 330 700 322L500 168L300 322C280 330 260 334 248 318Z', // 屋頂（積雪）
    'M500 168L700 322L700 330L300 330L300 322Z',                                                      // 屋頂下的三角牆
  ],
  details: [
    'M330 360H414V444H330Z', 'M372 360V444', 'M330 402H414',                                          // 左窗
    'M586 360H670V444H586Z', 'M628 360V444', 'M586 402H670',                                          // 右窗
    'M448 588V452Q448 420 500 420Q552 420 552 452V588', 'M536 510L536 520',                           // 門
    'M304 588L696 588', 'M300 322L500 168L700 322',                                                  // 屋簷
  ],
  dots: [],
  rings: [circle(500, 256, 34), circle(500, 470, 18)],                                                // 圓窗、門上的花圈
  size: 3.6, depth: 0.07, radius: 80,
  behavior: { type: 'stand', lane: 1 },
  motion: '',
  fx: { windows: [[330, 360, 84, 84], [586, 360, 84, 84], [466, 222, 68, 68, 'round']], smoke: [618, 64] },
};

export default [gingerbread, snowman, reindeer, tree, house];
