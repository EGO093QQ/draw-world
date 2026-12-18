// 著色紙右上角的角色簡介（給學生看的一兩句話）。
// key = 場景 id / 角色 id；沒寫在這裡的角色會用 characters.js 裡的 tip。
// 新增或改了文字之後，要跑一次 tools/subset_fonts.py，圓體字型才會包含新的字。
// 其他分支的角色名稱也先列進來，讓字型包含這些字：螃蟹 圓角車廂 折角車廂 薑餅人 雪人 麋鹿 聖誕樹 小房子 小火車
export const INTROS = {
  'ocean/clownfish': '小丑魚住在海葵裡。海葵的觸手會螫人，卻不會螫小丑魚，牠們是好朋友！',
  'ocean/shark': '鯊魚在海裡已經生活好幾億年了，牙齒掉了還會一直長出新的。',
  'ocean/turtle': '海龜一輩子都住在海裡，只有海龜媽媽會爬上沙灘生蛋。',
  'ocean/octopus': '章魚有八隻腳、三顆心臟，遇到危險會噴出黑黑的墨汁逃走。',
  'ocean/jellyfish': '水母沒有骨頭也沒有腦袋，身體大部分都是水，有些還會發光喔！',
  'ocean/crab': '螃蟹有十隻腳，前面兩隻是大鉗子，走路都是橫著走！',
  'maokong/gondola': '貓空纜車從動物園站出發，帶大家飛過山谷，到貓空喝茶、看風景。',
  'maokong/gondola2': '纜車車廂掛在鋼索上，靠山上的大輪子拉著鋼索往前走。',
  'maokong/magpie': '臺灣藍鵲是臺灣特有的鳥，有藍色身體、紅嘴巴和長長的尾巴。',
  'school/boy': '每天背著書包來上學，下課最喜歡跑到操場玩。把他畫成你自己或好朋友吧！',
  'school/girl': '喜歡和同學一起跳繩、玩鬼抓人。把她畫成你自己或好朋友吧！',
};

export function introOf(ch, scene) {
  return INTROS[`${scene.id}/${ch.id}`] || ch.tip || '';
}
