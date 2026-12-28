/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/dr66666.js": "20261229032219" });
// 地圖：#DR66666 龍的巢穴（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   火山底下的大洞窟。南邊是洞口（祭壇＝把龍蛋放上去的地方）；中間有兩條熔岩河，各有一座石橋
//   北邊是古龍的寶山：一整片金幣（走在上面會發出聲音），古龍睡在正中間，龍蛋在古龍背後的巢裡
//   外圍的洞窟有幼龍、火蜥蜴
//   玩法在 js/worlds/dr66666.js；數值在 js/data/isekai.js 的 lair
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2800, H = 2400;
  const hoard = { x: 820, y: 220, w: 1160, h: 700 };
  const dragon = { x: 1400, y: 600, r: 70 };
  const nest = { x: 1400, y: 320 };
  const altar = { x: 1400, y: 2200 };
  // 使用者 12/26：不要額外的按鍵（原本的「潛行」拿掉）——金幣山裡有一條彎彎曲曲的石板小路，踩在石板上不會發出聲音
  //   石板從寶山南邊繞到龍蛋的巢（路線每次一樣；另外撒幾塊走不通的假路）
  const slabs = [];
  { const P = [[1080, 900], [1000, 820], [940, 730], [960, 630], [1040, 550], [1000, 460], [1060, 380], [1150, 330], [1240, 290], [1320, 300]];
    for (let k = 0; k < P.length - 1; k++) { const [ax, ay] = P[k], [bx, by] = P[k + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 60)); for (let t = 0; t < n; t++) slabs.push({ x: ax + ((bx - ax) * t) / n, y: ay + ((by - ay) * t) / n, r: 34 }); }
    for (const [x, y] of [[1760, 880], [1820, 800], [1900, 740], [1700, 520], [1640, 440], [1180, 700], [1260, 760]]) slabs.push({ x, y, r: 34 }); }
  // 熔岩河（擋路；石橋的地方空出來）
  const lava = [
    { x: 40, y: 1500, w: 1180, h: 110 }, { x: 1380, y: 1500, w: 1380, h: 110 },        // 南邊那條（橋在 1220～1380）
    { x: 40, y: 1060, w: 2060, h: 100 }, { x: 2260, y: 1060, w: 500, h: 100 },          // 北邊那條（橋在 2100～2260）
  ];
  const bridges = [{ x: 1220, y: 1490, w: 160, h: 130 }, { x: 2100, y: 1050, w: 160, h: 120 }];
  // 使用者 12/26：一路上沒什麼阻礙——兩條熔岩河中間用岩壁隔成之字形的通道，路上有會噴發的熔岩泉，橋頭和路上多了巡邏的魔物
  const walls = [{ x: 1460, y: 1160, w: 70, h: 250 }, { x: 1720, y: 1250, w: 70, h: 250 }, { x: 1960, y: 1160, w: 70, h: 240 },
    { x: 1100, y: 1700, w: 260, h: 60 }, { x: 1440, y: 1840, w: 260, h: 60 }, { x: 2060, y: 760, w: 60, h: 290 }];
  const geysers = [[1300, 1960], [1250, 1790], [1560, 1760], [1600, 1300], [1850, 1420], [2160, 1300], [2180, 960], [1980, 900], [2000, 1000]].map(([x, y], i) => ({ x, y, ph: i * 0.37 }));
  const rocks = [[300, 400], [520, 700], [2400, 380], [2550, 760], [400, 1300], [900, 1280], [2000, 1320], [2500, 1300], [300, 1900], [700, 2100], [2100, 1950], [2500, 2150], [1800, 1800]].map(([x, y]) => ({ x, y }));
  R.MAPS.DR66666 = {
    indoor: true, battleRoom: "isField",
    bgm: "sounds/bgm-isekai.mp3",               // 暫用（洞窟）
    w: W, h: H, hoard, dragon, nest, altar, lava, bridges, rocks, slabs, walls, geysers,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    solids: [...lava, ...walls, ...rocks.map((r) => ({ x: r.x - 26, y: r.y - 18, w: 52, h: 32 }))],
    arrive: { x: 1400, y: 2040 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    randomSpots: [{ x: 1600, y: 2240, label: "洞口旁的岩縫" }, { x: 200, y: 2200, label: "西南角的小洞" }],
    enemyWander: 130, enemySpeed: 62,
    enemies: [
      { id: "w1", kind: "wyrms", x: 500, y: 1900 },
      { id: "w2", kind: "salamanders", x: 2300, y: 1850 },
      { id: "w3", kind: "lairMix", x: 600, y: 1300 },
      { id: "w4", kind: "wyrms", x: 2400, y: 1300 },
      { id: "w5", kind: "salamanders", x: 450, y: 600 },
      { id: "w6", kind: "lairMix", x: 2450, y: 600 },
      { id: "w7", kind: "salamanders", x: 1300, y: 1680 },          // 南邊的橋頭
      { id: "w8", kind: "wyrms", x: 1620, y: 1330 },                // 之字形通道裡
      { id: "w9", kind: "lairMix", x: 2180, y: 1240 },              // 北邊的橋頭
      { id: "w10", kind: "wyrms", x: 2050, y: 980 },                // 往寶山的路上
    ],
    // 正規化：龍蛋放上洞口的祭壇，或打倒古龍
    normalizeProgress: (trip) => { const q = trip?.qdata?.dr; return q?.egg === "done" || q?.dragon === "down" ? 1 : q?.egg === "carry" ? 0.6 : 0; },
    normalized: (trip) => trip?.qdata?.dr?.egg === "done" || trip?.qdata?.dr?.dragon === "down",
    normalizeText: (trip) => { const q = trip?.qdata?.dr; return q?.dragon === "down" ? "古龍倒下了" : q?.egg === "done" ? "龍蛋放上了祭壇" : q?.egg === "carry" ? "抱著龍蛋——放到洞口的祭壇上" : "把古龍背後的龍蛋帶到洞口的祭壇，或打倒古龍"; },
    npcs: [
      window.RPG.Data.merge("npc.dr66666.ranger", { id: "ranger", x: 1240, y: 2200, color: "#4a7a3a", job: "thief" }),
    ],
  };
})();
