// 大草原的特色互動
// 代碼：51 獅子、52 長頸鹿、53 斑馬、54 大象、55 鴕鳥
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 獅子追斑馬（追不到）
      id: 'lion-chase', a: [51], b: [53], range: 7, chance: 0.08, gap: 14,
      start(X, lion, zebra) { X.chase(lion, zebra, 4, { predMul: 2.1, preyMul: 2.2 }); },
    },
    {
      // 長頸鹿跟鴕鳥站在一起比高
      id: 'height', a: [55], b: [52], range: 7, chance: 0.06, gap: 14,
      start(X, os, gi) {
        const d = X.dirOf(gi);
        const side = () => X.spotX(os, gi.group.position.x - d * (X.halfW(gi) + X.halfW(os)) * 1.0, 0.25);
        // 身體往上伸長（腳踩在地上不動），再縮回來
        const stretch = (amt) => S.custom(2.4, (c, dt, k) => { const e = Math.sqrt(Math.max(0, Math.sin(Math.min(1, k * 1.6) * Math.PI))); c.mesh.scale.set(1 - amt * 0.3 * e, 1 + amt * e, 1); c.group.position.y = X.groundY(c) - c.minY * X.scl(c) * amt * e; });
        X.play(gi, [S.wait(2.2, { face: d * 10 + gi.group.position.x }), stretch(0.12), S.say('star'), S.wait(1.2), S.say('note')], [os]);
        X.play(os, [S.go(side, 1.8, { timeout: 2.2, endless: true }), S.wait(0.1, { face: d * 10 + gi.group.position.x }), stretch(0.16), S.say('wow'), S.hop(2, 0.4, 0.45), S.say('sweat'), S.wait(0.6)], [gi]);
      },
    },
    {
      // 斑馬成群一起跑
      id: 'zebra-herd', a: [53], chance: 0.08, gap: 16,
      when: (X, A) => X.byCode([53]).some((o) => o !== A && X.free(o) && X.lane(o) === X.lane(A)),
      start(X, lead) {
        const herd = X.byCode([53]).filter((o) => o !== lead && X.free(o) && X.lane(o) === X.lane(lead)).slice(0, 4);
        const W = X.laneBox(lead), d = lead.group.position.x < 0 ? 1 : -1;
        const goal = X.spotX(lead, d > 0 ? W.x[1] : W.x[0]);
        X.play(lead, [S.say('note'), S.go(() => goal, 2.2, { timeout: 6, near: 0.3 }), S.wait(0.8), S.say('star')], []);
        herd.forEach((z, i) => X.play(z, [S.say('note', 0.3 + i * 0.2), S.follow(lead, i, 6.5, 3)], [lead]));
      },
    },
    {
      // ★ 大象用鼻子噴水，附近的動物被噴到跳起來
      id: 'spray', rare: true, a: [54], chance: 0.05, gap: 40,
      when: (X, el) => X.creatures.some((o) => o !== el && X.free(o) && X.lane(o) === X.lane(el) && X.dist(o, el) < 7),
      start(X, el) {
        const near = X.creatures.filter((o) => o !== el && X.free(o) && X.lane(o) === X.lane(el) && X.dist(o, el) < 7);
        const tgt = near.sort((a, b) => X.dist(a, el) - X.dist(b, el))[0];
        const d = Math.sign(tgt.group.position.x - el.group.position.x) || 1;
        X.play(el, [S.wait(0.6, { face: tgt }), S.say('note'), S.wait(1.6, { face: tgt, look: 0.18 }), S.wait(0.8, { face: tgt }), S.say('star')], []);
        X.after(0.9, () => {
          if (!X.alive(el)) return;
          const tip = X.world(el, X.peak(el.ch, 0.85, 1));
          tip.z += 0.3;
          X.fx.spray(tip, new THREE.Vector3(d * 3.6, 3.2, 0.3), 34, { stagger: 0.025, life: 1.3, size: 0.28, color: '#7fd0ff', spread: 0.5 });
        });
        near.filter((o) => (o.group.position.x - el.group.position.x) * d > 0).forEach((o, i) => {
          X.play(o, [S.wait(1.7 + i * 0.1), S.say(i % 2 ? 'sweat' : 'wow'), S.hop(2, 0.8, 0.5), S.wait(0.8, { face: el })], []);
        });
      },
    },
  ];
};
