/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/el07070.js": "20261228080506" });
// 地圖：#EL07070 精靈的迷霧森林（B 級；「劍與魔法的異世界」風格；使用者 12/26）
//   一塊被霧和大樹圍住的空地，東西南北各有一條出去的路。走出去，霧會把你帶到「下一塊空地」——
//   跟著發光的藍色蝴蝶走才是對的路；走錯就被霧送回去。走對六次，到精靈之村＝正規化
//   每塊空地的樹照步數的 seed 排（樹的碰撞用時空程式的 blocked，地圖本身沒有 solids）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 1800, H = 1300, C = { x: W / 2, y: H / 2 };
  const exits = { N: { x: W / 2, y: 70 }, S: { x: W / 2, y: H - 70 }, W: { x: 70, y: H / 2 }, E: { x: W - 70, y: H / 2 } };
  const st = (trip) => trip?.qdata?.el;
  R.MAPS.EL07070 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-chinon.mp3",               // 暫用
    w: W, h: H, center: C, mistExits: exits,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [],
    arrive: { x: W / 2, y: H - 160 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    enemyWander: 110, enemySpeed: 52, enemies: [], respawn: false,
    normalizeProgress: (trip) => (st(trip)?.done ? 1 : Math.min(0.9, (st(trip)?.step || 0) / 6)),
    normalized: (trip) => !!st(trip)?.done,
    normalizeText: (trip) => (st(trip)?.done ? "到了精靈之村" : "跟著發光的藍色蝴蝶，走出迷霧"),
    npcs: [
      window.RPG.Data.merge("npc.el07070.elder", { id: "elder", x: W / 2 - 160, y: H / 2 - 80, color: "#4aa84a", job: "elf" }),
      window.RPG.Data.merge("npc.el07070.child", { id: "child", x: W / 2 + 200, y: H / 2 + 60, color: "#7ac85a", job: "elf" }),
    ],
  };
})();
