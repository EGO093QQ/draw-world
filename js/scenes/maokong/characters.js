// 貓空纜車場景的角色（代碼 11–20；木柵茶山用 21–30）。
// 線稿是 EGO 提供的圖，描成路徑放在 lineart.js（原圖在 /mnt/project-files/maokong-art/lineart/）。
import { mx, my, wingFlap } from '../../core/shapes.js';
import LINE from './lineart.js';

const art = (id) => ({ outline: LINE[id].outline, ink: LINE[id].ink, details: [], dots: [], rings: [] });

// 車廂掛在纜線上輕輕晃（抓手不動，越下面晃越多）
const swing = `
    float sw = sin(t * 1.3) * 0.04 * smoothstep(${my(120)}, ${my(400)}, p.y);
    p.x += sw;
`;

// ---------- 貓空纜車：圓角車廂 ----------
const gondola = {
  code: 11, id: 'gondola', name: '圓角車廂', en: 'Maokong Gondola',
  tip: '幫車廂設計你自己的花色，窗戶裡也可以畫乘客！',
  ...art('gondola'),
  size: 2.6, depth: 0.12, radius: 60, faceCamera: true,
  behavior: { type: 'cable', speed: 1.1 },
  motion: swing,
};

// ---------- 貓空纜車：折角車廂 ----------
const gondola2 = {
  code: 13, id: 'gondola2', name: '折角車廂', en: 'Maokong Gondola (angular)',
  tip: '有稜有角的車廂，每一面都可以塗不同的顏色！',
  ...art('gondola2'),
  size: 2.6, depth: 0.12, radius: 60, faceCamera: true,
  behavior: { type: 'cable', speed: 1.1 },
  motion: swing,
};

// ---------- 臺灣藍鵲 ----------
const magpie = {
  code: 12, id: 'magpie', name: '臺灣藍鵲', en: 'Taiwan Blue Magpie',
  tip: '藍鵲有藍色身體、紅嘴巴和長長的尾巴，也可以畫成你喜歡的顏色！',
  ...art('magpie'),
  size: 2.8, depth: 0.05, radius: 55,
  behavior: { type: 'swim', speed: 2.1, yRange: [1.2, 6], turn: 1.2 },
  motion: wingFlap({ a: [450, 450], b: [690, 320], pivot: [620, 385], xMin: 330, xMax: 690, yMax: 405, speed: 9 }) + `
    // 長尾巴上下擺
    float tail = smoothstep(${mx(470)}, ${mx(150)}, p.x);
    p.y += sin(t * 3.0 + p.x * 4.0) * 0.02 * tail;
  `,
};

// ---------- 領角鴞 ----------
const owl = {
  code: 16, id: 'owl', name: '領角鴞', en: 'Collared Scops Owl',
  tip: '領角鴞頭上有兩撮像耳朵的羽毛，大大的眼睛晚上看得很清楚！',
  ...art('owl'),
  size: 2.2, depth: 0.07, radius: 60,
  behavior: { type: 'swim', speed: 1.5, yRange: [1.5, 6], turn: 1 },
  motion: wingFlap({ a: [250, 420], b: [580, 300], pivot: [530, 340], xMax: 570, yMax: 400, speed: 7 }) + `
    float tail = smoothstep(${mx(330)}, ${mx(170)}, p.x) * smoothstep(${my(400)}, ${my(440)}, p.y);
    p.y += sin(t * 3.0) * 0.015 * tail;
  `,
};

// ---------- 大冠鷲 ----------
const eagle = {
  code: 17, id: 'eagle', name: '大冠鷲', en: 'Crested Serpent Eagle',
  tip: '大冠鷲常在山上盤旋，會發出「忽溜～忽溜～」的叫聲。尾巴有一條白色帶子。',
  ...art('eagle'),
  size: 3.0, depth: 0.06, radius: 55,
  behavior: { type: 'swim', speed: 1.7, yRange: [2.5, 6.5], turn: 0.7 },
  // 大鳥拍得慢、幅度小，比較像在滑翔
  motion: wingFlap({ a: [300, 430], b: [640, 360], pivot: [580, 380], xMax: 640, yMax: 428, speed: 3.5, amp: 0.25, bias: 0.1 }),
};

// ---------- 綠繡眼 ----------
const whiteeye = {
  code: 18, id: 'whiteeye', name: '綠繡眼', en: 'White-eye',
  tip: '綠繡眼是黃綠色的小鳥，眼睛旁邊有一圈白色的眼圈。',
  ...art('whiteeye'),
  size: 1.5, depth: 0.08, radius: 70,
  behavior: { type: 'swim', speed: 2.6, yRange: [0.5, 5.5], turn: 1.8 },
  motion: wingFlap({ a: [260, 425], b: [590, 325], pivot: [550, 330], xMax: 565, yMax: 428, speed: 14, amp: 0.32 }),
};

export default [gondola, gondola2, magpie, owl, eagle, whiteeye];
