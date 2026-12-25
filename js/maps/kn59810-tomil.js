/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810-tomil.js": "20261225231823" });
// 地圖：#KN59810-4 托密爾號（被外星物種佔領的死寂飛船）：船艙的通道、貨艙、引擎室；外星物種和黏在地上的觸手
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1600;
  R.MAPS["KN59810/tomil"] = {
    indoor: true, battleRoom: "arcade", kTomil: true,
    bgm: "sounds/bgm-kn-stg.mp3",
    w: W, h: H,
    // 船艙：入口艙（左下）→ 長通道 → 貨艙（中）→ 通道 → 引擎室（右上）
    walk: [
      { x: 80, y: 1100, w: 520, h: 420 }, { x: 600, y: 1240, w: 500, h: 140 }, { x: 1000, y: 660, w: 640, h: 760 },
      { x: 1640, y: 740, w: 360, h: 140 }, { x: 1900, y: 120, w: 400, h: 860 }, { x: 1100, y: 440, w: 140, h: 240 }, { x: 560, y: 160, w: 680, h: 360 },
    ],
    solids: [{ x: 1180, y: 860, w: 160, h: 120 }, { x: 1420, y: 1060, w: 120, h: 160 }, { x: 2080, y: 360, w: 140, h: 200 }, { x: 760, y: 260, w: 200, h: 100 }],
    pickups: [
      { id: "tp1", item: "tomilPart", x: 340, y: 1240 }, { id: "tp2", item: "tomilPart", x: 1300, y: 760 }, { id: "tp3", item: "tomilPart", x: 700, y: 360 },
      { id: "tp4", item: "tomilPart", x: 1520, y: 1280 },
      { id: "tcore", item: "tomilCore", x: 2200, y: 200 },
      { id: "mMissile", item: "modMissile", x: 1560, y: 760 }, { id: "mLaser", item: "modLaser", x: 1150, y: 300 }, { id: "mEngine", item: "modEngine", x: 1980, y: 620 },                 // 引擎室的核心
    ],
    traps: [{ id: "tr1", x: 760, y: 1310 }, { id: "tr2", x: 1280, y: 1000 }, { id: "tr3", x: 1180, y: 560 }, { id: "tr4", x: 1760, y: 810 }, { id: "tr5", x: 2060, y: 700 }],    // 黏在地上的觸手（變異千禧蟲的觸手）
    trapDamage: 0.12,
    // 罹難者（陷入故障：死了，卻只能重複最後一句話）
    consoles: [{ id: "t1", name: "值班的船員", x: 420, y: 1160 }, { id: "t2", name: "搬貨的船員", x: 1100, y: 1330 }, { id: "t3", name: "艦長", x: 1060, y: 220 }, { id: "t4", name: "輪機長", x: 2150, y: 880 }],
    exit: { x: 180, y: 1400 },
    arrive: { x: 240, y: 1340 },
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    enemyWander: 90, enemySpeed: 50,
    enemies: [
      { id: "a1", kind: "jets", x: 1300, y: 1000 }, { id: "a2", kind: "jets", x: 1500, y: 900 }, { id: "a3", kind: "jets", x: 1000, y: 380 },
      { id: "a4", kind: "jets", x: 2100, y: 560 }, { id: "a5", kind: "jets", x: 2200, y: 300 },
    ],
    npcs: [],
  };
})();
