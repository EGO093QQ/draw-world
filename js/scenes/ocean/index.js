import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'ocean',
  name: '海洋',
  title: '我們的海洋',
  countText: (n) => `海裡有 ${n} 隻`,
  characters,
  createEnvironment,
  // 鏡頭水平看過去，背景圖層剛好鋪滿畫面
  camera: { pos: [0, 1, 12], look: [0, 1, -2] },
  // 角色活動範圍（世界座標）
  bounds: { x: [-11, 11], y: [-3.4, 3.6], z: [-7, 1.5] },
  maxPerKind: 0,
};
