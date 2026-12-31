/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/wi00210.js": "20270101021513" });
// 地圖：#WI00210 稍等一會（過渡時空；使用者 12/28，照使用者的草圖）
//   中央是起點（上面三顆紅燈、下面的閘門）；灰色的輸送帶像樹枝一樣分岔，通往六座拉桿平台，或直接到最下面的終點
//   每座平台都有一條黃色的輸送帶通往終點（拉桿拉下來才會動）
//   belts：每段輸送帶 { a: [x, y], b: [x, y], kind: "gray" | "yellow", plat? }，方向＝從 a 流向 b
//   玩法在 js/worlds/wi00210.js，數值和文字在 js/data/stations.js 的 belt
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2200, H = 1400, BW = 64;
  const start = { x: 780, y: 300, w: 240, h: 170 }, end = { x: 60, y: 1210, w: 2080, h: 110 };
  const plats = [[560, 230], [300, 640], [1700, 560], [1960, 200], [1560, 1040], [460, 1040]].map(([x, y], i) => ({ i, x: x - 65, y: y - 55, w: 130, h: 110, cx: x, cy: y }));
  const g = (a, b) => ({ a, b, kind: "gray" }), y = (a, b, plat) => ({ a, b, kind: "yellow", plat });
  const belts = [
    g([900, 470], [900, 640]),
    g([900, 640], [560, 640]), g([560, 640], [560, 285]), g([560, 640], [365, 640]),
    g([900, 640], [900, 860]),
    g([900, 860], [1360, 860]), g([1360, 860], [1360, 560]), g([1360, 560], [1635, 560]), g([1360, 560], [1360, 200]), g([1360, 200], [1895, 200]),
    g([900, 860], [900, 1040]),
    g([900, 1040], [1495, 1040]), g([900, 1040], [525, 1040]), g([900, 1040], [900, 1215]),
    // 黃色：平台 → 終點（拉桿打開）
    y([560, 230], [170, 230], 0), y([170, 230], [170, 1215], 0),
    y([300, 695], [300, 1215], 1),
    y([1700, 615], [1700, 1215], 2),
    y([2025, 200], [2090, 200], 3), y([2090, 200], [2090, 1215], 3),
    y([1560, 1095], [1560, 1215], 4),
    y([460, 1095], [460, 1215], 5),
  ];
  const rectOf = (s) => { const x0 = Math.min(s.a[0], s.b[0]) - BW / 2, y0 = Math.min(s.a[1], s.b[1]) - BW / 2; return { x: x0, y: y0, w: Math.abs(s.a[0] - s.b[0]) + BW, h: Math.abs(s.a[1] - s.b[1]) + BW }; };
  belts.forEach((s, i) => { s.i = i; s.r = rectOf(s); const d = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); s.dx = (s.b[0] - s.a[0]) / d; s.dy = (s.b[1] - s.a[1]) / d; s.len = d; });
  R.MAPS.WI00210 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-wi-belt.mp3",      // 使用者 12/28 給的音樂
    w: W, h: H, BW,
    walk: [start, end, ...plats.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h })), ...belts.map((s) => s.r)],
    start, end, plats, belts,
    solids: [],
    arrive: { x: 900, y: 400 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#f4f4f8",
    npcs: [], enemies: [], respawn: false,
  };
})();
