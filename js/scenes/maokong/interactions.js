// 貓空纜車的特色互動
// 代碼：11 纜車、12 臺灣藍鵲、16 領角鴞、17 大冠鷲、18 綠繡眼
import * as THREE from '../../lib/three.module.min.js';

// 纜車車頂上可以站的兩個位置（纜車畫布座標 380 / 620，車頂高度 178）
const ROOF_L = { x: -0.12, y: 0.134 }, ROOF_R = { x: 0.12, y: 0.134 };

export default (X) => {
  const { S } = X;
  const busyRoof = (g) => X.creatures.some((c) => c.act && c.act.partners.includes(g));
  return [
    {
      // 小鳥停在纜車頂搭便車
      id: 'gondola-ride', a: [12, 18], b: [11], range: 9, chance: 0.08, gap: 10,
      when: (X, bird, g) => !busyRoof(g),
      start(X, bird, g) { X.rideOn(bird, g, X.seat(0, 0, { at: Math.random() < 0.5 ? ROOF_L : ROOF_R, sink: 0.75 }), X.rand(6, 9), { icon: 'note', end: 'heart' }); },
    },
    {
      // 大冠鷲盤旋追藍鵲
      id: 'eagle-chase', a: [17], b: [12], range: 9, chance: 0.08, gap: 14,
      start(X, eagle, magpie) { X.chase(eagle, magpie, 3.8, { predMul: 1.5, preyMul: 1.6 }); },
    },
    {
      // 綠繡眼成群一起飛
      id: 'whiteeye-flock', a: [18], chance: 0.08, gap: 18,
      when: (X, A) => X.byCode([18]).filter((o) => o !== A && X.free(o)).length >= 1,
      start(X, lead) {
        const flock = X.byCode([18]).filter((o) => o !== lead && X.free(o)).slice(0, 6);
        const p0 = lead.group.position.clone(), d = p0.x < 0 ? 1 : -1;
        const pts = [p0, new THREE.Vector3(p0.x + d * 5, 4.5, -1), new THREE.Vector3(p0.x + d * 9, 2.2, 0), new THREE.Vector3(p0.x + d * 4, 1.2, 0.5)].map((v) => { v.x = X.clamp(v.x, -10, 10); return v; });
        const route = (k) => { const f = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i, e = u * u * (3 - 2 * u); return pts[i].clone().lerp(pts[i + 1], e); };
        X.play(lead, [S.say('note'), S.path(route, 9)], []);
        flock.forEach((b, i) => X.play(b, [S.say('note', 0.2 + i * 0.2), S.follow(lead, i, 9.5, 2)], [lead]));
      },
    },
    {
      // ★ 領角鴞停在纜車上，跟著坐完一整段
      id: 'owl-ride', rare: true, a: [16], b: [11], range: 12, chance: 0.06, gap: 45,
      when: (X, owl, g) => !busyRoof(g) && g.s < 0.45,
      start(X, owl, g) {
        const line = g.cable;
        X.rideOn(owl, g, X.seat(0, 0, { at: ROOF_R, sink: 0.75 }), 45, { icon: 'zzz', end: 'star', until: () => g.cable !== line || g.s > 0.97, fly: 2 });
        X.after(9, () => X.alive(owl) && owl.act && X.emote(owl, 'zzz'));
        X.after(18, () => X.alive(owl) && owl.act && X.emote(owl, 'heart'));
      },
    },
  ];
};
