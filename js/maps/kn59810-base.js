/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810-base.js": "20261225212548" });
// 地圖：#KN59810-2 克亞貝魯巴斯諾作戰基地（真正意義上的「遊戲內部」）
// 照使用者的草圖：藍色通道（躍遷門）→ 後勤部 →（向上）設計部＋相連的機庫 →（再向上）最上方的作戰部（選關在這裡）
// 後勤部的紅色封鎖線後面是「扭曲次元」（千禧蟲讓原版遊戲發生重大 bug 的地方）；裡面的人稱呼外面為「總部」
// 房間是六角形（尖頂）：用橫條切成走得到的長方形；通道是一串方塊疊起來的斜帶
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 1800, H = 3700;
  // 六角房：中心、半寬 rx、半高 ry（尖頂；上下是尖角）
  const HEX = {
    ops:    { id: "ops",    name: "作戰部", cx: 805,  cy: 585,  rx: 530, ry: 540, col: "#e83a5a" },
    design: { id: "design", name: "設計部", cx: 1310, cy: 1475, rx: 365, ry: 415, col: "#e8c84a" },
    hangar: { id: "hangar", name: "機庫",   cx: 400,  cy: 1475, rx: 325, ry: 375, col: "#e8863a" },
    supply: { id: "supply", name: "後勤部", cx: 720,  cy: 2395, rx: 330, ry: 405, col: "#3ab0e8" },
  };
  // 通道：兩端、寬度
  const PIPES = [
    { a: { x: 1070, y: 990 }, b: { x: 1127, y: 1163 }, w: 120 },     // 作戰部 ↔ 設計部
    { a: { x: 725, y: 1475 }, b: { x: 945, y: 1475 }, w: 170 },       // 機庫 ↔ 設計部
    { a: { x: 1127, y: 1786 }, b: { x: 885, y: 2091 }, w: 120 },      // 設計部 ↔ 後勤部
    { a: { x: 885, y: 2698 }, b: { x: 1435, y: 3325 }, w: 110, blue: true },   // 後勤部 ↔ 躍遷門（藍色通道）
  ];
  const hexPoly = (h) => [[h.cx, h.cy - h.ry], [h.cx + h.rx, h.cy - h.ry / 2], [h.cx + h.rx, h.cy + h.ry / 2], [h.cx, h.cy + h.ry], [h.cx - h.rx, h.cy + h.ry / 2], [h.cx - h.rx, h.cy - h.ry / 2]];
  const walk = [];
  const STRIP = 20, PAD = 26;         // 橫條高度；離牆多遠
  for (const h of Object.values(HEX)) {
    for (let y = h.cy - h.ry + PAD; y < h.cy + h.ry - PAD; y += STRIP) {
      const dy = Math.abs(y + STRIP / 2 - h.cy), half = dy <= h.ry / 2 ? h.rx : (h.rx * (h.ry - dy)) / (h.ry / 2);
      const hw = half - PAD * 1.2;
      if (hw > 20) walk.push({ x: Math.round(h.cx - hw), y: Math.round(y), w: Math.round(hw * 2), h: STRIP });
    }
  }
  for (const p of PIPES) {
    const L = Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y), n = Math.ceil(L / 22);
    for (let i = 0; i <= n; i++) { const x = p.a.x + ((p.b.x - p.a.x) * i) / n, y = p.a.y + ((p.b.y - p.a.y) * i) / n, s = p.w - 20; walk.push({ x: Math.round(x - s / 2), y: Math.round(y - s / 2), w: s, h: s }); }
  }
  R.MAPS["KN59810/base"] = {
    indoor: true, battleRoom: "arcade", kBase: true,
    bgm: "sounds/bgm-kn-stg.mp3",
    w: W, h: H,
    walk,
    hexes: HEX, pipes: PIPES, hexPoly,
    solids: [
      { x: 655, y: 460, w: 300, h: 110 },               // 作戰部：作戰桌（選關終端）
      { x: 1180, y: 1420, w: 260, h: 90 },              // 設計部：製圖桌
      { x: 560, y: 2330, w: 120, h: 80 }, { x: 760, y: 2470, w: 130, h: 80 },   // 後勤部：貨箱
      { x: 440, y: 2430, w: 150, h: 130 },              // 後勤部：被封鎖的地方（紅色封鎖線）
    ],
    terminal: { x: 805, y: 515, w: 300, h: 110 },        // 作戰桌：選關
    stageGates: [
      { stage: 1, name: "STAGE 1", col: "#3ab0e8" },
      { stage: 2, name: "STAGE 2", col: "#e8c84a" },
      { stage: 3, name: "STAGE 3", col: "#e83a8a" },
    ],
    blockade: { x: 505, y: 2495, w: 150, h: 130 },        // 紅色封鎖線；後面是扭曲次元
    warpe: { x: 1435, y: 3325 },                          // 藍色菱形：回到外面的躍遷門
    distortion: { x: 350, y: 3250, r: 300 },              // 扭曲次元（先封鎖著，只畫出來）
    arrive: { x: 1330, y: 3205 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemyWander: 0, enemySpeed: 0,
    enemies: [],
    npcs: [
      window.RPG.Data.merge("npc.kn59810-base.shaklin", { id: "shaklin", x: 805, y: 700, color: "#e83a5a", face: "夏", quests: ["KN59810-11"],
         }),
      window.RPG.Data.merge("npc.kn59810-base.misuri", { id: "misuri", x: 1310, y: 1560, color: "#e8c84a", face: "米", quests: ["KN59810-12"],
         }),
      window.RPG.Data.merge("npc.kn59810-base.aka", { id: "aka", x: 700, y: 2330, color: "#3ab0e8", face: "阿", quests: ["KN59810-13"],
         }),
    ],
  };
})();
