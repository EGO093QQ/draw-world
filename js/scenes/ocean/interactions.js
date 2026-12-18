// 海洋的特色互動（共通的打招呼、歡迎、結隊寫在 js/core/social.js）
// 代碼：1 小丑魚、2 鯊魚、3 海龜、4 章魚、5 水母、6 螃蟹
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 鯊魚追小丑魚，小丑魚躲到章魚旁邊
      id: 'shark-chase', a: [2], b: [1], range: 8, chance: 0.08, gap: 14,
      start(X, shark, fish) {
        const octo = X.byCode([4]).filter((o) => X.free(o) && X.dist(o, fish) < 12).sort((a, b) => X.dist(a, fish) - X.dist(b, fish))[0];
        if (!octo) return X.chase(shark, fish, 3.5);
        const hide = () => octo.group.position.clone().add(new THREE.Vector3(-X.dirOf(shark) * X.halfW(octo) * 0.7, 0.1, -0.4));
        X.play(shark, [X.S.say('angry'), S.chase(fish, 2.6, 1.6), S.wait(1.2, { face: octo }), S.say('sweat'), S.wait(0.8)], [fish]);
        X.play(fish, [S.say('wow'), S.go(hide, 3, { timeout: 3, near: 0.2 }), S.go(hide, 1, { timeout: 2, endless: true, face: shark }), S.say('heart')], [octo]);
        X.play(octo, [S.wait(2, { face: shark }), S.say('angry'), S.wait(1.4, { face: shark, wiggle: 0.12 })], []);
      },
    },
    {
      // 小丑魚搭海龜便車
      id: 'turtle-ride', a: [1], b: [3], range: 7, chance: 0.08, gap: 12,
      start(X, fish, turtle) { X.rideOn(fish, turtle, X.seat(0.3, 0.6, { sink: 0.6 }), X.rand(6, 8), { icon: 'note', end: 'heart', mountIcon: 'note' }); },
    },
    {
      // 螃蟹對章魚揮鉗子
      id: 'crab-wave', a: [6], b: [4], range: 6, chance: 0.06, gap: 10,
      start(X, crab, octo) {
        X.play(crab, [S.wait(0.3, { face: octo }), S.say('wow'), S.wait(1.8, { face: octo, wiggle: 0.18 }), S.hop(1, 0.3), S.say('note')], [octo]);
        X.play(octo, [S.wait(0.8, { face: crab }), S.say('heart'), S.hop(2, 0.35, 0.5), S.wait(0.6)], [crab]);
      },
    },
    {
      // ★ 鯊魚游過，小魚一起散開，再慢慢聚回來
      id: 'scatter', rare: true, a: [2], chance: 0.05, gap: 40,
      when: (X, shark) => X.byCode([1]).filter((f) => X.free(f) && X.dist(f, shark) < 9).length >= 2,
      start(X, shark) {
        const fish = X.byCode([1]).filter((f) => X.free(f) && X.dist(f, shark) < 9);
        const d = X.dirOf(shark);
        X.play(shark, [S.say('angry'), S.dash(d, 0, 3.5, 1.5)], []);
        const meet = new THREE.Vector3(0, 0, 0);
        fish.forEach((f) => meet.add(f.group.position)); meet.divideScalar(fish.length);
        meet.x = X.clamp(meet.x - d * 3, -8, 8);
        fish.forEach((f, i) => {
          const spot = meet.clone().add(new THREE.Vector3((i % 3 - 1) * 1.3, (Math.floor(i / 3) - 0.5) * 0.9 + (i % 2) * 0.3, X.rand(-0.5, 0.5)));
          X.play(f, [S.say('wow', i * 0.08), S.flee(shark, 1.6, 2.4), S.wait(0.8), S.go(() => spot, 1.1, { timeout: 4, near: 0.3 }), S.say('heart', i * 0.15), S.wait(1.2, { face: meet.x + 0.01 })], []);
        });
      },
    },
  ];
};
