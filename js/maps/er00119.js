/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/er00119.js": "20261224043158" });
// 地圖：#ER00119 有點偏執的急診室（B 級時空）
// 南：掛號大廳（傳送門、福利社）；中：急診病床區（擺著奇怪角度的病床）；東北：手術室；西：地下病房（被完美縫合的病人）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2600, H = 1800;
  R.MAPS.ER00119 = {
    indoor: true, battleRoom: "ward",
    bgm: "sounds/bgm-er.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 60, w: W - 80, h: H - 120 }],
    // 牆：手術室（東北）、地下病房（西）、掛號櫃台
    solids: [
      { x: 1880, y: 60, w: 24, h: 440 }, { x: 1880, y: 640, w: 680, h: 24 },
      { x: 600, y: 60, w: 24, h: 640 }, { x: 40, y: 860, w: 584, h: 24 },
      { x: 760, y: 1480, w: 300, h: 50 },
    ],
    rooms: { surgery: { x: 1904, y: 60, w: 656, h: 580 }, basement: { x: 40, y: 60, w: 560, h: 800 }, lobby: { x: 40, y: 1340, w: W - 80, h: 400 } },
    sneeze: { x: 640, y: 1080, monitor: { x: 540, y: 1040 } },                   // 三號床：打噴嚏的病人，旁邊是心電圖監視器
    // 地下病房：被完美縫合的病人（劑量：體重 × 係數 ÷ 濃度，四捨五入到小數點第五位）
    patients: [
      { id: "p1", ch: "吳", name: "骨折的吳先生", x: 170, y: 220, w: 72.4, k: 0.0125, c: 3.2, was: "右手骨折", now: "現在有三隻右手" },
      { id: "p2", ch: "林", name: "扭傷的林小姐", x: 420, y: 430, w: 118.7, k: 0.0118, c: 4.6, was: "腳踝扭傷", now: "腳踝被加固成了鋼筋，體重也跟著變重" },
      { id: "p3", ch: "高", name: "蛀牙的小高", x: 170, y: 660, w: 56.3, k: 0.0131, c: 2.9, was: "一顆蛀牙", now: "現在有六十四顆牙，每一顆都完美" },
    ],
    // 急診區四張要轉回風水角度的病床（羅盤牌上的角度）
    beds: [
      { id: "e1", x: 1000, y: 820, goal: 37.5 }, { id: "e2", x: 1360, y: 1040, goal: 112.5 },
      { id: "e3", x: 1700, y: 820, goal: 7.5 }, { id: "e4", x: 1560, y: 1240, goal: 292.5 },
    ],
    // 本來就擺著奇怪角度的病床（裝飾）
    oddBeds: [{ x: 820, y: 1200, a: 23 }, { x: 1180, y: 700, a: -61 }, { x: 2200, y: 900, a: 147 }, { x: 2350, y: 1200, a: 12.5 }],
    arrive: { x: 500, y: 1640 },
    portal: { x: 260, y: 1640 },
    zone: { dy: 62, r: 46 },
    shops: [{ id: "store", name: "醫院福利社", keeper: "店員・小方", x: 2160, y: 1440, color: "#3a9a8a", greet: "藥水都是完美比例調的。……我也不知道什麼比例，但醫生們說很完美。" }],
    potions: ["potionHp", "potionMp"],
    enemyWander: 120, enemySpeed: 34,
    enemies: [
      { id: "s1", kind: "stitched", x: 400, y: 300 },
      { id: "s2", kind: "stitched", x: 300, y: 760 },
      { id: "s3", kind: "stitched3", x: 2240, y: 300 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.er00119.anna", { id: "anna", x: 910, y: 1430, color: "#d86a8a", quests: ["ER00119-01"],
         }),
      window.RPG.Data.merge("npc.er00119.colin", { id: "colin", x: 1240, y: 1220, color: "#4a8ac8", quests: ["ER00119-02"],
         }),
      window.RPG.Data.merge("npc.er00119.wei", { id: "wei", x: 1500, y: 1500, color: "#8a6a3a", quests: ["ER00119-03"],
         }),
      window.RPG.Data.merge("npc.er00119.doc", { id: "doc", x: 2000, y: 1100, color: "#2a8a7a",
         }),
    ],
  };
})();
