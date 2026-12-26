/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/plats.js": "20261226165011" });
// 地圖：#PLATS 無人家具城（使用者 12/25，A 級；格局類似大型自助家具賣場）
//   一條單向的參觀路線（地上有黃色箭頭）：
//     正門大廳（南）→ 西邊的走道往北 → 展示區上排（客廳、書房、臥室、衣櫃收納，往東）→ 東邊轉彎 → 展示區下排（兒童房、廚房、浴室、餐桌區，往西）
//     → 餐廳（可以買吃的）→ 生活用品區 → 自助倉庫（高高的貨架、走道編號）→ 結帳區 → 正門
//   捷徑：展示區上下排中間有一個缺口
//   出口：正門（南）、後門（倉庫東邊的卸貨口）——走出去會隨機到別的時空
//   擺錯地方的家具＝敵人：平常看起來就是展示品，走近才會撲上來（小地圖上看不到）；正門、後門附近一定有守著的家具
//   沒有委託、沒有 Boss
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3600, H = 2800, T = 30;
  const hw = (x1, x2, y) => ({ x: x1, y: y - T / 2, w: x2 - x1, h: T });     // 橫的牆
  const vw = (x, y1, y2) => ({ x: x - T / 2, y: y1, w: T, h: y2 - y1 });     // 直的牆
  const walls = [
    // 展示區：上下排之間（1740～1860 是捷徑、3300 以東是轉彎）
    hw(260, 1740, 640), hw(1860, 3300, 640),
    // 西邊的走道（正門大廳 → 展示區上排）
    vw(260, 640, 2450),
    // 展示區和餐廳、生活用品區之間（400～560 是展示區的出口）
    hw(260, 400, 1240), hw(560, 3560, 1240),
    // 餐廳 ↔ 生活用品區
    vw(1500, 1240, 1400), vw(1500, 1560, 1900),
    // 生活用品區、餐廳 ↔ 自助倉庫（3000～3200 是入口）
    hw(260, 3000, 1900), hw(3200, 3560, 1900),
    // 自助倉庫 ↔ 結帳區（260～600 是出口）
    hw(600, 3560, 2450),
    // 展示區的隔間（樣品屋）
    vw(900, 40, 480), vw(1800, 200, 640), vw(2700, 40, 480),
    vw(2700, 800, 1240), vw(1800, 640, 1080), vw(900, 800, 1240),
  ];
  // 展示區的樣品屋：名字、範圍、展示的家具（[種類, x, y]，都是擋路的東西）
  const rooms = [
    { name: "客廳", x: 260, y: 40, w: 640, h: 600, props: [["sofa", 560, 220], ["table", 560, 420], ["lamp", 780, 160]] },
    { name: "書房", x: 900, y: 40, w: 900, h: 600, props: [["bookshelf", 1100, 150], ["bookshelf", 1260, 150], ["table", 1500, 420], ["chair", 1500, 300]] },
    { name: "臥室", x: 1800, y: 40, w: 900, h: 600, props: [["bed", 2000, 380], ["wardrobe", 2500, 150], ["lamp", 2180, 160]] },
    { name: "衣櫃收納", x: 2700, y: 40, w: 860, h: 600, props: [["wardrobe", 2900, 150], ["wardrobe", 3060, 150], ["drawer", 3300, 160]] },
    { name: "兒童房", x: 2700, y: 640, w: 860, h: 600, props: [["bed", 3300, 1040], ["chair", 2900, 1100], ["flatpack", 3420, 820]] },
    { name: "廚房", x: 1800, y: 640, w: 900, h: 600, props: [["drawer", 2000, 780], ["drawer", 2140, 780], ["table", 2450, 1060]] },
    { name: "浴室", x: 900, y: 640, w: 900, h: 600, props: [["bathtub", 1100, 1060], ["drawer", 1600, 780]] },
    { name: "餐桌區", x: 260, y: 640, w: 640, h: 600, props: [["table", 580, 880], ["chair", 460, 880], ["chair", 700, 880]] },
  ];
  // 生活用品區的矮貨架、自助倉庫的高貨架（走道編號）、結帳櫃台、餐廳的桌子
  const shelves = [];
  for (let x = 1620; x < 3400; x += 330) for (const y of [1340, 1520, 1700]) shelves.push({ x, y, w: 230, h: 46 });
  const racks = [];
  for (const [i, y] of [1990, 2130, 2270].entries()) for (let x = 700, k = 0; x < 2900; x += 440, k++) racks.push({ x, y, w: 360, h: 56, aisle: 10 + i * 5 + k });
  const tills = []; for (let x = 900; x < 2500; x += 260) tills.push({ x, y: 2560, w: 120, h: 60 });
  const diner = []; for (const x of [500, 760, 1020, 1280]) for (const y of [1420, 1620]) diner.push({ x: x - 50, y: y - 30, w: 100, h: 60 });
  const props = rooms.flatMap((r) => r.props.map(([f, x, y]) => ({ f, x, y })));
  const S = { sofa: [100, 50], bed: [90, 110], wardrobe: [80, 100], bookshelf: [80, 100], lamp: [36, 50], chair: [44, 50], table: [110, 60], drawer: [76, 90], flatpack: [90, 60], bathtub: [110, 70] };
  const propRects = props.map((p) => { const [w, h] = S[p.f]; return { x: p.x - w / 2, y: p.y - h / 2, w, h }; });
  const E = (id, kind, x, y) => ({ id, kind, x, y });
  R.MAPS.PLATS = {
    indoor: true, battleRoom: "plats",
    bgm: "sounds/bgm-battle.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    walls, rooms, shelves, racks, tills, diner, props,
    solids: [...walls, ...shelves, ...racks, ...tills, ...diner, ...propRects],
    front: { x: 430, y: 2725 }, back: { x: 3525, y: 2175 },
    // 地上的導覽箭頭（照參觀路線）
    route: [[430, 2650], [150, 2600], [150, 340], [600, 560], [1300, 560], [2200, 560], [3150, 560], [3430, 700], [3100, 1160], [2200, 1160], [1300, 1160], [480, 1160], [480, 1300], [900, 1760], [1500, 1480], [2400, 1800], [3100, 1860], [3100, 2060], [2200, 2400], [1000, 2400], [430, 2400], [700, 2680], [430, 2700]],
    arrive: { x: 1300, y: 340 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [{ id: "platsDiner", name: "家具城的餐廳", keeper: "自動點餐機", x: 760, y: 1300, color: "#2a5aa8", greet: "（螢幕亮起）歡迎光臨。今日推薦：肉丸套餐。本餐廳無人服務，請自行取餐。",
      potions: ["platsHotdog", "platsMeatballs", "platsSalmon", "platsSoftServe", "potionHp", "potionMp"] }],
    potions: ["potionHp", "potionMp"],
    enemyWander: 0, enemySpeed: 20,
    // 擺錯地方的家具：平常不動（看起來是展示品），走近才撲上來
    wolf: { aggro: 170, speed: 190, leash: 520, packs: { living: 1, bedroom: 1, study: 1, dining: 1, kitchen: 1, bath: 1, storage: 1, chairs: 1 }, howl: "sounds/slime-move.mp3" },
    enemies: [
      E("p1", "bath", 470, 450), E("p2", "kitchen", 2300, 200), E("p3", "living", 1350, 900), E("p4", "bedroom", 2300, 900),
      E("p5", "study", 3000, 860), E("p6", "chairs", 3300, 480), E("p7", "dining", 2550, 1600), E("p8", "storage", 1100, 1780),
      E("p9", "chairs", 1500, 2060), E("p10", "storage", 2650, 2360),
      // 正門附近（結帳區）
      E("g1", "dining", 900, 2680), E("g2", "chairs", 1600, 2680),
      // 後門附近（卸貨口）
      E("g3", "bedroom", 3300, 2060), E("g4", "living", 3300, 2350),
    ],
    npcs: [],
  };
})();
