// 場景登記處：新增場景（太空、草原、城市…）只要在 SCENES 加一行，
// 並在 js/scenes/<id>/ 放 characters.js 與 scene.js。
import ocean from '../scenes/ocean/index.js';
import maokong from '../scenes/maokong/index.js';
import teahill from '../scenes/teahill/index.js';

export const SCENES = [ocean, maokong, teahill];

export function getScene(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}

const byCode = new Map();
for (const s of SCENES) for (const c of s.characters) {
  if (byCode.has(c.code)) console.error('角色代碼重複：', c.code, c.id);
  c.scene = s.id;
  byCode.set(c.code, c);
}

export function getCharacter(code) { return byCode.get(code); }
export function allCharacters() { return [...byCode.values()]; }
