/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/sp10101.js": "20270102133251" });
// 地圖：#SP10101 浮士德機關屋（S；使用者 12/31 整改：整張地圖改成只是一棟機關屋）
//   蒸氣朋克風的大型工廠（主人：發明家歌德，霍夫曼的同輩）；自動鎮守的制動人偶；生產永動的特化機型「天型」
//   南：搬運大廳（入口）　西：歌德的工作室　中央：天型的產線　東：臨界測試場　北：充能爐　西北：梅菲斯特的機庫
//   充能爐東邊有一段斷掉的貓道（矮牆），只有霍夫曼的噴氣裝置跨得過去，可以抄近路到臨界測試場
//   （原本的齒輪城、下層的冷卻工廠、5 張委託都退役了）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3800, H = 2800;
  const rooms = {
    hall: { x: 1300, y: 2150, w: 1200, h: 550, name: "搬運大廳" },
    work: { x: 300, y: 1700, w: 800, h: 800, name: "歌德的工作室" },
    line: { x: 1300, y: 900, w: 1600, h: 1270, name: "天型的產線" },
    test: { x: 2880, y: 1300, w: 720, h: 1000, name: "臨界測試場" },
    reactor: { x: 1500, y: 250, w: 1200, h: 670, name: "充能爐" },
    hangar: { x: 300, y: 300, w: 1000, h: 1200, name: "梅菲斯特的機庫" },
  };
  const halls = [
    { x: 1080, y: 2250, w: 240, h: 160 },      // 工作室 ↔ 搬運大廳
    { x: 1280, y: 560, w: 240, h: 180 },       // 機庫 ↔ 充能爐
    { x: 560, y: 1480, w: 240, h: 240 },       // 機庫 ↔ 工作室
    { x: 2680, y: 520, w: 640, h: 120 },       // 斷掉的貓道（充能爐 → 東）
    { x: 3200, y: 620, w: 120, h: 700 },       // 貓道往下接臨界測試場
  ];
  const frame = { x: 650, y: 560, w: 300, h: 420 };          // 梅菲斯特的吊架（點一下＝裝上核心）
  const core = { x: 1950, y: 380, w: 300, h: 300 };          // 充能爐的爐心
  const consoleAt = { x: 2100, y: 820 };                     // 充能爐的控制台
  const rig = { x: 3150, y: 1650, w: 220, h: 220 };          // 臨界測試的台架
  R.MAPS.SP10101 = {
    indoor: true, battleRoom: "fsFactory",
    bgm: "sounds/bgm-lab.mp3",                 // 暫用（還沒有浮士德機關屋的 BGM）
    w: W, h: H,
    rooms, frame, core, consoleAt, rig,
    walk: [...Object.values(rooms).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h })), ...halls],
    solids: [
      frame, core, rig,
      { x: 1500, y: 1100, w: 260, h: 140 }, { x: 1900, y: 1100, w: 260, h: 140 }, { x: 2300, y: 1100, w: 260, h: 140 },      // 組裝台（吊著天型的骨架）
      { x: 1500, y: 1680, w: 200, h: 200 }, { x: 2500, y: 1680, w: 200, h: 200 },      // 沖壓機
      { x: 450, y: 1850, w: 300, h: 110 }, { x: 800, y: 2220, w: 200, h: 120 },        // 工作台、製圖桌
      { x: 2950, y: 2150, w: 160, h: 100 },      // 測試場的控制箱
    ],
    lowWalls: [{ x: 2730, y: 520, w: 40, h: 120 }],      // 斷掉的貓道（霍夫曼的噴氣裝置可以跨過去）
    conveyors: [{ x: 1300, y: 1420, w: 1600, h: 80 }, { x: 1300, y: 1980, w: 1600, h: 80 }],      // 輸送帶（走得過去，只是畫出來）
    patents: { x: 360, y: 2420 },      // 工作室牆上的專利證書（點一下看）
    arrive: { x: 1900, y: 2560 },
    portal: { x: 1900, y: 2650 },
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    respawn: false,
    enemyWander: 120, enemySpeed: 70,
    enemies: [
      { id: "d1", kind: "fsDoll", x: 1600, y: 2350 }, { id: "d2", kind: "fsDoll", x: 2300, y: 2400 }, { id: "d3", kind: "fsDoll", x: 2000, y: 1300 },
      { id: "d4", kind: "fsDoll", x: 2000, y: 700 }, { id: "d5", kind: "fsDoll", x: 800, y: 1250 },
      { id: "t1", kind: "fsTenkei", x: 1700, y: 1600 }, { id: "t2", kind: "fsTenkei", x: 2250, y: 1560 }, { id: "t3", kind: "fsTenkei", x: 2700, y: 1250 },
      { id: "t4", kind: "fsTenkei", x: 3250, y: 1450 }, { id: "t5", kind: "fsTenkei", x: 3400, y: 2100 }, { id: "t6", kind: "fsTenkei", x: 1900, y: 2100 },
      { id: "t7", kind: "fsTenkei", x: 2650, y: 2050 }, { id: "t8", kind: "fsTenkei", x: 1700, y: 400 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.sp10101.goethe", { id: "goethe", x: 620, y: 2100, color: "#8a5a2a", face: "歌", quests: ["SP10101-11"] }),
    ],
  };
})();
