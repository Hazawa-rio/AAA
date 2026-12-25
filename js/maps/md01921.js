/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/md01921.js": "20261226051227" });
// 地圖：#MD01921 蒙德里安的理想國（B 級時空，使用者畫的地圖）
// 一大片由黑色粗線分隔的紅、黃、藍、白色塊。黑線是路；每一塊色塊都是一位藝術家的家，也是他的名字（n×m 的 o 色方形）
// 座標：照使用者的圖（約 770 × 665）放大 4 倍
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const S = 4;
  const C = { r: "#e8262c", b: "#1a3ae8", y: "#f0d800", w: "#f4f2ea", k: "#1d1d1f" };
  const CN = { r: "紅色", b: "藍色", y: "黃色", w: "白色", k: "黑色" };
  // [x, y, w, h, 顏色, id（有特別用途的色塊才有）]（圖上的座標）
  const RAW = [
    [15, 158, 148, 38, "b"], [17, 205, 40, 42, "w"], [66, 205, 38, 42, "w"], [115, 203, 38, 42, "b"], [15, 255, 148, 48, "w"],
    [175, 158, 352, 100, "r"],
    [538, 25, 108, 72, "w"], [653, 28, 102, 65, "b"], [541, 103, 100, 155, "r", "tower"], [650, 100, 110, 170, "k", "rex"],
    [20, 328, 50, 56, "r"], [85, 320, 40, 125, "w"], [135, 360, 33, 85, "w"], [20, 393, 52, 55, "y", "pondA"], [20, 457, 52, 62, "b"], [82, 455, 85, 70, "r"],
    [18, 530, 55, 128, "y", "leaf"], [82, 537, 35, 48, "w"], [88, 598, 28, 52, "w"], [126, 537, 36, 113, "w"],
    [183, 275, 118, 157, "y", "mansion"], [313, 273, 30, 95, "w", "cave"], [313, 377, 30, 55, "w"],
    [225, 445, 43, 33, "r"], [275, 443, 15, 33, "w"], [300, 440, 45, 110, "w"], [225, 487, 43, 22, "w"], [275, 485, 15, 18, "w", "tiny"],
    [225, 517, 52, 32, "w"], [287, 517, 27, 32, "w"], [183, 557, 80, 85, "r"], [270, 555, 82, 95, "b"],
    [423, 268, 30, 65, "w"], [460, 272, 52, 58, "b"], [363, 338, 52, 47, "r"], [422, 342, 32, 38, "w"], [462, 338, 57, 48, "w"],
    [363, 397, 65, 73, "w"], [435, 393, 85, 82, "b"], [362, 478, 65, 87, "r"], [435, 478, 77, 82, "y", "pondB"],
    [527, 270, 135, 214, "y", "lineTop"], [527, 492, 135, 70, "b", "lineBottom"], [668, 270, 80, 295, "w"],
  ];
  const U = 35;      // 名字的單位：大約 35 像素算 1
  const BLOCKS = RAW.map(([x, y, w, h, c, id], i) => {
    const n = Math.max(1, Math.round(w / U)), m = Math.max(1, Math.round(h / U));
    return { i, id: id || null, x: x * S, y: y * S, w: w * S, h: h * S, c, color: C[c], name: `${n}×${m} 的${CN[c]}方形` };
  });
  const byId = (id) => BLOCKS.find((b) => b.id === id);
  const ctr = (b, dy = 0) => ({ x: Math.round(b.x + b.w / 2), y: Math.round(b.y + b.h / 2 + dy) });

  R.MAPS.MD01921 = {
    // 抵達台詞（arrival）在 js/data/lines.js
    // 事件台詞（barks）在 js/data/lines.js
    indoor: true, battleRoom: "canvas", canvasWorld: true,
    bgm: "sounds/bgm-mondrian.mp3",
    w: 3080, h: 2680,
    blocks: BLOCKS,
    // 能走的範圍：整張畫布（色塊和黑線都能走）
    walk: [{ x: 32, y: 600, w: 1400, h: 2040 }, { x: 1432, y: 600, w: 680, h: 1680 }, { x: 2112, y: 1048, w: 908, h: 1232 }, { x: 2120, y: 72, w: 940, h: 1010 }],
    solids: [],
    // 被大家當成水面的黃色色塊（可以釣方塊魚，每一處三次）
    ponds: ["pondA", "pondB", "lineTop"],
    // 溢出的白色縫縫：紅色長方形和紅色高塔之間，黑線沒畫滿，底下的白色畫布露了出來
    seam: { x: 2108, y: 600, w: 16, h: 448 },
    // 消失的黑線：黃色和藍色色塊之間（原本該有黑線的地方）
    missingLine: { x: 527 * S, y: 484 * S, w: 135 * S, h: 8 * S },
    arrive: { x: 1000, y: 2560 },
    portal: { x: 760, y: 2560 },
    zone: { dy: 62, r: 46 },
    npcs: [
      window.RPG.Data.merge("npc.md01921.tower", { id: "tower", name: byId("tower").name, ...ctr(byId("tower"), 120), color: "#e8262c", quests: ["MD01921-01"],
         }),
      window.RPG.Data.merge("npc.md01921.tiny", { id: "tiny", name: byId("tiny").name, ...ctr(byId("tiny"), 50), color: "#8a8a8a", quests: ["MD01921-03"],
         }),
      window.RPG.Data.merge("npc.md01921.mansion", { id: "mansion", name: byId("mansion").name, ...ctr(byId("mansion")), color: "#c8a800", quests: ["MD01921-02"],
         }),
      window.RPG.Data.merge("npc.md01921.redWide", { id: "redWide", name: BLOCKS[5].name, ...ctr(BLOCKS[5]), color: "#e8262c", quests: ["MD01921-04"],
         }),
      window.RPG.Data.merge("npc.md01921.cave", { id: "cave", name: byId("cave").name, ...ctr(byId("cave")), color: "#8a8a8a", quests: ["MD01921-02"],
         }),
      window.RPG.Data.merge("npc.md01921.blueA", { id: "blueA", name: BLOCKS[38].name, ...ctr(BLOCKS[38]), color: "#1a3ae8",
         }),
      window.RPG.Data.merge("npc.md01921.whiteTall", { id: "whiteTall", name: BLOCKS[43].name, ...ctr(BLOCKS[43]), color: "#8a8a8a",
         }),
      window.RPG.Data.merge("npc.md01921.redLow", { id: "redLow", name: BLOCKS[30].name, ...ctr(BLOCKS[30]), color: "#e8262c",
         }),
    ],
  };
  R.MAPS.MD01921.block = byId;
})();
