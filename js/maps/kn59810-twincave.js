/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810-twincave.js": "20261226191702" });
// 地圖：#KN59810 孿神星的三個洞穴（twincave1～3）：延綿鱷住在裡面；深處有特殊的固方陣、能打撈的遺留物。
//   其中一個洞穴（每趟隨機）的盡頭，有損壞的「窒礙難行號」。
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  // 每個洞穴：幾個橢圓形的空間（cx, cy, rx, ry），彼此重疊相連；入口在最下面的空間
  const DEF = {
    1: { // 大洞穴：三個大廳，裡面有飛翼延綿鱷
      w: 2000, h: 1700, name: "大洞穴",
      rooms: [[1000, 1450, 380, 170], [700, 1000, 330, 230], [1350, 880, 300, 220], [1000, 420, 440, 250], [850, 1250, 150, 120], [1030, 940, 140, 120], [1200, 660, 150, 140]],
      enemies: [{ id: "g1", kind: "gator", x: 760, y: 1000 }, { id: "g2", kind: "gator2", x: 1380, y: 880 }, { id: "g3", kind: "wing", x: 1000, y: 360 }],
      salvage: [{ id: "c1a", x: 640, y: 1060, where: "ore" }, { id: "c1b", x: 1300, y: 520, where: "relic" }], ship: { x: 1130, y: 300 },
      pickups: [{ id: "tcore", item: "twinCore", x: 880, y: 340 }],
    },
    2: { // 右側的洞穴：窄而長
      w: 1500, h: 1800, name: "右側的洞穴",
      rooms: [[750, 1600, 280, 140], [560, 1250, 200, 190], [900, 900, 230, 200], [640, 520, 270, 220], [660, 1450, 120, 100], [730, 1080, 150, 110], [780, 720, 130, 110]],
      enemies: [{ id: "g1", kind: "gator", x: 580, y: 1250 }, { id: "g2", kind: "gator", x: 920, y: 900 }, { id: "g3", kind: "gator2", x: 640, y: 520 }],
      salvage: [{ id: "c2a", x: 980, y: 940, where: "ore" }, { id: "c2b", x: 560, y: 470, where: "relic" }], ship: { x: 700, y: 420 },
      pickups: [{ id: "mCharge", item: "modCharge", x: 820, y: 560 }],
    },
    3: { // 小洞穴：一個大空間
      w: 1300, h: 1300, name: "小洞穴",
      rooms: [[650, 1130, 240, 120], [650, 700, 400, 330]],
      enemies: [{ id: "g1", kind: "gator", x: 480, y: 700 }, { id: "g2", kind: "gator", x: 840, y: 640 }],
      salvage: [{ id: "c3a", x: 650, y: 560, where: "ore" }, { id: "c3b", x: 900, y: 780, where: "relic" }], ship: { x: 650, y: 480 },
      pickups: [{ id: "mField", item: "modField", x: 420, y: 640 }],
    },
  };
  const STRIP = 22, PAD = 30;
  for (const n of [1, 2, 3]) {
    const d = DEF[n], walk = [];
    for (let y = 40; y < d.h - 40; y += STRIP) {
      const yy = y + STRIP / 2, segs = [];
      for (const [cx, cy, rx, ry] of d.rooms) { const t = 1 - ((yy - cy) / ry) ** 2; if (t > 0) { const hw = rx * Math.sqrt(t) - PAD; if (hw > 20) segs.push([cx - hw, cx + hw]); } }
      segs.sort((a, b) => a[0] - b[0]);
      const merged = [];
      for (const s of segs) { const l = merged[merged.length - 1]; if (l && s[0] <= l[1]) l[1] = Math.max(l[1], s[1]); else merged.push([s[0], s[1]]); }
      for (const [a, b] of merged) walk.push({ x: Math.round(a), y, w: Math.round(b - a), h: STRIP });
    }
    const entry = d.rooms[0];
    R.MAPS["KN59810/twincave" + n] = {
      indoor: true, battleRoom: "twin", kTwin: true, kCave: n,
      bgm: "sounds/bgm-kn-stg.mp3", w: d.w, h: d.h,
      walk, solids: [], rooms: d.rooms, caveName: d.name, salvage: d.salvage, shipAt: d.ship,
      pickups: d.pickups,
      exit: { x: entry[0], y: entry[1] + entry[3] - 70 },
      arrive: { x: entry[0], y: entry[1] + entry[3] - 140 },
      portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
      enemyWander: 90, enemySpeed: 38,
      enemies: d.enemies.map((e) => Object.assign({}, e)),
      npcs: [],
    };
  }
})();
