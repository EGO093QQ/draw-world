// 木柵茶山的特色互動
// 代碼：21 山羌、22 穿山甲、23 白鼻心、24 臺北樹蛙、25 臺灣獼猴、26 大赤鼯鼠
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 獼猴跳上山羌的背，騎一段
      id: 'monkey-ride', a: [25], b: [21], range: 6, chance: 0.08, gap: 12,
      start(X, monkey, muntjac) { X.rideOn(monkey, muntjac, X.seat(0.3, 0.62), X.rand(6, 8), { icon: 'note', end: 'heart', mountIcon: 'wow', bounce: 9 }); },
    },
    {
      // 樹蛙跳過穿山甲
      id: 'frog-leap', a: [24], b: [22], range: 4.5, chance: 0.08, gap: 8,
      start(X, frog, pang) {
        const d = Math.sign(pang.group.position.x - frog.group.position.x) || 1;
        const land = () => { const p = X.spotX(frog, pang.group.position.x + d * (X.halfW(pang) + X.halfW(frog) + 0.3)); p.y = X.groundY(frog); return p; };
        X.play(frog, [S.wait(0.4, { face: pang }), S.say('star'), S.arc(land, 1.1, X.height(pang) + 0.9), S.hop(1, 0.3), S.say('note')], []);
        X.play(pang, [S.wait(0.6, { face: frog }), S.say('wow'), S.wait(1.6, { face: frog })], []);
      },
    },
    {
      // 穿山甲被嚇到，縮成一顆球滾一下
      id: 'pangolin-curl', a: [22], b: [21, 23, 25], range: 3.5, chance: 0.06, gap: 10,
      start(X, pang, other) {
        X.play(pang, [S.wait(0.2, { face: other }), S.say('wow'), S.curl(3, 1.8), S.wait(0.5), S.say('sweat')], []);
        X.play(other, [S.wait(0.4, { face: pang }), S.say('wow', 0.4), S.wait(2.6, { face: pang })], []);
      },
    },
    {
      // ★ 大赤鼯鼠從高處滑翔下來，地上的動物一起抬頭看
      id: 'glide', rare: true, a: [26], chance: 0.05, gap: 40,
      when: (X) => X.creatures.some((c) => X.free(c) && X.isGround(c)),
      start(X, sq) {
        const d = sq.group.position.x < 0 ? 1 : -1;
        const from = new THREE.Vector3(-d * 10, 5.5, -1), to = new THREE.Vector3(d * 10, 5, -1);
        const low = -0.4, dur = 7;
        const route = (k) => new THREE.Vector3(from.x + (to.x - from.x) * k, from.y + (low - from.y) * Math.sin(k * Math.PI) ** 0.8 + (to.y - from.y) * k, -1 + Math.sin(k * Math.PI) * 1.5);
        X.play(sq, [S.go(() => from, 2.2, { timeout: 4, near: 0.4 }), S.say('star'), S.path(route, dur), S.say('note')], []);
        // 估計鼯鼠什麼時候飛到每隻動物上面
        const t0 = Math.min(4, sq.group.position.distanceTo(from) / (sq.ch.behavior.speed * 2.2));
        X.creatures.filter((c) => X.free(c) && X.isGround(c) && X.movable(c)).forEach((c) => {
          const k = X.clamp((c.group.position.x - from.x) / (to.x - from.x), 0, 1);
          const at = t0 + k * dur;
          X.play(c, [S.wait(Math.max(0, at - 1.2)), S.say('wow'), S.wait(2.6, { face: sq, look: 0.35 }), S.say(X.pick(['star', 'heart']))], [sq]);
        });
      },
    },
  ];
};
