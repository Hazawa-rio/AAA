/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/am06661.js": "20261226162308" });
// 地圖：#AM06661 憎恨量身訂製（S 級）——共同地獄＝一個夜晚的郊區（使用者 11/25～26 的設計；11/26 試做場景）
//   中央：紡紗機（巨大的紡車＋機櫃，打不倒）和旁邊的線團（包著傳送門；之後咬開罐頭的戰鬥要打碎它）
//   西北：公路邊的樹林（柯莉）——北邊的樹林（野獸造成的意外）／公路／南邊的樹林（總機處）
//   東北：露營區（老鐸）　西南：露天演唱會（瑟拉，被綁在舞台上）　東南：有電腦的小房子（溫斯，看著監視器）
//   沒有憎恨石碑（使用者 11/26：就這樣擺著一台紡紗機）。視野只有身邊一圈，其他地方是黑幕（js/worlds/am06661.js）。
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3600, H = 2800;
  const areas = {
    road: { x: 200, y: 200, w: 1300, h: 900, name: "公路邊的樹林", who: "kori" },
    camp: { x: 2100, y: 200, w: 1300, h: 900, name: "露營區", who: "duo" },
    stage: { x: 200, y: 1700, w: 1300, h: 900, name: "露天演唱會", who: "sera" },
    house: { x: 2100, y: 1700, w: 1300, h: 900, name: "有電腦的小房子", who: "wins" },
    plaza: { x: 1350, y: 950, w: 900, h: 900, name: "紡紗機", who: null },
  };
  const streets = [
    { x: 1700, y: 200, w: 200, h: 2400 },     // 南北向的街
    { x: 200, y: 1300, w: 3200, h: 200 },     // 東西向的街
  ];
  R.MAPS.AM06661 = {
    indoor: true, battleRoom: "spinner", amHate: true, amNight: true,
    bgm: null,                                           // 沒有音樂：只有紡紗機轉動的聲音（之後補）
    w: W, h: H,
    walk: [...Object.values(areas), ...streets],
    miniWalk: [],                                        // 小地圖不畫路：在黑暗裡摸索（只標紡紗機和走過的地獄）
    areas, streets, rooms: areas, halls: [],
    // 公路（柯莉的地獄）：橫越它要小心車子（之後做）
    highway: { x: 200, y: 560, w: 1300, h: 170 },
    // 小房子的牆（門開在西邊）
    houseBox: { x: 2560, y: 1960, w: 520, h: 380, door: { x: 2560, y: 2120, h: 90 } },
    solids: [
      { x: 2560, y: 1960, w: 520, h: 14 }, { x: 2560, y: 2326, w: 520, h: 14 }, { x: 3066, y: 1960, w: 14, h: 380 },
      { x: 2560, y: 1960, w: 14, h: 160 }, { x: 2560, y: 2210, w: 14, h: 130 },
      { x: 360, y: 2380, w: 980, h: 150 },                       // 舞台（站不上去，瑟拉被綁在上面）
    ],
    roundSolids: [{ x: 1800, y: 1360, r: 190 }],                 // 紡紗機
    machineAt: { x: 1800, y: 1360 },
    ballAt: { x: 2010, y: 1620 },                                // 線團（包著傳送門）
    heartAt: { x: 1800, y: 1360 },
    pillars: [], victimPillars: {}, hateR: 0,                    // 不要憎恨石碑（使用者 11/26）
    wreck: { x: 640, y: 380 },                                   // 北邊樹林：翻覆的車（野獸造成的意外）
    booth: { x: 980, y: 900 },                                   // 南邊樹林：總機處
    tents: [{ x: 2300, y: 420 }, { x: 2560, y: 330 }, { x: 2900, y: 420 }, { x: 3150, y: 560 }, { x: 2400, y: 800 }, { x: 3100, y: 860 }],
    fire: { x: 2750, y: 640 },
    lamps: [{ x: 1680, y: 420 }, { x: 1920, y: 760 }, { x: 1680, y: 1960 }, { x: 1920, y: 2300 }, { x: 520, y: 1280 }, { x: 1020, y: 1520 }, { x: 2500, y: 1280 }, { x: 3060, y: 1520 }],
    // 隨機出生點
    spawns: [{ x: 420, y: 300 }, { x: 1200, y: 1000 }, { x: 2300, y: 1000 }, { x: 3300, y: 300 }, { x: 500, y: 1400 }, { x: 3200, y: 1400 }, { x: 1800, y: 600 }, { x: 1800, y: 2450 }, { x: 600, y: 1900 }, { x: 2300, y: 2500 }, { x: 3300, y: 2500 }],
    arrive: { x: 1800, y: 2450 },                                // 只是預設值：進來時會被換成隨機的出生點
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    // 罐頭（試作：之後改成求救的獎勵）：柯莉的翻車旁、老鐸的某一頂帳篷、瑟拉的舞台前
    // 罐頭只能從求救拿到（js/worlds/am06661-sos.js）：柯莉的翻車旁（要抱回總機處）、老鐸的某一頂帳篷、瑟拉的腳邊
    pickups: [],
    enemyWander: 90, enemySpeed: 42,
    enemies: [
      { id: "e1", kind: "puppets", x: 760, y: 1000 }, { id: "e2", kind: "spindle", x: 1500, y: 1100 }, { id: "e3", kind: "puppets", x: 2700, y: 1000 },
      { id: "e4", kind: "tangle", x: 2200, y: 1800 }, { id: "e5", kind: "puppets", x: 900, y: 2000 }, { id: "e6", kind: "spindle", x: 3200, y: 2100 },
    ],
    // 舞台前的觀眾（方塊，背對著你、面向舞台；不會動，燈一暗會轉過頭——之後做）
    crowd: Array.from({ length: 34 }, (_, i) => ({ x: 420 + (i % 11) * 86 + ((Math.floor(i / 11) % 2) * 40), y: 2060 + Math.floor(i / 11) * 80 })),
    npcs: [
      window.RPG.Data.merge("npc.am06661.kori", { id: "kori", quests: ["AM06661-02"], x: 1060, y: 960, color: "#7a5a8a", face: "柯",
         }),
      window.RPG.Data.merge("npc.am06661.duo", { id: "duo", quests: ["AM06661-03"], x: 2690, y: 690, color: "#4a4a3a", face: "鐸",
         }),
      window.RPG.Data.merge("npc.am06661.sera", { id: "sera", quests: ["AM06661-04"], x: 850, y: 2430, color: "#a83a5a", face: "瑟", mute: true,
         }),
      window.RPG.Data.merge("npc.am06661.wins", { id: "wins", x: 2820, y: 2140, color: "#3a5a7a", face: "溫",
         }),
    ],
  };
})();
