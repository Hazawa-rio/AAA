/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kp07070.js": "20261229033744" });
// 地圖：#KP07070 河童的相撲沼（日式妖怪・C；使用者 12/29：多做妖怪主題的地圖）
//   一條小河橫過村子（兩座太鼓橋可以過），北岸的河邊有河童的土俵，南岸是小黃瓜田和農家
//   正規化＝陪妖怪玩：和河童的橫綱・川太郎比相撲（把他推出土俵；打倒也算）——玩法在 js/worlds/kp07070.js、戰鬥在 js/yokai.js 的 sumoRoom
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2200, H = 1600;
  const river = { y: 760, h: 120 }, bridges = [{ x: 500, w: 140 }, { x: 1500, w: 140 }];
  const houses = [{ x: 1380, y: 1050, w: 260, h: 170, noren: "#3a6a4a", mark: "農" }, { x: 1700, y: 1080, w: 240, h: 160, noren: "#6a5a2a", mark: "茶" }];
  R.MAPS.KP07070 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, river, bridges, houses,
    field: { x: 240, y: 1020, w: 700, h: 360 },
    dohyo: { x: 1100, y: 430, r: 150 },
    kappa: { x: 1100, y: 420 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [
      { x: 120, y: river.y, w: bridges[0].x - 120, h: river.h },
      { x: bridges[0].x + bridges[0].w, y: river.y, w: bridges[1].x - bridges[0].x - bridges[0].w, h: river.h },
      { x: bridges[1].x + bridges[1].w, y: river.y, w: W - 120 - bridges[1].x - bridges[1].w, h: river.h },
      ...houses.map((b) => ({ x: b.x, y: b.y + 24, w: b.w, h: b.h - 36 })),
    ],
    arrive: { x: 1100, y: 1450 },
    portal: { x: 1960, y: 1440 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 1960, y: 1440, label: "渡船場的小船" }],
    shops: [], potions: [],
    enemyWander: 100, enemySpeed: 50,
    enemies: [
      { id: "m0", kind: "kpKappa", x: 560, y: 1200 }, { id: "m1", kind: "kpOtter", x: 1750, y: 1350 },
      { id: "m2", kind: "kpKappa", x: 420, y: 480 }, { id: "m3", kind: "kpOtter", x: 1800, y: 480 },
    ],
    npcs: [
      { id: "granny", name: "種小黃瓜的阿婆", x: 980, y: 1120, color: "#6a5a3a", face: "婆", kind: "kimono", lines: ["田裡的小黃瓜又被偷了好幾根。不用猜，一定是河童。", "河童啊，看到人行禮，就一定會回禮——頭上的盤子裡的水一灑，就沒力氣啦。", "那個叫川太郎的，是這一帶的河童的頭頭，最喜歡跟人比相撲。"] },
      { id: "boy", name: "釣魚的少年", x: 760, y: 680, color: "#3a5a8a", face: "釣", kind: "kimono", lines: ["噓——魚要上鉤了。……啊，被河童拉走了。", "我上次跟川太郎比相撲，一下就被推出去了。他說，把他推出土俵就算贏。", "聽說站在他旁邊出手，才推得動他。"] },
    ],
  };
})();
