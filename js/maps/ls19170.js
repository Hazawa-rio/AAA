/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/ls19170.js": "20261231213442" });
// 地圖：#LS19170 領袖聖域（S；使用者 12/29）
//   南：前庭廣場（抵達、小販、跪著的老人）＋聖容紀念館（西）、什一稅徵收處（東）
//   中：教堂——大殿（黑白方磚、長椅、講壇）、西側廊（抄經室、告解室）、東側廊（抄經室、地下酒窖）
//   北：教堂裡的修女宿舍（西）、聖所（中間，元帥的神座坦克；煽動之後門才打開）、聖物室（東）
//   東：元帥官邸（宴會廳、書房）
//   使用者 12/30：證據放分散一點，不要都在教堂裡（六份：教堂兩份、廣場兩份、官邸兩份）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const S = window.RPG.Data.get?.("sanctum") || {};
  const W = 3500, H = 2600;
  const CW = 2280;                                              // 教堂的東牆（x）
  const NAVE = { x: 120, y: 840, w: CW - 120, h: 1040 };        // 教堂裡面（黑白方磚）
  const wallS = 1880, wallN = 800;
  const solids = [
    // 南牆（大門 1120～1280）
    { x: 120, y: wallS, w: 1000, h: 40 }, { x: 1280, y: wallS, w: CW - 1280, h: 40 },
    // 北牆（修女宿舍的門 400～520、聖所的門 1140～1260、聖物室的門 1880～2000）
    { x: 120, y: wallN, w: 280, h: 40 }, { x: 520, y: wallN, w: 620, h: 40 }, { x: 1260, y: wallN, w: 620, h: 40 }, { x: 2000, y: wallN, w: CW - 2000, h: 40 },
    // 北邊三個房間的隔牆
    { x: 800, y: 160, w: 40, h: wallN - 160 }, { x: 1560, y: 160, w: 40, h: wallN - 160 },
    // 教堂的東牆
    { x: CW, y: 160, w: 40, h: wallS + 40 - 160 },
    // 講壇
    { x: 1150, y: 960, w: 100, h: 44, pulpit: 1 },
  ];
  // 房間：side＝門開在哪一邊（n／s／e／w）。evidence＝藏證據的房間（守門的修女看純粹度；裡面有守衛和兩個寶盒）
  //   open＝沒有人守門（抄經室）
  const rooms = [
    { id: "copyW", x: 120, y: 1080, w: 300, h: 360, side: "e", open: true, label: "抄經室" },
    { id: "confess", x: 120, y: 1500, w: 300, h: 360, side: "e", evidence: true, label: "告解室" },
    { id: "copyE", x: 1980, y: 1080, w: 300, h: 360, side: "w", open: true, label: "抄經室" },
    { id: "cellar", x: 1980, y: 1500, w: 300, h: 360, side: "w", evidence: true, label: "地下酒窖" },
    { id: "gold", x: 160, y: 2140, w: 560, h: 360, side: "n", evidence: true, label: "聖容紀念館" },
    { id: "ledger", x: 1680, y: 2140, w: 560, h: 360, side: "n", evidence: true, label: "什一稅徵收處" },
    { id: "banquet", x: 2560, y: 1160, w: 800, h: 620, side: "s", evidence: true, label: "元帥官邸・宴會廳" },
    { id: "diary", x: 2560, y: 340, w: 800, h: 620, side: "s", evidence: true, label: "元帥官邸・書房" },
  ];
  const T0 = 20, DOOR = 90;
  for (const r of rooms) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, hz = r.side === "n" || r.side === "s";
    const top = { x: r.x, y: r.y, w: r.w, h: T0 }, bot = { x: r.x, y: r.y + r.h - T0, w: r.w, h: T0 }, lef = { x: r.x, y: r.y, w: T0, h: r.h }, rig = { x: r.x + r.w - T0, y: r.y, w: T0, h: r.h };
    const dw = { n: top, s: bot, e: rig, w: lef }[r.side];
    for (const s0 of [top, bot, lef, rig]) {
      if (s0 !== dw) { solids.push(Object.assign({ wall: 1 }, s0)); continue; }
      if (hz) { const dx = cx - DOOR / 2; solids.push({ x: s0.x, y: s0.y, w: dx - s0.x, h: T0, wall: 1 }, { x: dx + DOOR, y: s0.y, w: s0.x + s0.w - dx - DOOR, h: T0, wall: 1 }); r.door = { x: dx, y: s0.y - 10, w: DOOR, h: T0 + 20 }; }
      else { const dy = cy - DOOR / 2; solids.push({ x: s0.x, y: s0.y, w: T0, h: dy - s0.y, wall: 1 }, { x: s0.x, y: dy + DOOR, w: T0, h: s0.y + s0.h - dy - DOOR, wall: 1 }); r.door = { x: s0.x - 10, y: dy, w: T0 + 20, h: DOOR }; }
    }
    // 守門的修女站在門外；證據放在離門最遠的那一邊；兩個寶盒在角落
    const out = { n: [-70, -44], s: [-70, 44], e: [36, -64], w: [-36, -64] }[r.side];
    const dc = { x: r.door.x + r.door.w / 2, y: r.door.y + r.door.h / 2 };
    r.nun = { x: dc.x + out[0], y: dc.y + out[1] };
    const far = { n: [0, r.h / 2 - 90], s: [0, -(r.h / 2 - 110)], e: [-(r.w / 2 - 110), -60], w: [r.w / 2 - 110, -60] }[r.side];
    r.spot = { x: cx + far[0], y: cy + far[1] };
    r.chests = [{ x: r.x + 64, y: r.y + 70 }, { x: r.x + r.w - 64, y: r.y + r.h - 50 }];
    if (r.side === "w") r.chests = [{ x: r.x + r.w - 64, y: r.y + 70 }, { x: r.x + 64 + 30, y: r.y + r.h - 50 }];
    r.guard = { x: cx + (r.side === "e" ? -40 : r.side === "w" ? 40 : 120), y: cy + (hz ? (r.side === "n" ? 20 : -20) : 70) };
  }
  // 柱子（側廊和大殿之間）
  const pillars = []; for (let y = 920; y < 1840; y += 180) for (const x of [520, 1880]) { pillars.push({ x: x - 22, y, w: 44, h: 44 }); }
  // 長椅
  const pews = []; for (let y = 1180; y <= 1700; y += 120) { pews.push({ x: 620, y, w: 460, h: 34 }); pews.push({ x: 1320, y, w: 460, h: 34 }); }
  solids.push(...pillars, ...pews);
  const ART = { confess: "booth", cellar: "stair", gold: "chest", ledger: "shelf", banquet: "table", diary: "desk" };
  const EG = { confess: "lsChoirs", cellar: "lsPatrol", gold: "lsZealots", ledger: "lsPatrol", banquet: "lsChoirs", diary: "lsPatrol" };
  const ev = rooms.filter((r) => r.evidence);
  R.MAPS.LS19170 = {
    indoor: true, battleRoom: "lsField",
    bgm: "sounds/bgm-erod.mp3",      // 借：厄羅德的大教堂（沒有專屬 BGM）
    w: W, h: H, CW,
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids, pillars, pews, NAVE, wallS, wallN, rooms,
    pulpit: { x: 1200, y: 980 },
    gate: { x: 1140, y: wallN - 10, w: 120, h: 60 },             // 聖所的門（煽動之後才打開）
    marshal: { x: 1200, y: 430 },
    // 抄經台（使用者 12/30：用抄寫經文——元帥的自傳——刷純粹度；抄的時候要注意現在的教義、回應修女的訓話）
    desks: rooms.filter((r) => r.open).flatMap((r) => [{ id: r.id + "a", x: r.x + 120, y: r.y + 120 }, { id: r.id + "b", x: r.x + 120, y: r.y + 270 }]),
    // 證據（藏在房間裡；守門的修女看純粹度）
    evidence: ev.map((r) => ({ id: r.id, x: r.spot.x, y: r.spot.y, art: ART[r.id] })),
    // 寶盒（每個藏證據的房間兩個＋教堂北邊的兩間各兩個；開到什麼見 js/data/sanctum.js 的 chest）
    chests: [
      ...ev.flatMap((r, i) => r.chests.map((c, j) => ({ id: `c${i * 2 + j + 1}`, x: c.x, y: c.y }))),
      { id: "c13", x: 210, y: 230 }, { id: "c14", x: 740, y: 720 },
      { id: "c15", x: 1660, y: 230 }, { id: "c16", x: 2220, y: 720 },
    ],
    // 巡邏的修女（會來確認信仰）
    nuns: [
      { id: "n1", path: [[1200, 1120], [1200, 1820]] },
      { id: "n2", path: [[580, 940], [580, 1820]] },
      { id: "n3", path: [[1820, 940], [1820, 1820]] },
      { id: "n4", path: [[600, 2050], [2600, 2050]] },
      { id: "n5", path: [[2440, 300], [2440, 1880]] },
    ],
    arrive: { x: 1200, y: 2420 },
    portal: { x: 3150, y: 2380 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 3150, y: 2380, label: "廣場邊的小巷" }],
    shops: [], potions: [],
    enemyWander: 90, enemySpeed: 40,
    enemies: [
      { id: "e1", kind: "lsPatrol", x: 1000, y: 1800 },
      { id: "e2", kind: "lsChoirs", x: 1560, y: 1100 },
      { id: "e3", kind: "lsZealots", x: 2900, y: 2200 },
      // 房間裡的守衛
      ...ev.map((r, i) => ({ id: "r" + (i + 1), kind: EG[r.id], x: r.guard.x, y: r.guard.y })),
      { id: "r7", kind: "lsChoirs", x: 560, y: 560 },
      { id: "r8", kind: "lsPatrol", x: 1880, y: 620 },
    ],
    npcs: [
      Object.assign({ id: "vendor", x: 900, y: 2160, color: "#8a6a3a", face: "販" }, S.npcs?.vendor || {}),
      Object.assign({ id: "oldman", x: 1500, y: 2160, color: "#6a5a4a", face: "老" }, S.npcs?.oldman || {}),
      Object.assign({ id: "girl", x: 960, y: 2420, color: "#8a5a6a", face: "女" }, S.npcs?.girl || {}),
      Object.assign({ id: "doorNun", x: 1340, y: 1990, color: "#1a1a1e", face: "修", nun: true }, S.npcs?.doorNun || {}),
    ],
  };
})();
