/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sm90142.js": "20261231063325" });
// 地圖：#SM90142 大採購的地方（A 級；使用者 12/26）
//   一間大型超市。南邊是門口大廳（前門＝自動門）；中間一整排結帳櫃台，把大廳和賣場隔開：
//     正中間的櫃台窗口有三個三滾閘＝入口（只進不出；錢包裝不滿一台購物車就轉不動）
//     左右兩邊是收銀台＝出口（購物車裝滿、付得起錢才放行）
//   進去之後先在推車區推一台購物車；賣場裡是一排一排的貨架（藥品、飲料、熟食、生鮮、旅行用品、日用品、零食）、
//   西邊的冷藏櫃、北邊的精品玻璃櫃（寶物）、鑰匙櫃台、今日特價專櫃；東北角是倉庫和後門（員工通道＝隨機離開）
//   雜物（很便宜、沒有用的東西）每次隨機散在 junkSpots：清倉花車、試吃攤、失物招領、貨架底下、倉庫的紙箱堆……
//   玩法在 js/worlds/sm90142.js；數值、商品在 js/data/market.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3600, H = 2600;
  const CY = 2180;                                    // 結帳櫃台那一排的 y
  // 貨架（直的長條）：上下兩區，每區 7 排
  const cats = ["drug", "drink", "deli", "snack", "home", "drink", "snack", "fresh", "deli", "home", "drug", "tool", "snack", "home"];
  const gondolas = [];
  [[420, 1060], [1300, 1940]].forEach(([y1, y2], b) => {
    for (let i = 0; i < 7; i++) { const x = 640 + i * 360; gondolas.push({ id: `g${b}${i}`, x: x - 45, y: y1, w: 90, h: y2 - y1, cat: cats[b * 7 + i], label: `${b * 7 + i + 1}` }); }
  });
  const fridge = { id: "fridge", x: 120, y: 420, w: 110, h: 1520, cat: "fresh" };                // 西牆：冷藏櫃
  const cases = { id: "cases", x: 1100, y: 110, w: 1400, h: 90 };                                // 北牆：精品玻璃櫃（寶物）
  const keyDesk = { id: "keys", x: 300, y: 110, w: 520, h: 90 };                                 // 西北角：鑰匙櫃台
  const boost = { id: "boost", x: 2700, y: 110, w: 380, h: 90 };                                 // 北牆東邊：今日特價專櫃（刻印＝角色增幅寶物，使用者說還不用做）
  const store = { x: 3260, y: 100, w: 300, h: 900 };                                             // 東北角：倉庫
  const crates = [[3330, 300], [3470, 420], [3320, 620], [3480, 760]].map(([x, y]) => ({ x: x - 50, y: y - 40, w: 100, h: 80 }));
  const bins = [[1000, 1180], [1900, 1180], [2800, 1180], [400, 2040], [3100, 2040]].map(([x, y], i) => ({ id: `bin${i}`, x: x - 55, y: y - 35, w: 110, h: 70 }));
  const sample = { id: "sample", x: 2300 - 60, y: 1150, w: 120, h: 60 };                         // 試吃攤
  const lost = { id: "lost", x: 3260, y: 1250, w: 120, h: 80 };                                  // 失物招領
  // 結帳櫃台那一排（整排都擋住，過去只能靠三滾閘、收銀台）
  const counter = [{ x: 40, y: CY - 30, w: W - 80, h: 60 }];
  const tills = [{ id: "till0", x: 800, lane: 800 }, { id: "till1", x: 1150, lane: 1150 }, { id: "till2", x: 2450, lane: 2450 }, { id: "till3", x: 2800, lane: 2800 }];
  const gates = [1640, 1800, 1960].map((x, i) => ({ id: `gate${i}`, x, y: CY }));
  const corral = { x: 1640, y: 1990, w: 320, h: 60 };                                           // 推車區
  // 雜物可能出現的地方：[id, 名字, x, y]（x, y＝走過去站的位置）
  const junkSpots = [
    ...bins.map((b, i) => [b.id, "清倉花車", b.x + b.w / 2, b.y + b.h + 30]),
    ["sample", "試吃攤", 2300, 1240], ["lost", "失物招領箱", 3200, 1290],
    ["crates", "倉庫的紙箱堆", 3360, 520], ["candy", "收銀台旁的糖果架", 1000, 2110],
    ...gondolas.filter((g, i) => i % 2 === 0).map((g) => [`under-${g.id}`, `${g.label} 號貨架的最底層`, g.x - 30, g.y + g.h - 60]),
    ["corner", "角落的推車（被丟下的）", 3150, 1900], ["fridgeEnd", "冷藏櫃旁邊的地上", 300, 1990],
  ];
  R.MAPS.SM90142 = {
    indoor: true,
    // 賣場的背景音樂：先借酒館收音機的爵士樂（使用者有合適的音樂再換）
    bgm: "sounds/tavern-jazz.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    CY, gondolas, fridge, cases, keyDesk, boost, store, crates, bins, sample, lost, counter, tills, gates, corral, junkSpots,
    solids: [...gondolas, fridge, cases, keyDesk, boost, ...crates, ...bins, sample, lost, ...counter, corral,
      { x: 3200, y: 1000, w: 360, h: 30 }, { x: 3200, y: 100, w: 30, h: 650 }],      // 倉庫的牆（西牆留一個門口 750～1000）
    front: { x: 500, y: 2520 },                       // 前門（自動門）
    back: { x: 3480, y: 160 },                        // 後門（倉庫的員工通道）
    arrive: { x: 1800, y: 2440 },
    inside: { x: 1800, y: 2100 },                     // 過了三滾閘站的位置
    outside: { x: 1800, y: 2280 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemies: [], respawn: false,
    npcs: [],
  };
})();
