// 貓空場景的角色（代碼 11–30 保留給貓空）
import { circle, ellipse, ribbon, mx, my } from '../../core/shapes.js';

// 四隻腳輪流擺動的動作程式。legs: [{x0,x1,px,py,ph}]（角色畫布座標）
function legMotion(legs, speed = 4, amp = 0.35) {
  return legs.map((l) => `
    {
      float w = smoothstep(${my(l.py - 10)}, ${my(l.py + 25)}, p.y) * smoothstep(${mx(l.x0 - 12)}, ${mx(l.x0 + 6)}, p.x) * smoothstep(${mx(l.x1 + 12)}, ${mx(l.x1 - 6)}, p.x);
      p = mix(p, rotZ(p, vec2(${mx(l.px)}, ${my(l.py)}), sin(t * ${speed.toFixed(1)} + ${l.ph.toFixed(2)}) * ${amp}), w);
    }`).join('');
}

function leg(x0, x1, top, bottom) {
  const r = (x1 - x0) / 2;
  return `M${x0} ${top}L${x1} ${top}L${x1} ${bottom - r}A${r} ${r} 0 0 1 ${x0} ${bottom - r}Z`;
}

// ---------- 貓空纜車車廂 ----------
const gondola = {
  code: 11, id: 'gondola', name: '貓空纜車', en: 'Maokong Gondola',
  tip: '幫車廂設計你自己的花色，窗戶裡也可以畫乘客！',
  outline: [
    'M440 22L560 22Q572 22 572 34L572 62Q572 74 560 74L440 74Q428 74 428 62L428 34Q428 22 440 22Z', // 夾在纜線上的抓手
    'M486 70L514 70L514 168L486 168Z',                                                                // 吊臂
    'M318 196Q500 132 682 196L682 214L318 214Z',                                                      // 車頂
    'M330 206L670 206Q712 206 714 250L724 520Q726 584 664 584L336 584Q274 584 276 520L286 250Q288 206 330 206Z', // 車廂
  ],
  details: [
    'M330 262L486 262L486 400L330 400Z', 'M514 262L670 262L670 400L514 400Z',  // 窗戶
    'M300 440L700 440', 'M296 470L704 470',                                     // 腰線
    'M500 410L500 580',                                                         // 門縫
  ],
  dots: [],
  rings: [circle(400, 520, 30), circle(600, 520, 30)],
  size: 2.6, depth: 0.12, radius: 60, faceCamera: true,
  behavior: { type: 'cable', speed: 1.1 },
  motion: `
    // 車廂輕輕晃
    float sw = sin(t * 1.3) * 0.04 * smoothstep(${my(120)}, ${my(400)}, p.y);
    p.x += sw;
  `,
};

// ---------- 臺灣藍鵲 ----------
const magpie = {
  code: 12, id: 'magpie', name: '臺灣藍鵲', en: 'Taiwan Blue Magpie',
  tip: '藍鵲有藍色身體、紅嘴巴和長長的尾巴，也可以畫成你喜歡的顏色！',
  outline: [
    'M462 292C500 236 590 222 670 228C760 236 812 270 818 306C800 352 720 372 640 368C560 362 492 336 462 292Z', // 身體
    ellipse(800, 262, 64, 56),                                                                                  // 頭
    'M850 246L936 272L850 294Z',                                                                                // 嘴
    'M486 286C380 300 220 326 52 324C66 342 70 352 62 372C232 372 404 336 512 310Z',                            // 長尾巴
    'M560 262C556 176 618 86 716 52C700 130 684 204 668 258Z',                                                  // 翅膀
  ],
  details: [
    'M140 330L128 370', 'M100 326L92 370',              // 尾巴斑紋
    'M600 240C620 180 650 130 690 90', 'M630 250C645 200 665 160 700 120', // 羽毛
    'M770 318C720 340 680 344 640 342',
  ],
  dots: [circle(818, 250, 9)],
  rings: [circle(818, 250, 17)],
  size: 2.4, depth: 0.05, radius: 55,
  behavior: { type: 'swim', speed: 2.1, yRange: [1.2, 6], turn: 1.2 },
  motion: `
    // 拍翅膀
    float wing = smoothstep(${my(262)}, ${my(220)}, p.y) * smoothstep(${mx(540)}, ${mx(580)}, p.x) * smoothstep(${mx(740)}, ${mx(700)}, p.x);
    p = mix(p, rotZ(p, vec2(${mx(615)}, ${my(258)}), sin(t * 9.0) * 0.7 - 0.2), wing);
    p.z += sin(t * 9.0) * 0.05 * wing;
    // 尾巴擺動
    float tail = smoothstep(${mx(480)}, ${mx(200)}, p.x);
    p.y += sin(t * 3.0 + p.x * 4.0) * 0.02 * tail;
  `,
};

// ---------- 大貓熊 ----------
const pandaLegs = [
  { x0: 282, x1: 352, px: 318, py: 420, ph: 0 }, { x0: 370, x1: 440, px: 405, py: 420, ph: 3.14 },
  { x0: 560, x1: 630, px: 595, py: 420, ph: 3.14 }, { x0: 648, x1: 718, px: 683, py: 420, ph: 0 },
];
const panda = {
  code: 13, id: 'panda', name: '大貓熊', en: 'Giant Panda',
  tip: '木柵動物園的明星！黑白配色，或畫成彩虹貓熊也可以。',
  outline: [
    ...pandaLegs.map((l) => leg(l.x0, l.x1, 400, 592)),
    'M246 330C246 214 380 176 520 184C650 192 726 250 734 330C740 392 706 448 650 462L330 462C276 448 246 398 246 330Z', // 身體
    circle(232, 300, 26),                                                                                              // 尾巴
    circle(726, 152, 40), circle(842, 158, 36),                                                                        // 耳朵
    ellipse(790, 262, 120, 108),                                                                                       // 頭
  ],
  details: [
    'M560 196C604 290 604 380 584 452',   // 肩膀黑帶
    ellipse(752, 252, 30, 24), ellipse(846, 256, 26, 22), // 眼圈
    'M820 320Q840 336 860 320',
  ],
  dots: [circle(756, 250, 8), circle(844, 254, 8), ellipse(800, 300, 16, 11)],
  rings: [],
  size: 2.6, depth: 0.09, radius: 80,
  behavior: { type: 'walk', speed: 0.7 },
  motion: legMotion(pandaLegs, 4.5, 0.32) + `
    float head = smoothstep(${mx(690)}, ${mx(720)}, p.x) * smoothstep(${my(420)}, ${my(380)}, p.y);
    p.y += sin(t * 4.5) * 0.008 * head;
  `,
};

// ---------- 台灣黑熊 ----------
const bearLegs = [
  { x0: 250, x1: 330, px: 290, py: 430, ph: 0 }, { x0: 350, x1: 430, px: 390, py: 430, ph: 3.14 },
  { x0: 590, x1: 670, px: 630, py: 430, ph: 3.14 }, { x0: 690, x1: 770, px: 730, py: 430, ph: 0 },
];
const bear = {
  code: 14, id: 'bear', name: '台灣黑熊', en: 'Formosan Black Bear',
  tip: '胸前有一個白色的 V 字，是台灣黑熊的招牌！',
  outline: [
    ...bearLegs.map((l) => leg(l.x0, l.x1, 400, 596)),
    'M220 340C214 230 330 170 500 168C660 166 780 220 790 320C796 400 760 456 700 470L300 470C246 456 222 404 220 340Z', // 身體
    circle(212, 300, 22),                                                                                             // 尾巴
    circle(770, 150, 32), circle(860, 162, 28),                                                                       // 耳朵
    'M720 200C760 160 860 160 900 210C920 236 930 258 960 270C990 284 990 324 956 334C920 344 880 344 840 350C780 356 730 330 716 290C708 260 708 226 720 200Z', // 頭＋鼻子
  ],
  details: [
    'M660 300L700 350L740 300',           // 胸前 V 字
    'M930 300Q930 316 912 318',
  ],
  dots: [circle(842, 236, 9), ellipse(970, 290, 15, 11)],
  rings: [circle(842, 236, 18)],
  size: 2.9, depth: 0.09, radius: 85,
  behavior: { type: 'walk', speed: 0.8 },
  motion: legMotion(bearLegs, 4.0, 0.3),
};

// ---------- 白鷺鷥 ----------
const egretLegs = [
  { x0: 494, x1: 536, px: 516, py: 350, ph: 0 }, { x0: 556, x1: 598, px: 574, py: 350, ph: 3.14 },
];
const egret = {
  code: 15, id: 'egret', name: '白鷺鷥', en: 'Egret',
  tip: '白鷺鷥常在田裡散步。羽毛可以加上淡淡的顏色或花紋。',
  outline: [
    ribbon([[516, 340], [510, 440], [500, 560]], 22, 14),
    ribbon([[574, 340], [580, 440], [590, 560]], 22, 14),
    'M470 568L540 568L540 584L470 584Z', 'M560 568L630 568L630 584L560 584Z', // 腳掌
    'M370 300C420 236 560 226 646 256C690 274 694 318 652 342C570 374 440 366 370 300Z',                      // 身體
    'M384 296L300 334L392 324Z',                                                                              // 尾羽
    'M618 274C666 206 640 146 682 96L716 112C684 150 706 222 664 292Z',                                       // 脖子
    ellipse(708, 100, 42, 28),                                                                                 // 頭
    'M740 90L868 108L740 114Z',                                                                                // 嘴
  ],
  details: ['M440 300C500 280 560 280 610 300', 'M460 320C520 304 580 306 620 320'],
  dots: [circle(716, 94, 7)],
  rings: [],
  size: 2.2, depth: 0.06, radius: 50,
  behavior: { type: 'walk', speed: 0.55 },
  motion: legMotion(egretLegs, 3.0, 0.3) + `
    float neck = smoothstep(${mx(610)}, ${mx(650)}, p.x) * smoothstep(${my(300)}, ${my(250)}, p.y);
    p.x += sin(t * 3.0) * 0.015 * neck;
  `,
};

export default [gondola, magpie, panda, bear, egret];
