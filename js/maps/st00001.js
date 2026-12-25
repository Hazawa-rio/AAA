/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/st00001.js": "20261226060502" });
// 地圖：#ST00001 時空驛站（過渡時空；使用者 12/26）
//   一間小小的木造驛站，基本上是一間小酒館：
//     北牆：三扇出發門（委託欄每次隨機挑三個有委託的時空，選一個＝那扇門通往那裡）
//     西邊：吧檯（酒保桑恩，賣驛站特調）　東邊：懸賞板、任務欄　南邊：長椅、路過的旅人、進來的門
//   玩法在 js/worlds/st00001.js；懸賞、任務在 js/bounty.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("stations");
  if (!D) return;
  const W = 2000, H = 1300, S = D.station;
  const gates = [760, 1000, 1240].map((x, i) => ({ i, x, y: 196, w: 150, h: 120 }));
  R.MAPS.ST00001 = {
    indoor: true, transit: true,
    // 背景音樂：沿用酒館的收音機（使用者 12/26）——收音機關掉的話這裡也安靜
    bgm: (() => { try { return JSON.parse(localStorage.getItem("rpg.radio") || "null")?.on === false ? null : "sounds/tavern-jazz.mp3"; } catch (e) { return "sounds/tavern-jazz.mp3"; } })(),
    w: W, h: H,
    walk: [{ x: 40, y: 230, w: W - 80, h: H - 270 }],
    gates,
    bar: { x: 100, y: 330, w: 460, h: 70 },
    boardWall: { x: 1520, y: 250, w: 380, h: 30 },
    benches: [[700, 860], [1000, 860], [1300, 860], [700, 1040], [1300, 1040]].map(([x, y]) => ({ x: x - 110, y: y - 22, w: 220, h: 44 })),
    solids: [],
    arrive: { x: 1000, y: 1170 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#f4e8d0",
    // 票務窗口（使用者 12/26：S 級時空的入場道具可以作為商品）；賣什麼由 js/worlds/st00001.js 決定（時空做好了才賣）
    shops: [{ id: "stTicket", name: "驛站的票務窗口", keeper: "票務員", x: 770, y: 452, color: "#3a5a8a", greet: "要去特別的地方，得先有入場的東西。參加券、推薦信……我這裡都有。", potions: [] }],
    potions: ["potionHp", "potionMp"],
    enemies: [], respawn: false,
    npcs: [
      { id: "bartender", name: S.bartender.name, x: 330, y: 452, color: S.bartender.color, face: S.bartender.face, lines: [] },
      { id: "board", name: S.board.name, x: 1000, y: 380, color: S.board.color, face: S.board.face, lines: [] },
      { id: "bounty", name: S.bounty.name, x: 1620, y: 380, color: S.bounty.color, face: S.bounty.face, lines: [] },
      { id: "quest", name: S.quest.name, x: 1620, y: 640, color: S.quest.color, face: S.quest.face, lines: [] },
      { id: "travelerA", name: "路過的旅人", x: 640, y: 940, color: "#6a7a8a", face: "旅", lines: [] },
      { id: "travelerB", name: "打瞌睡的旅人", x: 1360, y: 1120, color: "#8a6a7a", face: "旅", lines: [] },
    ],
  };
  const M = R.MAPS.ST00001;
  M.solids = [M.bar, ...M.benches];
})();
