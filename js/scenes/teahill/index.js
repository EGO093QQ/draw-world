import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'teahill',
  name: '木柵茶山',
  title: '木柵茶山',
  countText: (n) => `茶山有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  bounds: { x: [-11, 11], y: [0.5, 5.5], z: [-6, 1] },
  // 兩條步道：前方（z≈1）與後方（z≈-3.5）。高度依背景圖上步道的位置算出來
  walk: {
    y: -4.63, x: [-10, 10], z: [0.4, 1.6],
    lanes: [
      { y: -4.63, x: [-10, 10], z: [0.4, 1.6] },
      { y: -1.69, x: [-13, 13], z: [-3.9, -3.1] },
    ],
  },
};
