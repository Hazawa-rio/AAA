/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810.js": "20261226164046" });
// 地圖：#KN59810 克亞貝魯巴斯諾（A 級時空）
// 一台空戰射擊街機的內部：南邊是投幣口（傳送門），中間是標題畫面的廣場，北邊是三道關卡門（STAGE 1～3）
// 西邊是卡在接關畫面的房間，東邊是排行榜的牆。地上偶爾有閃爍的亂碼格子（機台的 bug）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2600, H = 1800;
  R.MAPS.KN59810 = {
    indoor: true, battleRoom: "arcade", arcade: true,
    bgm: "sounds/bgm-kn-stg.mp3",            // 地圖的音樂（射擊小遊戲裡是 bgm-kn；兩首對調過）
    w: W, h: H,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [{ x: 2380, y: 600, w: 160, h: 560 }],
    // 關卡門 STAGE 1～3 已經移除（使用者 11/25）：整款街機壞掉了，選關只剩基地裡的作戰部看得到
    gates: [],
    // 躍遷門：只在玩家進出時浮現（剛抵達的 20 秒、或走近投幣口／出入口的時候），通往 #KN59810-2 克亞貝魯巴斯諾作戰基地
    warp: { x: 520, y: 1500, show: 560, first: 20000 },
    board: { x: 2380, y: 600, w: 160, h: 560 },      // 排行榜的牆
    title: { x: 1300, y: 900 },                      // 標題畫面的廣場
    continueRoom: { x: 80, y: 600, w: 420, h: 560 },
    glitches: [{ id: "g1", x: 1000, y: 1320 }, { id: "g2", x: 1720, y: 620 }, { id: "g3", x: 2250, y: 1560 }],
    rivalScore: 74400,                               // 排行榜第一名「???」的分數
    arrive: { x: 650, y: 1660 },
    portal: { x: 380, y: 1660 },
    zone: { dy: 62, r: 46 },
    shops: [{ id: "pixShop", name: "道具欄", keeper: "像素商人・8bit", x: 1800, y: 1640, color: "#5aff9a", greet: "藥水一瓶，像素藥水。喝下去會發出「嗶嗶」的聲音。" }],
    potions: ["potionHp", "potionMp"],
    enemyWander: 120, enemySpeed: 40,
    enemies: [
      { id: "j1", kind: "jets", x: 1550, y: 1050 },
      { id: "g1e", kind: "grunts", x: 900, y: 1100 },
      { id: "j2", kind: "jets3", x: 2050, y: 1350 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.kn59810.keeper", { id: "keeper", x: 820, y: 1600, color: "#e8c84a", face: "幣", quests: ["KN59810-01"],
         }),
      window.RPG.Data.merge("npc.kn59810.aaa", { id: "aaa", x: 2240, y: 1080, color: "#3ab0e8", face: "Ａ", quests: ["KN59810-02"],
         }),
      window.RPG.Data.merge("npc.kn59810.blue", { id: "blue", x: 290, y: 880, color: "#3a6ae8", face: "藍", quests: ["KN59810-03"],
         }),
      window.RPG.Data.merge("npc.kn59810.p2", { id: "p2", x: 1600, y: 1500, color: "#e85a3a", face: "２", quests: ["KN59810-05"],
         }),
      window.RPG.Data.merge("npc.kn59810.ticket", { id: "ticket", x: 1180, y: 1420, color: "#ff9a2a", face: "票", quests: ["KN59810-04"],
         }),
      window.RPG.Data.merge("npc.kn59810.cat", { id: "cat", x: 1100, y: 760, color: "#8a8a9a", face: "貓",
         }),
    ],
  };
})();
