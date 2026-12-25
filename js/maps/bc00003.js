/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/bc00003.js": "20261225182553" });
// 地圖：#BC00003 黑原市（C 級時空）
// 棋盤狀的街道：中間一條東西向的大道（上面有一座天橋），南邊是廣場（酒館的門、飛天車的停機坪）
// 委託要用的飛天車（最多七人；多人時指名一位駕駛）停在廣場上：坐上去可以飛過大樓
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const W = 3200, H = 2400;
  const XS = [[40, 500], [640, 1500], [1640, 2500], [2640, 3160]];      // 街區（東西）
  const YS = [[40, 500], [620, 1150], [1350, 1950]];                    // 街區（南北）
  const AVENUE = { x: 40, y: 1150, w: W - 80, h: 200 };                  // 大道
  const PLAZA = { x: 40, y: 2070, w: W - 80, h: 290 };                   // 南邊的廣場
  const ROOFS = ["#4a4e5a", "#5a5e6a", "#3a4a5a", "#6a6e7a", "#4a5a6a"];
  const NAMES = { "1,2": "交通局", "3,1": "便利商店", "2,0": "黑原塔", "0,1": "公寓", "2,2": "停車大樓", "1,0": "電視台" };
  const BUILD = [];
  XS.forEach(([x0, x1], i) => YS.forEach(([y0, y1], j) => {
    const m = 40, name = NAMES[`${i},${j}`] || null;
    BUILD.push({ x: x0 + m, y: y0 + m, w: x1 - x0 - m * 2, h: y1 - y0 - m * 2, roof: name === "便利商店" ? "#2f8f6a" : name === "交通局" ? "#3a5a8a" : ROOFS[(i * 3 + j) % ROOFS.length], name, tall: name === "黑原塔" });
  }));

  R.MAPS.BC00003 = {
    indoor: true, battleRoom: "city", city: true,
    // 抵達台詞（arrival）在 js/data/lines.js
    // 事件台詞（barks）在 js/data/lines.js
    bgm: "sounds/bgm-lab.mp3",               // 暫用（還沒有黑原市的 BGM）
    w: W, h: H, avenue: AVENUE, plaza: PLAZA, xs: XS, ys: YS,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    buildings: BUILD,
    overpass: { x: 2040, y: 1090, w: 160, h: 320 },               // 天橋（跨過大道；底下是無人機躲的地方）
    under: { x: 2040, y: 1150, w: 160, h: 200 },
    dropZone: { x: 2700, y: 1170, w: 380, h: 160 },               // 便利商店門口的送貨點
    pad: { x: 1150, y: 2200 },                                    // 飛天車的停機坪
    // 失控的無人計程車在城市上空繞的路線
    taxiPath: [{ x: 800, y: 300 }, { x: 2900, y: 280 }, { x: 2950, y: 1700 }, { x: 1900, y: 1780 }, { x: 1700, y: 820 }, { x: 900, y: 900 }, { x: 300, y: 1700 }, { x: 260, y: 600 }],
    arrive: { x: 600, y: 2240 },
    portal: { x: 420, y: 2280 },
    zone: { dy: 62, r: 46 },
    shops: [{ id: "store", name: "便利商店", keeper: "店長・蘇", x: 2900, y: 1100, color: "#2f8f6a", greet: "歡迎光臨！貨送不出去，倉庫都塞滿了，藥水打八折——不對，我們沒有打折。" }],
    potions: ["potionHp", "potionMp", "hotCocoa"],
    enemyWander: 150, enemySpeed: 46,
    enemies: [
      { id: "d1", kind: "drones", x: 570, y: 900 },
      { id: "d2", kind: "drones", x: 1570, y: 300 },
      { id: "d3", kind: "drones3", x: 2560, y: 1650 },
      { id: "d4", kind: "drones", x: 1200, y: 1250 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.bc00003.oda", { id: "oda", x: 1070, y: 2010, color: "#3a5a8a", quests: ["BC00003-01"],
         }),
      window.RPG.Data.merge("npc.bc00003.su", { id: "su", x: 2840, y: 1110, color: "#2f8f6a", quests: ["BC00003-02"],
         }),
      window.RPG.Data.merge("npc.bc00003.walker", { id: "walker", x: 1700, y: 2240, color: "#6a6e7a",
         }),
    ],
  };
})();
