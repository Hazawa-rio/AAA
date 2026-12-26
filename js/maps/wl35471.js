/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/wl35471.js": "20261226194543" });
// 地圖：#WL35471 狂野之地（使用者 12/26，S 級；西部牛仔風格的大地圖）
//   中東：鏽水鎮（大街東西向、十字街南北向）——酒館、旅館、銀行、教堂、殯儀館、電報局／市政廳、警長辦公室、雜貨店、鐵匠、馬廄、水塔；南邊是火車站
//   北：稀疏的松樹林（伐木營地、獵人小屋）　西：沙漠（仙人掌、綠洲、骨頭谷），更西邊是紅岩台地和峽谷（廢棄礦坑、禿鷹岩）
//   南：鐵路橫越全圖，鐵路以南是荒地（荒地小屋、廢棄牧場、乾河床、鐵路水塔站）；鎮子東南是山丘墓地
//   藏身處的位置在 js/data/wildland.js（hideouts）；玩法在 js/worlds/wl35471.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("wildland");
  if (!D) return;
  const W = 6400, H = 4400;
  const HO = D.hideouts;
  // 鎮上的建築：id 對應 js/data/wildland.js 的 npcs（站在門口的人）；side＝門在建築的哪一邊
  const B = (id, name, x, y, w, h, color, side) => ({ id, name, x, y, w, h, color, side });
  const town = [
    B("church", "教堂", 3900, 1760, 260, 360, "#e8dcc8", "s"),
    B("undertaker", "殯儀館", 4200, 1900, 220, 220, "#4a4248", "s"),
    B("bank", "鏽水銀行", 4460, 1860, 340, 260, "#c8b89a", "s"),
    B("saloon", "金馬刺酒館", 5000, 1800, 400, 320, "#a8643a", "s"),
    B("hotel", "旅館", 5440, 1840, 280, 280, "#b8846a", "s"),
    B("telegraph", "電報局", 5760, 1920, 220, 200, "#8a9a7a", "s"),
    B("townhall", "市政廳", 3900, 2330, 380, 320, "#d8c8a8", "n"),
    B("sheriff", "警長辦公室", 4320, 2330, 240, 250, "#9a8a6a", "n"),
    B("general", "雜貨店", 4600, 2330, 220, 250, "#c89a5a", "n"),
    B("smith", "鐵匠鋪", 5000, 2330, 240, 240, "#6a5a4a", "n"),
    B("stable", "馬廄", 5280, 2330, 300, 230, "#9a6a3a", "n"),
    B("station", "火車站", 4720, 3060, 380, 170, "#7a8aa0", "s"),
  ];
  const door = (b) => (b.side === "s" ? { x: b.x + b.w / 2, y: b.y + b.h + 34 } : { x: b.x + b.w / 2, y: b.y - 34 });
  // 紅岩台地（擋路）
  const mesas = [
    { x: 260, y: 860, w: 480, h: 380 }, { x: 1000, y: 1250, w: 380, h: 520 }, { x: 160, y: 1900, w: 380, h: 520 },
    { x: 1000, y: 2200, w: 520, h: 320 }, { x: 1650, y: 640, w: 380, h: 280 }, { x: 860, y: 2980, w: 300, h: 200 },
    { x: 60, y: 120, w: 520, h: 300 },
  ];
  // 荒野裡的空屋（可以搜查）
  const cabins = [[3420, 1480], [1900, 3020], [5000, 1060], [620, 3880], [2700, 640], [4700, 3640], [3700, 2900]].map(([x, y], i) => ({ id: `c${i}`, x: x - 70, y: y - 60, w: 140, h: 100, door: { x, y: y + 75 } }));
  // 藏身處本身的建築（在點的北邊，點在門口）
  const hideB = [];
  for (const [id, h] of Object.entries(HO)) {
    if (id === "hunter" || id === "shack") hideB.push({ id, kind: "cabin", x: h.x - 80, y: h.y - 150, w: 160, h: 110 });
    if (id === "logging") hideB.push({ id, kind: "shed", x: h.x - 130, y: h.y - 170, w: 260, h: 110 });
    if (id === "ranch") hideB.push({ id, kind: "barn", x: h.x - 150, y: h.y - 200, w: 300, h: 150 });
    if (id === "tank") hideB.push({ id, kind: "tank", x: h.x - 60, y: h.y - 170, w: 120, h: 110 });
    if (id === "mine") hideB.push({ id, kind: "mine", x: h.x - 110, y: h.y - 190, w: 220, h: 130 });
  }
  const corral = { x: 5600, y: 2350, w: 230, h: 190 };
  const tower = { x: 5950, y: 2440, r: 46 };
  // 裝飾：樹林、仙人掌、石頭（固定的 seed，每次一樣）
  let s = 35471; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const hit = (x, y, m) => [...town, ...mesas, ...cabins, ...hideB, corral].some((r) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m);
  const nearHide = (x, y, m) => Object.values(HO).some((h) => Math.hypot(h.x - x, h.y - y) < m) || cabins.some((c) => Math.hypot(c.door.x - x, c.door.y - y) < m);
  const onRoad = (x, y) => (y > 2100 && y < 2340 && x > 0) || (x > 4800 && x < 5010 && y < 3300) || (y > 3240 && y < 3380);
  const trees = [], cacti = [], rocks = [];
  for (let i = 0; i < 4000 && trees.length < 150; i++) {
    const x = 2300 + rnd() * 4000, y = 120 + rnd() * 1350;
    if (y > 1350 && rnd() < 0.6) continue;
    if (hit(x, y, 50) || nearHide(x, y, 130) || onRoad(x, y) || trees.some((t) => Math.hypot(t.x - x, t.y - y) < 120)) continue;
    trees.push({ x: Math.round(x), y: Math.round(y), r: 24, pine: rnd() < 0.7 });
  }
  for (let i = 0; i < 5000 && cacti.length < 120; i++) {
    const x = 100 + rnd() * 3700, y = 1300 + rnd() * 1900;
    if (x > 3600 && y < 2700) continue;
    if (hit(x, y, 40) || nearHide(x, y, 120) || onRoad(x, y) || cacti.some((t) => Math.hypot(t.x - x, t.y - y) < 150)) continue;
    cacti.push({ x: Math.round(x), y: Math.round(y), r: 16, arms: 1 + Math.floor(rnd() * 3) });
  }
  for (let i = 0; i < 5000 && rocks.length < 60; i++) {
    const x = 100 + rnd() * 6200, y = 3400 + rnd() * 900;
    if (hit(x, y, 40) || nearHide(x, y, 120) || onRoad(x, y) || rocks.some((t) => Math.hypot(t.x - x, t.y - y) < 200)) continue;
    rocks.push({ x: Math.round(x), y: Math.round(y), r: 18 + Math.floor(rnd() * 12) });
  }
  const E = (id, kind, x, y, respawn) => ({ id, kind, x, y, ...(respawn === false ? { respawn: false } : {}) });
  R.MAPS.WL35471 = {
    indoor: true, battleRoom: "wildland",
    bgm: "sounds/bgm-wildland.mp3",
    w: W, h: H,
    walk: [{ x: 30, y: 30, w: W - 60, h: H - 60 }],
    town, door, mesas, cabins, hideB, corral, tower, cacti,
    // 樹、仙人掌、石頭：自己畫（不交給共用的 trees／rocks，那會畫成綠色圓球），碰撞走 js/worlds/wl35471.js 的 HOOK.blocked
    trees: [], rocks: [],
    flora: [...trees, ...cacti], stones: rocks,
    round: [...trees, ...cacti, ...rocks, { x: tower.x, y: tower.y, r: tower.r }],
    solids: [...town, ...mesas, ...cabins.map(({ x, y, w, h }) => ({ x, y, w, h })), ...hideB.map(({ x, y, w, h }) => ({ x, y, w, h })), corral],
    roads: [
      { x: 0, y: 2150, w: W, h: 140 },                      // 大街＋往西的馬車道
      { x: 4840, y: 300, w: 130, h: 1850 },                  // 往北的林道
      { x: 4840, y: 2290, w: 130, h: 780 },                  // 往南到火車站
    ],
    rail: { y: 3310 },
    arrive: { x: 6150, y: 2220 },
    portal: null,
    zone: { dy: 62, r: 46 },
    npcInk: "#3a2414",
    shops: [{ id: "wlGeneral", name: "雜貨店", keeper: "雜貨店的瑪蒂", x: 4800, y: 2296, color: "#c89a5a", greet: "罐頭、子彈、毯子、藥水，要什麼有什麼。", potions: ["potionHp", "potionMp"] }],
    potions: ["potionHp", "potionMp"],
    enemyWander: 120, enemySpeed: 50,
    wolf: { aggro: 260, speed: 165, leash: 600, packs: { coyotes: 1, rattlers: 1, vultures: 1, gang: 1, gang2: 1 }, howl: "sounds/wolf-howl-short.mp3",
      // 使用者 12/26：被發現時各叫各的（沒寫的＝howl；郊狼還是借狼嚎）
      howls: { rattlers: "sounds/snake-hiss.mp3", vultures: ["sounds/eagle-1.mp3", "sounds/eagle-2.mp3"], gang: ["sounds/crowd-1.mp3", "sounds/crowd-2.mp3", "sounds/crowd-3.mp3"], gang2: ["sounds/crowd-1.mp3", "sounds/crowd-2.mp3", "sounds/crowd-3.mp3"] } },
    enemies: [
      // 亡命徒的手下（打倒後可以逼問；不會重生）
      E("g1", "gang", 3500, 980, false), E("g2", "gang2", 1700, 2620, false), E("g3", "gang", 2600, 3520, false), E("g4", "gang2", 820, 680, false), E("g5", "gang", 5700, 3780, false),
      // 荒野的動物
      E("w1", "coyotes", 2050, 1500), E("w2", "coyotes", 3350, 2420), E("w3", "coyotes", 5600, 3500),
      E("w4", "rattlers", 2800, 2250), E("w5", "rattlers", 1050, 3400), E("w6", "rattlers", 3950, 3560),
      E("w7", "vultures", 640, 2250), E("w8", "vultures", 1550, 1900),
    ],
    // 鎮上的人（站在各建築的門口；跟他們說話＝進那棟建築）
    npcs: [
      ...town.map((b) => { const N = D.npcs[b.id] || D.npcs.station; const p = door(b); return { id: b.id, name: N.name, x: p.x, y: p.y, color: N.color, face: N.face, lines: [] }; }),
      { id: "poker", name: D.npcs.poker.name, x: 5320, y: 2160, color: D.npcs.poker.color, face: D.npcs.poker.face, lines: [] },
    ],
    respawn: true,
  };
})();
