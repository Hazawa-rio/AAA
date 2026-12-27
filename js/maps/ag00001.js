/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/ag00001.js": "20261228075759" });
// 地圖：#AG00001 冒險者協會（過渡時空・RPG 主題；使用者 12/27）
//   石牆、木地板的協會大廳：
//     北牆：三座出發的傳送陣（委託告示板每次挑三個劍與魔法的國度，選一國＝那座傳送陣通往那裡；只連 RPG 主題）
//     中間：櫃台（櫃台小姐莉莉安）、委託告示板　西邊：酒場（老闆巴茲，賣酒）　東邊：討伐懸賞、協會任務
//     東南：協會的道具屋（專屬道具、專屬寶物）　南邊：酒桌、閒晃的冒險者、進來的門
//   玩法在 js/worlds/ag00001.js（和時空驛站共用 R.makeStation）；台詞在 js/data/stations.js 的 guild
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("stations");
  if (!D?.guild) return;
  const W = 2000, H = 1300, S = D.guild;
  const gates = [760, 1000, 1240].map((x, i) => ({ i, x, y: 196, w: 150, h: 120 }));
  R.MAPS.AG00001 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-chinon.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 230, w: W - 80, h: H - 270 }],
    gates,
    bar: { x: 100, y: 330, w: 460, h: 70 },
    counter: { x: 860, y: 470, w: 280, h: 56 },
    shopCounter: { x: 1540, y: 880, w: 360, h: 60 },
    tables: [[640, 900], [960, 1000], [1280, 900], [700, 1130]].map(([x, y]) => ({ x: x - 60, y: y - 34, w: 120, h: 68 })),
    solids: [],
    arrive: { x: 1000, y: 1170 },
    backDoor: { x: 120, y: 1190 },      // 使用者 12/28：後門＝離開到不是劍與魔法國度的時空
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#f4e8d0",
    shops: [{ id: "agShop", name: S.shop.name, keeper: S.shop.keeper, x: 1720, y: 1000, color: S.shop.color, greet: S.shop.greet, potions: S.goods.slice(), open: true }],
    potions: ["potionHp", "potionMp"],
    enemies: [], respawn: false,
    npcs: [
      { id: "bartender", name: S.bartender.name, x: 330, y: 452, color: S.bartender.color, face: S.bartender.face, lines: [], job: "villager" },
      { id: "board", name: S.board.name, x: 1000, y: 360, color: S.board.color, face: S.board.face, lines: [] },
      { id: "reception", name: S.receptionist.name, x: 1000, y: 590, color: S.receptionist.color, face: S.receptionist.face, lines: [], job: "cleric" },
      { id: "bounty", name: S.bounty.name, x: 1620, y: 380, color: S.bounty.color, face: S.bounty.face, lines: [] },
      { id: "quest", name: S.quest.name, x: 1620, y: 640, color: S.quest.color, face: S.quest.face, lines: [] },
      { id: "travelerA", name: "找隊友的劍士", x: 540, y: 1000, color: "#3a5a8a", face: "劍", lines: [], job: "sword" },
      { id: "travelerB", name: "打瞌睡的魔法使", x: 1100, y: 1100, color: "#6a3a8a", face: "魔", lines: [], job: "mage" },
      { id: "travelerC", name: "數金幣的盜賊", x: 1380, y: 1020, color: "#4a4a3a", face: "盜", lines: [], job: "thief" },
    ],
  };
  const M = R.MAPS.AG00001;
  M.solids = [M.bar, M.counter, M.shopCounter, ...M.tables];
})();
