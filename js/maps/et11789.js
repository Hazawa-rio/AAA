/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/et11789.js": "20261226191909" });
// 地圖：#ET11789 熵的妥善處理方法（C 級；使用者 12/26）
//   一座露天的「熵處理場」。地上的熵＝一片一片亂碼樣的髒污，集中在五塊熵增區域（zones）：
//     南側廣場（亂碼、雜訊；練習用）、西側倉庫區（黏稠的錯誤多）、東側管線區（雜訊多）、北側壞軌堆（結塊的壞軌多）、中央・熵源（全部都有；錯化熵從這裡出來）
//   水泵（pumps）：把水管接上去才能用高壓水槍（水管長度見 js/data/entropy.js 的 hose）
//   補給車（carts）：裝溶解噴霧
//   南邊：抵達點、酒館的門、處理所的辦公室（委託人）
//   玩法在 js/worlds/et11789.js；數值在 js/data/entropy.js
//   正規化＝清理進度（trip.qdata.et.frac）到 need（80%）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3200, H = 2400;
  const zones = [
    { x: 1280, y: 1700, w: 640, h: 400 },        // plaza
    { x: 240, y: 880, w: 560, h: 640 },          // west
    { x: 2400, y: 880, w: 560, h: 640 },         // east
    { x: 1200, y: 200, w: 800, h: 400 },         // north
    { x: 1360, y: 960, w: 480, h: 440 },         // core
  ];
  const pumps = [{ x: 1140, y: 1900 }, { x: 920, y: 1200 }, { x: 2280, y: 1200 }, { x: 1600, y: 720 }];
  const carts = [{ x: 960, y: 2180 }, { x: 2160, y: 760 }];
  const office = { x: 120, y: 1860, w: 420, h: 280 };
  const tanks = [{ x: 2700, y: 1700, r: 70 }, { x: 2900, y: 1880, r: 55 }];
  const crates = [[600, 640], [700, 720], [2600, 560], [2700, 640], [260, 1700], [2520, 2100], [2640, 2160]].map(([x, y]) => ({ x: x - 45, y: y - 35, w: 90, h: 70 }));
  const frac = (trip) => trip?.qdata?.et?.frac || 0;
  R.MAPS.ET11789 = {
    indoor: true, battleRoom: "etField",
    // 抵達台詞（arrival）、事件台詞（barks）在 js/data/lines.js
    bgm: "sounds/bgm-lab.mp3",               // 暫用（還沒有處理場的 BGM）
    w: W, h: H,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    zones, pumps, carts, office, tanks, crates,
    solids: [office, ...crates, ...tanks.map((t) => ({ x: t.x - t.r * 0.8, y: t.y - t.r * 0.8, w: t.r * 1.6, h: t.r * 1.6 }))],
    arrive: { x: 1600, y: 2260 },
    portal: { x: 1420, y: 2300 },
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemyWander: 120, enemySpeed: 58,
    enemies: [], respawn: false,
    // 正規化＝清理進度（使用者 12/26：將正規化可視化）
    normalizeProgress: (trip) => Math.min(1, frac(trip) / (R.Data.get("entropy").need || 0.8)),
    normalized: (trip) => frac(trip) >= (R.Data.get("entropy").need || 0.8),
    normalizeText: (trip) => `清理進度 ${Math.round(frac(trip) * 100)}%（清到 ${Math.round((R.Data.get("entropy").need || 0.8) * 100)}% 就正規化了）`,
    npcs: [
      window.RPG.Data.merge("npc.et11789.mobi", { id: "mobi", x: 600, y: 2000, color: "#2a8ab8", quests: ["ET11789-01", "ET11789-02"] }),
      window.RPG.Data.merge("npc.et11789.rin", { id: "rin", x: 2040, y: 2040, color: "#8a5ac8", quests: ["ET11789-03"] }),
      window.RPG.Data.merge("npc.et11789.worker", { id: "worker", x: 1080, y: 2240, color: "#c8a02a" }),
    ],
  };
})();
