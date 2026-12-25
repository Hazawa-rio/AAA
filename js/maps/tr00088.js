/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/tr00088.js": "20261226003608" });
// 地圖：#TR00088 不停歇的月台（C 級時空）
// 四座月台（南＝抵達的地方、東、北、西）長得都一樣：上面是一直在跑的列車，中間是月台（有自動販賣機），
// 下面隔著一排閘門是大廳。列車車廂是另一個場景：找個位子小睡一會，醒來就到了下一座月台（逆時針：南→東→北→西→南）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const W = 2000, H = 1300;
  const PLAT = { x: 60, y: 300, w: 1880, h: 450 };              // 月台
  const HALL = { x: 60, y: 830, w: 1880, h: 410 };              // 大廳
  const GATE_Y = 750, GATE_H = 80;
  const GATES = [640, 880, 1120, 1360].map((x, i) => ({ id: `g${i}`, x, y: GATE_Y, w: 80, h: GATE_H }));
  // 閘門之間的欄杆（擋路）
  const RAILS = [];
  let gx = 60;
  for (const g of GATES) { RAILS.push({ x: gx, y: GATE_Y + 20, w: g.x - gx, h: 40 }); gx = g.x + g.w; }
  RAILS.push({ x: gx, y: GATE_Y + 20, w: 1940 - gx, h: 40 });

  const NAMES = { S: "南月台", E: "東月台", N: "北月台", W: "西月台" };
  const npcAt = {
    S: [
      { id: "carlo", name: "卡洛", x: 560, y: 980, color: "#3a5a8a", quests: ["TR00088-01"],
        asks: { guan: [{ q: "你揮旗子的手，從來沒有放下來過吧。", a: "放下來的話，列車會以為沒有人在等它。……它其實不會停。但我還是揮。" }], hoffman: [{ q: "這條環狀軌道的周長，大約要繞多久？", a: "睡一覺。不管你睡多久，醒來都剛好到下一座月台。這是列車的規矩。" }] },
        lines: ["列車永遠不停，但永遠有人上車、下車。", "我在南月台揮了一輩子旗子。"] },
      { id: "glen", name: "葛倫", x: 1500, y: 1000, color: "#7a5a2a", quests: ["TR00088-02"],
        lines: ["我在等車上的商人交貨。她說她會「在列車經過的時候」交給我。……列車每天都經過。", "地面上的人買車上的貨，車上的人買地面上的貨。我們就這樣做了三代生意。"] },
    ],
    E: [
      { id: "mei", name: "小梅", x: 1000, y: 1000, color: "#c0507a", quests: ["TR00088-01"],
        lines: ["爺爺說他會在東月台下車。他說了三圈了。", "每一次列車經過，我都以為下一節車廂裡就是他。"] },
    ],
    N: [{ id: "newsie", name: "北月台的報攤老闆", x: 1000, y: 1000, color: "#5a6a3a", lines: ["報紙？今天的、明天的、繞了一圈回來的昨天的，都有。", "車上出生的孩子，第一次下車都會跌倒。地面不會晃，他們不習慣。"] }],
    W: [{ id: "sweeper", name: "西月台的清潔員", x: 1000, y: 1000, color: "#4a7a7a", lines: ["列車經過的時候會掉下很多東西：車票、橘子皮、還有一次掉下了一整個婚禮。", "最近有一群人專門跳閘門，把我剛掃好的地都踩髒了。"] }],
  };
  function platform(dir) {
    return {
      indoor: true, battleRoom: "train", platform: dir, platName: NAMES[dir],
      bgm: "sounds/bgm-post.mp3",            // 暫用（還沒有月台的 BGM）
      w: W, h: H, plat: PLAT, hall: HALL, gates: GATES, rails: RAILS,
      walk: [PLAT, HALL, ...GATES],
      solids: [...RAILS],
      board: { x: 1000, y: 330 },                                  // 跳上列車的地方（月台邊）
      vending: { x: 1700, y: 400 },
      arrive: dir === "S" ? { x: 1000, y: 1120 } : { x: 1000, y: 400 },
      portal: dir === "S" ? { x: 1000, y: 1200 } : null,
      zone: { dy: 62, r: 46 },
      shops: [{ id: `vend${dir}`, name: "自動販賣機", keeper: "自動販賣機", x: 1700, y: 400, color: "#c0392b", noIcon: true, greet: "（喀噹。）歡迎光臨。本機販售：熱可可、乳酸飲料、鋁罐可樂，還有藥水。" }],
      potions: ["hotCocoa", "lactoDrink", "colaCan", "potionHp", "potionMp"],
      // 事件台詞（barks）在 js/data/lines.js
      // 第一次抵達（南月台）時說的話
      // 抵達台詞（arrival）在 js/data/lines.js
      enemyWander: 120, enemySpeed: 34,
      enemies: dir === "N" ? [{ id: "tbN1", kind: "ticketBots", x: 400, y: 520 }] : dir === "W" ? [{ id: "tbW1", kind: "ticketBots", x: 1500, y: 560 }] : dir === "E" ? [{ id: "tbE1", kind: "ticketBots", x: 300, y: 1000 }] : [],
      npcs: npcAt[dir],
    };
  }
  R.MAPS.TR00088 = platform("S");
  R.MAPS["TR00088/E"] = platform("E");
  R.MAPS["TR00088/N"] = platform("N");
  R.MAPS["TR00088/W"] = platform("W");
  R.MAPS.TR00088.order = ["S", "E", "N", "W"];
  R.MAPS.TR00088.names = NAMES;

  // 列車的車廂：中間是走道，上下兩排座位（點座位＝小睡一會）
  R.MAPS["TR00088/train"] = {
    indoor: true, battleRoom: "train", trainCar: true,
    // 抵達台詞（arrival）在 js/data/lines.js
    bgm: "sounds/bgm-post.mp3",
    w: 3000, h: 760,
    walk: [{ x: 60, y: 250, w: 2880, h: 260 }],
    seatsTop: { y: 170, h: 80 }, seatsBottom: { y: 510, h: 80 },
    solids: [],
    arrive: { x: 300, y: 380 },
    portal: null,
    zone: { dy: 62, r: 46 },
    enemies: [],
    npcs: [
      window.RPG.Data.merge("npc.tr00088.otis", { id: "otis", x: 900, y: 380, color: "#2a3a5a", quests: ["TR00088-03"],
         }),
      window.RPG.Data.merge("npc.tr00088.oldman", { id: "oldman", x: 1600, y: 300, color: "#7a6a5a", quests: ["TR00088-01"],
         }),
      window.RPG.Data.merge("npc.tr00088.mira", { id: "mira", x: 2300, y: 460, color: "#8a6a3a", quests: ["TR00088-02"],
         }),
      window.RPG.Data.merge("npc.tr00088.kidT", { id: "kidT", x: 600, y: 470, color: "#4a8fb0",
         }),
    ],
  };
})();
