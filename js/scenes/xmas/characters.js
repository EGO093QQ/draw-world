// Merry LXmas（限時活動）場景的角色（代碼 81–86）。線稿是 EGO 提供的圖，描成路徑放在 lineart.js。
import { mx, my } from '../../core/shapes.js';
import LINE from './lineart.js';

// 某個範圍繞著支點轉（w = 權重運算式）
const turn = (w, px, py, ang) => `{ float w = ${w}; p = mix(p, rotZ(p, vec2(${mx(px)}, ${my(py)}), ${ang}), w); }`;
// 圓形範圍（輪子）整塊繞圓心轉
const spin = (cx, cy, r, ang) => `{ float w = 1.0 - smoothstep(${(r - 6) / 1000}, ${(r + 2) / 1000}, length(p.xy - vec2(${mx(cx)}, ${my(cy)}))); p = mix(p, rotZ(p, vec2(${mx(cx)}, ${my(cy)}), ${ang}), w); }`;
const art = (id) => ({ outline: LINE[id].outline, ink: LINE[id].ink, details: [], dots: [], rings: [] });

// ---------- 薑餅人：在雪地蹦蹦跳跳 ----------
const gingerbread = {
  code: 81, id: 'gingerbread', name: '薑餅人', en: 'Gingerbread Man',
  tip: '薑餅人是用薑、肉桂和蜂蜜烤成的餅乾，身上的白線是糖霜畫的。',
  ...art('gingerbread'),
  size: 2.2, depth: 0.08, radius: 70,
  behavior: { type: 'walk', speed: 1.1, hop: true, lane: 0 },
  motion: `
    float kick = sin(t * 7.0);
    ${turn(`smoothstep(${mx(340)}, ${mx(310)}, p.x) * smoothstep(${my(400)}, ${my(370)}, p.y)`, 360, 300, '-kick * 0.3')}
    ${turn(`smoothstep(${mx(660)}, ${mx(690)}, p.x) * smoothstep(${my(400)}, ${my(370)}, p.y)`, 640, 300, '-kick * 0.3')}
    ${turn(`smoothstep(${my(470)}, ${my(510)}, p.y) * smoothstep(${mx(520)}, ${mx(490)}, p.x)`, 410, 470, 'kick * 0.2')}
    ${turn(`smoothstep(${my(470)}, ${my(510)}, p.y) * smoothstep(${mx(480)}, ${mx(510)}, p.x)`, 590, 470, 'kick * 0.2')}
  `,
};

// ---------- 雪人：在雪地搖搖擺擺地移動 ----------
const snowman = {
  code: 82, id: 'snowman', name: '雪人', en: 'Snowman',
  tip: '雪人是用滾大的雪球疊起來的，鼻子常用紅蘿蔔，太陽出來就會慢慢融化。',
  ...art('snowman'),
  size: 2.6, depth: 0.1, radius: 90,
  behavior: { type: 'walk', speed: 0.45, lane: 0 },
  motion: `
    // 整個身體左右搖擺（繞著底部）
    p = rotZ(p, vec2(${mx(500)}, ${my(605)}), sin(t * 3.2) * 0.13);
    // 樹枝手揮一揮
    ${turn(`smoothstep(${mx(375)}, ${mx(350)}, p.x) * smoothstep(${my(380)}, ${my(360)}, p.y)`, 365, 348, 'sin(t * 3.2 + 1.0) * 0.3')}
    ${turn(`smoothstep(${mx(625)}, ${mx(650)}, p.x) * smoothstep(${my(380)}, ${my(360)}, p.y)`, 635, 348, '-sin(t * 3.2 + 1.0) * 0.3')}
  `,
};

// ---------- 麋鹿：在天空飛翔，四隻腳做出奔跑動作 ----------
const reindeer = {
  code: 83, id: 'reindeer', name: '麋鹿', en: 'Reindeer',
  tip: '傳說聖誕老公公的雪橇是由麋鹿拉著，在聖誕夜飛過天空送禮物。',
  ...art('reindeer'),
  size: 3.0, depth: 0.08, radius: 70,
  behavior: { type: 'fly', speed: 1.6, turn: 0.8, yRange: [2.4, 5.4] },
  motion: `
    float run = sin(t * 7.0);
    // 前腳、後腳一開一合（像跳躍奔跑）
    ${turn(`smoothstep(${mx(595)}, ${mx(635)}, p.x) * smoothstep(${my(445)}, ${my(470)}, p.y)`, 620, 470, 'run * 0.3')}
    ${turn(`smoothstep(${mx(375)}, ${mx(335)}, p.x) * smoothstep(${my(420)}, ${my(450)}, p.y)`, 350, 465, 'run * 0.3')}
    // 尾巴搖一搖
    ${turn(`smoothstep(${mx(380)}, ${mx(330)}, p.x) * smoothstep(${my(410)}, ${my(380)}, p.y)`, 360, 385, 'sin(t * 9.0) * 0.18')}
    // 頭跟著跑步一點一點
    float head = smoothstep(${my(330)}, ${my(250)}, p.y) * smoothstep(${mx(420)}, ${mx(480)}, p.x);
    p.y += sin(t * 7.0 + 0.6) * 0.01 * head;
  `,
};

// ---------- 聖誕樹：固定在雪地上，彩燈閃爍 ----------
const treeLights = [[500, 200], [452, 250], [556, 244], [420, 336], [500, 326], [592, 348], [368, 462], [446, 472], [540, 458], [630, 470], [500, 510], [404, 508]];
const tree = {
  code: 84, id: 'xmastree', name: '聖誕樹', en: 'Christmas Tree',
  tip: '聖誕樹通常是冬天也綠油油的松樹或杉樹，掛上彩燈和裝飾，頂端放一顆星星。',
  ...art('xmastree'),
  size: 3.6, depth: 0.07, radius: 70,
  behavior: { type: 'stand', lane: 1 },
  motion: `
    float top = smoothstep(${my(600)}, ${my(20)}, p.y);
    p = rotZ(p, vec2(${mx(500)}, ${my(600)}), sin(t * 1.1) * 0.012 * top);
  `,
  fx: { lights: treeLights.map(([x, y]) => [x, y, 14]) },
};

// ---------- 小房子：固定在雪地上，窗戶發光、煙囪冒煙 ----------
const house = {
  code: 85, id: 'house', name: '小房子', en: 'Cozy House',
  tip: '下雪的冬天，屋子裡生起暖暖的爐火，煙就從煙囪冒出來。',
  ...art('house'),
  size: 3.6, depth: 0.07, radius: 80,
  behavior: { type: 'stand', lane: 1 },
  motion: '',
  fx: { windows: [[284, 401, 100, 104], [616, 401, 100, 104]], smoke: [676, 24] },
};

// ---------- 小火車：沿著鐵軌橫向行駛 ----------
const train = {
  code: 86, id: 'train', name: '小火車', en: 'Little Train',
  tip: '蒸汽火車燒煤炭把水煮成蒸汽，推動輪子前進，所以煙囪會一直冒煙。',
  ...art('train'),
  size: 3.2, depth: 0.08, radius: 80,
  behavior: { type: 'rail', speed: 1.3 },
  // 輪子跟著前進的速度轉
  motion: spin(333, 510, 84, '-t * 4.9') + spin(637, 510, 84, '-t * 4.9'),
  fx: { windows: [[256, 154, 190, 176]], smoke: [680, 96] },
};

export default [gingerbread, snowman, reindeer, tree, house, train];
