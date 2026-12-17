import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'space',
  name: '宇宙',
  title: '我們的宇宙',
  countText: (n) => `宇宙裡有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  // 大家都在太空裡飄，整個畫面都可以去
  bounds: { x: [-11, 11], y: [-4.5, 5], z: [-6, 1.5] },
};
