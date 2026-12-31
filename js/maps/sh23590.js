/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sh23590.js": "20261231214332" });
// 地圖：#SH23590 打烊後的商場（A；使用者 12/30）
//   一間看不到盡頭的賣場：一大塊一大塊（chunk＝10×10 格、每格 100）照 seed 產生，走到哪生到哪（js/worlds/sh23590.js）
//   每一塊的上面兩列、左邊兩行一定是走道（整間店的走道連成一張網，不會被困住）
//   出口：離抵達點 exitDist 遠、隨機方向的某一塊（員工通道）；傳送門就在那裡——找不到出口就出不去
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = window.RPG.Data.get?.("mall") || {};
  const SZ = D.size || 16000, CH = (D.chunk || 10) * (D.cell || 100);
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // 這一場的 seed（存檔裡沒有就產生一個，寫回存檔）
  let seed = 0;
  try {
    const t = JSON.parse(localStorage.getItem("rpg.trip") || "null");
    seed = t?.qdata?.SH23590?.seed || 0;
    if (!seed && t) { seed = 1 + Math.floor(Math.random() * 1e9); t.qdata = t.qdata || {}; t.qdata.SH23590 = Object.assign(t.qdata.SH23590 || {}, { seed }); localStorage.setItem("rpg.trip", JSON.stringify(t)); }
  } catch (e) { /* 忽略 */ }
  if (!seed) seed = 1 + Math.floor(Math.random() * 1e9);
  const r = rng(seed * 7 + 3);
  // 抵達點：正中間那一塊的走道交叉口；出口：照 seed 決定方向和距離，對齊到某一塊的中間
  const mid = Math.floor(SZ / CH / 2), arrive = { x: mid * CH + 160, y: mid * CH + 170 };
  const ang = r() * Math.PI * 2, d = (D.exitDist || [5000, 6500])[0] + r() * ((D.exitDist || [5000, 6500])[1] - (D.exitDist || [5000, 6500])[0]);
  const ecx = Math.floor((arrive.x + Math.cos(ang) * d) / CH), ecy = Math.floor((arrive.y + Math.sin(ang) * d) / CH);
  const exit = { cx: ecx, cy: ecy, x: ecx * CH + CH / 2 + 50, y: ecy * CH + CH / 2 + 50 };
  R.Mall = Object.assign(R.Mall || {}, { rng, SZ, CH, seed, exit, arrive });
  R.MAPS.SH23590 = {
    indoor: true, battleRoom: "slField",
    pathWindow: 1200,      // 找路只算身邊的區域（js/explore.js 的 findPath）
    bgm: "sounds/bgm-mm.mp3",      // 借（沒有專屬 BGM）
    w: SZ, h: SZ,
    walk: [{ x: 0, y: 0, w: SZ, h: SZ }],
    solids: [],
    seed, exit,
    arrive,
    portal: null,      // 沒有酒館的門：逃出去（走進員工通道）之後，門才會出現在通道裡（js/worlds/sh23590.js）
    zone: { dy: 62, r: 46 },
    randomSpots: [],
    shops: [], potions: [],
    respawn: false,
    enemies: [], npcs: [],
  };
})();
