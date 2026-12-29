/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/mn06606.js": "20261229233816" });
// 地圖：#MN06606 太多的面具（日式妖怪・C；使用者 12/29）：夜裡廢棄的能樂堂
//   北邊是能舞台（老松的鏡板、屋頂），往左的橋掛連到鏡之間；南邊是白洲（碎石的觀眾席），東西兩側是迴廊
//   正規化＝陪面靈氣演戲：先撿回散落的六張能面（有兩張會自己滾走），再回舞台照它的心情幫它戴面具——玩法在 js/worlds/mn06606.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1800;
  R.MAPS.MN06606 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H,
    stage: { x: 1120, y: 300, w: 380, h: 380 },
    bridge: { x: 520, y: 400, w: 600, h: 70 },
    mirrorRoom: { x: 300, y: 330, w: 220, h: 200 },
    corridors: [{ x: 140, y: 820, w: 90, h: 880 }, { x: 2170, y: 300, w: 90, h: 1400 }],
    sign: { x: 1500, y: 1580 },
    menreiki: { x: 1310, y: 470 },
    // 能面可能掉在這些地方（每一趟挑 6 個）
    maskSpots: [[420, 700], [760, 980], [980, 1300], [1700, 1240], [1980, 900], [2060, 1500], [600, 1500], [1360, 1100], [1850, 600], [300, 1200], [1150, 820], [2000, 380]],
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [{ x: 300, y: 330, w: 220, h: 70 }, { x: 1100, y: 250, w: 420, h: 50 }],
    arrive: { x: 1200, y: 1660 },
    portal: { x: 2060, y: 1660 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 2060, y: 1660, label: "木戶口" }],
    shops: [], potions: [],
    enemyWander: 90, enemySpeed: 48,
    enemies: [
      { id: "m0", kind: "mnMasks", x: 700, y: 760 }, { id: "m1", kind: "mnHannya", x: 1900, y: 1100 },
      { id: "m2", kind: "mnMasks", x: 1600, y: 800 }, { id: "m3", kind: "mnHannya", x: 400, y: 1500 },
    ],
    npcs: [],
  };
})();
