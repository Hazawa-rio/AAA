/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/mf06666.js": "20270102121932" });
// 地圖：#MF06666 魔王軍的前線要塞（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   魔王軍在山谷裡紮的要塞：木頭的圍牆、一頂頂帳篷、北邊排著三台投石機、正中間偏北是指揮官的大帳篷（桌上放著攻城計畫）
//   南邊的圍牆有一個破洞（抵達點在外面的山坡）；守衛照固定的路線巡邏，前方有視線的扇形
//   玩法在 js/worlds/mf06666.js：偷走攻城計畫、從破洞逃出去，或破壞三台投石機＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3000, H = 2300;
  const wall = [{ x: 300, y: 200, w: 2400, h: 40 }, { x: 300, y: 200, w: 40, h: 1700 }, { x: 2660, y: 200, w: 40, h: 1700 }, { x: 300, y: 1860, w: 1080, h: 40 }, { x: 1620, y: 1860, w: 1080, h: 40 }];
  const tents = [[560, 1400], [820, 1560], [560, 1000], [2180, 1420], [2420, 1600], [2300, 1000], [1100, 1250], [1900, 1250], [800, 640], [2200, 640]].map(([x, y]) => ({ x: x - 80, y: y - 60, w: 160, h: 110 }));
  const command = { x: 1360, y: 640, w: 280, h: 200 };
  const catapults = [{ x: 700, y: 360 }, { x: 1500, y: 340 }, { x: 2300, y: 360 }];
  const crates = [[1000, 900], [2000, 900], [1500, 1550], [1300, 1100], [1700, 1100]].map(([x, y]) => ({ x: x - 40, y: y - 30, w: 80, h: 60 }));
  const guards = [
    { path: [[700, 1700], [1300, 1700], [1300, 1400], [700, 1400]] },
    { path: [[1700, 1700], [2400, 1750], [2400, 1250], [1700, 1450]] },
    { path: [[1200, 950], [1800, 950]] },
    { path: [[600, 500], [1100, 500], [1100, 800], [600, 800]] },
    { path: [[1900, 500], [2450, 500], [2450, 820], [1900, 820]] },
    { path: [[1500, 1150], [1500, 1700]] },
  ];
  const q = (trip) => trip?.qdata?.mf || {};
  R.MAPS.MF06666 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-isekai.mp3",               // 暫用
    w: W, h: H, wall, tents, command, catapults, crates, guards, hole: { x: 1500, y: 1880 },
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [...wall, ...tents, command, ...crates, ...catapults.map((c) => ({ x: c.x - 60, y: c.y - 40, w: 120, h: 80 }))],
    arrive: { x: 1500, y: 2180 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    randomSpots: [{ x: 1500, y: 2230, label: "山坡的小路" }, { x: 160, y: 2150, label: "西邊的岩石後面" }],
    enemyWander: 0, enemySpeed: 0, enemies: [], respawn: false,
    normalizeProgress: (trip) => { const Q = q(trip); return Q.escaped || (Q.cat || []).filter(Boolean).length >= 3 ? 1 : Math.min(0.9, (Q.plan ? 0.5 : 0) + ((Q.cat || []).filter(Boolean).length / 3) * 0.8); },
    normalized: (trip) => { const Q = q(trip); return !!Q.escaped || (Q.cat || []).filter(Boolean).length >= 3; },
    normalizeText: (trip) => { const Q = q(trip); return Q.escaped ? "帶著攻城計畫逃出來了" : (Q.cat || []).filter(Boolean).length >= 3 ? "三台投石機都壞了" : Q.plan ? "帶著攻城計畫，從南邊的破洞逃出去" : `偷走指揮帳篷裡的攻城計畫，或破壞投石機（${(Q.cat || []).filter(Boolean).length} / 3）`; },
    npcs: [window.RPG.Data.merge("npc.mf06666.scout", { id: "scout", x: 1380, y: 2150, color: "#4a6a3a", job: "thief" })],
  };
})();
