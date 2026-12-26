/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/yr00001.js": "20261226165011" });
// 地圖：#YR00001 永® 休息站（過渡時空；使用者 12/26）
//   未來風格的白色大廳，永駐投資建立（到處都是永生計畫的廣告，看不出全貌）
//     北牆：大型全像廣告螢幕　中間：永® 查詢終端（查魔物、物品在哪個時空，替你連過去＝出口）
//     西邊：永® 任務看板　東邊：代收服務機器人（替時空驛站代收懸賞）、自動販賣機　南邊：座椅、清潔機器人、進來的門
//   沒有懸賞單，出口只能靠查詢終端決定；玩法在 js/worlds/yr00001.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("stations");
  if (!D) return;
  const W = 2000, H = 1300, S = D.rest;
  R.MAPS.YR00001 = {
    indoor: true, transit: true,
    // 背景音樂：沿用酒館的收音機（使用者 12/26）——收音機關掉的話這裡也安靜
    bgm: (() => { try { return JSON.parse(localStorage.getItem("rpg.radio") || "null")?.on === false ? null : "sounds/tavern-jazz.mp3"; } catch (e) { return "sounds/tavern-jazz.mp3"; } })(),
    w: W, h: H,
    walk: [{ x: 40, y: 230, w: W - 80, h: H - 270 }],
    screen: { x: 500, y: 40, w: 1000, h: 150 },
    terminal: { x: 940, y: 470, w: 120, h: 70 },
    kiosk: { x: 440, y: 470, w: 120, h: 70 },
    desk: { x: 1400, y: 450, w: 240, h: 60 },
    vending: { x: 1720, y: 780, w: 110, h: 150 },
    seats: [[640, 900], [1000, 900], [1360, 900], [640, 1060], [1360, 1060]].map(([x, y]) => ({ x: x - 100, y: y - 18, w: 200, h: 36 })),
    solids: [],
    arrive: { x: 1000, y: 1170 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#1a3a48",
    shops: [{ id: "yongVend", name: S.vending.name, keeper: S.vending.keeper, x: 1775, y: 960, color: "#2ab8c8", greet: S.vending.greet, potions: ["potionHp", "potionMp", "colaCan", "icedCoffee"] }],
    potions: ["potionHp", "potionMp"],
    enemies: [], respawn: false,
    npcs: [
      { id: "terminal", name: S.terminal.name, x: 1000, y: 590, color: S.terminal.color, face: S.terminal.face, lines: [] },
      { id: "quest", name: S.quest.name, x: 500, y: 590, color: S.quest.color, face: S.quest.face, lines: [] },
      { id: "counter", name: S.counter.name, x: 1520, y: 570, color: S.counter.color, face: S.counter.face, lines: [] },
      { id: "robot", name: "清潔機器人", x: 800, y: 760, color: "#8aa8b8", face: "機", lines: [] },
    ],
  };
  const M = R.MAPS.YR00001;
  M.solids = [M.terminal, M.kiosk, M.desk, M.vending, ...M.seats];
})();
