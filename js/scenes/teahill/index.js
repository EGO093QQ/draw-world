import characters from './characters.js';
import { createEnvironment } from './scene.js';

export default {
  id: 'teahill',
  name: '木柵茶山',
  title: '木柵茶山',
  countText: (n) => `茶山有 ${n} 位朋友`,
  characters,
  createEnvironment,
  camera: { pos: [0, -0.6, 12.5], look: [0, 1.0, -2] },
  bounds: { x: [-11, 11], y: [-1, 6], z: [-6, 1] },
  walk: { y: -3.4, x: [-11, 11], z: [-2.4, 1.6] },
};
