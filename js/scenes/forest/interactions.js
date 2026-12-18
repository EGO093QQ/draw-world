// 森林的特色互動
// 代碼：61 松鼠、62 兔子、63 刺蝟、64 梅花鹿、65 貓頭鷹
export default (X) => {
  const { S } = X;
  return [
    {
      // 松鼠爬上梅花鹿的背
      id: 'squirrel-ride', a: [61], b: [64], range: 6, chance: 0.08, gap: 12,
      start(X, sq, deer) { X.rideOn(sq, deer, X.seat(0.25, 0.55), X.rand(6, 8), { icon: 'note', end: 'heart', mountIcon: 'wow' }); },
    },
    {
      // 兔子碰到刺蝟，刺蝟縮成刺球
      id: 'hedgehog-ball', a: [63], b: [62], range: 4, chance: 0.07, gap: 10,
      start(X, hh, rab) {
        X.play(hh, [S.wait(0.2, { face: rab }), S.say('wow'), S.curl(3, 0.9), S.wait(0.4), S.say('sweat')], []);
        X.play(rab, [S.wait(0.5, { face: hh }), S.say('wow', 0.3), S.hop(1, 0.8, 0.5, { face: hh }), S.flee(hh, 1.2, 1.8), S.wait(1.2, { face: hh }), S.say('sweat')], []);
      },
    },
    {
      // 兔子一起蹦蹦跳
      id: 'rabbit-hop', a: [62], chance: 0.08, gap: 16,
      when: (X, A) => X.byCode([62]).some((o) => o !== A && X.free(o) && X.lane(o) === X.lane(A)),
      start(X, lead) {
        const team = X.byCode([62]).filter((o) => o !== lead && X.free(o) && X.lane(o) === X.lane(lead)).slice(0, 4);
        const W = X.laneBox(lead), d = lead.group.position.x < 0 ? 1 : -1;
        const goal = X.spotX(lead, X.clamp(lead.group.position.x + d * 7, W.x[0], W.x[1]));
        X.play(lead, [S.say('note'), S.go(() => goal, 1.3, { timeout: 7, near: 0.3 }), S.hop(2, 0.6, 0.45), S.say('heart')], []);
        team.forEach((r, i) => X.play(r, [S.say('note', 0.3 + i * 0.2), S.follow(lead, i, 7, 2), S.hop(2, 0.6, 0.45), S.say('heart')], [lead]));
      },
    },
    {
      // ★ 貓頭鷹飛下來，停在梅花鹿的角上
      id: 'owl-antler', rare: true, a: [65], b: [64], range: 16, anyLane: true, chance: 0.06, gap: 40,
      start(X, owl, deer) { X.rideOn(owl, deer, X.seat(0.62, 1, { sink: 0.7 }), X.rand(7, 9), { icon: 'heart', end: 'note', mountIcon: 'wow' }); },
    },
  ];
};
