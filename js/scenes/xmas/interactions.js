// Merry LXmas 的特色互動（場景本身在另一個更新裡）
// 代碼：81 薑餅人、82 雪人、83 麋鹿、84 聖誕樹、85 小房子、86 小火車
import * as THREE from '../../lib/three.module.min.js';

export default (X) => {
  const { S } = X;
  const hand = (c) => { const p = c.group.position.clone(); p.y = X.topY(c) - X.height(c) * 0.35; p.x += X.dirOf(c) * X.halfW(c) * 0.4; p.z += 0.3; return p; };
  return [
    {
      // 雪人和薑餅人互丟雪球
      id: 'snowball', a: [82], b: [81], range: 8, chance: 0.06, gap: 12,
      start(X, sm, gb) {
        const [L, R] = sm.group.position.x <= gb.group.position.x ? [sm, gb] : [gb, sm];
        const [a, b] = X.facePair(L, R, 2.2);
        const go = (c, at, other) => S.go(() => at, 1.6, { timeout: 1.5, endless: true, face: other });
        X.play(sm, [go(sm, sm === L ? a : b, gb), S.wait(2.8, { face: gb }), S.say('wow'), S.wait(0.6, { face: gb, wiggle: 0.15 }), S.say('heart'), S.wait(0.8, { face: gb })], [gb]);
        X.play(gb, [go(gb, gb === L ? a : b, sm), S.wait(1.3, { face: sm }), S.say('wow'), S.hop(1, 0.5, 0.5, { face: sm }), S.wait(1, { face: sm }), S.say('note'), S.wait(1, { face: sm })], [sm]);
        X.after(2.0, () => X.alive(sm) && X.alive(gb) && X.fx.throw(hand(sm), gb, { dur: 0.8, lift: 1.4, size: 0.6 }));
        X.after(3.5, () => X.alive(sm) && X.alive(gb) && X.fx.throw(hand(gb), sm, { dur: 0.8, lift: 1.4, size: 0.6 }));
        X.after(2.8, () => X.alive(gb) && X.fx.spray(hand(gb), new THREE.Vector3(0, 1, 0), 8, { tex: 'ball', add: false, color: '#ffffff', size: 0.16, spread: 1.4, life: 0.6 }));
        X.after(4.3, () => X.alive(sm) && X.fx.spray(hand(sm), new THREE.Vector3(0, 1, 0), 8, { tex: 'ball', add: false, color: '#ffffff', size: 0.16, spread: 1.4, life: 0.6 }));
      },
    },
    {
      // 麋鹿飛過聖誕樹，樹上的燈閃得更亮
      id: 'reindeer-tree', a: [83], b: [84], range: 18, anyLane: true, chance: 0.08, gap: 14,
      start(X, rd, tree) {
        const tp = tree.group.position;
        const over = new THREE.Vector3(tp.x, Math.max(X.topY(tree) + 1.4, 2.6), tp.z + 0.6);
        const loop = (k) => { const a = k * Math.PI * 2; return new THREE.Vector3(over.x + Math.sin(a) * 2.2, over.y + Math.sin(a * 2) * 0.25, over.z - 1 + Math.cos(a) * 1); };
        X.play(rd, [S.go(() => loop(0), 1.6, { timeout: 4, near: 0.4 }), S.say('star'), S.path(loop, 4.5), S.say('heart')], [tree]);
        X.after(2.5, () => X.alive(tree) && X.sparkle(tree, 6, 24));
      },
    },
    {
      // ★ 小火車經過時，大家轉頭揮手跳起來
      id: 'train-wave', rare: true, a: [86], chance: 0.08, gap: 30,
      when: (X, tr) => X.creatures.some((c) => X.free(c) && X.movable(c) && X.isGround(c) && Math.abs(c.group.position.x - tr.group.position.x) < 6),
      start(X, tr) {
        X.emote(tr, 'note');
        X.creatures.filter((c) => X.free(c) && X.movable(c) && X.isGround(c) && Math.abs(c.group.position.x - tr.group.position.x) < 8).forEach((c, i) => {
          X.play(c, [S.wait(0.2 + i * 0.15, { face: tr }), S.say(X.pick(['note', 'star', 'heart'])), S.hop(2, 0.5, 0.5, { face: tr, wiggle: 0.12 }), S.wait(2, { face: tr, wiggle: 0.1 })], [tr]);
        });
      },
    },
  ];
};
