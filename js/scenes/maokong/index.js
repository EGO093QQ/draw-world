import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'maokong',
  name: '貓空纜車',
  title: '貓空纜車',
  countText: (n) => `纜車附近有 ${n} 位朋友`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 0, 14], look: [0, 0, -2] },
  bounds: { x: [-11, 11], y: [-1, 6.5], z: [-6, 1] },
  // 纜線（兩條，方向相反）：位置對齊背景圖上畫的兩條繩子，sag 是中間往下垂的量
  cables: [
    { from: [-17.59, 4.2, -4], to: [17.59, 4.2, -4], sag: 0.71 },
    { from: [18.17, 3.72, -4.6], to: [-18.17, 3.72, -4.6], sag: 0.93 },
  ],
};
