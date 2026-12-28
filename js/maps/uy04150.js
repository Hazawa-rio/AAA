/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/uy04150.js": "20261229044501" });
// 地圖：#UY04150 浮世瀧月坂（主題過渡時空・日式妖怪；使用者 12/28：花街的形式，功能和驛站相似但有差異化；比較大、會待比較久）
//   南邊的大門進來，一條石階坂道往北爬，兩旁是點著赤提燈的町家；坂道中間有一條小河和朱紅色的太鼓橋
//     西：月見茶屋（女將月乃賣茶、妖怪客人的請託、花札換寶物）　東：高札場（討伐的高札、妖怪的手習帖）、小間物屋（專屬道具、寶物）
//     北：瀑布和滿月；瀑布前掛滿繪馬（＝委託欄），三座鳥居（＝出發的門，只通往妖怪的時空）
//   夜限：街上的提燈（lanterns）一盞一盞熄滅，全熄＝天亮，被趕到隨機的出口（js/worlds/uy04150.js）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = R.Data?.get("yokai");
  if (!D?.hub) return;
  const H0 = D.hub, N = H0.npcs;
  const W = 2400, H = 2600;
  const STREET = { x: 1000, w: 400 };
  const STREAM = { y: 1310, h: 90 }, BRIDGE = { x: 1070, w: 260 };
  const gates = [860, 1200, 1540].map((x, i) => ({ i, x, y: 780, w: 170, h: 160 }));
  // 町家（兩旁的店家）：x, y, w, h（左上）、暖簾的顏色、字
  const houses = [
    { x: 420, y: 960, w: 260, h: 200, noren: "#3a4a8a", mark: "宿" }, { x: 700, y: 960, w: 280, h: 200, noren: "#8a2a3a", mark: "酒" },
    { x: 420, y: 1900, w: 260, h: 200, noren: "#5a3a6a", mark: "扇" }, { x: 700, y: 1900, w: 280, h: 200, noren: "#2a6a5a", mark: "湯" },
    { x: 420, y: 2160, w: 260, h: 200, noren: "#8a5a2a", mark: "櫛" }, { x: 700, y: 2160, w: 280, h: 200, noren: "#3a3a4a", mark: "面" },
    { x: 1420, y: 1900, w: 280, h: 200, noren: "#7a2a4a", mark: "花" }, { x: 1720, y: 1900, w: 260, h: 200, noren: "#3a5a8a", mark: "琴" },
    { x: 1420, y: 2160, w: 280, h: 200, noren: "#5a5a2a", mark: "傘" }, { x: 1720, y: 2160, w: 260, h: 200, noren: "#6a3a2a", mark: "飴" },
  ];
  const shopHouse = { x: 1420, y: 960, w: 560, h: 220, noren: "#5a3a6a", mark: "小間物" };
  const teahouse = { x: 420, y: 1460, w: 560, h: 170, noren: "#7a2a4a", mark: "月見茶屋" };
  // 赤提燈：坂道兩旁，每 110 一盞（橋的地方空著）
  const lanterns = [];
  for (let y = 1000; y <= 2420; y += 110) {
    if (y > STREAM.y - 40 && y < STREAM.y + STREAM.h + 40) continue;
    lanterns.push({ x: STREET.x + 14, y }, { x: STREET.x + STREET.w - 14, y });
  }
  // 熄滅的順序：固定的亂數（從遠的、角落的先熄，看起來像夜慢慢深了）
  { let s = 4150; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); lanterns.forEach((l) => (l.order = rnd() + (l.y < 1300 ? 0.3 : 0))); }
  const order = lanterns.map((l, i) => i).sort((a, b) => lanterns[b].order - lanterns[a].order);
  order.forEach((idx, k) => (lanterns[idx].out = k));      // out＝第幾個熄
  const benches = [{ x: 470, y: 1690, w: 140, h: 34 }, { x: 650, y: 1720, w: 140, h: 34 }, { x: 830, y: 1690, w: 120, h: 34 }];
  const kosatsu = [{ x: 1600, y: 1600 }, { x: 1840, y: 1600 }];
  R.MAPS.UY04150 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-uy-takitsuki.mp3",      // 使用者 12/28 給的音樂
    w: W, h: H, STREET, STREAM, BRIDGE, houses, shopHouse, teahouse, lanterns, benches, kosatsu,
    walk: [{ x: 360, y: 700, w: 1680, h: 1850 }],
    gates,
    solids: [],
    arrive: { x: 1200, y: 2440 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#f4e8d0",
    shops: [{ id: "uyShop", name: H0.shop.name, keeper: H0.shop.keeper, x: 1700, y: 1250, color: H0.shop.color, greet: H0.shop.greet, potions: H0.goods.slice(), open: true }],
    potions: ["potionHp", "potionMp"],
    enemies: [], respawn: false,
    npcs: [
      { id: "board", name: H0.board.name, x: 1200, y: 900, color: H0.board.color, face: H0.board.face, lines: [] },
      { id: "bartender", name: H0.bartender.name, x: 560, y: 1640, color: H0.bartender.color, face: H0.bartender.face, lines: [], kind: "kimono" },
      { id: "bounty", name: H0.bounty.name, x: 1600, y: 1640, color: H0.bounty.color, face: H0.bounty.face, lines: [] },
      { id: "quest", name: H0.quest.name, x: 1840, y: 1640, color: H0.quest.color, face: H0.quest.face, lines: [] },
      { id: "fudaShop", name: "花札的兌換（茶屋）", x: 900, y: 1580, color: "#a8302a", face: "札", lines: [] },
      // 茶屋的妖怪客人（請託）：位置固定三個，每次來是哪三位由玩法決定
      { id: "patron0", name: "", x: 540, y: 1770, color: "#888", face: "?", lines: [], patron: 0 },
      { id: "patron1", name: "", x: 720, y: 1800, color: "#888", face: "?", lines: [], patron: 1 },
      { id: "patron2", name: "", x: 890, y: 1770, color: "#888", face: "?", lines: [], patron: 2 },
      { id: "gate", name: N.gate.name, x: 1060, y: 2400, color: N.gate.color, face: N.gate.face, lines: N.gate.lines, kind: "kimono" },
      { id: "oiran", name: N.oiran.name, x: 1300, y: 2060, color: N.oiran.color, face: N.oiran.face, lines: N.oiran.lines, kind: "oiran" },
      { id: "tengu", name: N.tengu.name, x: 1140, y: 1760, color: N.tengu.color, face: N.tengu.face, lines: N.tengu.lines, kind: "tengu" },
      { id: "neko", name: N.neko.name, x: 1320, y: 1180, color: N.neko.color, face: N.neko.face, lines: N.neko.lines, kind: "neko" },
      { id: "rokuro", name: N.rokuro.name, x: 940, y: 2120, color: N.rokuro.color, face: N.rokuro.face, lines: N.rokuro.lines, kind: "rokuro" },
      { id: "traveler1", name: "戴狐面的路人", x: 1100, y: 1100, color: "#c8302a", face: "", lines: [], kind: "mask" },
      { id: "traveler2", name: "看瀑布的客人", x: 1450, y: 860, color: "#3a5a8a", face: "客", lines: [], kind: "kimono" },
    ],
  };
  const M = R.MAPS.UY04150;
  // 擋路的：町家、店、茶屋、小河（橋以外）、瀑布的水潭、高札
  M.solids = [
    ...houses.map((h) => ({ x: h.x, y: h.y + 20, w: h.w, h: h.h - 40 })),
    { x: shopHouse.x, y: shopHouse.y + 20, w: shopHouse.w, h: shopHouse.h - 60 },
    { x: teahouse.x, y: teahouse.y + 20, w: teahouse.w, h: teahouse.h - 40 },
    { x: 360, y: STREAM.y, w: BRIDGE.x - 360, h: STREAM.h }, { x: BRIDGE.x + BRIDGE.w, y: STREAM.y, w: 2040 - BRIDGE.x - BRIDGE.w, h: STREAM.h },
    { x: 980, y: 560, w: 440, h: 120 },
    ...benches,
    ...kosatsu.map((k) => ({ x: k.x - 70, y: k.y - 60, w: 140, h: 40 })),
  ];
})();
