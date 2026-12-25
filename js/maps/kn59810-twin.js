/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kn59810-twin.js": "20261226065302" });
// 地圖：#KN59810-3 孿神星（扭曲次元裡藏在漏洞底下的星球）
// 地貌（照設計圖）：深紅色的不規則陸地；斜斜橫過的綠色「癸化鹼湖」（水源，盲蛇住在裡面）；三個洞穴口（延綿鱷住在裡面）；
//   幾處白色的「固方陣」礦石（原生物種的食物和特別素材）。湖裡和洞穴裡還有特殊的固方陣、能打撈的遺留物。
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const S = 2.8;                                  // 設計圖（約 1000×760）放大的倍數
  const W = Math.round(1000 * S), H = Math.round(760 * S);
  const sc = (pts) => pts.map(([x, y]) => [Math.round(x * S), Math.round(y * S)]);
  // 陸地的外框
  const LAND = sc([[70, 170], [220, 70], [420, 100], [560, 40], [790, 80], [940, 210], [965, 420], [905, 610], [740, 710], [520, 725], [300, 700], [120, 610], [40, 440], [60, 300]]);
  // 癸化鹼湖：從上方中間斜到右下角（沿著中線，寬度有點起伏）
  const lakePts = (() => {
    const C = [[510, 45], [545, 150], [585, 250], [650, 360], [715, 470], [790, 570], [850, 655]], Wd = [46, 58, 52, 66, 56, 62, 48];
    const L = [], Rr = [];
    C.forEach(([x, y], i) => {
      const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n;
      L.push([x + nx * Wd[i], y + ny * Wd[i]]); Rr.push([x - nx * Wd[i], y - ny * Wd[i]]);
    });
    return sc(L.concat(Rr.reverse()));
  })();
  const CAVES = [
    { id: 1, x: 235, y: 540, r: 82, name: "大洞穴" },       // 左下（大）
    { id: 2, x: 835, y: 300, r: 54, name: "右側的洞穴" },   // 右中
    { id: 3, x: 905, y: 485, r: 40, name: "小洞穴" },        // 右下（小）
  ].map((c) => ({ id: c.id, x: Math.round(c.x * S), y: Math.round(c.y * S), r: Math.round(c.r * S * 0.55), name: c.name, to: "twincave" + c.id }));
  const ORES = [[190, 250], [420, 215], [380, 440], [600, 520], [790, 150], [720, 640]].map(([x, y], i) => ({ id: "ore" + i, x: Math.round(x * S), y: Math.round(y * S) }));
  // 打撈點（湖裡的特殊固方陣、水底的遺留物）
  const SALV = [[560, 190], [650, 380], [770, 545]].map(([x, y], i) => ({ id: "sw" + i, x: Math.round(x * S), y: Math.round(y * S), where: "water" }));

  // 多邊形 → 橫條 walk
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const STRIP = 24, PAD = 26;
  const walk = [];
  for (let y = 70; y < H - 70; y += STRIP) {
    const yy = y + STRIP / 2, xs = [];
    for (let i = 0, j = LAND.length - 1; i < LAND.length; j = i++) { const [xi, yi] = LAND[i], [xj, yj] = LAND[j]; if ((yi > yy) !== (yj > yy)) xs.push(xi + ((yy - yi) * (xj - xi)) / (yj - yi)); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > PAD * 3) walk.push({ x: Math.round(xs[k] + PAD), y, w: Math.round(xs[k + 1] - xs[k] - PAD * 2), h: STRIP });
  }
  const inLake = (x, y) => inPoly(lakePts, x, y);
  const inLand = (x, y) => inPoly(LAND, x, y);
  // 湖裡的位置（沿中線）
  const lakeAt = (t) => { const C = [[510, 45], [545, 150], [585, 250], [650, 360], [715, 470], [790, 570], [850, 655]]; const f = t * (C.length - 1), i = Math.min(C.length - 2, Math.floor(f)), u = f - i; return { x: Math.round((C[i][0] + (C[i + 1][0] - C[i][0]) * u) * S), y: Math.round((C[i][1] + (C[i + 1][1] - C[i][1]) * u) * S) }; };
  const L1 = lakeAt(0.3), L2 = lakeAt(0.55), L3 = lakeAt(0.82);

  R.MAPS["KN59810/twin"] = {
    indoor: true, battleRoom: "twin", kTwin: true,
    bgm: "sounds/bgm-kn-stg.mp3",
    w: W, h: H,
    walk, solids: [],
    land: LAND, lake: lakePts, caves: CAVES, ores: ORES, salvage: SALV,
    pickups: [
      { id: "tc1", item: "twinCrystal", x: Math.round(470 * S), y: Math.round(300 * S) }, { id: "tc2", item: "twinCrystal", x: Math.round(300 * S), y: Math.round(380 * S) },
      { id: "mScatter", item: "modScatter", x: lakeAt(0.45).x, y: lakeAt(0.45).y },          // 湖中央
      { id: "tc3", item: "twinCrystal", x: Math.round(660 * S), y: Math.round(610 * S) }, { id: "tc4", item: "twinCrystal", x: Math.round(870 * S), y: Math.round(200 * S) },
    ],
    exit: { x: Math.round(120 * S), y: Math.round(420 * S) },                         // 戰機停的地方（用信號標返回基地）
    arrive: { x: Math.round(120 * S) + 90, y: Math.round(420 * S) },
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
    enemyWander: 120, enemySpeed: 40,
    enemies: [
      { id: "w1", kind: "snake", x: L1.x, y: L1.y }, { id: "w2", kind: "snake2", x: L2.x, y: L2.y }, { id: "w3", kind: "snake", x: L3.x, y: L3.y },
      { id: "n1", kind: "snake", x: lakeAt(0.12).x, y: lakeAt(0.12).y }, { id: "n2", kind: "snake2", x: lakeAt(0.7).x, y: lakeAt(0.7).y },
    ],
    npcs: [],
    // 判斷用（世界檔案會用）
    _inLake: inLake, _inLand: inLand,
  };
})();
