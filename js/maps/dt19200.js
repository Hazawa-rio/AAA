/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/dt19200.js": "20261228214233" });
// 地圖：#DT19200 百鬼夜行的帝都（日式妖怪・B；使用者 12/28 選的第一批）
//   大正的帝都，入夜後街上只剩瓦斯燈和妖怪。一條繞著兩個街區的大路＝百鬼夜行的路線（route）；
//   西南角的稻荷神社前有狐面屋：拿到狐面，就能混進隊伍（正規化＝跟著隊伍走完全程，不被見越入道識破；玩法在 js/worlds/dt19200.js）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2600, H = 1900;
  // 百鬼夜行的路線（一圈）：從神社前出發，沿著大路繞兩個街區回到原點
  const route = [[300, 1000], [300, 380], [1300, 380], [1300, 900], [2300, 900], [2300, 1500], [1300, 1500], [1300, 1000], [300, 1000]];
  // 路（石疊）：路線的每一段，寬 170
  const roads = [];
  for (let i = 0; i < route.length - 1; i++) {
    const [x0, y0] = route[i], [x1, y1] = route[i + 1], hw = 85;
    roads.push({ x: Math.min(x0, x1) - hw, y: Math.min(y0, y1) - hw, w: Math.abs(x1 - x0) + hw * 2, h: Math.abs(y1 - y0) + hw * 2 });
  }
  // 建築：街區裡面、路的外圍
  const buildings = [
    { x: 430, y: 490, w: 340, h: 180, kind: "brick", sign: "帝都銀行" }, { x: 820, y: 490, w: 340, h: 180, kind: "machiya", noren: "#3a4a8a", mark: "呉服" },
    { x: 430, y: 700, w: 340, h: 170, kind: "machiya", noren: "#8a2a3a", mark: "蕎麦" }, { x: 820, y: 700, w: 340, h: 170, kind: "brick", sign: "活動寫真館" },
    { x: 1430, y: 1020, w: 380, h: 160, kind: "brick", sign: "帝都日報" }, { x: 1850, y: 1020, w: 330, h: 160, kind: "machiya", noren: "#2a6a5a", mark: "藥" },
    { x: 1430, y: 1220, w: 380, h: 160, kind: "machiya", noren: "#5a3a6a", mark: "茶" }, { x: 1850, y: 1220, w: 330, h: 160, kind: "brick", sign: "珈琲" },
    { x: 1460, y: 200, w: 420, h: 180, kind: "brick", sign: "帝國劇場" }, { x: 1940, y: 200, w: 380, h: 180, kind: "brick", sign: "百貨店" },
    { x: 1460, y: 560, w: 380, h: 170, kind: "machiya", noren: "#7a2a4a", mark: "飴" }, { x: 1900, y: 560, w: 360, h: 170, kind: "machiya", noren: "#5a5a2a", mark: "傘" },
    { x: 560, y: 1180, w: 340, h: 170, kind: "machiya", noren: "#6a3a2a", mark: "面" }, { x: 940, y: 1180, w: 230, h: 170, kind: "brick", sign: "郵便局" },
    { x: 560, y: 1640, w: 380, h: 150, kind: "brick", sign: "停車場" }, { x: 1440, y: 1640, w: 420, h: 150, kind: "machiya", noren: "#3a3a4a", mark: "宿" },
  ];
  R.MAPS.DT19200 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, route, roads, buildings,
    shrine: { x: 200, y: 1250 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [...buildings.map((b) => ({ x: b.x, y: b.y + 24, w: b.w, h: b.h - 36 })), { x: 130, y: 1170, w: 140, h: 70 }],
    arrive: { x: 1100, y: 1720 },
    portal: { x: 2440, y: 1720 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 2440, y: 1720, label: "停車場的路面電車" }],
    shops: [], potions: [],
    enemyWander: 110, enemySpeed: 54,
    enemies: [
      { id: "m0", kind: "dtChochin", x: 800, y: 1450 }, { id: "m1", kind: "dtKasa", x: 2000, y: 450 },
      { id: "m2", kind: "dtChochin", x: 2470, y: 1250 }, { id: "m3", kind: "dtKasa", x: 2000, y: 1720 },
    ],
    npcs: [
      { id: "fox", name: "狐面屋的老闆", x: 330, y: 1250, color: "#c8302a", face: "狐", kind: "mask", lines: [] },
      { id: "boy", name: "迷路的書生", x: 1600, y: 1720, color: "#3a3a4a", face: "書", kind: "kimono", lines: ["這、這條街上走的……全都是妖怪嗎？", "我只是看完活動寫真，想搭最後一班電車回家而已啊。", "聽說戴上狐面的人，妖怪就看不出來。"] },
      { id: "nekoya", name: "貓又的車夫", x: 2440, y: 1580, color: "#5a5a5a", face: "貓", kind: "neko", lines: ["喵。今晚的電車不開了，百鬼夜行要經過。", "要搭車的話，等隊伍走完再說吧。"] },
    ],
  };
})();
