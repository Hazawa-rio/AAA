/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/wp00716.js": "20261225230615" });
// 地圖：#WP00716 多利島主題公園（A 級；第一個「先抵達委託區域」的時空）
// 傳送門固定在停車場。停車場往北＝入園廣場、往東＝員工通道、往西＝海灘步道；三條路都能進到水上樂園（委託人都在裡面）
//   入園廣場：買票（或幫失物招領找東西換一條手環）→ 閘門
//   員工通道：躲開巡邏的保全，從後門溜進去（置物櫃裡有備用的手環；幫清潔阿姨拿拖把會拿到員工證，保全就不管你）
//   海灘步道：抱著泳圈（租的，或幫被海鷗搶走薯條的小孩拿回來，他爸爸會借你）游過潟湖，從碼頭的海灘入口進去
// 水上樂園很大：中央大道（更衣室、販賣部、醫護站、志願者服務處）＋四個區域
//   水池區（標準泳池、兒童池、水槍大戰的場地）、滑水道區（滑水道塔、三個落水池）、漂漂河區（一大圈）、造浪池區（超大的造浪池、塑膠尼斯水怪）
// 委託人是樂園的「志願者」；經營的製藥公司不直接露面
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const BGM = "sounds/bgm-chinon.mp3";            // 暫用（還沒有多利島的 BGM）
  const common = { indoor: true, wp: true, bgm: BGM, zone: { dy: 62, r: 46 }, enemies: [], enemyWander: 120, enemySpeed: 36 };

  // ===== 停車場（傳送門在這裡） =====
  const CAR_COLORS = ["#e84a4a", "#3a8ad8", "#f2f0ea", "#1d1d1f", "#ffd23a", "#3ab86a", "#9a9aa8", "#e88a3a"];
  const cars = [];
  for (const [ri, y] of [330, 620, 910].entries()) {
    let i = 0;
    for (let x = 260; x <= 2140; x += 170) {
      if (x > 1040 && x < 1360) continue;                 // 中間的走道（往北走到入園廣場）
      cars.push({ id: `car${ri}-${i}`, x, y, color: CAR_COLORS[(ri * 5 + i * 3) % CAR_COLORS.length] });
      i++;
    }
  }
  R.MAPS.WP00716 = {
    ...common, wpScene: "parking",
    w: 2400, h: 1500,
    walk: [{ x: 40, y: 40, w: 2320, h: 1420 }],
    cars,
    solids: cars.map((c) => ({ x: c.x - 34, y: c.y - 58, w: 68, h: 116 })),
    shuttle: { x: 1760, y: 1280 },
    exits: [
      { id: "plaza", x: 1080, y: 40, w: 240, h: 50, to: "plaza", label: "入園廣場", arrow: "↑" },
      { id: "beach", x: 40, y: 560, w: 50, h: 260, to: "beach", label: "海灘步道", arrow: "←" },
      { id: "staff", x: 2310, y: 560, w: 50, h: 260, to: "staff", label: "員工通道", arrow: "→" },
    ],
    arrive: { x: 1200, y: 1220 },
    from: { plaza: { x: 1200, y: 160 }, beach: { x: 160, y: 690 }, staff: { x: 2240, y: 690 } },
    portal: { x: 1200, y: 1340 },
    shops: [{ id: "wpVend", name: "停車場的自動販賣機", keeper: "自動販賣機", x: 1500, y: 1340, color: "#3a8ad8", noIcon: true, greet: "（喀噹。）多利島主題公園歡迎您。本機販售：藥水、冰淇淋（會融化，請盡快食用）。" }],
    potions: ["wpIceCream", "potionHp", "potionMp"],
    arrival: null,
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpKeeper", { id: "wpKeeper", x: 880, y: 1240, color: "#5a6a7a",
         }),
      window.RPG.Data.merge("npc.wp00716.wpDriver", { id: "wpDriver", face: "伯", x: 1520, y: 1180, color: "#8a5a3a" }),
    ],
  };

  // ===== 入園廣場 =====
  R.MAPS["WP00716/plaza"] = {
    ...common, wpScene: "plaza",
    w: 2000, h: 1400,
    walk: [{ x: 40, y: 40, w: 1920, h: 1320 }],
    gateLine: { y: 300, h: 40 },
    gate: { x: 940, y: 290, w: 160, h: 60 },                         // 閘門（沒有手環過不去）
    booth: { x: 600, y: 440 },                                        // 售票口
    fountain: { x: 1000, y: 820, r: 110 },
    solids: [{ x: 40, y: 300, w: 900, h: 40 }, { x: 1100, y: 300, w: 860, h: 40 }, { x: 510, y: 380, w: 180, h: 70 }, { x: 1520, y: 940, w: 260, h: 60 }],
    pouchSpots: [{ x: 1000, y: 960, t: "噴水池邊" }, { x: 330, y: 640, t: "長椅底下" }, { x: 1420, y: 1200, t: "垃圾桶旁邊" }, { x: 1780, y: 450, t: "置物櫃前面" }, { x: 640, y: 1220, t: "花圃裡" }],
    exits: [
      { id: "park", x: 900, y: 40, w: 200, h: 60, to: "park", label: "水上樂園", arrow: "↑" },
      { id: "parking", x: 900, y: 1300, w: 200, h: 60, to: null, label: "停車場", arrow: "↓" },
    ],
    arrive: { x: 1000, y: 1220 },
    from: { parking: { x: 1000, y: 1220 }, park: { x: 1000, y: 420 } },
    portal: null,
    shops: [{ id: "wpSouvenir", name: "多利島紀念品店", keeper: "店員・小蘭", x: 1600, y: 560, color: "#e84a8a", greet: "歡迎光臨！尼斯水怪鑰匙圈賣完了，下次請早！冰淇淋和藥水還有喔。" }],
    potions: ["wpIceCream", "potionHp", "potionMp"],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpTicket", { id: "wpTicket", x: 600, y: 470, zdy: 70, color: "#3ab86a" }),
      window.RPG.Data.merge("npc.wp00716.wpLost", { id: "wpLost", x: 300, y: 1000, color: "#8a6a9a" }),
      window.RPG.Data.merge("npc.wp00716.wpResort", { id: "wpResort", x: 1650, y: 1060, zdy: 70, color: "#c8a040" }),
    ],
  };

  // ===== 員工通道 =====
  R.MAPS["WP00716/staff"] = {
    ...common, wpScene: "staff",
    w: 2200, h: 1300,
    walk: [{ x: 40, y: 40, w: 2120, h: 1220 }],
    solids: [
      { x: 300, y: 370, w: 500, h: 24 }, { x: 950, y: 370, w: 600, h: 24 }, { x: 1700, y: 370, w: 300, h: 24 },          // 上排房間的牆（門在 800～950、1550～1700、2000～2160）
      { x: 300, y: 900, w: 700, h: 24 }, { x: 1150, y: 900, w: 850, h: 24 },                                              // 下排的牆（門在 1000～1150）
      { x: 300, y: 40, w: 24, h: 330 }, { x: 900, y: 40, w: 24, h: 330 }, { x: 1550, y: 40, w: 24, h: 200 },             // 置物間、倉庫的隔間
      { x: 1250, y: 394, w: 24, h: 300 },                                                                                  // 機房的牆
      { x: 600, y: 700, w: 90, h: 90 }, { x: 860, y: 1060, w: 120, h: 80 }, { x: 1500, y: 1100, w: 90, h: 90 }, { x: 420, y: 1120, w: 100, h: 70 },   // 貨箱
    ],
    lockers: { x: 560, y: 120 },             // 置物間（備用的手環）
    mop: { x: 1250, y: 190 },                // 倉庫裡的拖把
    machine: { x: 1600, y: 600, w: 560, h: 280 },
    guards: [
      { id: "g1", path: [{ x: 540, y: 640 }, { x: 1180, y: 640 }], speed: 70 },
      { id: "g2", path: [{ x: 1650, y: 140 }, { x: 1650, y: 300 }, { x: 2080, y: 300 }, { x: 2080, y: 460 }, { x: 1650, y: 460 }], speed: 60 },
      { id: "g3", path: [{ x: 1300, y: 1030 }, { x: 2060, y: 1030 }, { x: 2060, y: 1200 }, { x: 1300, y: 1200 }], speed: 65 },
    ],
    exits: [
      { id: "parking", x: 40, y: 560, w: 50, h: 220, to: null, label: "停車場", arrow: "←" },
      { id: "park", x: 2110, y: 60, w: 50, h: 220, to: "park", label: "水上樂園的後門", arrow: "→" },
    ],
    arrive: { x: 160, y: 670 },
    from: { parking: { x: 160, y: 670 }, park: { x: 2010, y: 170 } },
    portal: null, shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpCleaner", { id: "wpCleaner", x: 700, y: 1180, color: "#7a8a5a" }),
    ],
  };

  // ===== 海灘步道 =====
  R.MAPS["WP00716/beach"] = {
    ...common, wpScene: "beach",
    w: 2400, h: 1400,
    walk: [{ x: 40, y: 40, w: 2320, h: 1320 }],
    lagoon: { x: 700, y: 40, w: 1660, h: 640 },                 // 潟湖（沒有泳圈不能下水）
    pier: { x: 2040, y: 60, w: 300, h: 170 },                   // 水上樂園海灘入口的碼頭
    tower: { x: 1400, y: 780 },                                 // 救生員的瞭望台
    solids: [{ x: 1370, y: 750, w: 60, h: 60 }],
    exits: [
      { id: "parking", x: 2310, y: 880, w: 50, h: 260, to: null, label: "停車場", arrow: "→" },
      { id: "wave", x: 2190, y: 60, w: 150, h: 50, to: "wave", label: "水上樂園・海灘入口", arrow: "↑" },
    ],
    arrive: { x: 2220, y: 1010 },
    from: { parking: { x: 2220, y: 1010 }, wave: { x: 2200, y: 180 } },
    portal: null,
    shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpRental", { id: "wpRental", x: 520, y: 860, color: "#ff7ac8" }),
      window.RPG.Data.merge("npc.wp00716.wpKid", { id: "wpKid", face: "童", x: 900, y: 1100, color: "#3a8ad8" }),
    ],
  };

  // ===== 水上樂園・中央大道（從入園廣場、員工通道進來的地方） =====
  R.MAPS["WP00716/park"] = {
    ...common, wpScene: "park",
    w: 2400, h: 1600,
    walk: [{ x: 40, y: 40, w: 2320, h: 1520 }],
    rooms: [
      { id: "m", name: "男更衣室", x: 300, y: 260, w: 260, h: 180, door: { x: 430, y: 470 }, color: "#3a8ad8" },
      { id: "f", name: "女更衣室", x: 640, y: 260, w: 260, h: 180, door: { x: 770, y: 470 }, color: "#e84a8a" },
    ],
    medical: { x: 1500, y: 260, w: 280, h: 150 },
    snack: { x: 1800, y: 900, w: 260, h: 100 }, queue: { x: 2120, y: 1080 },
    solids: [{ x: 300, y: 260, w: 260, h: 180 }, { x: 640, y: 260, w: 260, h: 180 }, { x: 1500, y: 260, w: 280, h: 150 }, { x: 1800, y: 900, w: 260, h: 100 }, { x: 1080, y: 760, w: 240, h: 60 }],
    exits: [
      { id: "wave", x: 1100, y: 40, w: 200, h: 50, to: "wave", label: "造浪池區", arrow: "↑" },
      { id: "river", x: 2310, y: 300, w: 50, h: 220, to: "river", label: "漂漂河區", arrow: "→" },
      { id: "slide", x: 2310, y: 1150, w: 50, h: 220, to: "slide", label: "滑水道區", arrow: "→" },
      { id: "pool", x: 40, y: 640, w: 50, h: 220, to: "pool", label: "水池區", arrow: "←" },
      { id: "staff", x: 40, y: 1250, w: 50, h: 200, to: "staff", label: "員工通道", arrow: "←" },
      { id: "plaza", x: 1100, y: 1540, w: 200, h: 60, to: "plaza", label: "入園廣場", arrow: "↓" },
    ],
    arrive: { x: 1200, y: 1450 },
    from: { plaza: { x: 1200, y: 1450 }, staff: { x: 160, y: 1350 }, wave: { x: 1200, y: 170 }, river: { x: 2230, y: 410 }, slide: { x: 2230, y: 1260 }, pool: { x: 160, y: 750 } },
    portal: null,
    shops: [{ id: "wpSnack", name: "樂園販賣部", keeper: "店員・阿丹", x: 1930, y: 1040, color: "#e88a3a", greet: "熱狗、薯條、冰淇淋——藥水？我們這裡什麼都賣。排隊喔！" }],
    potions: ["wpIceCream", "potionHp", "potionMp"],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.xiaorui", { id: "xiaorui", x: 1300, y: 520, color: "#e84a8a", quests: ["WP00716-01"],
         }),
      window.RPG.Data.merge("npc.wp00716.wpWorker", { id: "wpWorker", face: "班", x: 2240, y: 1150, color: "#5a6a8a" }),
      window.RPG.Data.merge("npc.wp00716.wpGuide", { id: "wpGuide", x: 1200, y: 960, color: "#3ab86a" }),
    ],
  };

  // ===== 造浪池區（超大的造浪池＋塑膠尼斯水怪；海灘入口也在這裡） =====
  R.MAPS["WP00716/wave"] = {
    ...common, wpScene: "wave",
    w: 3200, h: 2600,
    walk: [{ x: 40, y: 40, w: 3120, h: 2520 }],
    wave: { x: 300, y: 260, w: 2600, h: 1900, shallow: 1500 },   // y ≥ shallow 是淺水區（平常只能走到這裡）
    nessie: { x: 1600, y: 380 },
    solids: [],
    gogglesSpots: [{ x: 600, y: 1700 }, { x: 1100, y: 1950 }, { x: 1800, y: 1650 }, { x: 2400, y: 1900 }, { x: 2700, y: 1620 }],
    samples: [{ id: "wave", name: "造浪池", x: 1000, y: 2210 }],
    suspects: [{ x: 700, y: 1800 }, { x: 2300, y: 1750 }],
    exits: [
      { id: "park", x: 1500, y: 2540, w: 200, h: 60, to: "park", label: "中央大道", arrow: "↓" },
      { id: "beach", x: 3110, y: 80, w: 50, h: 200, to: "beach", label: "海灘入口（潟湖）", arrow: "→" },
    ],
    arrive: { x: 1600, y: 2440 },
    from: { park: { x: 1600, y: 2440 }, beach: { x: 3020, y: 180 } },
    portal: null, shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpLifeguard", { id: "wpLifeguard", x: 1600, y: 2260, color: "#e84a4a" }),
    ],
  };

  // ===== 漂漂河區（很大的一圈；水會帶著你順時針漂） =====
  R.MAPS["WP00716/river"] = {
    ...common, wpScene: "river",
    w: 3000, h: 2200,
    walk: [{ x: 40, y: 40, w: 2920, h: 2120 }],
    river: { x: 300, y: 300, w: 2400, h: 1600 },
    island: { x: 560, y: 560, w: 1880, h: 1080 },
    solids: [],
    samples: [{ id: "river", name: "漂漂河", x: 1500, y: 1960 }],
    suspects: [{ x: 430, y: 900 }, { x: 2570, y: 1300 }],
    exits: [{ id: "park", x: 40, y: 1950, w: 50, h: 200, to: "park", label: "中央大道", arrow: "←" }],
    arrive: { x: 160, y: 2050 },
    from: { park: { x: 160, y: 2050 } },
    portal: null, shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.wpRiverGuard", { id: "wpRiverGuard", x: 1500, y: 2060, color: "#e84a4a" }),
    ],
  };

  // ===== 滑水道區（滑水道塔＋三條滑水道，各自滑進自己的落水池） =====
  R.MAPS["WP00716/slide"] = {
    ...common, wpScene: "slide",
    w: 2600, h: 2000,
    walk: [{ x: 40, y: 40, w: 2520, h: 1920 }],
    tower: { x: 1300, y: 640 },
    pools: {
      rainbow: { x: 200, y: 1300, w: 520, h: 420, end: { x: 460, y: 1330 } },
      black: { x: 1040, y: 1420, w: 520, h: 420, end: { x: 1300, y: 1450 } },
      funnel: { x: 1880, y: 1300, w: 520, h: 420, end: { x: 2140, y: 1330 } },
    },
    solids: [{ x: 1220, y: 560, w: 160, h: 160 }],
    samples: [{ id: "splash", name: "落水池", x: 1300, y: 1880 }],
    suspects: [{ x: 1150, y: 1600 }, { x: 1450, y: 1700 }],
    exits: [{ id: "park", x: 40, y: 900, w: 50, h: 220, to: "park", label: "中央大道", arrow: "←" }],
    arrive: { x: 160, y: 1010 },
    from: { park: { x: 160, y: 1010 } },
    portal: null, shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.haige", { id: "haige", x: 1080, y: 820, color: "#e88a3a", quests: ["WP00716-03"],
         }),
      window.RPG.Data.merge("npc.wp00716.wpStudent", { id: "wpStudent", x: 1520, y: 820, color: "#3ab86a" }),
    ],
  };

  // ===== 水池區（標準泳池、兒童池、水槍大戰的場地） =====
  R.MAPS["WP00716/pool"] = {
    ...common, wpScene: "pool",
    w: 2600, h: 2000,
    walk: [{ x: 40, y: 40, w: 2520, h: 1920 }],
    lap: { x: 700, y: 260, w: 1300, h: 600 },                  // 50 公尺標準泳池
    kids: { x: 260, y: 1180, w: 620, h: 420 },
    arena: { x: 1260, y: 1150, w: 1000, h: 620 },               // 水槍大戰的場地
    solids: [{ x: 360, y: 860, w: 200, h: 70 }],
    samples: [{ id: "kids", name: "兒童池", x: 570, y: 1650 }],
    suspects: [{ x: 420, y: 1300 }, { x: 760, y: 1480 }],
    exits: [{ id: "park", x: 2510, y: 900, w: 50, h: 220, to: "park", label: "中央大道", arrow: "→" }],
    arrive: { x: 2440, y: 1010 },
    from: { park: { x: 2440, y: 1010 } },
    portal: null, shops: [], potions: [],
    npcs: [
      window.RPG.Data.merge("npc.wp00716.ajing", { id: "ajing", x: 460, y: 990, color: "#2a8aa8", quests: ["WP00716-02"],
         }),
      window.RPG.Data.merge("npc.wp00716.wpLounger", { id: "wpLounger", face: "伯", x: 1500, y: 960, color: "#8a6a4a" }),
      window.RPG.Data.merge("npc.wp00716.wpMom", { id: "wpMom", face: "媽", x: 960, y: 1380, color: "#c0507a" }),
      window.RPG.Data.merge("npc.wp00716.wpGunHost", { id: "wpGunHost", x: 1760, y: 1080, color: "#2a8ad8" }),
    ],
  };
})();
