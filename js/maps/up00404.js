/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/up00404.js": "20261226231849" });
// 地圖：#UP00404 不死者的宮殿（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   使用者 12/26：用多利島那樣「很大、要先抵達」的大地圖，混合地牢的模式
//   ① 外面（主場景，很大）：亡國的城下町（南，抵達點）→ 墓園（西）、枯萎的庭園（東）→ 護城河＋吊橋 → 宮殿大門（北）
//      吊橋是收起來的：點燃三座聖火盆（城下町的鐘樓廣場、墓園的禮拜堂、庭園的噴水池）才會放下來
//      黑夜：只看得見身邊一圈；點燃的聖火盆附近會亮
//   ② 宮殿裡面（場景 "palace"，地牢模式）：照 seed 產生的三層（共用的地牢 R.Isekai.Dungeon），最深處是不死之王的王座廳
//   正規化＝打倒不死之王（兩個場景的地圖都用同一個判斷）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 4200, H = 3400;
  const town = { x: 1400, y: 2450, w: 1400, h: 850 }, grave = { x: 160, y: 1250, w: 1150, h: 1400 }, garden = { x: 2900, y: 1250, w: 1150, h: 1400 };
  const moat = [{ x: 40, y: 960, w: 1980, h: 140 }, { x: 2180, y: 960, w: 1980, h: 140 }];
  const bridge = { x: 2020, y: 940, w: 160, h: 180 };
  const palace = { x: 1100, y: 160, w: 2000, h: 700 };
  const gate = { x: 2100, y: 900 };
  const braziers = [{ id: "town", x: 2100, y: 2620 }, { id: "grave", x: 640, y: 1460 }, { id: "garden", x: 3480, y: 1500 }];
  // 城下町的破房子
  const houses = [[1480, 2560, 200, 150], [1740, 2900, 220, 160], [2380, 2560, 220, 150], [2440, 2920, 200, 160], [1500, 3120, 180, 130], [2560, 3160, 200, 120]].map(([x, y, w, h]) => ({ x, y, w, h }));
  // 墓園：一排一排的墓碑（靠近有些會爬出白骨兵）
  const graves = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { if ((i === 2 || i === 3) && j < 2) continue; graves.push({ id: `g${i}-${j}`, x: 300 + i * 160, y: 1700 + j * 150, rise: (i * 7 + j * 3) % 5 === 0 }); }
  const chapel = { x: 520, y: 1290, w: 240, h: 120 };
  // 庭園：枯掉的樹籬（簡單的迷宮）
  const hedges = [[2960, 1320, 400, 40], [3480, 1320, 520, 40], [2960, 1320, 40, 600], [3960, 1320, 40, 1300], [3100, 1700, 300, 40], [3600, 1700, 40, 500], [3100, 2050, 40, 400], [3250, 2200, 450, 40], [3400, 1850, 200, 40], [2960, 2580, 700, 40], [3800, 2400, 160, 40]].map(([x, y, w, h]) => ({ x, y, w, h }));
  const won = (trip) => !!trip?.qdata?.up?.boss;
  const norm = {
    normalizeProgress: (trip) => (won(trip) ? 1 : Math.min(0.9, ((trip?.qdata?.upw?.lit?.length || 0) / 3) * 0.5 + ((trip?.qdata?.up?.deepest || 0) / 3) * 0.4)),
    normalized: won,
    normalizeText: (trip) => (won(trip) ? "不死之王倒下了。宮殿裡的魂火一盞一盞熄掉" : (trip?.qdata?.upw?.lit?.length || 0) < 3 ? `點燃三座聖火盆，放下護城河的吊橋（${trip?.qdata?.upw?.lit?.length || 0} / 3）` : "進入宮殿，打倒最深處的不死之王"),
  };
  R.MAPS.UP00404 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-ruins.mp3",               // 暫用
    w: W, h: H, town, grave, garden, moat, bridge, palace, gate, braziers, houses, graves, chapel, hedges,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [...moat, palace, chapel, ...houses, ...hedges, ...graves.map((g) => ({ x: g.x - 20, y: g.y - 14, w: 40, h: 24 }))],
    arrive: { x: 2100, y: 3240 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    randomSpots: [{ x: 2100, y: 3280, label: "城下町的南門" }, { x: 240, y: 3200, label: "西南角的枯井" }, { x: 3960, y: 3200, label: "東南角的倒塌城牆" }],
    enemyWander: 150, enemySpeed: 60,
    enemies: [
      { id: "u1", kind: "wraiths", x: 1900, y: 2400 }, { id: "u2", kind: "wraiths", x: 2700, y: 2300 },
      { id: "u3", kind: "ghouls", x: 3300, y: 2400 }, { id: "u4", kind: "ghouls", x: 3700, y: 1900 },
      { id: "u5", kind: "knights", x: 1300, y: 1180 }, { id: "u6", kind: "knights", x: 2900, y: 1180 },
      { id: "u7", kind: "necros", x: 1100, y: 2300 }, { id: "u8", kind: "wraiths", x: 900, y: 1150 },
    ],
    ...norm,
    npcs: [
      window.RPG.Data.merge("npc.up00404.girl", { id: "girl", x: 2240, y: 3060, color: "#8ab8d8", job: "villager" }),
      window.RPG.Data.merge("npc.up00404.keeper", { id: "keeper", x: 820, y: 1500, color: "#7a8a9a", job: "cleric" }),
      window.RPG.Data.merge("npc.up00404.guard", { id: "guard", x: 1880, y: 1200, color: "#5a6a8a", job: "knight" }),
    ],
  };
  // ② 宮殿裡面：地牢模式（共用的 R.Isekai.Dungeon），三層
  const T = 80, COLS = 30, ROWS = 20, GAP = 2600, OX = 100, OY = 100, FLOORS = 3;
  R.MAPS["UP00404/palace"] = {
    indoor: true, battleRoom: "isField", upPalace: true,
    bgm: "sounds/bgm-ruins.mp3",
    w: FLOORS * GAP, h: ROWS * T + OY * 2,
    T, COLS, ROWS, GAP, OX, OY, floors: Array.from({ length: FLOORS }, (_, f) => ({ x: f * GAP + OX, y: OY, w: COLS * T, h: ROWS * T })),
    walk: [{ x: 0, y: 0, w: FLOORS * GAP, h: ROWS * T + OY * 2 }],
    solids: [],
    arrive: { x: OX + 5 * T + T / 2, y: OY + 10 * T + T / 2 },
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    enemyWander: 90, enemySpeed: 60, enemies: [], respawn: false,
    ...norm,
    npcs: [],
  };
})();
