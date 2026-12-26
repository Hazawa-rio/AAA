/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/ah00999.js": "20261227052035" });
// 地圖：#AH00999 勇者之後（S 級；「劍與魔法的異世界」風格；使用者 12/27：Boss 戰時空，放進時空網，前面是一小張地圖）
//   魔王早就被打倒了。之後，天上又掉下來一個「轉生勇者」——悠久神藏：一身外掛、超級魔法，但完全沒腦子
//   他「拯救」過的村子：南邊的村口（抵達點）→ 被隕石魔法砸出的大坑、整片凍住的麥田、被劈成兩半的小山、他自己訂做的金色雕像 → 北邊的山丘上，他在擺姿勢
//   玩法在 js/worlds/ah00999.js；Boss 戰等使用者的設計（特效很多）——目前走到他面前只會說話
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 1800, H = 1500;
  const houses = [{ x: 220, y: 980, w: 220, h: 160, roof: "#c8402a", broken: true }, { x: 520, y: 1080, w: 200, h: 150, roof: "#4a7ac8" }, { x: 1160, y: 1060, w: 220, h: 160, roof: "#7a9a3a", broken: true }, { x: 1420, y: 960, w: 200, h: 150, roof: "#c8402a" }];
  const crater = { x: 520, y: 640, r: 170 }, ice = { x: 1320, y: 620, w: 380, h: 260 }, split = { x: 860, y: 300 }, statue = { x: 900, y: 860 };
  const hill = { x: 900, y: 230, r: 190 };
  R.MAPS.AH00999 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-chinon.mp3",               // 暫用
    w: W, h: H, houses, crater, ice, split, statue, hill,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [...houses, { x: statue.x - 40, y: statue.y - 30, w: 80, h: 60 }, { x: split.x - 260, y: split.y - 260, w: 160, h: 200 }, { x: split.x + 100, y: split.y - 260, w: 160, h: 200 }],
    arrive: { x: 900, y: 1400 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    randomSpots: [{ x: 900, y: 1440, label: "村口" }, { x: 140, y: 400, label: "西邊的林子" }],
    enemyWander: 0, enemySpeed: 0, enemies: [], respawn: false,
    normalized: (trip) => !!trip?.qdata?.ah?.won,
    normalizeText: (trip) => (trip?.qdata?.ah?.won ? "轉生勇者被打倒了" : "到北邊的山丘上找轉生勇者・悠久神藏（Boss 戰準備中）"),
    npcs: [
      window.RPG.Data.merge("npc.ah00999.chief", { id: "chief", x: 760, y: 1260, color: "#8a6a4a", job: "villager" }),
      window.RPG.Data.merge("npc.ah00999.farmer", { id: "farmer", x: 1260, y: 900, color: "#7a9a3a", job: "villager" }),
      window.RPG.Data.merge("npc.ah00999.kid", { id: "kid", x: 400, y: 900, color: "#d86a8a", job: "villager" }),
      window.RPG.Data.merge("npc.ah00999.hero", { id: "hero", x: 900, y: 210, color: "#f2c040", job: "sword" }),
    ],
  };
})();
