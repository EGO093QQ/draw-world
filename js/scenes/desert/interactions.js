// 沙漠的特色互動
// 代碼：41 駱駝、42 耳廓狐、43 蜥蜴、44 蠍子、45 禿鷹
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 蠍子跟蜥蜴對峙，蜥蜴嚇得逃走
      id: 'scorpion-scare', a: [44], b: [43], range: 4.5, chance: 0.07, gap: 10,
      start(X, sc, liz) {
        X.play(sc, [S.wait(0.3, { face: liz }), S.say('angry'), S.wait(1.4, { face: liz, wiggle: 0.12 }), S.hop(1, 0.3, 0.5, { face: liz }), S.wait(1.5, { face: liz })], [liz]);
        X.play(liz, [S.wait(0.6, { face: sc }), S.say('wow'), S.hop(1, 0.6, 0.45, { face: sc }), S.wait(0.4, { face: sc, wiggle: 0.08 }), S.flee(sc, 2.5, 2.6), S.say('sweat')], [sc]);
      },
    },
    {
      // 耳廓狐跳上駱駝的背
      id: 'fennec-ride', a: [42], b: [41], range: 6, chance: 0.08, gap: 12,
      start(X, fox, camel) { X.rideOn(fox, camel, X.seat(0.28, 0.62), X.rand(6, 8), { icon: 'note', end: 'heart', mountIcon: 'heart' }); },
    },
    {
      // 禿鷹在休息的動物上空盤旋
      id: 'vulture-circle', a: [45], b: [41, 42, 43, 44], range: 16, anyLane: true, chance: 0.08, gap: 16,
      start(X, v, prey) {
        const yr = v.ch.behavior.yRange;
        const top = () => { const p = prey.group.position; return new THREE.Vector3(p.x, Math.min(X.topY(prey) + 2.4, yr[1]), p.z - 0.5); };
        let c0;
        const circle = (k) => { const a = k * Math.PI * 4; return new THREE.Vector3(c0.x + Math.sin(a) * 2, c0.y + Math.sin(a * 2) * 0.2, c0.z - 1 + Math.cos(a) * 1.2); };
        X.play(v, [S.go(top, 1.4, { timeout: 4, near: 0.5 }), S.custom(0, null, () => { c0 = top(); c0.z += 1; }), S.path(circle, 7), S.say('sweat')], [prey]);
        X.play(prey, [S.wait(2.5), S.say('wow'), S.wait(5.5, { face: v, look: 0.3 }), S.say('angry')], [v]);
      },
    },
    {
      // ★ 駱駝停下休息，耳廓狐和蜥蜴躲到牠的影子下乘涼
      id: 'shade', rare: true, a: [41], chance: 0.05, gap: 40,
      when: (X, camel) => X.byCode([42, 43]).some((o) => X.free(o) && X.lane(o) === X.lane(camel) && X.dist(o, camel) < 10),
      start(X, camel) {
        const smalls = X.byCode([42, 43]).filter((o) => X.free(o) && X.lane(o) === X.lane(camel) && X.dist(o, camel) < 10).slice(0, 3);
        const dur = 10;
        X.play(camel, [S.say('sweat'), S.wait(dur - 0.8), S.say('heart'), S.wait(0.8)], []);
        X.shadow(camel, dur);
        smalls.forEach((o, i) => {
          const off = (i - (smalls.length - 1) / 2) * 0.8;
          X.play(o, [S.say('sweat', 0.3), S.go((c) => X.spotX(c, camel.group.position.x + off, 0.35), 1.6, { timeout: 4, near: 0.2 }), S.wait(0.3, { face: camel }), S.say(i ? 'heart' : 'zzz'), S.wait(Math.max(2, dur - 5.5), { face: camel.group.position.x - off }), S.say('note')], [camel]);
        });
      },
    },
  ];
};
