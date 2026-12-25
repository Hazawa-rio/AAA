/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/lb00042.js": "20261226065537" });
// 地圖：#LB00042 美食研究所（室內）
// 中間（藍）是研究室：左上角有電腦、桌上堆著手稿；上下兩道安全門（橘）通往理性倉庫，右邊的安全門通往微波爐室
// 理性倉庫（深紅）呈 U 字形圍著研究室，擺滿貨架；左下角是報廢室（黑色叉叉）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const ROOMS = {
    wTop: { x: 280, y: 40, w: 1730, h: 490 },
    wLeft: { x: 320, y: 530, w: 540, h: 900 },
    wBot: { x: 320, y: 1430, w: 1970, h: 430 },
    lab: { x: 890, y: 570, w: 490, h: 850 },
    gray: { x: 1420, y: 950, w: 310, h: 370 },
    disp: { x: 60, y: 1440, w: 240, h: 200 },
  };
  const DOORS = {
    top: { x: 1070, y: 520, w: 170, h: 60 },
    bot: { x: 1070, y: 1410, w: 170, h: 30 },
    right: { x: 1370, y: 1100, w: 60, h: 150 },
    disp: { x: 290, y: 1480, w: 40, h: 120 },
  };
  // 貨架（擋路）：h 很小的是橫的、w 很小的是直的
  const SHELVES = [
    { x: 340, y: 130, w: 440, h: 34 }, { x: 860, y: 130, w: 580, h: 34 }, { x: 1520, y: 130, w: 430, h: 34 },
    { x: 340, y: 260, w: 440, h: 34 }, { x: 860, y: 260, w: 580, h: 34 }, { x: 1520, y: 260, w: 430, h: 34 },
    { x: 340, y: 390, w: 660, h: 34 }, { x: 1310, y: 390, w: 640, h: 34 },
    { x: 420, y: 620, w: 34, h: 710 }, { x: 720, y: 620, w: 34, h: 710 },
    { x: 420, y: 1540, w: 480, h: 34 }, { x: 980, y: 1540, w: 520, h: 34 }, { x: 1580, y: 1540, w: 560, h: 34 },
    { x: 420, y: 1700, w: 480, h: 34 }, { x: 980, y: 1700, w: 520, h: 34 }, { x: 1580, y: 1700, w: 620, h: 34 },
  ];
  const COMPUTER = { x: 930, y: 600, w: 100, h: 80 };
  const DESK = { x: 1200, y: 1300, w: 130, h: 80 };
  const MICROWAVE = { x: 1560, y: 1090, w: 90, h: 90 };

  R.MAPS.LB00042 = {
    indoor: true,
    // 抵達台詞（arrival）在 js/data/lines.js
    bgm: "sounds/bgm-lab.mp3",
    w: 2400, h: 1900,
    rooms: ROOMS, doors: DOORS, shelves: SHELVES, computer: COMPUTER, desk: DESK, microwave: MICROWAVE,
    walk: [...Object.values(ROOMS), ...Object.values(DOORS)],
    solids: [...SHELVES, COMPUTER, DESK, MICROWAVE],
    arrive: { x: 970, y: 1340 },
    portal: { x: 970, y: 1270 },
    zone: { dy: 62, r: 46 },
    npcs: [
      window.RPG.Data.merge("npc.lb00042.pro", { id: "pro", x: 1150, y: 1150, color: "#7a4fd1", quests: ["LB00042-01"],
         }),
      window.RPG.Data.merge("npc.lb00042.madeleine", { id: "madeleine", x: 1250, y: 720, color: "#c2477a", quests: ["LB00042-02", "LB00042-04"],
         }),
      window.RPG.Data.merge("npc.lb00042.lag", { id: "lag", x: 2215, y: 1500, color: "#5a6a7a", quests: ["LB00042-03"],
         }),
      window.RPG.Data.merge("npc.lb00042.ambi", { id: "ambi", x: 1983, y: 196, color: "#3a9a6a", quests: ["LB00042-04"],
         }),
    ],
    // 貨架上的素材（每趟隨機擺放；只有採購清單上的拿得起來）
    materials: ["液態氮", "鐵屑", "一杯月光", "貓的呼嚕聲", "鹽", "時鐘齒輪", "哲學家的嘆息", "彩虹的第八種顏色", "冰塊", "雷雨雲", "胡椒",
      "玫瑰花瓣", "鉛筆屑", "回聲", "蜂蜜", "舊報紙", "磁鐵", "一場噩夢", "檸檬", "沙漏的沙", "麵粉", "電池", "海浪聲", "羽毛", "生鏽的鑰匙", "番茄", "星光碎片", "辣椒"],
    // 手稿：微波爐的實驗結果（大多是事故）
    outcomes: ["爆炸了", "噴出了火焰", "放電，整層樓停電", "產出了冰雹，下了三分鐘"],
  };
})();
