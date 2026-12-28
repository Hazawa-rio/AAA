/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sk07777.js": "20261228083706" });
// 地圖：#SK07777 浮空島的天空神殿（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   雲上的一群浮空島，用一陣陣的「風之橋」連起來（風會停，停的時候走在上面會掉下去）；最上面的島是天空神殿，掛著天空之鐘
//   最下面有一座比較大的雲之島（掉下去的人都會落在這裡），邊緣的上升氣流可以把人吹回南邊的起點
//   玩法在 js/worlds/sk07777.js：點亮三座島上的風之水晶 → 通往神殿的風之橋出現 → 敲響天空之鐘＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2600, H = 3400;
  const isl = {
    A: { x: 1300, y: 2250, r: 230, name: "起點的島" },
    B: { x: 650, y: 1680, r: 170, crystal: 0 },
    C: { x: 1950, y: 1700, r: 170 },
    D: { x: 1300, y: 1200, r: 200, name: "中央的島" },
    E: { x: 560, y: 760, r: 160, crystal: 1 },
    F: { x: 2050, y: 820, r: 170, crystal: 2 },
    T: { x: 1300, y: 380, r: 230, name: "天空神殿", temple: true },
    L: { x: 1300, y: 3020, r: 320, name: "下面的雲之島", low: true },
  };
  // 風之橋：a—b，ph＝相位（0～1），always＝不會停，gate＝三個水晶都亮了才出現
  const bridges = [
    { a: "A", b: "B", always: true }, { a: "A", b: "C", ph: 0.0 }, { a: "B", b: "D", ph: 0.35 }, { a: "C", b: "D", ph: 0.7 },
    { a: "C", b: "F", ph: 0.5 }, { a: "D", b: "E", ph: 0.15 }, { a: "D", b: "F", ph: 0.85 }, { a: "B", b: "E", ph: 0.55 }, { a: "D", b: "T", gate: true, always: true },
  ];
  const q = (trip) => trip?.qdata?.sk || {};
  const lit = (trip) => (q(trip).lit || []).filter(Boolean).length;
  R.MAPS.SK07777 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-ii31252.mp3",           // 暫用
    w: W, h: H, isl, bridges, bridgeW: 64,
    updraft: { x: 1300, y: 2790 }, bell: { x: 1300, y: 330 },
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    arrive: { x: 1300, y: 2330 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    randomSpots: [{ x: 1300, y: 2380, label: "起點的島" }, { x: 1300, y: 3100, label: "下面的雲之島" }],
    enemyWander: 140, enemySpeed: 55,
    enemies: [
      { id: "h1", kind: "harpies", x: 1300, y: 1700 },
      { id: "h2", kind: "harpies3", x: 900, y: 980 },
      { id: "h3", kind: "harpies", x: 1700, y: 1000 },
      { id: "g1", kind: "skyGuard", x: 1300, y: 640 },
    ],
    normalizeProgress: (trip) => (q(trip).won ? 1 : q(trip).rung ? 0.95 : Math.min(0.9, lit(trip) * 0.3)),
    normalized: (trip) => !!q(trip).won,
    normalizeText: (trip) => (q(trip).won ? "打倒了不死鳥，風回到了天空神殿" : q(trip).rung ? "鐘聲喚醒了不死鳥——再敲一次鐘挑戰牠" : lit(trip) >= 3 ? "通往神殿的風之橋出現了，去敲天空之鐘" : `點亮浮空島上的風之水晶（${lit(trip)} / 3）`),
    npcs: [window.RPG.Data.merge("npc.sk07777.keeper", { id: "keeper", x: 1180, y: 2200, color: "#e8f0ff", job: "cleric" })],
  };
})();
