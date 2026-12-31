/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/en08080.js": "20261231215734" });
// 地圖：#EN08080 煙煙羅的惡作劇（日式妖怪・B；使用者 12/29）：夜裡的錢湯（澡堂）街，整條街被濃煙蓋住
//   北邊是錢湯和大煙囪（煙煙羅坐在上面），街上有木造的長屋、晾衣竿、水井
//   正規化＝照煙煙羅在天上畫的輪廓，在濃煙裡找出那樣東西；視野有限，會碰到陷阱和煙做的假東西——玩法在 js/worlds/en08080.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1800;
  const houses = [
    { x: 300, y: 560, w: 260, h: 160, noren: "#3a5a8a", mark: "湯" }, { x: 1700, y: 560, w: 260, h: 160, noren: "#8a3a2a", mark: "酒" },
    { x: 300, y: 1100, w: 260, h: 160, noren: "#5a3a6a", mark: "宿" }, { x: 1800, y: 1100, w: 260, h: 160, noren: "#6a5a2a", mark: "茶" },
    { x: 1000, y: 1350, w: 240, h: 150, noren: "#2a6a5a", mark: "飴" },
  ];
  R.MAPS.EN08080 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, houses,
    bath: { x: 900, y: 170, w: 600, h: 230 },
    chimney: { x: 1360, y: 120 },
    enenra: { x: 1200, y: 470 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [{ x: 900, y: 190, w: 600, h: 190 }, ...houses.map((b) => ({ x: b.x, y: b.y + 24, w: b.w, h: b.h - 36 }))],
    arrive: { x: 1200, y: 1660 },
    portal: { x: 300, y: 1640 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 300, y: 1640, label: "煙散開的巷口" }],
    shops: [], potions: [],
    enemyWander: 100, enemySpeed: 50,
    enemies: [
      { id: "m0", kind: "enAkaname", x: 700, y: 900 }, { id: "m1", kind: "enImps", x: 1700, y: 1450 },
      { id: "m2", kind: "enImps", x: 2050, y: 850 }, { id: "m3", kind: "enAkaname", x: 500, y: 1450 },
    ],
    npcs: [
      { id: "banto", name: "錢湯的番台阿姨", x: 1000, y: 470, color: "#6a5a7a", face: "番", kind: "kimono", lines: ["又來了，煙煙羅又在鬧了。今晚的煙比平常濃十倍。", "牠畫給你看的形狀要記好——煙裡面有一半是牠變出來的假東西，一碰就散。", "地上小心肥皂，還有亂潑熱水的傢伙。"] },
    ],
  };
})();
