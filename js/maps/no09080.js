/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/no09080.js": "20261226194543" });
// 地圖：#NO09080 無人響應（SS 級；使用者 12/26）
//   一整片下著大雪的凍原（6000×5200），看得到的只有身邊一小圈
//   南邊中間是抵達的營地（極星七號留下的雪地車＝正規化之後的出口）；四周散著研究站的小屋（取暖、補給、筆記）、火堆（要柴火）
//   求救信標的候選地點、小屋、火堆的位置在 js/data/noresponse.js；冰裂縫和冰脊擋路；玩法在 js/worlds/no09080.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("noresponse");
  if (!D) return;
  const W = 6000, H = 5200;
  // 冰裂縫（擋路，要繞過去）、冰脊（擋路）
  const cracks = [
    { x: 1700, y: 1150, w: 900, h: 34 }, { x: 3900, y: 2750, w: 34, h: 900 }, { x: 600, y: 2900, w: 1100, h: 34 },
    { x: 2300, y: 3700, w: 34, h: 700 }, { x: 4500, y: 4000, w: 900, h: 34 }, { x: 4800, y: 1500, w: 34, h: 700 },
  ];
  const ridges = [
    { x: 2500, y: 2700, w: 500, h: 80 }, { x: 3600, y: 1900, w: 80, h: 500 }, { x: 900, y: 1900, w: 420, h: 70 }, { x: 4400, y: 3300, w: 400, h: 70 },
  ];
  const huts = D.huts.map((h) => ({ ...h, rect: { x: h.x - 110, y: h.y - 90, w: 220, h: 180 } }));
  // 石頭（圓形，自己畫、自己擋：js/worlds/no09080.js 的 HOOK.blocked）
  let s = 9080; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const keep = [...D.beacons, ...D.huts, ...D.fires.map(([x, y]) => ({ x, y })), { x: 3000, y: 4850 }, { x: 3250, y: 4900 }];
  const hit = (x, y, m) => [...cracks, ...ridges, ...huts.map((h) => h.rect)].some((r) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m);
  const stones = [];
  for (let i = 0; i < 4000 && stones.length < 70; i++) {
    const x = 100 + rnd() * (W - 200), y = 100 + rnd() * (H - 200);
    if (hit(x, y, 60) || keep.some((k) => Math.hypot(k.x - x, k.y - y) < 200) || stones.some((t) => Math.hypot(t.x - x, t.y - y) < 260)) continue;
    stones.push({ x: Math.round(x), y: Math.round(y), r: 22 + Math.floor(rnd() * 18), tree: rnd() < 0.35 });
  }
  const E = (id, kind, x, y, respawn) => ({ id, kind, x, y, ...(respawn === false ? { respawn: false } : {}) });
  R.MAPS.NO09080 = {
    indoor: true, battleRoom: "noField",
    bgm: null,                                       // 沒有背景音樂：只有風聲（使用者有合適的音樂可以再加）
    w: W, h: H,
    walk: [{ x: 30, y: 30, w: W - 60, h: H - 60 }],
    cracks, ridges, huts, stones,
    solids: [...cracks, ...ridges],
    round: stones,
    camp: { x: 3000, y: 4850 },
    snowcat: { x: 3260, y: 4880 },
    arrive: { x: 3000, y: 4760 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemyWander: 60, enemySpeed: 30,
    wolf: { aggro: 230, speed: 160, leash: 520, packs: { wolves: 1, frozen: 1 }, howl: "sounds/wolf-howl.mp3", howls: { frozen: ["sounds/cough-1.mp3", "sounds/cough-2.mp3"] } },
    enemies: [
      E("f1", "frozen", 1500, 1300, false), E("f2", "frozen", 4300, 2100, false), E("f3", "frozen", 1300, 4100, false), E("f4", "frozen", 5000, 4300, false),
      E("w1", "wolves", 2600, 900), E("w2", "wolves", 5200, 2600), E("w3", "wolves", 2000, 3300),
    ],
    npcs: [],
    respawn: true,
  };
})();
