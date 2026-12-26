/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/dr66666.js": "20261226204808" });
// 地圖：#DR66666 龍的巢穴（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   火山底下的大洞窟。南邊是洞口（祭壇＝把龍蛋放上去的地方）；中間有兩條熔岩河，各有一座石橋
//   北邊是古龍的寶山：一整片金幣（走在上面會發出聲音），古龍睡在正中間，龍蛋在古龍背後的巢裡
//   外圍的洞窟有幼龍、火蜥蜴
//   玩法在 js/worlds/dr66666.js；數值在 js/data/isekai.js 的 lair
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2800, H = 2400;
  const hoard = { x: 820, y: 220, w: 1160, h: 700 };
  const dragon = { x: 1400, y: 600, r: 70 };
  const nest = { x: 1400, y: 320 };
  const altar = { x: 1400, y: 2200 };
  // 熔岩河（擋路；石橋的地方空出來）
  const lava = [
    { x: 40, y: 1500, w: 1180, h: 110 }, { x: 1380, y: 1500, w: 1380, h: 110 },        // 南邊那條（橋在 1220～1380）
    { x: 40, y: 1060, w: 2060, h: 100 }, { x: 2260, y: 1060, w: 500, h: 100 },          // 北邊那條（橋在 2100～2260）
  ];
  const bridges = [{ x: 1220, y: 1490, w: 160, h: 130 }, { x: 2100, y: 1050, w: 160, h: 120 }];
  const rocks = [[300, 400], [520, 700], [2400, 380], [2550, 760], [400, 1300], [900, 1280], [2000, 1320], [2500, 1300], [300, 1900], [700, 2100], [2100, 1950], [2500, 2150], [1800, 1800]].map(([x, y]) => ({ x, y }));
  R.MAPS.DR66666 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-mm.mp3",               // 暫用（洞窟）
    w: W, h: H, hoard, dragon, nest, altar, lava, bridges, rocks,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [...lava, ...rocks.map((r) => ({ x: r.x - 26, y: r.y - 18, w: 52, h: 32 }))],
    arrive: { x: 1400, y: 2040 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    randomSpots: [{ x: 1600, y: 2240, label: "洞口旁的岩縫" }, { x: 200, y: 2200, label: "西南角的小洞" }],
    enemyWander: 130, enemySpeed: 62,
    enemies: [
      { id: "w1", kind: "wyrms", x: 500, y: 1900 },
      { id: "w2", kind: "salamanders", x: 2300, y: 1850 },
      { id: "w3", kind: "lairMix", x: 600, y: 1300 },
      { id: "w4", kind: "wyrms", x: 2400, y: 1300 },
      { id: "w5", kind: "salamanders", x: 450, y: 600 },
      { id: "w6", kind: "lairMix", x: 2450, y: 600 },
    ],
    // 正規化：龍蛋放上洞口的祭壇，或打倒古龍
    normalizeProgress: (trip) => { const q = trip?.qdata?.dr; return q?.egg === "done" || q?.dragon === "down" ? 1 : q?.egg === "carry" ? 0.6 : 0; },
    normalized: (trip) => trip?.qdata?.dr?.egg === "done" || trip?.qdata?.dr?.dragon === "down",
    normalizeText: (trip) => { const q = trip?.qdata?.dr; return q?.dragon === "down" ? "古龍倒下了" : q?.egg === "done" ? "龍蛋放上了祭壇" : q?.egg === "carry" ? "抱著龍蛋——放到洞口的祭壇上" : "把古龍背後的龍蛋帶到洞口的祭壇，或打倒古龍"; },
    npcs: [
      window.RPG.Data.merge("npc.dr66666.ranger", { id: "ranger", x: 1240, y: 2200, color: "#4a7a3a", job: "thief" }),
    ],
  };
})();
