// 宇宙場景的角色（代碼 31–40）
import { circle, ellipse, ribbon, mx, my, leg } from '../../core/shapes.js';

// ---------- 火箭 ----------
const rocket = {
  code: 31, id: 'rocket', name: '火箭', en: 'Rocket',
  tip: '火箭往後噴火，就會往前衝上太空！幫它畫上你喜歡的花紋吧。',
  outline: [
    'M190 268C120 256 60 288 24 312C60 336 120 368 190 356Z',                                           // 火焰
    'M262 252L208 132L340 132L404 252Z', 'M262 372L208 492L340 492L404 372Z',                           // 尾翼
    'M256 276L190 262L190 362L256 348Z',                                                                // 噴嘴
    'M250 240L640 240C760 240 860 280 924 312C860 344 760 384 640 384L250 384Z',                        // 機身
  ],
  details: ['M764 248C786 286 786 338 764 376', 'M330 240L330 384', 'M140 290Q110 312 140 334'],
  dots: [],
  rings: [circle(600, 312, 46), circle(600, 312, 30), circle(470, 312, 30)],
  size: 2.6, depth: 0.1, radius: 70,
  behavior: { type: 'swim', speed: 2.4, yRange: [-3.5, 4.5], turn: 1 },
  motion: `
    // 火焰一直抖
    float fl = smoothstep(${mx(200)}, ${mx(40)}, p.x);
    p.y += sin(t * 22.0 + p.x * 40.0) * 0.012 * fl;
    p.x -= (0.5 + 0.5 * sin(t * 15.0)) * 0.03 * fl;
  `,
};

// ---------- 太空梭 ----------
const shuttle = {
  code: 32, id: 'shuttle', name: '太空梭', en: 'Space Shuttle',
  tip: '太空梭像飛機一樣有翅膀，可以載太空人上太空，再滑翔回地球。',
  outline: [
    'M228 262L262 112L344 112L404 262Z',                                                                 // 尾翼
    'M222 284L166 272L166 360L222 350Z',                                                                 // 引擎
    'M220 258L700 258C800 258 884 290 934 330C884 362 800 372 700 372L220 372Z',                         // 機身
    'M320 360L660 360L430 476L296 476Z',                                                                 // 翅膀
  ],
  details: ['M760 286C800 292 836 304 860 318', 'M470 280L600 280L600 340L470 340Z', 'M220 330L700 330', 'M350 440L520 380'],
  dots: [circle(780, 300, 9), circle(812, 306, 9)],
  rings: [circle(196, 316, 18)],
  size: 2.7, depth: 0.09, radius: 70,
  behavior: { type: 'swim', speed: 2.0, yRange: [-3, 4.5], turn: 0.8 },
  motion: `
    // 機身輕輕上下晃
    p.y += sin(t * 1.6 + p.x * 2.0) * 0.008;
  `,
};

// ---------- 幽浮 ----------
const ufo = {
  code: 33, id: 'ufo', name: '幽浮', en: 'UFO',
  tip: '幽浮是外星人的飛碟！幫它畫上一閃一閃的彩色燈。',
  outline: [
    ribbon([[500, 172], [500, 92]], 16, 14), circle(500, 82, 22),                                       // 天線
    'M350 312C350 160 650 160 650 312Z',                                                                 // 透明罩
    ellipse(500, 336, 340, 88),                                                                          // 飛碟
    'M390 410L610 410L570 470L430 470Z',                                                                 // 底座
  ],
  details: ['M180 330C300 356 700 356 820 330', 'M420 230Q450 196 490 190'],
  dots: [],
  rings: [circle(300, 372, 20), circle(400, 386, 20), circle(500, 390, 20), circle(600, 386, 20), circle(700, 372, 20)],
  size: 2.5, depth: 0.1, radius: 80, faceCamera: true,
  behavior: { type: 'swim', speed: 1.4, yRange: [-2.5, 4.5], turn: 0.8 },
  motion: `
    // 飛碟一邊飄一邊微微傾斜
    p.y += sin(t * 2.0 + p.x * 3.0) * 0.012;
    float ant = smoothstep(${my(180)}, ${my(90)}, p.y);
    p.x += sin(t * 4.0) * 0.02 * ant;
  `,
};

// ---------- 太空人 ----------
const astronaut = {
  code: 34, id: 'astronaut', name: '太空人', en: 'Astronaut',
  tip: '太空人穿著太空衣、戴著頭盔，在沒有重力的太空裡飄來飄去。',
  outline: [
    'M372 300L336 300L336 456L372 456Z',                                                                 // 背包
    leg(392, 482, 440, 606), leg(518, 608, 440, 606),                                                    // 腳
    ribbon([[392, 318], [318, 368], [282, 300]], 62, 52), circle(276, 286, 34),                          // 左手
    ribbon([[608, 318], [690, 280], [742, 214]], 62, 52), circle(752, 200, 34),                          // 右手
    'M404 288L596 288Q636 288 636 328L636 470L364 470L364 328Q364 288 404 288Z',                         // 身體
    circle(500, 182, 116),                                                                               // 頭盔
  ],
  details: ['M450 340L550 340L550 404L450 404Z', 'M364 430L636 430'],
  dots: [circle(472, 372, 9), circle(528, 372, 9)],
  rings: [ellipse(500, 186, 78, 58)],
  size: 2.1, depth: 0.1, radius: 75, faceCamera: true,
  behavior: { type: 'drift', speed: 0.4, yRange: [-3, 4.5] },
  motion: `
    // 揮手
    float arm = smoothstep(${mx(620)}, ${mx(680)}, p.x) * smoothstep(${my(340)}, ${my(300)}, p.y);
    p = mix(p, rotZ(p, vec2(${mx(612)}, ${my(318)}), sin(t * 2.5) * 0.35), arm);
    // 腳慢慢踢
    float lg = smoothstep(${my(450)}, ${my(500)}, p.y);
    p.x += sin(t * 1.5 + p.x * 8.0) * 0.015 * lg;
  `,
};

// ---------- 外星人 ----------
const alien = {
  code: 35, id: 'alien', name: '外星人', en: 'Alien',
  tip: '外星人住在很遠的星球。你覺得他長什麼顏色？有幾隻眼睛？',
  outline: [
    ribbon([[420, 110], [380, 50], [350, 30]], 16, 12), circle(342, 26, 24),                            // 觸角
    ribbon([[580, 110], [620, 50], [650, 30]], 16, 12), circle(658, 26, 24),
    leg(430, 482, 470, 600), leg(518, 570, 470, 600),                                                    // 腳
    ribbon([[430, 400], [360, 430], [330, 480]], 40, 32), ribbon([[570, 400], [640, 430], [670, 480]], 40, 32), // 手
    ellipse(500, 436, 100, 90),                                                                          // 身體
    ellipse(500, 228, 176, 140),                                                                         // 頭
  ],
  details: ['M446 300Q500 340 554 300', 'M460 440Q500 460 540 440'],
  dots: [circle(430, 222, 20), circle(570, 222, 20), circle(500, 180, 14)],
  rings: [circle(430, 222, 46), circle(570, 222, 46), circle(500, 180, 28)],
  size: 2.0, depth: 0.1, radius: 80, faceCamera: true,
  behavior: { type: 'drift', speed: 0.45, yRange: [-3, 4.5] },
  motion: `
    // 觸角搖一搖
    float ant = smoothstep(${my(110)}, ${my(40)}, p.y);
    p.x += sin(t * 3.0 + p.x * 6.0) * 0.03 * ant;
    // 手揮一揮
    float hand = smoothstep(${my(410)}, ${my(470)}, p.y) * (1.0 - smoothstep(${my(470)}, ${my(500)}, p.y));
    p.y += sin(t * 3.5 + p.x * 3.0) * 0.015 * hand;
  `,
};

export default [rocket, shuttle, ufo, astronaut, alien];
