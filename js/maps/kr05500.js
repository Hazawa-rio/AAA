/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kr05500.js": "20261229031517" });
// 地圖：#KR05500 鞍馬山的天狗（日式妖怪・A；使用者 12/29：多做妖怪主題的地圖）
//   深山的杉林：南邊的山門往上爬，山頂是天狗的修行場和小小的僧坊，大天狗・僧正坊坐在最高的杉樹上
//   正規化＝陪妖怪玩：和小天狗玩捉鬼（時間內抓到三次；他會颳風瞬間移動）；或直接和大天狗過招——玩法在 js/worlds/kr05500.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2200, H = 2200;
  // 杉樹（裝飾；不擋路，捉鬼才跑得順）＋幾塊大石頭（擋路）
  const trees = [];      // 裝飾，不擋路
  for (let k = 0; k < 60; k++) { const a = ((k * 73856093) ^ (k * 19349663)) >>> 0, x = 180 + (a % (W - 360)), y = 520 + ((a >> 9) % (H - 700)); if (Math.abs(x - 1100) < 140) continue; trees.push({ x, y }); }
  const rocks = [{ x: 600, y: 900, r: 50 }, { x: 1600, y: 1100, r: 60 }, { x: 900, y: 1600, r: 46 }, { x: 1500, y: 1700, r: 52 }, { x: 400, y: 1400, r: 44 }, { x: 1800, y: 600, r: 48 }];
  R.MAPS.KR05500 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, cedars: trees, stones: rocks,
    temple: { x: 900, y: 170, w: 400, h: 200 },
    daitengu: { x: 1100, y: 470 },
    kotengu: { x: 1180, y: 600 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [{ x: 900, y: 190, w: 400, h: 170 }, ...rocks.map((r) => ({ x: r.x - r.r * 0.8, y: r.y - r.r * 0.6, w: r.r * 1.6, h: r.r * 1.2 }))],
    arrive: { x: 1100, y: 2050 },
    portal: { x: 1900, y: 2040 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 1900, y: 2040, label: "下山的小路" }],
    shops: [], potions: [],
    enemyWander: 110, enemySpeed: 56,
    enemies: [
      { id: "m0", kind: "krKarasu", x: 500, y: 1800 }, { id: "m1", kind: "krKodama", x: 1700, y: 1450 },
      { id: "m2", kind: "krKarasu", x: 1700, y: 900 }, { id: "m3", kind: "krKodama", x: 450, y: 800 },
    ],
    npcs: [
      { id: "pilgrim", name: "上山的修行者", x: 980, y: 1960, color: "#5a4a3a", face: "修", kind: "kimono", lines: ["鞍馬山的天狗，會帶有緣的人去修行。", "小天狗跑得比風還快。聽說要把他逼到角落，才抓得到。", "要是累了，就直接去找僧正坊大人過兩招吧——他很喜歡這樣。"] },
    ],
  };
})();
