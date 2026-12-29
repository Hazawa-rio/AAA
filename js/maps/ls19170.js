/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/ls19170.js": "20261229233816" });
// 地圖：#LS19170 領袖聖域（S；使用者 12/29）
//   南：前庭廣場（抵達、隨機出口、小販、跪著的老人）→ 教堂的大門
//   中：大殿（黑白方磚、長椅、講壇、跪墊）＋西側廊（檔案室、告解室）＋東側廊（金器的倉庫、地下酒窖）
//   北：宴會廳（西）、聖所（中間，元帥的神座坦克；煽動之後門才打開）、元帥的書房（東）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const S = window.RPG.Data.get?.("sanctum") || {};
  const W = 2400, H = 2600;
  const NAVE = { x: 120, y: 840, w: W - 240, h: 1040 };        // 教堂裡面（黑白方磚）
  const wallS = 1880, wallN = 800;
  const solids = [
    // 南牆（大門 1120～1280）
    { x: 120, y: wallS, w: 1000, h: 40 }, { x: 1280, y: wallS, w: W - 120 - 1280, h: 40 },
    // 北牆（宴會廳的門 400～520、聖所的門 1140～1260、書房的門 1880～2000）
    { x: 120, y: wallN, w: 280, h: 40 }, { x: 520, y: wallN, w: 620, h: 40 }, { x: 1260, y: wallN, w: 620, h: 40 }, { x: 2000, y: wallN, w: W - 120 - 2000, h: 40 },
    // 北邊三個房間的隔牆
    { x: 800, y: 160, w: 40, h: wallN - 160 }, { x: 1560, y: 160, w: 40, h: wallN - 160 },
    // 講壇
    { x: 1150, y: 960, w: 100, h: 44 },
  ];
  // 藏證據的房間（使用者 12/29：要有一定戒備，裡面有一些寶盒）：側廊的四間有門（door：門口的範圍），北邊兩間用北牆的門
  //   守門的修女站在門口：純粹度不夠就不讓你進去；房間裡有守衛（魔物）和寶盒
  const rooms = [
    { id: "ledger", x: 120, y: 1080, w: 300, h: 360, side: "e", nun: { x: 456, y: 1196 } },
    { id: "confess", x: 120, y: 1500, w: 300, h: 360, side: "e", nun: { x: 456, y: 1616 } },
    { id: "gold", x: 1980, y: 1080, w: 300, h: 360, side: "w", nun: { x: 1944, y: 1196 } },
    { id: "cellar", x: 1980, y: 1500, w: 300, h: 360, side: "w", nun: { x: 1944, y: 1616 } },
    { id: "banquet", x: 120, y: 160, w: 680, h: 640, door: { x: 400, y: wallN - 10, w: 120, h: 60 }, nun: { x: 360, y: 880 } },
    { id: "diary", x: 1600, y: 160, w: 680, h: 640, door: { x: 1880, y: wallN - 10, w: 120, h: 60 }, nun: { x: 2050, y: 880 } },
  ];
  const T0 = 20, DOOR = 90;
  for (const r of rooms) {
    if (r.door) continue;
    const dy = r.y + r.h / 2 - DOOR / 2, wx = r.side === "e" ? r.x + r.w - T0 : r.x;
    r.door = { x: wx - 10, y: dy, w: T0 + 20, h: DOOR };
    solids.push({ x: r.x, y: r.y, w: r.w, h: T0, wall: 1 }, { x: r.x, y: r.y + r.h - T0, w: r.w, h: T0, wall: 1 }, { x: wx, y: r.y, w: T0, h: dy - r.y, wall: 1 }, { x: wx, y: dy + DOOR, w: T0, h: r.y + r.h - dy - DOOR, wall: 1 });
  }
  // 柱子（側廊和大殿之間）
  const pillars = []; for (let y = 920; y < 1840; y += 180) for (const x of [520, 1880]) { pillars.push({ x: x - 22, y, w: 44, h: 44 }); }
  // 長椅
  const pews = []; for (let y = 1180; y <= 1700; y += 120) { pews.push({ x: 620, y, w: 460, h: 34 }); pews.push({ x: 1320, y, w: 460, h: 34 }); }
  solids.push(...pillars, ...pews);
  R.MAPS.LS19170 = {
    indoor: true, battleRoom: "lsField",
    bgm: "sounds/bgm-erod.mp3",      // 借：厄羅德的大教堂（沒有專屬 BGM）
    w: W, h: H,
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids, pillars, pews, NAVE, wallS, wallN, rooms,
    pulpit: { x: 1200, y: 980 },
    gate: { x: 1140, y: wallN - 10, w: 120, h: 60 },             // 聖所的門（煽動之後才打開）
    marshal: { x: 1200, y: 430 },
    kneelers: [{ id: "k1", x: 300, y: 1000 }, { id: "k2", x: 2100, y: 1000 }, { id: "k3", x: 760, y: 1070 }, { id: "k4", x: 1640, y: 1070 }],
    // 證據（純粹度夠，守在那裡的修女才讓你看）
    evidence: [
      { id: "ledger", x: 230, y: 1190, art: "shelf" },
      { id: "confess", x: 230, y: 1610, art: "booth" },
      { id: "gold", x: 2170, y: 1190, art: "chest" },
      { id: "cellar", x: 2170, y: 1610, art: "stair" },
      { id: "banquet", x: 460, y: 470, art: "table" },
      { id: "diary", x: 1940, y: 470, art: "desk" },
    ],
    // 寶盒（每個房間兩個；開到什麼見 js/data/sanctum.js 的 chest）
    chests: [
      { id: "c1", x: 170, y: 1395 }, { id: "c2", x: 350, y: 1140 },
      { id: "c3", x: 170, y: 1815 }, { id: "c4", x: 350, y: 1560 },
      { id: "c5", x: 2230, y: 1395 }, { id: "c6", x: 2050, y: 1140 },
      { id: "c7", x: 2230, y: 1815 }, { id: "c8", x: 2050, y: 1560 },
      { id: "c9", x: 210, y: 230 }, { id: "c10", x: 740, y: 720 },
      { id: "c11", x: 1660, y: 230 }, { id: "c12", x: 2220, y: 720 },
    ],
    // 巡邏的修女（會來確認信仰）
    nuns: [
      { id: "n1", path: [[1200, 1120], [1200, 1820]] },
      { id: "n2", path: [[580, 940], [580, 1820]] },
      { id: "n3", path: [[1820, 940], [1820, 1820]] },
      { id: "n4", path: [[700, 2080], [1700, 2080]] },
    ],
    arrive: { x: 1200, y: 2420 },
    portal: { x: 2100, y: 2420 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 2100, y: 2420, label: "廣場邊的小巷" }],
    shops: [], potions: [],
    enemyWander: 100, enemySpeed: 40,
    enemies: [
      { id: "e1", kind: "lsPatrol", x: 1000, y: 1800 },
      { id: "e2", kind: "lsChoirs", x: 1560, y: 1100 },
      { id: "e3", kind: "lsZealots", x: 1750, y: 2250 },
      // 房間裡的守衛
      { id: "r1", kind: "lsPatrol", x: 300, y: 1320 },
      { id: "r2", kind: "lsChoirs", x: 300, y: 1740 },
      { id: "r3", kind: "lsZealots", x: 2100, y: 1320 },
      { id: "r4", kind: "lsPatrol", x: 2100, y: 1740 },
      { id: "r5", kind: "lsChoirs", x: 560, y: 560 },
      { id: "r6", kind: "lsPatrol", x: 1880, y: 620 },
    ],
    npcs: [
      Object.assign({ id: "vendor", x: 640, y: 2200, color: "#8a6a3a", face: "販" }, S.npcs?.vendor || {}),
      Object.assign({ id: "oldman", x: 1520, y: 2160, color: "#6a5a4a", face: "老" }, S.npcs?.oldman || {}),
      Object.assign({ id: "girl", x: 460, y: 2400, color: "#8a5a6a", face: "女" }, S.npcs?.girl || {}),
      Object.assign({ id: "doorNun", x: 1340, y: 1990, color: "#1a1a1e", face: "修", nun: true }, S.npcs?.doorNun || {}),
    ],
  };
})();
