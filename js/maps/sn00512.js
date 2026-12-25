/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sn00512.js": "20261226034746" });
// 地圖：#SN00512 燈塔小鎮（C 級時空）
// 北邊是積雪的針葉林（柴房、林子深處長冰鈴草的地方，熊在林子裡遊蕩）
// 中間是小鎮（藥鋪、雜貨店、民宅），東邊海岬上是燈塔，南邊是結冰的港口（冰上鑿了釣魚的洞）
// 用室內地圖的引擎：整片雪地都能走，房子、燈塔、樹幹是障礙物（樹幹在 js/worlds/sn00512.js 的 blocked）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const W = 2800, H = 2200;
  const ICE_Y = 1760;                                            // 這條線以南是結冰的港口
  const FOREST = { x: 60, y: 60, w: 1500, h: 760 };              // 北邊的森林
  const HOUSES = [
    { x: 760, y: 1000, w: 190, h: 150, roof: "#b84a3a", name: "葛蕾塔的藥鋪" },
    { x: 1080, y: 960, w: 170, h: 140, roof: "#3a6a8a" },
    { x: 1500, y: 1000, w: 200, h: 150, roof: "#8a6a2a", name: "雜貨店" },
    { x: 1820, y: 940, w: 160, h: 140, roof: "#5a7a3a" },
    { x: 860, y: 1360, w: 170, h: 130, roof: "#7a4a7a" },
    { x: 1640, y: 1360, w: 180, h: 140, roof: "#3a5a8a" },
    { x: 1940, y: 1330, w: 150, h: 130, roof: "#a8642a" },
  ];
  const SHED = { x: 300, y: 640, w: 170, h: 110 };                 // 森林邊的柴房
  const LIGHT = { x: 2480, y: 560, r: 92 };                       // 燈塔（圓形）
  const PIER = { x: 1300, y: 1700, w: 200, h: 380 };               // 碼頭（酒館的門在這裡）

  // 針葉林：固定亂數種子（避開柴房、林子深處的空地、小路）
  const TREES = [];
  let seed = 512; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const CLEAR = [{ x: 260, y: 200, r: 170 }, { x: 390, y: 700, r: 170 }, { x: 760, y: 420, r: 130 }, { x: 1150, y: 300, r: 140 }];
  const PATH = { x: 380, y: 700, w: 1300, h: 120 };              // 柴房 → 小鎮的雪路
  for (let y = FOREST.y + 50; y < FOREST.y + FOREST.h; y += 110) for (let x = FOREST.x + 40; x < FOREST.x + FOREST.w; x += 120) {
    const tx = x + (rnd() - 0.5) * 60, ty = y + (rnd() - 0.5) * 50;
    if (CLEAR.some((c) => Math.hypot(tx - c.x, ty - c.y) < c.r) || (tx > PATH.x - 30 && ty > PATH.y - 40)) continue;
    if (rnd() < 0.2) continue;
    TREES.push({ x: Math.round(tx), y: Math.round(ty), r: 18 + Math.round(rnd() * 6), size: 50 + Math.round(rnd() * 18) });
  }
  // 東北邊的雪原也有幾棵
  for (const [x, y] of [[1900, 200], [2050, 340], [2200, 180], [1760, 420], [2650, 260], [2100, 640]]) TREES.push({ x, y, r: 20, size: 58 });

  R.MAPS.SN00512 = {
    indoor: true, battleRoom: "snowWild", snowTown: true,
    // 抵達台詞（arrival）在 js/data/lines.js
    // 事件台詞：aggro＝被熊盯上；herb＝摘到冰鈴草；iceFish＝冰上釣到魚
    // 事件台詞（barks）在 js/data/lines.js
    bgm: "sounds/bgm-chinon.mp3",            // 暫用（還沒有燈塔小鎮的 BGM）
    w: W, h: H, iceY: ICE_Y,
    forest: FOREST, houses: HOUSES, shed: SHED, light: LIGHT, pier: PIER, path: PATH,
    walk: [{ x: 40, y: 40, w: W - 80, h: 2040 - 40 }],
    forestTrees: TREES,
    roundSolids: [...TREES, LIGHT],
    buildings: HOUSES,
    solids: [SHED],
    // 冰上的釣魚洞
    holes: [{ id: "h1", x: 760, y: 1930 }, { id: "h2", x: 1100, y: 1990 }, { id: "h3", x: 2180, y: 1940 }],
    herb: { x: 250, y: 190 },                                     // 冰鈴草（林子最深處）
    lightDoor: { x: 2480, y: 690 },                               // 燈塔的門
    arrive: { x: 1400, y: 1820 },
    portal: { x: 1400, y: 1980 },
    zone: { dy: 62, r: 46 },
    // 熊：在林子和雪原裡遊蕩，看到人會追過來（跟魔狼一樣）
    wolf: { aggro: 230, speed: 120, leash: 520, packs: { bears: 2, bears3: 3 }, howl: "sounds/bear-roar.mp3" },
    enemyWander: 120, enemySpeed: 36,
    enemies: [
      { id: "b1", kind: "bears", x: 760, y: 420 },
      { id: "b2", kind: "bears", x: 1150, y: 300 },
      { id: "b3", kind: "bears3", x: 2150, y: 420 },
      { id: "b4", kind: "bears", x: 560, y: 1500 },
    ],
    shops: [{ id: "general", name: "雜貨店", keeper: "雜貨店的老闆娘", x: 1600, y: 1200, color: "#8a6a2a", greet: "外面冷吧？熱湯沒有，藥水倒是有。櫃檯上那瓶雪花？放了三個冬天都沒融，你要的話算你便宜一點。" }],
    potions: ["potionHp", "potionMp"],
    npcs: [
      window.RPG.Data.merge("npc.sn00512.lia", { id: "lia", x: 2400, y: 770, color: "#c0392b", quests: ["SN00512-01", "SN00512-03"],
         }),
      window.RPG.Data.merge("npc.sn00512.hakon", { id: "hakon", x: 1820, y: 1830, color: "#3a6a8a", quests: ["SN00512-02"],
         }),
      window.RPG.Data.merge("npc.sn00512.greta", { id: "greta", x: 855, y: 1190, color: "#7a4a2a", quests: ["SN00512-04"],
         }),
      window.RPG.Data.merge("npc.sn00512.kid", { id: "kid", x: 1300, y: 1250, color: "#4a8fb0",
         }),
    ],
  };

  // 燈塔頂樓（值班的時候進來）：透鏡在中間，發條、油桶、航海日誌靠牆，窗外是海
  R.MAPS["SN00512/lamp"] = {
    indoor: true, battleRoom: "snowWild", lampRoom: true,
    // 事件台詞（barks）在 js/data/lines.js
    bgm: "sounds/bgm-chinon.mp3",
    w: 1400, h: 980,
    walk: [{ x: 160, y: 140, w: 1080, h: 720 }],
    solids: [{ x: 620, y: 380, w: 160, h: 160 }],
    lens: { x: 700, y: 460 },
    stations: {
      wind: { x: 300, y: 260, name: "發條", tip: "上發條：燈才會轉" },
      oil: { x: 1100, y: 260, name: "油桶", tip: "添油：油燒完燈就熄" },
      lensSpot: { x: 700, y: 640, name: "透鏡", tip: "擦透鏡：雪和鹽會讓燈變暗" },
      log: { x: 820, y: 250, name: "航海日誌", tip: "看到窗外有船經過，就在日誌上記一筆" },
    },
    window: { x: 480, y: 140, w: 680, h: 40 },                    // 日誌就在窗戶下面
    stairs: { x: 1080, y: 780, w: 160, h: 80 },                 // 下樓的樓梯
    arrive: { x: 1120, y: 720 },
    portal: null,
    zone: { dy: 62, r: 46 },
    npcs: [],
    enemies: [],
  };
})();
