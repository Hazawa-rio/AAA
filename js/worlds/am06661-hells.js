/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/am06661-hells.js": "20261226003724" });
// #AM06661 六位適格者的量身訂製地獄（使用者 11/26：適格者可以只做場景）
//   這六位一進來就出生在自己的地獄（場景 "hell_<角色 id>"）；目前只有場景，玩法之後做。
//   暫時的出口：地獄裡有一道「裂縫」，走進去就掉進共同地獄（隨機出生點）。
//   R.MAPS["AM06661/hell_<id>"]＝地圖；R.AmHells.floor／objects(id, ctx, M, now, x0, y0, text)＝畫面
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const Hs = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const W = 1800, H = 1300;
  const base = (o) => Object.assign({
    indoor: true, amHate: true, amHell: true, battleRoom: "spinner", bgm: null, w: W, h: H,
    walk: [{ x: 100, y: 100, w: W - 200, h: H - 200 }], miniWalk: [], solids: [], roundSolids: [],
    portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [], pickups: [], npcs: [], enemies: [], enemyWander: 80, enemySpeed: 40, spawns: [],
  }, o);
  const HELLS = {
    ilshu: base({ name: "鏡廳", sub: "被拉長的空劇院，滿牆的鏡子，幾十隻心魔", arrive: { x: 900, y: 1080 }, crack: { x: 900, y: 170 },
      intro: "你醒在一間空劇院的最後一排。走道被拉得好長好長，兩邊的牆上全是鏡子——每一面鏡子裡的你，都慢了半拍才轉頭。座位上坐滿了心魔。牠們沒有看舞台，牠們在看你。" }),
    guan: base({ name: "沒有答案的卦", sub: "空白的卦籤，沒有星星的天", arrive: { x: 900, y: 1050 }, crack: { x: 900, y: 260 },
      intro: "天上一顆星星都沒有。腳下是一座卦壇，八個方位都刻著卦——每一卦都是空白的。地上散滿了籤，你撿起一支：空白。再一支：空白。" }),
    hoffman: base({ name: "卡住的齒輪", sub: "出生在兩個齒輪咬合的縫裡", arrive: { x: 900, y: 650 }, crack: { x: 1560, y: 200 },
      intro: "你醒在兩個巨大的齒輪咬合的縫裡。齒輪每轉一格，縫就窄一點——你的懷錶在響，可是指針卡住了。蒸氣從四面八方噴出來，聞起來像你的工作室。" }),
    // 使用者 11/28：紡紗機沒辦法真的撼動更強的咕哩咕妞，只能「模擬」她，並把意識轉移到六本木菜奈身上——菜奈在街上躲避真正的自己
    youyan: base({ name: "六本木菜奈的房間", sub: "普通的房間，門外是下雨的街；街上走著「真正的自己」", arrive: { x: 900, y: 360 }, crack: { x: 1620, y: 1140 },
      walk: [{ x: 100, y: 100, w: 1600, h: 460 }, { x: 820, y: 540, w: 160, h: 100 }, { x: 100, y: 620, w: 1600, h: 580 }],
      // 街上可以躲的地方（站進去就不會被看見）：巷口、自動販賣機後面、雨棚底下
      hides: [{ x: 160, y: 660, w: 120, h: 110, n: "巷口" }, { x: 620, y: 1070, w: 110, h: 110, n: "販賣機後面" }, { x: 1180, y: 660, w: 140, h: 100, n: "雨棚底下" }, { x: 1460, y: 1060, w: 120, h: 110, n: "垃圾箱旁邊" }],
      // 「真正的自己」（紡紗機模擬出來的悠魘）在街上巡的路線
      simPath: [{ x: 300, y: 900 }, { x: 900, y: 760 }, { x: 1500, y: 900 }, { x: 1300, y: 1120 }, { x: 600, y: 1120 }],
      intro: "一間普通的房間。床、書桌、窗外在下雨。牆上貼著一張「六本木菜奈」的名牌——那是你的名字。你是六本木菜奈。你什麼魔法都不懂，也不知道自己為什麼害怕。窗外的街上，有一個和你長得一模一樣、卻穿著華麗衣服的女孩在走來走去。她在找你。" }),
    phantom: base({ name: "斷腿", sub: "碎玻璃地板的挑高倉庫", arrive: { x: 900, y: 1080 }, crack: { x: 300, y: 200 },
      intro: "挑高的倉庫，地板鋪滿了碎玻璃。你想站起來——腿不聽使喚。頭頂的橫樑上掛滿了寶物，一閃一閃，全都搆不到。你只剩下勾爪。" }),
    miyahime: base({ name: "被揭穿的人", sub: "靈堂，家人的遺照", arrive: { x: 900, y: 1100 }, crack: { x: 1620, y: 1060 },
      intro: "白色的菊花、黑白的布幔、一排遺照。供桌上的香還在燒。所有的照片都轉過來看著你——有人輕輕地叫了一聲：「彌華真。」" }),
  };
  for (const [id, m] of Object.entries(HELLS)) { m.hellOf = id; R.MAPS["AM06661/hell_" + id] = m; }

  let g, now, X0, Y0, text;
  const vis = (x, y, m = 200) => x > X0 - m && x < X0 + 1280 + m && y > Y0 - m && y < Y0 + 720 + m;
  const rect = (x, y, w, h, f, s, lw = 2) => { if (f) { g.fillStyle = f; g.fillRect(x, y, w, h); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
  const circ = (x, y, r, f, s, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const ell = (x, y, rx, ry, f) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = f; g.fill(); };
  function gear(x, y, r, teeth, rot, fill, line) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 3;
    g.beginPath(); for (let i = 0; i < teeth * 2; i++) { const a0 = (i / (teeth * 2)) * Math.PI * 2, a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r + r * 0.12; g.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); g.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); } g.closePath(); g.fill(); g.stroke();
    circ(0, 0, r * 0.7, null, line, 3); circ(0, 0, r * 0.18, line);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); g.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); g.stroke(); }
    g.restore();
  }
  // 暫時的出口：地上的一道裂縫，裡面透出紡紗機的紅光
  function crack(M) {
    const c = M.crack, p = 0.5 + 0.5 * Math.sin(now / 300);
    const gr = g.createRadialGradient(c.x, c.y, 4, c.x, c.y, 90); gr.addColorStop(0, `rgba(255,40,60,${0.4 + 0.2 * p})`); gr.addColorStop(1, "rgba(255,40,60,0)"); g.fillStyle = gr; g.fillRect(c.x - 90, c.y - 90, 180, 180);
    g.strokeStyle = "#1a0004"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(c.x - 50, c.y - 10); g.lineTo(c.x - 18, c.y + 6); g.lineTo(c.x + 8, c.y - 8); g.lineTo(c.x + 50, c.y + 10); g.stroke();
    g.strokeStyle = `rgba(255,60,80,${0.7 + 0.3 * p})`; g.lineWidth = 3; g.stroke();
    text("裂縫（暫時的出口：通往共同地獄）", c.x, c.y + 40, "rgba(255,150,160,.8)", 12, 900);
  }

  // ========== 伊爾舒・鏡廳 ==========
  function ilshu(M) {
    rect(X0, Y0, 1280, 720, "#120c18");
    rect(100, 100, W - 200, H - 200, "#2a1a24");
    // 走道的紅地毯（被拉長）
    rect(840, 100, 120, H - 200, "#5a1420"); for (let y = 100; y < H - 100; y += 60) rect(840, y, 120, 2, "rgba(0,0,0,.3)");
    // 舞台（最上面，空的、紅色的幕）
    rect(300, 100, 1200, 120, "#1a1016", "#4a3a2a", 4);
    for (let i = 0; i < 24; i++) { const x = 300 + i * 50; rect(x, 100, 50, 60, i % 2 ? "#6a1020" : "#7a1428"); }
    // 兩側的鏡子（一面一面，裡面有慢半拍的人影）
    for (const side of [0, 1]) for (let i = 0; i < 8; i++) {
      const x = side ? W - 180 : 110, y = 260 + i * 110; if (!vis(x, y)) continue;
      rect(x, y, 70, 96, "#8a7a5a", "#3a2a1a", 3); rect(x + 6, y + 6, 58, 84, "#9ab0c8");
      g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.moveTo(x + 10, y + 10); g.lineTo(x + 30, y + 10); g.lineTo(x + 10, y + 40); g.closePath(); g.fill();
      const lag = Math.sin(now / 900 - 0.6 + i) * 6; rect(x + 22 + lag, y + 34, 26, 26, "rgba(58,45,112,.7)");      // 慢半拍的伊爾舒
    }
    // 座位：一排排，坐滿了心魔
    for (let r = 0; r < 9; r++) for (let c = 0; c < 14; c++) {
      const x = 260 + c * 92 + (c >= 7 ? 140 : 0) - 70, y = 300 + r * 92; if (!vis(x, y) || (x > 820 && x < 980)) continue;
      rect(x - 30, y + 6, 60, 26, "#4a1a24", "#2a0a10", 2);
      if (Hs(r * 14 + c, 3) < 0.7) {               // 心魔（紫黑色的霧＋一雙眼睛，轉頭看你）
        g.fillStyle = "rgba(40,24,60,.85)"; g.beginPath(); g.arc(x, y - 6, 18, Math.PI, 0); g.lineTo(x + 18, y + 10); g.lineTo(x - 18, y + 10); g.closePath(); g.fill();
        const look = Math.sin(now / 1200 + r + c) * 3;
        g.fillStyle = "#e0c0ff"; g.fillRect(x - 8 + look, y - 10, 4, 6); g.fillRect(x + 4 + look, y - 10, 4, 6);
      }
    }
  }
  // ========== 觀知命・沒有答案的卦 ==========
  function guan(M) {
    rect(X0, Y0, 1280, 720, "#06070c");                // 沒有星星的天
    rect(100, 100, W - 200, H - 200, "#0e1018");
    // 卦壇：八角形、八卦都是空白的
    const cx = 900, cy = 600, R0 = 360;
    g.fillStyle = "#2a2622"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; g.lineTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); } g.closePath(); g.fill(); g.strokeStyle = "#6a5a3a"; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, x = cx + Math.cos(a) * R0 * 0.72, y = cy + Math.sin(a) * R0 * 0.72;
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
      for (let k = 0; k < 3; k++) rect(-44, -18 + k * 14, 88, 7, "rgba(200,190,170,.12)", "rgba(200,190,170,.35)", 1.5);     // 卦爻：只有框，沒有爻
      g.restore();
    }
    // 中央的太極：沒有黑白，只有灰
    circ(cx, cy, 110, "#4a4a4a", "#6a6a6a", 4); circ(cx, cy - 55, 55, "#5a5a5a"); circ(cx, cy + 55, 55, "#3a3a3a");
    text("？", cx, cy + 10, "rgba(220,220,220,.5)", 48, 900);
    // 滿地空白的籤
    for (let i = 0; i < 160; i++) {
      const x = 140 + Hs(i, 5) * (W - 280), y = 140 + Hs(i, 6) * (H - 280); if (!vis(x, y) || Math.hypot(x - cx, y - cy) < R0 * 0.6) continue;
      g.save(); g.translate(x, y); g.rotate(Hs(i, 7) * Math.PI); rect(-30, -4, 60, 8, "#c8a878", "#6a4a2a", 1); rect(18, -4, 12, 8, "#a8282e"); g.restore();
    }
    // 籤筒（倒在地上）、掛著的空白符紙
    if (vis(1380, 980)) { g.save(); g.translate(1380, 980); g.rotate(-1.2); rect(-30, -60, 60, 110, "#6a4a2a", "#2a1a0a", 3); g.restore(); }
    for (let i = 0; i < 12; i++) { const x = 160 + i * 135, y = 130 + Math.sin(now / 900 + i) * 4; if (!vis(x, y)) continue; g.strokeStyle = "#5a5a5a"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 100); g.lineTo(x, y); g.stroke(); rect(x - 12, y, 24, 50, "#f0e6c8", "#a89878", 1); }
  }
  // ========== 霍夫曼・卡住的齒輪 ==========
  function hoffman(M) {
    rect(X0, Y0, 1280, 720, "#1a140e");
    rect(100, 100, W - 200, H - 200, "#2a2018");
    for (let y = 100; y < H - 100; y += 40) for (let x = 100; x < W - 100; x += 40) if (vis(x, y)) { rect(x, y, 40, 40, null, "rgba(0,0,0,.25)", 1); circ(x + 4, y + 4, 2, "rgba(200,160,90,.4)"); }
    // 背景的齒輪群（慢慢轉）
    for (const [x, y, r, d] of [[300, 300, 140, 1], [1500, 320, 160, -1], [260, 1020, 120, -1], [1520, 1000, 150, 1], [900, 180, 90, 1]]) if (vis(x, y, r + 60)) gear(x, y, r, 16, d * now / 4000, "#4a3a28", "#2a1e12");
    // 兩個巨大的齒輪咬在一起（你被卡在縫裡）：每過一會兒就「喀」地轉一格
    const tick = Math.floor(now / 1600), k = Math.min(1, (now % 1600) / 200), step = (tick + k) * (Math.PI / 14);
    gear(560, 650, 300, 14, step, "#8a6a3a", "#3a2a12");
    gear(1240, 650, 300, 14, -step + Math.PI / 14, "#9a7a48", "#3a2a12");
    // 縫裡的危險：齒尖靠近時閃紅
    const near = Math.sin(now / 1600 * Math.PI * 2) > 0.6;
    g.strokeStyle = near ? "rgba(255,60,40,.6)" : "rgba(255,200,120,.2)"; g.lineWidth = 3; g.setLineDash([8, 8]); g.strokeRect(860, 380, 80, 540); g.setLineDash([]);
    // 管線、蒸氣
    for (const [x0, y0, x1, y1] of [[100, 520, 420, 520], [1380, 820, 1700, 820], [900, 100, 900, 330]]) { g.strokeStyle = "#5a4a3a"; g.lineWidth = 18; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = "#8a7050"; g.lineWidth = 4; g.stroke(); }
    for (let i = 0; i < 4; i++) { const t = ((now / 1400 + i * 0.25) % 1), x = 420 + t * 40, y = 520 - t * 80; g.fillStyle = `rgba(230,230,235,${0.5 * (1 - t)})`; circ(x, y, 14 + t * 30, `rgba(230,230,235,${0.45 * (1 - t)})`); }
    // 卡住的懷錶（指針停住、一直抖）
    if (vis(1560, 200)) { circ(1560, 330, 40, "#d8b070", "#5a4010", 3); const j = Math.sin(now / 40) * 0.05; g.strokeStyle = "#2a1a0a"; g.lineWidth = 3; g.beginPath(); g.moveTo(1560, 330); g.lineTo(1560 + Math.sin(2.1 + j) * 30, 330 - Math.cos(2.1 + j) * 30); g.stroke(); }
  }
  // ========== 悠魘・六本木菜奈的房間 ==========
  function youyan(M) {
    rect(X0, Y0, 1280, 720, "#0c0e14");
    // ---- 房間（上半）：木地板、床、書桌、地毯、名牌、照不出人的鏡子 ----
    rect(100, 100, W - 200, 460, "#6a5444");
    g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = 1.5; for (let y = 100; y < 560; y += 30) { g.beginPath(); g.moveTo(100, y); g.lineTo(W - 100, y); g.stroke(); }
    ell(900, 380, 260, 110, "#c8a0b0");
    rect(160, 140, 340, 200, "#e8d8e0", "#8a6a7a", 3); rect(160, 140, 340, 56, "#f4e8f0"); rect(180, 156, 110, 32, "#fff");     // 床
    rect(1260, 140, 340, 110, "#8a6a4a", "#3a2a1a", 3); rect(1320, 120, 130, 84, "#2a2a30", "#111", 2); rect(1330, 130, 110, 62, `rgba(120,160,220,${0.4 + 0.1 * Math.sin(now / 500)})`);   // 書桌、螢幕
    for (const [x, y, k] of [[700, 480, 0], [1100, 500, 1], [520, 420, 2]]) { g.save(); g.translate(x, y); g.rotate(k); g.fillStyle = "#ff8ac8"; g.beginPath(); for (let q = 0; q < 10; q++) { const a = (q / 10) * Math.PI * 2, rr = q % 2 ? 7 : 16; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore(); }    // 她不認得的星星髮夾
    rect(820, 112, 160, 40, "#fffaf0", "#3a3440", 2); text("六本木 菜奈", 900, 137, "#3a3440", 14, 900);
    rect(1630, 300, 60, 200, "#8a7a6a", "#3a2a1a", 3); rect(1637, 307, 46, 186, "#9aa8b8");
    // 牆（房間和街之間）＋門
    rect(100, 560, W - 200, 60, "#3a3440"); rect(820, 560, 160, 60, "#5a4a3a"); text("門", 900, 594, "#c8b8a8", 12, 900);
    // ---- 街（下半）：下雨的六本木，霓虹、柏油、水窪 ----
    rect(100, 620, W - 200, 580, "#1a1c24");
    for (let i = 0; i < 9; i++) { const x = 120 + i * 180, top = 620; rect(x, top, 150, 30, `hsl(${(i * 47) % 360},70%,${18 + (i % 3) * 4}%)`); text(["BAR", "カラオケ", "24h", "CLUB", "薬", "HOTEL", "ラーメン", "居酒屋", "BAR"][i], x + 75, top + 18, `hsla(${(i * 47) % 360},90%,70%,${0.6 + 0.3 * Math.sin(now / 300 + i)})`, 12, 900); }
    g.strokeStyle = "rgba(220,200,90,.35)"; g.lineWidth = 4; g.setLineDash([40, 40]); g.beginPath(); g.moveTo(100, 960); g.lineTo(W - 100, 960); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 14; i++) { const x = 150 + Hs(i, 31) * 1500, y = 700 + Hs(i, 32) * 460; ell(x, y, 40 + Hs(i, 33) * 40, 12, "rgba(120,140,200,.18)"); }
    for (const h of M.hides) { rect(h.x, h.y, h.w, h.h, "rgba(0,0,0,.45)", "rgba(160,170,200,.25)", 2); text(h.n, h.x + h.w / 2, h.y - 8, "rgba(180,190,220,.6)", 11, 700); }
    rect(640, 1090, 60, 80, "#c83a3a", "#3a1010", 2); rect(648, 1100, 44, 30, `rgba(200,230,255,${0.6 + 0.2 * Math.sin(now / 200)})`);     // 自動販賣機
    g.strokeStyle = "rgba(160,190,230,.35)"; g.lineWidth = 1.5; for (let i = 0; i < 140; i++) { const x = 100 + Hs(i, 11) * (W - 200), y = 620 + ((Hs(i, 12) * 580 + now / 3) % 580); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 14); g.stroke(); }
    // 「真正的自己」（紡紗機模擬出來的悠魘）：華麗的衣服、粉紅的方塊、手上的魔杖；前面一片視線
    const sim = R.AmHells.sim;
    if (sim) {
      const a = sim.ang, cone = 0.55, L = 280;
      g.fillStyle = sim.alert ? "rgba(255,80,140,.22)" : "rgba(255,170,210,.12)"; g.beginPath(); g.moveTo(sim.x, sim.y); g.arc(sim.x, sim.y, L, a - cone, a + cone); g.closePath(); g.fill();
      g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(sim.x, sim.y + 24, 20, 6, 0, 0, Math.PI * 2); g.fill();
      for (const sx of [-1, 1]) { g.fillStyle = "#ff8ac8"; g.beginPath(); g.moveTo(sim.x + sx * 18, sim.y - 6); g.lineTo(sim.x + sx * 36, sim.y - 22); g.lineTo(sim.x + sx * 30, sim.y + 4); g.closePath(); g.fill(); }     // 蝴蝶結
      g.fillStyle = "#fff0f8"; g.strokeStyle = "#e0479e"; g.lineWidth = 3.5; g.beginPath(); g.roundRect(sim.x - 18, sim.y - 18, 36, 36, 7); g.fill(); g.stroke();
      text("悠", sim.x, sim.y + 1, "#e0479e", 16, 900);
      g.strokeStyle = "#ffd84a"; g.lineWidth = 3; g.beginPath(); g.moveTo(sim.x + 20, sim.y + 6); g.lineTo(sim.x + 34, sim.y - 18); g.stroke(); circ(sim.x + 35, sim.y - 21, 5, "#ff8ac8");
      text(sim.alert ? "「找到妳了。」" : "（真正的自己）", sim.x, sim.y - 34, sim.alert ? "#ff6aa8" : "rgba(255,190,220,.7)", 12, 900);
    }
  }
  // ========== 魅影・斷腿 ==========
  function phantom(M) {
    rect(X0, Y0, 1280, 720, "#0e0e12");
    rect(100, 100, W - 200, H - 200, "#1e1e24");
    // 碎玻璃地板（一閃一閃）
    for (let i = 0; i < 420; i++) {
      const x = 110 + Hs(i, 21) * (W - 220), y = 110 + Hs(i, 22) * (H - 220); if (!vis(x, y)) continue;
      const tw = Math.max(0, Math.sin(now / 400 + i * 1.7)); g.fillStyle = `rgba(200,220,240,${0.15 + 0.5 * tw * tw})`;
      g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 5, y + 3); g.lineTo(x - 4, y + 5); g.closePath(); g.fill();
    }
    // 挑高的橫樑（俯視：一條條粗橫樑）＋掛在上面的寶物（搆不到）
    for (let i = 0; i < 4; i++) {
      const y = 220 + i * 240; rect(100, y, W - 200, 26, "#3a3a44", "#16161c", 2);
      for (let k = 0; k < 7; k++) { const x = 220 + k * 220 + (i % 2) * 110, sw = Math.sin(now / 700 + k + i) * 6; g.strokeStyle = "#5a5a62"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x + sw, y + 70); g.stroke();
        const col = ["#ffd84a", "#c8a8ff", "#7ad8ff", "#ff8a8a"][(k + i) % 4]; g.fillStyle = col; g.beginPath(); g.moveTo(x + sw, y + 70); g.lineTo(x + sw + 10, y + 82); g.lineTo(x + sw, y + 94); g.lineTo(x + sw - 10, y + 82); g.closePath(); g.fill();
        const gr = g.createRadialGradient(x + sw, y + 82, 2, x + sw, y + 82, 30); gr.addColorStop(0, "rgba(255,255,220,.35)"); gr.addColorStop(1, "rgba(255,255,220,0)"); g.fillStyle = gr; g.fillRect(x + sw - 30, y + 52, 60, 60); }
    }
    // 最高的橫樑上：罐頭
    rect(1480, 140, 18, 24, "#a8a8b0", "#4a4a52", 2); text("最高的橫樑", 1490, 128, "rgba(200,200,210,.6)", 11, 700);
    // 勾爪的鉤痕（地上拖過的痕跡）
    g.strokeStyle = "rgba(140,140,150,.35)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(900, 1080); g.lineTo(900 + Math.cos(-0.5 - i * 0.4) * 300, 1080 + Math.sin(-0.5 - i * 0.4) * 300); g.stroke(); }
  }
  // ========== 彌華姬・被揭穿的人（靈堂）==========
  function miyahime(M) {
    rect(X0, Y0, 1280, 720, "#0c0c0e");
    rect(100, 100, W - 200, H - 200, "#d8d4cc");
    // 黑白的布幔
    for (let i = 0; i < 18; i++) { const x = 100 + i * 89; rect(x, 100, 89, 140, i % 2 ? "#1a1a1c" : "#f0ece4"); }
    for (const x of [100, W - 160]) for (let y = 240; y < H - 100; y += 80) rect(x, y, 60, 80, (y / 80) % 2 ? "#1a1a1c" : "#f0ece4");
    // 供桌、遺照（家人：一排黑框的方塊）、白菊、香爐
    rect(420, 300, 960, 120, "#3a2a1e", "#1a0e06", 4);
    const fam = ["父", "母", "兄", "姊", "妹"];
    fam.forEach((c, i) => { const x = 520 + i * 190, y = 250; rect(x - 50, y - 60, 100, 120, "#111", "#000", 3); rect(x - 40, y - 50, 80, 100, "#e8e4dc"); rect(x - 26, y - 30, 52, 52, "#fffaf0", "#3a3a3a", 3); text(c, x, y + 2, "#3a3a3a", 22, 900); g.fillStyle = "#111"; g.beginPath(); g.moveTo(x - 50, y - 60); g.lineTo(x - 20, y - 60); g.lineTo(x - 50, y - 30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 50, y - 60); g.lineTo(x + 20, y - 60); g.lineTo(x + 50, y - 30); g.closePath(); g.fill(); });
    for (let i = 0; i < 14; i++) { const x = 440 + i * 68, y = 430; circ(x, y, 14, "#fffaf0", "#c8c8c0", 1.5); circ(x, y, 5, "#e8d870"); }
    rect(860, 330, 80, 50, "#6a5a4a", "#2a1a0a", 2); for (let k = 0; k < 3; k++) { const x = 880 + k * 20, h = 40 + Math.sin(now / 600 + k) * 4; g.strokeStyle = "#a83a2a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 330 - h); g.stroke(); g.strokeStyle = `rgba(200,200,200,${0.35})`; g.beginPath(); g.moveTo(x, 330 - h); g.quadraticCurveTo(x + 10, 300 - h, x - 4, 270 - h); g.stroke(); }
    // 供桌正中央：罐頭
    rect(888, 380, 24, 30, "#a8a8b0", "#4a4a52", 2);
    // 一排排空著的弔唁的座位（坐墊）
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const x = 420 + c * 136, y = 560 + r * 100; if (vis(x, y)) rect(x - 30, y - 16, 60, 32, "#4a4a52", "#2a2a30", 2); }
    // 弔唁的人：方塊，背對著你（轉身不理）
    for (let i = 0; i < 9; i++) { const x = 420 + ((i * 3) % 8) * 136, y = 560 + (i % 5) * 100 - 6; rect(x - 18, y - 22, 36, 36, "#2a2a2e", "#4a4a52", 2); rect(x - 10, y - 18, 20, 6, "#111"); }
  }
  const DRAW = { ilshu, guan, hoffman, youyan, phantom, miyahime };
  // 地獄裡的視野：比共同地獄大一點，但還是看不清楚
  function dark(M, me) {
    const gr = g.createRadialGradient(me.x, me.y, 160, me.x, me.y, 480);
    gr.addColorStop(0, "rgba(2,2,4,0)"); gr.addColorStop(1, "rgba(2,2,4,.9)");
    g.fillStyle = gr; g.fillRect(me.x - 1280, me.y - 720, 2560, 1440);
  }
  R.AmHells = {
    LIST: HELLS,
    floor(id, ctx, M, t, x0, y0, txt) { g = ctx; now = t; X0 = x0; Y0 = y0; text = txt; DRAW[id]?.(M); },
    objects(id, ctx, M, t, txt) { g = ctx; now = t; text = txt; crack(M); },
    dark(id, ctx, M, t, me) { g = ctx; now = t; dark(M, me); },
  };
})();
