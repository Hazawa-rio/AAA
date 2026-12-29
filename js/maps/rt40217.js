/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/rt40217.js": "20261230073245" });
// 地圖：#RT40217 逸世奇旅（過渡時空；使用者 12/28）
//   郊區的加油站，天空是紫紅色的夕陽（太陽一直掛在遠處的山頭上）
//   北邊：天空、遠山、橫過去的公路　中間：加油站的雨棚和兩座加油機　東邊：便利商店（店員、零食）
//   西邊：露天桌椅（休息點）　南邊：休旅車（七人座＝多人玩法一次最多 7 人；坐上去＝隨機前往某個時空）
//   玩法在 js/worlds/rt40217.js，文字在 js/data/stations.js 的 gas
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const G = R.Data?.get("stations")?.gas;
  if (!G) return;
  const W = 2000, H = 1300;
  const store = { x: 1380, y: 420, w: 480, h: 260 }, pumps = [{ x: 760, y: 640, w: 60, h: 90 }, { x: 1060, y: 640, w: 60, h: 90 }];
  const table = { x: 300, y: 720, w: 180, h: 110 }, car = { x: 860, y: 1010, w: 300, h: 140 };
  R.MAPS.RT40217 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-chinon.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 400, w: W - 80, h: H - 440 }],
    store, pumps, table, car,
    solids: [store, ...pumps, table, car],
    arrive: { x: 1000, y: 860 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#fff0e0",
    shops: [{ id: "rtShop", name: G.shop.name, keeper: G.shop.keeper, x: 1620, y: 740, color: G.shop.color, greet: G.shop.greet, potions: G.shop.goods.slice(), open: true }],
    enemies: [], respawn: false,
    npcs: [{ id: "clerk", name: G.clerk.name, x: 1480, y: 740, color: G.clerk.color, face: G.clerk.face, lines: G.clerk.lines.slice() }],
  };
})();
