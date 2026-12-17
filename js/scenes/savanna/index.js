import characters from './characters.js';
import { createEnvironment, LANES } from './scene.js';

export default {
  id: 'savanna',
  name: '大草原',
  title: '我們的大草原',
  countText: (n) => `草原上有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  bounds: { x: [-11, 11], y: [1, 5.5], z: [-6, 1] },
  walk: { ...LANES[0], lanes: LANES },
};
