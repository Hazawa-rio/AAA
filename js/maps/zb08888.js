/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/zb08888.js": "20261229193941" });
// 地圖：#ZB08888 珍寶回收（過渡時空；使用者 12/29）
//   一間堆滿各個時空雜物的當鋪：西邊是收購櫃台（賣寶物）、北邊是三選一的福袋架（低價買隨機寶物）、東邊是拍賣台（和電腦 NPC 競價）
//   南邊是進來的門；西南角掛滿鑰匙的門：隨時可以直接隨機離開
//   玩法在 js/worlds/zb08888.js，台詞在 js/data/stations.js 的 recycle；寶物價值在 js/items.js 的 worth（時空等級 > 稀有度）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("stations")?.recycle;
  if (!D) return;
  const W = 1600, H = 1100;
  R.MAPS.ZB08888 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-chinon.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 240, w: W - 80, h: H - 280 }],
    sellDesk: { x: 120, y: 420, w: 120, h: 300 },
    shelf: { x: 560, y: 250, w: 480, h: 90 },
    stage: { x: 1260, y: 430, w: 240, h: 200 },
    door: { x: 110, y: 960 },
    solids: [{ x: 120, y: 420, w: 120, h: 300 }, { x: 560, y: 250, w: 480, h: 90 }, { x: 1260, y: 430, w: 240, h: 200 }],
    arrive: { x: 800, y: 1000 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#fff4d0",
    enemies: [], respawn: false,
    npcs: [
      { id: "owner", name: D.owner.name, x: 330, y: 560, color: D.owner.color, face: D.owner.face, lines: [] },
      ...D.bidders.map((b0, i) => ({ id: "bid" + i, name: b0.name, x: 1180 + i * 90, y: 760 + (i % 2) * 40, color: b0.color, face: b0.face, lines: [] })),
    ],
  };
})();
