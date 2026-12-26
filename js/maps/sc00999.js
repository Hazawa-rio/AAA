/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sc00999.js": "20261227023405" });
// 地圖：#SC00999 被詛咒的沉沒王城（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   被海吞掉一半的王城。潮水一天漲退好幾次：退潮時四個角落的低窪廣場、環繞王塔的護城河露出來；漲潮時全部淹掉，海蛇在水裡游
//   四個廣場各沉著一枚王家的印璽；王塔頂上有祭壇（放上四枚印璽＝叫醒沉沒的國王）
//   玩法在 js/worlds/sc00999.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2800, H = 2400;
  const basins = [
    { x: 260, y: 260, w: 720, h: 520, seal: 0, name: "西北的市集廣場" },
    { x: 1820, y: 260, w: 720, h: 520, seal: 1, name: "東北的騎士廣場" },
    { x: 260, y: 1460, w: 720, h: 520, seal: 2, name: "西南的漁港廣場" },
    { x: 1820, y: 1460, w: 720, h: 520, seal: 3, name: "東南的神殿廣場" },
  ];
  const tower = { x: 1400, y: 1120, r: 190, moat: 330 };
  const ruins = [[1100, 400], [1700, 420], [1400, 300], [700, 1050], [2100, 1050], [560, 2150], [2240, 2150], [1050, 1900], [1750, 1900]].map(([x, y]) => ({ x: x - 70, y: y - 50, w: 140, h: 100 }));
  const q = (trip) => trip?.qdata?.sc || {};
  const got = (trip) => (q(trip).seals || []).filter(Boolean).length;
  R.MAPS.SC00999 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-ii31252.mp3",           // 暫用
    w: W, h: H, basins, tower, ruins, altar: { x: 1400, y: 1080 },
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: ruins,
    arrive: { x: 1400, y: 2240 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    randomSpots: [{ x: 1400, y: 2280, label: "南邊的碼頭" }, { x: 160, y: 1150, label: "西邊的城牆下" }],
    enemyWander: 120, enemySpeed: 50,
    enemies: [
      { id: "d1", kind: "drowned", x: 1400, y: 1650 },
      { id: "d2", kind: "drowned", x: 620, y: 1120 },
      { id: "d3", kind: "drowned", x: 2180, y: 1120 },
      { id: "d4", kind: "drowned", x: 1400, y: 560 },
    ],
    normalizeProgress: (trip) => (q(trip).boss ? 1 : Math.min(0.9, got(trip) * 0.2)),
    normalized: (trip) => !!q(trip).boss,
    normalizeText: (trip) => (q(trip).boss ? "沉沒的國王安息了，潮水退去" : got(trip) >= 4 ? "把四枚印璽放上王塔的祭壇" : `退潮的時候，到低窪的廣場撿王家的印璽（${got(trip)} / 4）`),
    npcs: [window.RPG.Data.merge("npc.sc00999.ferryman", { id: "ferryman", x: 1260, y: 2230, color: "#6a8a9a", job: "villager" })],
  };
})();
