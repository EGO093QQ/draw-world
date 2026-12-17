import characters from './characters.js';
import { createEnvironment, LANES } from './scene.js';

export default {
  id: 'forest',
  name: '森林',
  title: '我們的森林',
  countText: (n) => `森林裡有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  bounds: { x: [-11, 11], y: [0, 5], z: [-6, 1] },
  walk: { ...LANES[0], lanes: LANES },
};
