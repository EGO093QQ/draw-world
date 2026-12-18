// 學校操場的特色互動
// 代碼：71 男生、72 女生、73 校狗、74 麻雀、75 紙飛機
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 男生女生碰面擊掌
      id: 'high-five', a: [71, 72], b: [71, 72], range: 4.5, chance: 0.07, gap: 9,
      start(X, A, B) {
        const [L, R] = A.group.position.x <= B.group.position.x ? [A, B] : [B, A];
        const [a, b] = X.facePair(L, R, 0.62);
        for (const [me, you, at] of [[L, R, a], [R, L, b]]) {
          X.play(me, [S.go(() => at, 1.5, { timeout: 1.6, endless: true, face: you }), S.wait(0.3, { face: you }), S.hop(1, 0.7, 0.6, { face: you }), S.say('note'), S.wait(1, { face: you })], [you]);
        }
        // 跳到最高點時拍手：冒出星星
        X.after(2.2, () => {
          if (!X.alive(L) || !X.alive(R)) return;
          const mid = L.group.position.clone().add(R.group.position).multiplyScalar(0.5);
          mid.y = Math.max(X.topY(L), X.topY(R)) - 0.3; mid.z += 0.4;
          X.emote(L, 'star');
          X.fx.spray(mid, new THREE.Vector3(0, 1.5, 0), 14, { color: '#ffe066', size: 0.3, spread: 1.6, grav: 2, life: 0.9 });
        });
      },
    },
    {
      // 校狗追紙飛機
      id: 'dog-plane', a: [73], b: [75], range: 18, anyLane: true, chance: 0.08, gap: 16,
      start(X, dog, plane) {
        const W = X.laneBox(dog), d = dog.group.position.x < 0 ? 1 : -1;
        const low = W.y + X.height(dog) + 1.4;
        const x0 = X.clamp(dog.group.position.x - d * 2, W.x[0], W.x[1]), x1 = X.clamp(x0 + d * 11, W.x[0] - 1, W.x[1] + 1);
        const route = (k) => new THREE.Vector3(x0 + (x1 - x0) * k, low + Math.sin(k * Math.PI * 3) * 0.4 + k * 1.5, dog.group.position.z - 0.3);
        X.play(plane, [S.go(() => route(0), 2.2, { timeout: 3, near: 0.4 }), S.path(route, 6), S.say('star')], []);
        X.play(dog, [S.wait(1.5, { face: plane, look: 0.25 }), S.say('wow'), S.go((c) => X.spotX(c, plane.group.position.x - d * 0.4), 2.4, { timeout: 5.5, endless: true }), S.hop(2, 0.8, 0.5), S.say('heart')], [plane]);
      },
    },
    {
      // 麻雀停在小朋友頭上
      id: 'sparrow-head', a: [74], b: [71, 72], range: 14, anyLane: true, chance: 0.08, gap: 12,
      start(X, bird, kid) { X.rideOn(bird, kid, X.seat(0.25, 0.75, { sink: 0.7 }), X.rand(5, 7), { icon: 'note', end: 'heart', mountIcon: 'wow' }); },
    },
    {
      // ★ 校狗搖尾巴跟著小朋友走一段，最後小朋友摸摸牠
      id: 'dog-follow', rare: true, a: [73], b: [71, 72], range: 8, chance: 0.06, gap: 40,
      start(X, dog, kid) {
        const W = X.laneBox(kid), d = kid.group.position.x < 0 ? 1 : -1;
        const goal = X.spotX(kid, X.clamp(kid.group.position.x + d * 6, W.x[0], W.x[1]));
        X.play(kid, [S.wait(0.6, { face: dog }), S.say('wow'), S.go(() => goal, 1, { timeout: 6.5, endless: true }), S.wait(0.5, { face: dog }), S.wait(1.6, { face: dog, look: -0.2 }), S.say('heart'), S.wait(0.8, { face: dog })], [dog]);
        X.play(dog, [S.say('heart'), S.wait(0.6, { face: kid, wiggle: 0.08 }), S.follow(kid, 0, 6.5, 1.3), S.wait(0.3, { face: kid }), S.hop(2, 0.3, 0.4, { face: kid, wiggle: 0.1 }), S.say('heart'), S.wait(1.4, { face: kid, wiggle: 0.1 })], [kid]);
      },
    },
  ];
};
