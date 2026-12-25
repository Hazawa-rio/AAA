/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810-ship.js": "20261226003724" });
// 地圖：#KN59810 飛船遺骸（窒礙難行號只是一台探測機；修好之後它的紀錄指向洞穴更深處的一艘墜毀的飛船）
//   約 2200×1600：氣閘（下）→ 中央走道 → 艦橋 → 引擎室；兩側通往左右艙。船體斷裂，到處是殘骸（solids）。
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const rooms = {
    airlock: { x: 900, y: 1340, w: 400, h: 220 },
    spine: { x: 1030, y: 800, w: 140, h: 560 },
    bridge: { x: 800, y: 460, w: 600, h: 360 },
    engine: { x: 950, y: 100, w: 300, h: 380 },
    wPass: { x: 560, y: 900, w: 490, h: 130 }, wPod: { x: 160, y: 680, w: 420, h: 540 },
    ePass: { x: 1150, y: 900, w: 490, h: 130 }, ePod: { x: 1620, y: 680, w: 420, h: 540 },
  };
  R.MAPS["KN59810/ship"] = {
    indoor: true, battleRoom: "twin", kShip: true,
    bgm: "sounds/bgm-kn-stg.mp3", w: 2200, h: 1600,
    walk: Object.values(rooms), rooms,
    // 殘骸：斷掉的梁、翻倒的艙壁
    solids: [
      { x: 880, y: 540, w: 70, h: 120 }, { x: 1260, y: 640, w: 110, h: 70 }, { x: 1010, y: 160, w: 70, h: 90 },
      { x: 300, y: 800, w: 120, h: 70 }, { x: 330, y: 1060, w: 90, h: 100 }, { x: 1780, y: 780, w: 100, h: 80 }, { x: 1730, y: 1070, w: 120, h: 70 },
      { x: 700, y: 920, w: 60, h: 80 }, { x: 1440, y: 930, w: 60, h: 80 }, { x: 960, y: 1400, w: 70, h: 70 },
    ],
    pickups: [], enemies: [], npcs: [],
    consoles: [
      { id: "bridge", name: "艦橋的殘骸", x: 1100, y: 560 }, { id: "engine", name: "引擎室", x: 1100, y: 250 },
      { id: "wpod", name: "左艙", x: 370, y: 960 }, { id: "epod", name: "右艙", x: 1830, y: 960 },
    ],
    exit: { x: 1100, y: 1500 }, arrive: { x: 1100, y: 1400 },
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
  };
})();
