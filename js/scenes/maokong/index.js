import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'maokong',
  name: '貓空纜車',
  title: '貓空纜車',
  countText: (n) => `纜車附近有 ${n} 位朋友`,
  characters,
  createEnvironment,
  camera: { pos: [0, -0.6, 12.5], look: [0, 1.0, -2] },
  bounds: { x: [-11, 11], y: [-1, 6], z: [-6, 1] },
  // 地上走的角色：地面高度與前後範圍
  walk: { y: -3.4, x: [-11, 11], z: [-2.4, 1.6] },
  // 纜線（兩條，方向相反）
  cables: [
    { from: [-24, 3.0, -3.6], to: [24, 6.4, -3.6] },
    { from: [24, 6.4, -5.0], to: [-24, 3.0, -5.0] },
  ],
};
