/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/fy00721.js": "20261228072036" });
// 地圖：#FY00721 妖精之泉（B 級；「劍與魔法的異世界」風格；使用者 12/26）
//   一片明亮的森林，正中間是妖精住的泉水。三條土路從南、西、東通到泉邊
//   森林裡散落著被哥布林偷走、又丟掉的三件失物（位置每趟隨機，從 spots 裡挑）
//   失物的主人：西邊小屋的樵夫、東邊的村姑娘、北邊營火旁的落魄騎士
//   玩法在 js/worlds/fy00721.js；文字在 js/data/isekai.js 的 fairy
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2600, H = 2000;
  const spring = { x: 1300, y: 900, rx: 230, ry: 150 };
  const paths = [
    { x: 1250, y: 1040, w: 100, h: 920 },          // 南
    { x: 120, y: 860, w: 1000, h: 90 },            // 西
    { x: 1480, y: 860, w: 1000, h: 90 },           // 東
    { x: 1250, y: 160, w: 100, h: 600 },           // 北
  ];
  const hut = { x: 300, y: 1060, w: 220, h: 170 };
  const npcAt = { woodcutter: { x: 410, y: 1290 }, girl: { x: 2180, y: 1040 }, knight: { x: 1460, y: 300 }, wanderer: { x: 1180, y: 1700 } };
  // 失物可能出現的地方（森林深處、樹叢裡）
  const spots = [[300, 300], [700, 560], [480, 1700], [900, 1500], [2100, 300], [2300, 640], [1900, 1650], [2350, 1500], [800, 200], [1750, 1250], [1000, 1250], [2050, 820]].map(([x, y]) => ({ x, y }));
  // 樹：照固定的種子撒，避開路、泉水、小屋、NPC、失物的位置
  let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const trees = [];
  const clear = (x, y) => paths.some((p) => x > p.x - 70 && x < p.x + p.w + 70 && y > p.y - 90 && y < p.y + p.h + 60) || Math.hypot((x - spring.x) / (spring.rx + 120), (y - spring.y) / (spring.ry + 120)) < 1 ||
    (x > hut.x - 80 && x < hut.x + hut.w + 80 && y > hut.y - 80 && y < hut.y + hut.h + 160) || Object.values(npcAt).some((n) => Math.hypot(n.x - x, n.y - y) < 130) || spots.some((p) => Math.hypot(p.x - x, p.y - y) < 90);
  for (let i = 0; i < 260 && trees.length < 120; i++) { const x = 80 + rnd() * (W - 160), y = 120 + rnd() * (H - 200); if (clear(x, y) || trees.some((t) => Math.hypot(t.x - x, t.y - y) < 110)) continue; trees.push({ x, y, s: 0.85 + rnd() * 0.4, k: rnd() < 0.3 ? "pine" : "round" }); }
  R.MAPS.FY00721 = {
    indoor: true, battleRoom: "isField",
    // 抵達台詞（arrival）在 js/data/lines.js
    bgm: "sounds/bgm-chinon.mp3",               // 暫用
    w: W, h: H, spring, paths, hut, trees, spots,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [hut, ...trees.map((t) => ({ x: t.x - 16 * t.s, y: t.y - 14 * t.s, w: 32 * t.s, h: 22 * t.s }))],
    blockSpring: true,
    arrive: { x: 1300, y: 1860 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    randomSpots: [{ x: 1300, y: 1880, label: "森林的入口" }, { x: 160, y: 905, label: "西邊的小路盡頭" }, { x: 2440, y: 905, label: "東邊的小路盡頭" }],
    enemyWander: 140, enemySpeed: 50,
    enemies: [
      { id: "g1", kind: "goblins", x: 700, y: 640 },
      { id: "g2", kind: "goblins3", x: 2000, y: 420 },
      { id: "g3", kind: "goblins", x: 2050, y: 1550 },
      { id: "g4", kind: "goblins3", x: 650, y: 1550 },
    ],
    // 正規化（使用者 12/26：每張地圖的方法都不同）：三件失物都誠實地洗乾淨、還給主人
    normalizeProgress: (trip) => Math.min(1, (trip?.qdata?.fy?.returned?.length || 0) / 3),
    normalized: (trip) => (trip?.qdata?.fy?.returned?.length || 0) >= 3,
    normalizeText: (trip) => `還給主人的失物 ${trip?.qdata?.fy?.returned?.length || 0} / 3`,
    npcs: [
      window.RPG.Data.merge("npc.fy00721.woodcutter", { id: "woodcutter", ...npcAt.woodcutter, color: "#8a5a2a", job: "villager" }),
      window.RPG.Data.merge("npc.fy00721.girl", { id: "girl", ...npcAt.girl, color: "#d86a8a", job: "villager" }),
      window.RPG.Data.merge("npc.fy00721.knight", { id: "knight", ...npcAt.knight, color: "#5a6a8a", job: "knight" }),
      window.RPG.Data.merge("npc.fy00721.wanderer", { id: "wanderer", ...npcAt.wanderer, color: "#6a4ab8", job: "mage" }),
    ],
  };
})();
