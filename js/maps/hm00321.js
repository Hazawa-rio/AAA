/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/hm00321.js": "20261227154440" });
// 地圖：#HM00321 勇者大人的鄉下老家（C 級；「劍與魔法的異世界」風格；使用者 12/26）
//   打倒魔王之後退休的勇者，回鄉下種田。田裡的作物一直被史萊姆偷吃
//   北邊：勇者的家、穀倉；中間：圍著柵欄的菜田（10×6 格）；四周：樹林（史萊姆從這裡冒出來）；南邊：抵達點
//   玩法在 js/worlds/hm00321.js：跟勇者說話開始守田，撐過三波史萊姆、一起收成＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1800;
  const field = { x: 800, y: 620, cols: 10, rows: 6, T: 80 };
  const house = { x: 260, y: 220, w: 300, h: 220 }, barn = { x: 1760, y: 220, w: 320, h: 240 };
  let s = 321; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const trees = [];
  for (let i = 0; i < 400 && trees.length < 70; i++) {
    const edge = rnd() < 0.5, x = edge ? (rnd() < 0.5 ? 60 + rnd() * 220 : W - 60 - rnd() * 220) : 60 + rnd() * (W - 120), y = edge ? 120 + rnd() * (H - 240) : (rnd() < 0.5 ? 60 + rnd() * 120 : H - 60 - rnd() * 140);
    if (Math.abs(x - 1200) < 200 && y > H - 300) continue;
    if (x > house.x - 80 && x < house.x + house.w + 80 && y > house.y - 80 && y < house.y + house.h + 120) continue;
    if (x > barn.x - 80 && x < barn.x + barn.w + 80 && y > barn.y - 80 && y < barn.y + barn.h + 120) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 100)) continue;
    trees.push({ x, y, s: 0.8 + rnd() * 0.4, k: rnd() < 0.4 ? "pine" : "round" });
  }
  const fw = field.cols * field.T, fh = field.rows * field.T, fx = field.x, fy = field.y;
  const fence = [{ x: fx - 30, y: fy - 30, w: fw + 60, h: 12 }, { x: fx - 30, y: fy + fh + 18, w: fw / 2 - 30, h: 12 }, { x: fx + fw / 2 + 60, y: fy + fh + 18, w: fw / 2 - 30, h: 12 }, { x: fx - 30, y: fy - 30, w: 12, h: fh + 60 }, { x: fx + fw + 18, y: fy - 30, w: 12, h: fh + 60 }];
  R.MAPS.HM00321 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-chinon.mp3",               // 暫用
    w: W, h: H, field, house, barn, trees, fence,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [house, barn, ...fence, ...trees.map((t) => ({ x: t.x - 14 * t.s, y: t.y - 12 * t.s, w: 28 * t.s, h: 20 * t.s }))],
    arrive: { x: 1200, y: 1680 }, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    randomSpots: [{ x: 1200, y: 1720, label: "田埂的盡頭" }, { x: 2200, y: 1600, label: "樹林裡的小路" }],
    enemyWander: 100, enemySpeed: 50, enemies: [], respawn: false,
    normalizeProgress: (trip) => { const q = trip?.qdata?.hm; return q?.done ? 1 : Math.min(0.9, (q?.wave || 0) / 3 * 0.9); },
    normalized: (trip) => !!trip?.qdata?.hm?.done,
    normalizeText: (trip) => { const q = trip?.qdata?.hm; return q?.done ? "一起收成了！" : !q?.wave ? "跟退休的勇者說話，幫忙守田" : `守住菜田：第 ${q.wave} / 3 波`; },
    npcs: [
      window.RPG.Data.merge("npc.hm00321.hero", { id: "hero", x: 640, y: 520, color: "#c8a02a", job: "sword" }),
      window.RPG.Data.merge("npc.hm00321.wife", { id: "wife", x: 420, y: 500, color: "#d86a8a", job: "villager" }),
    ],
  };
})();
