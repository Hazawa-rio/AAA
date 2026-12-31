/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/dn10010.js": "20261231094032" });
// 地圖：#DN10010 無盡的地下城（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   每次進來都重新產生的地下城：四層（並排放在同一張大地圖上，一層一塊；樓梯把人直接送到另一塊）
//   房間、走廊、寶箱（有些是寶箱怪）、陷阱、敵人都在 js/worlds/dn10010.js 照存檔的 seed 產生
//   牆壁用時空程式的 blocked 擋（這張地圖本身沒有 solids）；沒走過的地方是黑的
//   最深的第四層：地下城之主・巫妖。打倒牠＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const T = 80, COLS = 30, ROWS = 20, GAP = 2600, OX = 100, OY = 100, FLOORS = 4;
  const floors = Array.from({ length: FLOORS }, (_, f) => ({ x: f * GAP + OX, y: OY, w: COLS * T, h: ROWS * T }));
  R.MAPS.DN10010 = {
    indoor: true, battleRoom: "isField", dungeon: true,
    bgm: "sounds/bgm-isekai.mp3",               // 暫用
    w: FLOORS * GAP, h: ROWS * T + OY * 2,
    T, COLS, ROWS, GAP, OX, OY, floors,
    walk: [{ x: 0, y: 0, w: FLOORS * GAP, h: ROWS * T + OY * 2 }],
    solids: [],
    // 第一層的第一個房間一定蓋在這裡（第 5 欄、第 10 列）
    arrive: { x: OX + 5 * T + T / 2, y: OY + 10 * T + T / 2 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemyWander: 90, enemySpeed: 55,
    enemies: [], respawn: false,
    normalizeProgress: (trip) => { const q = trip?.qdata?.dn; if (!q) return 0; return q.boss ? 1 : Math.min(0.9, (q.deepest || 0) / FLOORS); },
    normalized: (trip) => !!trip?.qdata?.dn?.boss,
    normalizeText: (trip) => (trip?.qdata?.dn?.boss ? "巫妖倒下了。地下城安靜下來" : `走到最深的第 ${FLOORS} 層，打倒地下城之主（目前到過第 ${(trip?.qdata?.dn?.deepest || 0) + 1} 層）`),
    npcs: [],
  };
})();
