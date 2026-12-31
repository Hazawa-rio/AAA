/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/oe09900.js": "20261231094558" });
// 地圖：#OE09900 酒吞童子的大江山（日式妖怪・A；使用者 12/28 選的第一批）
//   從山腳的鳥居沿著山路往上爬，沿路是赤鬼、青鬼；山頂是鬼的館，酒吞童子在大廳裡喝酒
//   正規化＝陪妖怪玩（使用者選的）：和酒吞童子比酒量，比贏了他就認輸；比輸了就要陪他打一場（打贏也算）——玩法在 js/worlds/oe09900.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2000, H = 2400;
  // 山路（彎彎曲曲往北）：每一段寬 220
  const path = [[1000, 2300], [1000, 2000], [600, 1800], [600, 1450], [1400, 1250], [1400, 900], [1000, 750], [1000, 520]];
  const roads = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i], [x1, y1] = path[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 40);
    for (let k = 0; k <= n; k++) roads.push({ x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n });
  }
  const hall = { x: 600, y: 160, w: 800, h: 340 };      // 鬼的館（大廳）
  R.MAPS.OE09900 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, path, roads, hall,
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [{ x: hall.x, y: hall.y, w: 300, h: 220 }, { x: hall.x + 500, y: hall.y, w: 300, h: 220 }],
    shuten: { x: 1000, y: 330 },
    arrive: { x: 1000, y: 2240 },
    portal: { x: 1700, y: 2250 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 1700, y: 2250, label: "山腳的小路" }],
    shops: [], potions: [],
    enemyWander: 100, enemySpeed: 52,
    enemies: [
      { id: "m0", kind: "oeOni", x: 760, y: 1750 }, { id: "m1", kind: "oeOni3", x: 1050, y: 1330 },
      { id: "m2", kind: "oeOni", x: 1450, y: 1050 }, { id: "m3", kind: "oeOni3", x: 1000, y: 640 },
    ],
    npcs: [
      { id: "monk", name: "山腳的山伏", x: 880, y: 2200, color: "#5a4a3a", face: "山", kind: "kimono", lines: ["從這裡往上，就是酒吞童子的地盤了。", "那位大人最喜歡的是酒，第二喜歡的是打架。", "聽說只要能在酒量上贏過他，他就會老老實實地認輸。"] },
      { id: "ibaraki", name: "茨木", x: 1200, y: 420, color: "#c8302a", face: "茨", kind: "kimono", lines: ["酒吞大人在裡面。要比酒的話，就坐到他對面去。", "別小看大人——他喝醉了，比清醒的時候還強。"] },
    ],
  };
})();
