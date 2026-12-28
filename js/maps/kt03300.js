/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kt03300.js": "20261229033209" });
// 地圖：#KT03300 狐之嫁入的鄉里（日式妖怪・B；使用者 12/29：多做妖怪主題的地圖）
//   下著太陽雨的小村子：北邊是稻荷神社（九尾的狐），中間是村子，西邊是水田，東邊是竹林
//   正規化＝陪妖怪玩：五隻小狐狸變成村民混在村子裡，找出來（狐狸的尾巴偶爾會露出來）——玩法在 js/worlds/kt03300.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1800;
  const houses = [
    { x: 760, y: 640, w: 260, h: 170, noren: "#8a3a2a", mark: "米" }, { x: 1380, y: 640, w: 260, h: 170, noren: "#3a5a8a", mark: "豆" },
    { x: 760, y: 1040, w: 260, h: 170, noren: "#5a3a6a", mark: "宿" }, { x: 1380, y: 1040, w: 260, h: 170, noren: "#6a5a2a", mark: "酒" },
    { x: 1080, y: 1300, w: 240, h: 150, noren: "#2a6a5a", mark: "茶" },
  ];
  // 村民（其中幾個是狐狸變的；哪幾個是狐狸＝每一趟隨機）
  const folk = [
    { x: 700, y: 900, name: "插秧的大叔", face: "農", color: "#5a6a3a" }, { x: 1100, y: 880, name: "賣油豆腐的阿姨", face: "豆", color: "#c89a3a" },
    { x: 1500, y: 900, name: "撐傘的姑娘", face: "傘", color: "#c84a6a" }, { x: 1700, y: 1240, name: "挑水的青年", face: "水", color: "#3a6a8a" },
    { x: 560, y: 1300, name: "放牛的孩子", face: "牛", color: "#8a6a3a" }, { x: 900, y: 1450, name: "曬衣服的媳婦", face: "衣", color: "#7a4a8a" },
    { x: 1460, y: 1500, name: "賣糖的小販", face: "飴", color: "#e8902a" }, { x: 1950, y: 1500, name: "拄拐杖的老爺爺", face: "爺", color: "#6a6a6a" },
    { x: 400, y: 700, name: "看田的稻草人師傅", face: "案", color: "#8a7a3a" }, { x: 1260, y: 540, name: "掃地的巫女", face: "巫", color: "#c8302a" },
    { x: 1800, y: 860, name: "抱著貓的少女", face: "貓", color: "#4a5a8a" }, { x: 1180, y: 1600, name: "背著柴的樵夫", face: "樵", color: "#5a4a2a" },
  ];
  R.MAPS.KT03300 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, houses, folk,
    paddy: { x: 160, y: 520, w: 480, h: 900 },
    grove: { x: 1880, y: 300, w: 400, h: 1200 },
    shrine: { x: 1200, y: 330 },
    kyubi: { x: 1200, y: 250 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [...houses.map((b) => ({ x: b.x, y: b.y + 24, w: b.w, h: b.h - 36 })), { x: 1080, y: 160, w: 240, h: 80 }],
    arrive: { x: 1200, y: 1660 },
    portal: { x: 320, y: 1640 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 320, y: 1640, label: "村口的地藏" }],
    shops: [], potions: [],
    enemyWander: 100, enemySpeed: 54,
    enemies: [
      { id: "m0", kind: "ktFox", x: 2040, y: 520 }, { id: "m1", kind: "ktKuda", x: 2080, y: 1000 },
      { id: "m2", kind: "ktFox", x: 2000, y: 1380 }, { id: "m3", kind: "ktKuda", x: 360, y: 400 },
    ],
    npcs: [],
  };
})();
