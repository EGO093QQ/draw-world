import characters from './characters.js';
import { createEnvironment, LANES, RAIL } from './scene.js';

export default {
  id: 'xmas',
  name: 'Merry LXmas',
  tag: '限時活動',
  title: 'Merry LXmas',
  countText: (n) => `雪地裡有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  // 麋鹿在天空飛（各角色用 behavior.yRange 再限制高度）
  bounds: { x: [-11, 11], y: [2.4, 5.5], z: [-6, 1] },
  walk: { ...LANES[0], lanes: LANES },
  // 學生畫的小火車在鐵軌上跑
  rail: RAIL,
};
