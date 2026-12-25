/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/rt00317.js": "20261226024559" });
// 地圖：#RT00317 午夜郵局（室內）
// 下方是大廳（傳送門、窗口、時間投遞口），往上是時鐘走廊；走廊頂端左邊是分信室、右邊是退件室
// 郵局裡飄著信件夾帶的情緒變成的煙霧（自責、悔恨、思念、快樂），撞到就會戰鬥
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const ROOMS = {
    sorting: { x: 120, y: 120, w: 1080, h: 820 },        // 分信室
    returns: { x: 1600, y: 120, w: 1080, h: 820 },       // 退件室
    corridor: { x: 1280, y: 420, w: 240, h: 760 },       // 時鐘走廊
    linkL: { x: 1190, y: 460, w: 100, h: 130 },
    linkR: { x: 1510, y: 460, w: 100, h: 130 },
    lobby: { x: 900, y: 1150, w: 1000, h: 650 },          // 大廳
  };
  const PIGEON = [{ x: 160, y: 140, w: 1000, h: 60 }, { x: 140, y: 260, w: 50, h: 600 }];          // 分信室的信格
  const SORT = [{ x: 330, y: 400, w: 220, h: 110 }, { x: 760, y: 400, w: 220, h: 110 }, { x: 330, y: 640, w: 220, h: 110 }, { x: 760, y: 640, w: 220, h: 110 }];
  const PARCELS = [{ x: 1700, y: 540, w: 200, h: 150 }, { x: 2040, y: 300, w: 230, h: 170 }, { x: 2380, y: 520, w: 190, h: 220 }, { x: 1980, y: 720, w: 240, h: 120 }];   // 退件堆成的山
  const COUNTER = { x: 1180, y: 1330, w: 560, h: 50 };          // 往大廳裡面放，不擋時鐘走廊的出口

  R.MAPS.RT00317 = {
    indoor: true, battleRoom: "post",
    bgm: "sounds/bgm-post.mp3",
    w: 2800, h: 1900,
    rooms: ROOMS, pigeon: PIGEON, sort: SORT, parcels: PARCELS, counter: COUNTER,
    slot: { x: 960, y: 1158, w: 160, h: 26 },              // 時間投遞口（大廳左上的牆上）
    walk: Object.values(ROOMS),
    solids: [...PIGEON, ...SORT, ...PARCELS, COUNTER],
    arrive: { x: 1400, y: 1620 },
    portal: { x: 1400, y: 1720 },
    zone: { dy: 62, r: 46 },
    // 情緒煙霧：在房間裡慢慢飄（撞到就戰鬥；kind＝戰鬥的 variant）
    enemyWander: 140, enemySpeed: 38,
    enemies: [
      { id: "smk1", kind: "selfBlame", x: 640, y: 580 },
      { id: "smk2", kind: "joy", x: 480, y: 850 },
      { id: "smk3", kind: "longing", x: 1400, y: 820 },
      { id: "smk4", kind: "regret", x: 2250, y: 640 },
      { id: "smk5", kind: "longing", x: 2500, y: 860 },
      { id: "smk6", kind: "selfBlame", x: 1100, y: 260 },
      { id: "smk7", kind: "joy", x: 1780, y: 280 },
    ],
    shops: [{ id: "window", name: "郵局窗口", keeper: "窗口的貓頭鷹", x: 1640, y: 1430, color: "#3a4a8f", greet: "咕。要買郵票、還是買藥水？本局的藥水，喝下去能把今天的疲倦寄到明天。" }],
    potions: ["potionHp", "potionMp"],
    // 寄給昨天的道歉信：收件人昨天的搬家路線（依序出現的地點；via＝路上經過的轉角）
    movePath: [
      { x: 420, y: 860 },
      { x: 1080, y: 560 },
      { x: 1400, y: 700, via: [{ x: 1240, y: 525 }, { x: 1400, y: 525 }] },
      { x: 2160, y: 880, via: [{ x: 1400, y: 525 }, { x: 1650, y: 525 }, { x: 1650, y: 800 }] },
      { x: 1600, y: 1500, via: [{ x: 1650, y: 800 }, { x: 1650, y: 525 }, { x: 1400, y: 525 }, { x: 1400, y: 1200 }] },
    ],
    // 退件室的黑貓：牠跑過的地方（最後一個是藏寶處）
    catPath: [
      { x: 2560, y: 300 },
      { x: 2560, y: 860 },
      { x: 1700, y: 880 },
      { x: 1400, y: 560, via: [{ x: 1650, y: 880 }, { x: 1650, y: 525 }, { x: 1520, y: 525 }] },
      { x: 600, y: 860, via: [{ x: 1240, y: 525 }, { x: 1000, y: 860 }] },
      { x: 1120, y: 252, via: [{ x: 1100, y: 600 }] },
    ],
    // 堆積如山的帳單：可能出現帳單的地方（每趟隨機挑 6 個）
    billSpots: [{ x: 260, y: 300 }, { x: 640, y: 580 }, { x: 1060, y: 860 }, { x: 260, y: 860 }, { x: 1400, y: 980 }, { x: 1760, y: 300 }, { x: 2560, y: 160 }, { x: 2380, y: 860 }, { x: 1820, y: 880 }, { x: 1000, y: 1700 }, { x: 1800, y: 1720 }],
    npcs: [
      window.RPG.Data.merge("npc.rt00317.edgar", { id: "edgar", x: 1040, y: 1290, color: "#3a4a8f", quests: ["RT00317-01"],
         }),
      window.RPG.Data.merge("npc.rt00317.nora", { id: "nora", x: 2160, y: 220, color: "#6a3a7a", quests: ["RT00317-02"],
         }),
      window.RPG.Data.merge("npc.rt00317.hoel", { id: "hoel", x: 1460, y: 1430, color: "#7a6a3a", quests: ["RT00317-03"],
         }),
    ],
  };
})();
