/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/gf01225.js": "20261225232112" });
// 地圖：#GF01225 危害禮品店（使用者 12/25，B 級）
//   北：櫃台（壞脾氣店員＝櫃台上的禮物盒）；中：一排一排的貨架，上面堆滿禮物盒；南：門口（進來、離開）
//   玩法在 js/worlds/gf01225.js；店員的畫法、Boss 戰在 js/gift-clerk.js；數值、台詞在 js/data/gift.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2200, H = 1600;
  // 貨架：兩欄 × 三排，每個貨架上 6 個禮物盒（位置固定；顏色、圖案每一趟照 seed 隨機）
  const shelves = [];
  for (const cx of [560, 1640]) for (const y of [620, 900, 1180]) shelves.push({ x: cx - 330, y, w: 660, h: 70 });
  const slots = shelves.flatMap((s, si) => Array.from({ length: 6 }, (_, i) => ({ id: `b${si}-${i}`, x: s.x + 55 + i * 110, y: s.y - 30 })));
  R.MAPS.GF01225 = {
    indoor: true, battleRoom: "giftShop",
    bgm: "sounds/bgm-giftshop.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    counter: { x: 760, y: 200, w: 680, h: 90 },
    clerk: { x: 1100, y: 190 },
    deliver: { x: 1100, y: 340 },
    shelves, slots,
    solids: [{ x: 760, y: 200, w: 680, h: 90 }, ...shelves],
    door: { x: 1100, y: 1530 },
    arrive: { x: 1100, y: 1430 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemies: [],
    npcs: [{ id: "clerk", name: "壞脾氣店員", x: 1100, y: 312, color: "#2aa84a", face: "盒", lines: [] }],
    respawn: false,
  };
})();
