/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/lq98741.js": "20261231094032" });
// 地圖：#LQ98741 碎水（過渡時空・liminal space；使用者 12/28）＋裏時空「一攤死水」（LQ98741/dead）
//   規律整齊、一排一排的浴缸（8 × 6），中間是一座可以泡進去回血的水池；兩張地圖的結構一模一樣
//   碎水：白色小磁磚、日光燈；某些浴缸裡有一點錢；黑色浴缸＝隨機出口（撞散太多大水珠會被拖進一攤死水）
//   一攤死水：地磚和燈光更詭異、浴缸和水池裡的水是黑的（不能進去）、地上有黑水（踩到會受傷）、溺亡者遊蕩
//   玩法在 js/worlds/lq98741.js，畫法和溺亡者在 js/lq98741.js，數值在 js/data/lq98741.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1800;
  const pool = { x: 900, y: 690, w: 600, h: 420 };
  const tubs = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) {
    const x = 120 + i * 300, y = 300 + j * 240, cx = x + 75, cy = y + 40;
    if (cx > pool.x - 60 && cx < pool.x + pool.w + 60 && cy > pool.y - 60 && cy < pool.y + pool.h + 60) continue;
    tubs.push({ i: tubs.length, x, y, w: 150, h: 80 });
  }
  const base = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-lq-dreamcore.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 220, w: W - 80, h: H - 260 }],
    tubs, pool,
    arrive: { x: 1200, y: 1680 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcs: [], enemies: [], respawn: false,
  };
  R.MAPS.LQ98741 = Object.assign({}, base, { solids: tubs.map((t) => ({ x: t.x, y: t.y, w: t.w, h: t.h })), npcInk: "#3a4a52" });
  R.MAPS["LQ98741/dead"] = Object.assign({}, base, { dead: true, battleRoom: "lqField", solids: [...tubs.map((t) => ({ x: t.x, y: t.y, w: t.w, h: t.h })), { ...pool }], npcInk: "#d8e8d0", arrive: { x: 1200, y: 1680 } });
})();
