// 宇宙的特色互動
// 代碼：31 火箭、32 太空梭、33 幽浮、34 太空人、35 外星人
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  return [
    {
      // 幽浮用光束把太空人吸起來，再放回去
      id: 'ufo-beam', a: [33], b: [34], range: 9, chance: 0.08, gap: 16,
      start(X, ufo, man) {
        const up = () => man.group.position.clone().add(new THREE.Vector3(0, X.height(man) * 0.5 + X.height(ufo) * 0.5 + 2.4, 0));
        const above = up();
        above.y = Math.min(above.y, X.scene.bounds.y[1] + 0.5);
        X.play(ufo, [S.go(() => above, 2.2, { timeout: 2.5, endless: true }), S.wait(6, { bob: false }), S.say('star'), S.wait(0.5)], [man]);
        let y0 = 0;
        X.play(man, [
          S.wait(2.5, { bob: false }),
          S.say('wow'),
          S.custom(2.2, (c, dt, k) => { const ty = ufo.group.position.y + ufo.minY * X.scl(ufo) * 0.6 - c.maxY * X.scl(c); c.group.position.y = y0 + (ty - y0) * k * k * (3 - 2 * k); c.group.position.x += (ufo.group.position.x - c.group.position.x) * Math.min(1, dt * 3); c.mesh.rotation.z = Math.sin(k * 20) * 0.25; }, (c) => { y0 = c.group.position.y; }),
          S.wait(0.9, { wiggle: 0.2, bob: false }),
          S.custom(2, (c, dt, k) => { const ty = ufo.group.position.y + ufo.minY * X.scl(ufo) * 0.6 - c.maxY * X.scl(c); c.group.position.y = ty + (y0 - ty) * k * k * (3 - 2 * k); c.mesh.rotation.z = Math.sin(k * 12) * 0.12; }),
          S.say('heart'), S.wait(0.6),
        ], [ufo]);
        X.after(2.4, () => X.alive(ufo) && X.beam(ufo, () => y0 - X.height(man) * 0.6, 5.6));
      },
    },
    {
      // 外星人跟太空人揮手
      id: 'alien-wave', a: [35], b: [34], range: 7, chance: 0.06, gap: 10,
      start(X, alien, man) {
        const [L, R] = alien.group.position.x <= man.group.position.x ? [alien, man] : [man, alien];
        const [a, b] = X.facePair(L, R, 1.3);
        for (const [me, you, at, icon] of [[L, R, a, L === alien ? 'heart' : 'note'], [R, L, b, R === alien ? 'heart' : 'note']]) {
          X.play(me, [S.go(() => at, 4, { timeout: 2, face: you }), S.say(icon, me === alien ? 0 : 0.6), S.wait(2.2, { face: you, wiggle: 0.22 }), S.wait(0.6, { face: you })], [you]);
        }
      },
    },
    {
      // 火箭和太空梭比賽衝刺
      id: 'race', a: [31], b: [32], range: 10, chance: 0.08, gap: 18,
      start(X, rocket, shuttle) {
        const pa = rocket.group.position, pb = shuttle.group.position;
        const d = (pa.x + pb.x) / 2 < 0 ? 1 : -1;
        const x0 = X.clamp((pa.x + pb.x) / 2 - d * 2, -8, 8), y0 = X.clamp((pa.y + pb.y) / 2, -1.5, 2.5);
        const start = [new THREE.Vector3(x0, y0 + 1.1, -0.5), new THREE.Vector3(x0, y0 - 1.1, 0)];
        const win = Math.random() < 0.5 ? rocket : shuttle;
        [rocket, shuttle].forEach((c, i) => {
          const v = (c === win ? 6.5 : 5.8) / c.ch.behavior.speed;
          X.play(c, [S.go(() => start[i], 3, { timeout: 2.4, endless: true }), S.wait(0.4, { face: x0 + d * 10 }), S.say('wow', i * 0.1), S.wait(1, { face: x0 + d * 10, wiggle: 0.04 }), S.dash(d, 0, 2.6, v), S.wait(0.3), S.say(c === win ? 'star' : 'sweat'), S.wait(0.8)], [i ? rocket : shuttle]);
        });
      },
    },
    {
      // ★ 太空人抓著火箭尾巴，被拖著飛一圈
      id: 'tow', rare: true, a: [34], b: [31], range: 9, chance: 0.06, gap: 40,
      start(X, man, rocket) {
        const tail = X.grab(0.22, { back: 0.7 });
        let center, rx = 5, ry = 2.2, dir;
        const loop = (k) => {
          const a = k * Math.PI * 2;
          return new THREE.Vector3(center.x + dir * rx * Math.sin(a), center.y + ry * (1 - Math.cos(a)) * (dir > 0 ? 1 : 1) * 0.5 * (center.y > 1 ? -1 : 1), center.z);
        };
        X.play(rocket, [S.wait(2.8, { face: man }), S.say('star'), S.custom(0, null, (c) => { center = c.group.position.clone(); dir = center.x < 0 ? 1 : -1; center.x = X.clamp(center.x, -5, 5); }), S.path(loop, 8), S.say('note')], [man]);
        X.play(man, [S.say('star'), S.go((c) => tail(rocket, c, X.scl(c)), 6, { timeout: 2.8, near: 0.2 }), S.say('wow'), S.ride(rocket, tail, 8.6, { wiggle: 0.25, anim: 1.5 }), S.say('heart'), S.wait(1)], [rocket]);
      },
    },
  ];
};
