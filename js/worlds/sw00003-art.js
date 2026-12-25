/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sw00003-art.js": "20261225174704" });
// #SW00003 索德綜合學院：場景的細節（使用者 11/26：細化學院的場景細節）
//   js/worlds/sw00003.js 的 drawFloor 交給這裡畫：地面、建築、裝飾。只畫鏡頭附近（vis），碰撞和區域都不變。
//   風格：崙山＝竹林深山、石台、灰瓦木屋；紅蓮流＝櫻花林、室內木造（木地板、榻榻米、紙拉門）；埃里托德＝皇家城堡（石磚、紅毯、塔樓）；
//         中央競技場＝羅馬式（拱門、階梯座位、沙地）；學院都市＝石板路、三校的旗子、街燈、商店街的遮雨棚
(function () {
  const R = (window.RPG = window.RPG || {});
  const H = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };   // 固定的亂數
  let g, now, X0, Y0, text;
  const vis = (x, y, m = 140) => x > X0 - m && x < X0 + 1280 + m && y > Y0 - m && y < Y0 + 720 + m;
  const visR = (r, m = 40) => r.x + r.w > X0 - m && r.x < X0 + 1280 + m && r.y + r.h > Y0 - m && r.y < Y0 + 720 + m;
  const rect = (x, y, w, h, fill, stroke, lw = 2) => { if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
  const circ = (x, y, r, fill, stroke, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const ell = (x, y, rx, ry, fill, stroke, lw = 2) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const zoneOf = (M, name) => (M.zones || []).find((z) => z.name.includes(name));
  function clipRect(r, fn) { g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); fn(); g.restore(); }

  // ---------- 共用的小物件 ----------
  function planks(r, col, line, step = 26, vertical = false) {         // 木地板
    rect(r.x, r.y, r.w, r.h, col);
    clipRect(r, () => {
      g.strokeStyle = line; g.lineWidth = 1.5;
      if (!vertical) for (let y = r.y; y < r.y + r.h; y += step) { if (y < Y0 - 30 || y > Y0 + 760) continue; g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); for (let x = r.x + ((y / step) % 2) * 70; x < r.x + r.w; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + step); g.stroke(); } }
      else for (let x = r.x; x < r.x + r.w; x += step) { g.beginPath(); g.moveTo(x, r.y); g.lineTo(x, r.y + r.h); g.stroke(); }
    });
  }
  function tatami(r) {                                                    // 榻榻米（2:1 的格子、深色包邊）
    rect(r.x, r.y, r.w, r.h, "#d8cc94");
    clipRect(r, () => {
      const W = 120, Hh = 60;
      for (let y = r.y + 10, j = 0; y < r.y + r.h; y += Hh, j++) for (let x = r.x + 10 + (j % 2) * 60; x < r.x + r.w; x += W) {
        g.fillStyle = (j + Math.floor(x / W)) % 2 ? "#d6ca8c" : "#dccf98"; g.fillRect(x, y, W - 4, Hh - 4);
        g.strokeStyle = "#5a6a3a"; g.lineWidth = 3; g.strokeRect(x, y, W - 4, Hh - 4);
      }
    });
  }
  function shoji(r, col = "#7a4a2a") {                                   // 紙拉門的牆（外框＋格子）
    g.strokeStyle = col; g.lineWidth = 8; g.strokeRect(r.x, r.y, r.w, r.h);
    g.lineWidth = 1.5; g.strokeStyle = "rgba(122,74,42,.6)";
    for (let x = r.x + 30; x < r.x + r.w; x += 30) { g.beginPath(); g.moveTo(x, r.y - 4); g.lineTo(x, r.y + 4); g.moveTo(x, r.y + r.h - 4); g.lineTo(x, r.y + r.h + 4); g.stroke(); }
    for (const [x, y] of [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]]) rect(x - 7, y - 7, 14, 14, "#5a3218");
  }
  function lantern(x, y) {                                                // 石燈籠
    ell(x, y + 16, 16, 7, "rgba(0,0,0,.15)");
    rect(x - 5, y - 6, 10, 22, "#9a968a", "#6a665a", 1.5); rect(x - 12, y - 18, 24, 14, "#b0aca0", "#6a665a", 1.5);
    g.fillStyle = `rgba(255,200,110,${0.55 + 0.25 * Math.sin(now / 400 + x)})`; g.fillRect(x - 6, y - 15, 12, 8);
    g.fillStyle = "#8a867a"; g.beginPath(); g.moveTo(x - 18, y - 18); g.lineTo(x, y - 30); g.lineTo(x + 18, y - 18); g.closePath(); g.fill();
  }
  function torii(x, y, w = 160) {                                         // 鳥居
    rect(x - w / 2 + 14, y - 70, 12, 90, "#c8281e"); rect(x + w / 2 - 26, y - 70, 12, 90, "#c8281e");
    rect(x - w / 2, y - 82, w, 12, "#2a1a14"); rect(x - w / 2 + 10, y - 62, w - 20, 8, "#c8281e");
    rect(x - 4, y - 70, 8, 10, "#c8281e");
  }
  function paifang(x, y, w = 200, name = "") {                           // 牌坊（崙山的山門）
    rect(x - w / 2 + 8, y - 80, 14, 96, "#6a4a2a"); rect(x + w / 2 - 22, y - 80, 14, 96, "#6a4a2a");
    g.fillStyle = "#5a5a62"; g.beginPath(); g.moveTo(x - w / 2 - 20, y - 78); g.lineTo(x + w / 2 + 20, y - 78); g.lineTo(x + w / 2, y - 100); g.lineTo(x - w / 2, y - 100); g.closePath(); g.fill();
    rect(x - 40, y - 74, 80, 22, "#2a2a2e"); if (name) text(name, x, y - 63, "#e8c84a", 13, 900);
  }
  function roofEdge(r, col, depth = 22) {                                 // 屋簷（往外伸出一圈的瓦）
    g.fillStyle = col;
    g.fillRect(r.x - depth, r.y - depth, r.w + depth * 2, depth); g.fillRect(r.x - depth, r.y + r.h, r.w + depth * 2, depth);
    g.fillRect(r.x - depth, r.y, depth, r.h); g.fillRect(r.x + r.w, r.y, depth, r.h);
    g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 2;
    for (let x = r.x - depth + 10; x < r.x + r.w + depth; x += 14) { if (x < X0 - 30 || x > X0 + 1310) continue; g.beginPath(); g.moveTo(x, r.y - depth); g.lineTo(x, r.y); g.moveTo(x, r.y + r.h); g.lineTo(x, r.y + r.h + depth); g.stroke(); }
  }
  function cherry(x, y, r, seed = 0) {                                    // 櫻花樹（幾團粉紅＋樹幹）
    ell(x + 8, y + r * 0.9, r * 1.1, r * 0.35, "rgba(80,40,40,.12)");
    rect(x - 6, y - 4, 12, r * 0.9, "#6a4a3a");
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + seed, d = r * 0.55; circ(x + Math.cos(a) * d, y - r * 0.45 + Math.sin(a) * d * 0.7, r * 0.62, i % 2 ? "rgba(246,170,196,.92)" : "rgba(240,150,180,.92)"); }
    circ(x, y - r * 0.5, r * 0.7, "rgba(252,196,214,.95)");
  }
  function bamboo(x, y, h, i) {                                           // 竹子（節＋斜斜的葉子）
    const sway = Math.sin(now / 900 + i) * 3;
    g.fillStyle = i % 3 ? "#5a8a44" : "#4a7a3a"; g.fillRect(x, y - h, 7, h);
    g.fillStyle = "#2e5a26"; for (let k = 1; k < 4; k++) g.fillRect(x - 1, y - (h * k) / 4, 9, 3);
    g.strokeStyle = "#3a6a2e"; g.lineWidth = 3; g.lineCap = "round";
    for (let k = 0; k < 3; k++) { const yy = y - h + 6 + k * 10, d = k % 2 ? 1 : -1; g.beginPath(); g.moveTo(x + 3, yy); g.lineTo(x + 3 + d * 20 + sway, yy - 8); g.stroke(); }
  }
  function flag(x, y, col, emblem) {                                      // 旗子（三校的校旗）
    rect(x - 2, y - 70, 4, 74, "#4a3a2a");
    const w = Math.sin(now / 300 + x) * 4;
    g.fillStyle = col; g.beginPath(); g.moveTo(x + 2, y - 68); g.quadraticCurveTo(x + 22, y - 64 + w, x + 40, y - 68); g.lineTo(x + 40, y - 38); g.quadraticCurveTo(x + 22, y - 34 + w, x + 2, y - 38); g.closePath(); g.fill();
    if (emblem) text(emblem, x + 21, y - 52, "#fff", 12, 900);
  }
  function lamp(x, y) { rect(x - 3, y - 50, 6, 54, "#3a3a3a"); circ(x, y - 54, 9, `rgba(255,220,140,${0.7 + 0.2 * Math.sin(now / 500 + x)})`, "#3a3a3a", 2); }
  function pavers(r, a, b, step = 48) {                                   // 石板路
    rect(r.x, r.y, r.w, r.h, a);
    clipRect(r, () => {
      g.strokeStyle = b; g.lineWidth = 1.5;
      for (let y = r.y; y < r.y + r.h; y += step) { if (y < Y0 - step || y > Y0 + 770) continue; g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); for (let x = r.x + ((y / step) % 2) * (step / 2); x < r.x + r.w; x += step) { if (x < X0 - step || x > X0 + 1330) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + step); g.stroke(); } }
    });
  }
  function grassTufts(n, area, col, seed = 1) { for (let i = 0; i < n; i++) { const x = area.x + H(i, seed) * area.w, y = area.y + H(i, seed + 7) * area.h; if (!vis(x, y)) continue; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 6, y - 8); g.moveTo(x, y); g.lineTo(x, y - 10); g.moveTo(x + 4, y); g.lineTo(x + 7, y - 7); g.stroke(); } }
  function label(z, col = "#3a2a1a") { text(z.name, z.x + z.w / 2, z.y + 22, col, 15, 900); }

  // =================== 學院都市 ===================
  function city(M) {
    rect(X0, Y0, 1280, 720, "#a8b88a");                                    // 草地
    grassTufts(500, { x: 0, y: 0, w: M.w, h: M.h }, "rgba(70,100,50,.5)", 3);
    for (const r of M.walk) if (visR(r)) pavers(r, "#e6dcc6", "rgba(140,120,90,.35)");
    // 中央競技場（外牆的拱門）
    const A = M.arenaAt;
    ell(A.x + 10, A.y + 20, A.rx + 20, A.ry + 20, "rgba(60,40,20,.18)");
    ell(A.x, A.y, A.rx, A.ry, "#d8bc8a", "#6a4a2a", 6);
    ell(A.x, A.y, A.rx * 0.82, A.ry * 0.82, "#c8a878", "#8a6a4a", 3);
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, x = A.x + Math.cos(a) * (A.rx - 14), y = A.y + Math.sin(a) * (A.ry - 14); g.fillStyle = "#5a3a1e"; g.beginPath(); g.ellipse(x, y, 9, 13, a + Math.PI / 2, 0, Math.PI * 2); g.fill(); }
    ell(A.x, A.y, A.rx * 0.55, A.ry * 0.55, "#e6d0a0", "#8a6a4a", 3);
    text("中央競技場", A.x, A.y, "#3a2a1a", 22, 900);
    for (const [x, y, c, e] of [[A.x - 120, A.y - A.ry + 6, "#3a8a6a", "崙"], [A.x, A.y - A.ry - 4, "#b83a5a", "紅"], [A.x + 120, A.y - A.ry + 6, "#8a6ac8", "埃"]]) flag(x, y, c, e);
    // 大道：街燈、三校的旗子
    for (let y = 1760; y < 2470; y += 140) { if (!vis(1530, y)) continue; lamp(1518, y); lamp(1682, y); }
    for (let y = 600; y < 1000; y += 130) { if (!vis(1530, y)) continue; lamp(1518, y); lamp(1682, y); }
    // 大門（南）
    if (vis(1600, 2700, 300)) { rect(1380, 2740, 90, 60, "#8a7a6a", "#4a3a2a", 3); rect(1730, 2740, 90, 60, "#8a7a6a", "#4a3a2a", 3); rect(1380, 2724, 440, 20, "#5a4a3a"); text("索德綜合學院", 1600, 2734, "#f4e6c0", 13, 900); }
    // 商店街：遮雨棚
    const S = zoneOf(M, "商店街");
    if (S && visR(S)) {
      rect(S.x, S.y, S.w, S.h, "#ece4d4", "rgba(60,40,30,.4)", 3);
      for (let i = 0; i < 4; i++) { const x = S.x + 20 + i * 130, y = S.y + 44; for (let k = 0; k < 6; k++) rect(x + k * 18, y, 18, 34, k % 2 ? "#fff" : ["#c8142a", "#2e7a46", "#2f6fd6", "#e8a83a"][i]); rect(x, y + 34, 108, 50, "#d8c8a8", "#8a6a4a", 2); }
      for (let i = 0; i < 4; i++) { const x = S.x + 40 + i * 130, y = S.y + 220; rect(x, y, 70, 30, "#b89868", "#6a4a2a", 2); for (let k = 0; k < 3; k++) rect(x + 8 + k * 20, y - 18, 4, 22, "#c9cdd6"); }   // 掛著劍的貨架
      label(S);
    }
    const D = zoneOf(M, "宿舍");
    if (D && visR(D)) { rect(D.x, D.y, D.w, D.h, "#e0d6c2", "rgba(60,40,30,.4)", 3); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) rect(D.x + 30 + i * 100, D.y + 60 + j * 110, 60, 70, "#c8b898", "#7a6a4a", 2); label(D); }
    // 西：竹林；北：櫻花林；東：城牆
    for (let i = 0; i < 70; i++) { const x = 40 + H(i, 11) * 360, y = 1000 + H(i, 12) * 900; if (vis(x, y) && !(x > 100 && x < 360 && y > 1100 && y < 1750) && !(y > 1340 && y < 1500)) bamboo(x, y, 60 + H(i, 13) * 30, i); }
    for (let i = 0; i < 22; i++) { const x = 1100 + H(i, 21) * 1000, y = 120 + H(i, 22) * 170; if (vis(x, y)) cherry(x, y, 26 + H(i, 23) * 10, i); }
    for (let i = 0; i < 16; i++) { const x = 1100 + H(i, 24) * 1000, y = 600 + H(i, 25) * 360; if (vis(x, y) && (x < 1500 || x > 1700)) cherry(x, y, 22, i); }
    if (vis(3000, 1400, 500)) { rect(2900, 950, 300, 120, "#9a9aaa", "#5a5a6a", 3); rect(2900, 1800, 300, 120, "#9a9aaa", "#5a5a6a", 3); for (let x = 2900; x < 3200; x += 30) { rect(x, 935, 18, 16, "#8a8a9a"); rect(x, 1785, 18, 16, "#8a8a9a"); } }
    for (const z of M.zones) if (!/商店街|宿舍/.test(z.name) && visR(z)) { g.fillStyle = z.c; g.globalAlpha = 0.55; g.fillRect(z.x, z.y, z.w, z.h); g.globalAlpha = 1; g.strokeStyle = "rgba(60,40,30,.35)"; g.lineWidth = 3; g.strokeRect(z.x, z.y, z.w, z.h); label(z); }
    if (vis(1600, 330, 200)) torii(1600, 360, 200);
    if (vis(160, 1420, 200)) paifang(170, 1460, 200, "崙山");
    if (vis(2700, 440, 200)) { for (let k = 0; k < 6; k++) rect(2560 + k * 10, 520 - k * 30, 280 - k * 20, 26, "#e6dcc0", "#a89878", 2); }   // 聖堂的石階
  }

  // =================== 崙山 ===================
  function lunshan(M) {
    rect(X0, Y0, 1280, 720, "#5e8050");
    // 地面的苔、落葉
    for (let i = 0; i < 400; i++) { const x = H(i, 31) * M.w, y = H(i, 32) * M.h; if (vis(x, y)) ell(x, y, 10 + H(i, 33) * 16, 5 + H(i, 34) * 6, i % 3 ? "rgba(70,110,55,.5)" : "rgba(140,150,80,.35)"); }
    // 竹林：深淺兩層
    for (let i = 0; i < 1100; i++) { const x = H(i, 41) * M.w, y = H(i, 42) * M.h; if (!vis(x, y)) continue; if (M.zones.some((z) => x > z.x - 10 && x < z.x + z.w + 10 && y > z.y - 10 && y < z.y + z.h + 40)) continue; if (Math.abs(x - 1290) < 120 && y > 150) continue; bamboo(x, y, 50 + H(i, 43) * 40, i); }
    // 山泉：岸邊的石頭、水花
    g.strokeStyle = "#5a7a5a"; g.lineWidth = 62; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); M.spring.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = "#7ac0f0"; g.lineWidth = 46; g.stroke();
    g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.setLineDash([16, 22]); g.lineDashOffset = -now / 30; g.stroke(); g.setLineDash([]);
    g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; g.setLineDash([6, 30]); g.lineDashOffset = -now / 18; g.stroke(); g.setLineDash([]);
    for (let i = 0; i < M.spring.length - 1; i++) for (let k = 0; k < 6; k++) { const [ax, ay] = M.spring[i], [bx, by] = M.spring[i + 1], q = (k + 0.5) / 6, x = ax + (bx - ax) * q + (k % 2 ? 30 : -30), y = ay + (by - ay) * q; if (vis(x, y)) ell(x, y, 12, 8, "#8a8a82", "#5a5a52", 1.5); }
    // 劍池：池底插著的劍
    const P = M.pool;
    if (vis(P.x, P.y, P.r + 80)) {
      circ(P.x, P.y, P.r + 14, "#7a7a72"); circ(P.x, P.y, P.r, "#5a9ac0"); circ(P.x, P.y, P.r * 0.75, "#4a86b0");
      for (let i = 0; i < 9; i++) { const a = H(i, 51) * Math.PI * 2, d = H(i, 52) * P.r * 0.7, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; g.strokeStyle = "rgba(200,210,220,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 4, y - 18); g.stroke(); g.fillStyle = "rgba(90,70,40,.6)"; g.fillRect(x - 6, y + 8, 12, 3); }
      for (let k = 0; k < 2; k++) { const rr = ((now / 30 + k * 70) % 140); circ(P.x, P.y, rr, null, `rgba(255,255,255,${0.3 * (1 - rr / 140)})`, 2); }
      text("劍池", P.x, P.y, "#e8f0f8", 16, 900);
    }
    // 設施
    for (const z of M.zones) {
      if (!visR(z, 80)) continue;
      const n = z.name;
      if (/演武場/.test(n)) { rect(z.x, z.y, z.w, z.h, "#d8c49a"); g.strokeStyle = "rgba(120,90,50,.4)"; g.lineWidth = 4; g.strokeRect(z.x + 20, z.y + 40, z.w - 40, z.h - 60); circ(z.x + z.w / 2, z.y + z.h / 2 + 10, Math.min(z.w, z.h) * 0.28, null, "rgba(120,90,50,.4)", 4); for (let k = 0; k < 4; k++) rect(z.x + 10 + k * (z.w - 30) / 3, z.y - 6, 10, 18, "#6a4a2a"); }
      else if (/木樁/.test(n)) { rect(z.x, z.y, z.w, z.h, "#e2d0a4"); for (let k = 0; k < 40; k++) { const x = z.x + H(k, 61) * z.w, y = z.y + H(k, 62) * z.h; ell(x, y, 3, 2, "rgba(120,100,70,.35)"); } }
      else if (/鍛造/.test(n)) { planks(z, "#c8ae8a", "rgba(90,60,30,.35)"); rect(z.x + 30, z.y + 50, 90, 70, "#5a4a42", "#2a1a14", 3); circ(z.x + 75, z.y + 85, 18, `rgba(255,${120 + 60 * Math.sin(now / 150)},40,.9)`); rect(z.x + 170, z.y + 110, 60, 24, "#4a4a52", "#1a1a22", 2); rect(z.x + 190, z.y + 134, 20, 24, "#4a4a52"); roofEdge(z, "#6a6a72", 16); }
      else if (/劍閣/.test(n)) { planks(z, "#cfae86", "rgba(90,60,30,.35)"); for (let k = 0; k < 5; k++) { const x = z.x + 40 + k * 76; rect(x, z.y + 60, 50, 8, "#6a4a2a"); for (let s = 0; s < 3; s++) rect(x + 8 + s * 14, z.y + 34, 3, 30, "#c9cdd6"); } roofEdge(z, "#5a5a62", 22); }
      else if (/掌門/.test(n)) { tatami({ x: z.x + 20, y: z.y + 40, w: z.w - 40, h: z.h - 60 }); roofEdge(z, "#5a5a62", 18); rect(z.x + z.w / 2 - 50, z.y + 50, 100, 30, "#4a3a2a"); }
      else if (/山門/.test(n)) { pavers(z, "#d8d0bc", "rgba(120,100,80,.4)", 40); }
      else if (/後門/.test(n)) { pavers(z, "#c8bca4", "rgba(120,100,80,.4)", 40); }
      else rect(z.x, z.y, z.w, z.h, z.c);
      g.strokeStyle = "rgba(60,40,30,.45)"; g.lineWidth = 3; g.strokeRect(z.x, z.y, z.w, z.h);
      label(z);
    }
    // 木樁、石台
    for (const [x, y] of M.stakes) { if (!vis(x, y)) continue; ell(x + 4, y + 8, 16, 7, "rgba(0,0,0,.2)"); circ(x, y, 14, "#7a5a3a", "#4a3a2a", 2); circ(x, y, 8, null, "rgba(60,40,20,.5)", 1.5); }
    for (const s of M.path) { if (!vis(s.x, s.y)) continue; ell(s.x + 6, s.y + 8, 48, 30, "rgba(0,0,0,.18)"); ell(s.x, s.y, 46, 30, "#bcbcb2", "#7a7a72", 3); ell(s.x - 10, s.y - 6, 18, 8, "rgba(255,255,255,.25)"); ell(s.x + 14, s.y + 8, 8, 5, "rgba(80,120,60,.5)"); }
    if (vis(1300, 2900, 260)) paifang(1300, 2940, 240, "崙山");
  }

  // =================== 紅蓮流 ===================
  function guren(M) {
    rect(X0, Y0, 1280, 720, "#ecd2d8");
    // 碎石庭（耙出來的紋路）＋落花
    for (let y = 200; y < 2500; y += 18) { if (y < Y0 - 20 || y > Y0 + 740) continue; g.strokeStyle = "rgba(180,150,150,.25)"; g.lineWidth = 2; g.beginPath(); for (let x = Math.max(0, X0 - 40); x < X0 + 1320; x += 40) g.lineTo(x, y + Math.sin(x / 80) * 4); g.stroke(); }
    // 迴廊（木板＋欄杆柱）
    const C = M.corridor;
    g.strokeStyle = "#6a3a1e"; g.lineWidth = 70; g.lineJoin = "miter"; g.beginPath(); C.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = "#a87850"; g.lineWidth = 58; g.stroke();
    g.strokeStyle = "rgba(90,50,20,.35)"; g.lineWidth = 1.5;
    for (let i = 0; i < C.length - 1; i++) { const [ax, ay] = C[i], [bx, by] = C[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / 60); for (let k = 0; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n; if (!vis(x, y)) continue; const hx = ay === by ? 0 : 29, hy = ay === by ? 29 : 0; rect(x - 4 + hx, y - 4 + hy, 8, 8, "#4a2410"); rect(x - 4 - hx, y - 4 - hy, 8, 8, "#4a2410"); } }
    // 建築
    for (const z of M.zones) {
      if (!visR(z, 80)) continue;
      const n = z.name;
      if (/坐禪|大道場/.test(n)) { roofEdge(z, "#3a3a42", 20); tatami(z); shoji(z); }
      else if (/劍道社/.test(n)) { roofEdge(z, "#3a3a42", 20); planks(z, "#dcb88c", "rgba(110,70,30,.35)", 22); shoji(z); for (let k = 0; k < 6; k++) rect(z.x + 30 + k * 30, z.y + z.h - 40, 4, 30, "#8a6a3a"); }   // 竹刀架
      else if (/正殿/.test(n)) { roofEdge(z, "#2e2e36", 26); planks(z, "#d8b080", "rgba(110,70,30,.35)", 24); shoji(z, "#5a2a14"); rect(z.x + z.w / 2 - 120, z.y + 40, 240, 50, "#8a1a1a"); text("紅蓮", z.x + z.w / 2, z.y + 65, "#f4d35e", 22, 900); }
      else if (/刀匠/.test(n)) { roofEdge(z, "#3a3a42", 16); planks(z, "#c8a078", "rgba(110,70,30,.35)"); rect(z.x + 40, z.y + 60, 70, 60, "#4a3a32"); circ(z.x + 75, z.y + 90, 14, `rgba(255,${130 + 60 * Math.sin(now / 160)},40,.9)`); rect(z.x + 160, z.y + 120, 50, 20, "#4a4a52"); }
      else if (/神社/.test(n)) { pavers(z, "#e8dcc8", "rgba(140,120,90,.35)", 40); rect(z.x + z.w / 2 - 70, z.y + 50, 140, 90, "#c8281e", "#5a1a10", 3); g.fillStyle = "#2a2a30"; g.beginPath(); g.moveTo(z.x + z.w / 2 - 90, z.y + 52); g.lineTo(z.x + z.w / 2, z.y + 20); g.lineTo(z.x + z.w / 2 + 90, z.y + 52); g.closePath(); g.fill(); g.strokeStyle = "#f4ecd8"; g.lineWidth = 4; g.beginPath(); g.moveTo(z.x + z.w / 2 - 70, z.y + 60); g.quadraticCurveTo(z.x + z.w / 2, z.y + 72, z.x + z.w / 2 + 70, z.y + 60); g.stroke(); }
      else if (/天守/.test(n)) { for (let k = 0; k < 3; k++) { const s = { x: z.x + k * 50, y: z.y + k * 40, w: z.w - k * 100, h: z.h - k * 80 }; roofEdge(s, k % 2 ? "#3a3a42" : "#2a2a32", 18); rect(s.x, s.y, s.w, s.h, k === 2 ? "#e8dcc8" : "#f0e6d4", "#5a4a3a", 3); } }
      else if (/月見/.test(n)) { rect(z.x, z.y, z.w, z.h, "#c8d8b0"); ell(z.x + z.w * 0.55, z.y + z.h * 0.55, z.w * 0.32, z.h * 0.3, "#4a7aa8", "#7a7a72", 6); circ(z.x + z.w * 0.6, z.y + z.h * 0.5, 22, `rgba(255,250,220,${0.75 + 0.15 * Math.sin(now / 700)})`); for (let k = 0; k < 3; k++) { const a = now / 1600 + k * 2.1, x = z.x + z.w * 0.55 + Math.cos(a) * 60, y = z.y + z.h * 0.55 + Math.sin(a) * 30; ell(x, y, 12, 5, k % 2 ? "#f08a3a" : "#fff"); } lantern(z.x + 60, z.y + 80); lantern(z.x + z.w - 50, z.y + z.h - 60); }
      else if (/鳥居/.test(n)) { pavers(z, "#e8dcc8", "rgba(140,120,90,.35)", 40); }
      else rect(z.x, z.y, z.w, z.h, z.c);
      if (!/坐禪|大道場|劍道社|正殿/.test(n)) { g.strokeStyle = "#7a4a2a"; g.lineWidth = 3; g.strokeRect(z.x, z.y, z.w, z.h); }
      label(z, /天守/.test(n) ? "#2a1a10" : "#3a2a1a");
    }
    for (const [x, y] of [[1180, 2260], [1420, 2260], [1180, 1990], [1420, 1990], [640, 1700], [1960, 1700]]) if (vis(x, y)) lantern(x, y);
    if (vis(1300, 2440, 260)) torii(1300, 2460, 220);
    if (vis(1300, 2200, 300)) torii(1300, 2200, 180);
    for (const t of M.roundSolids) if (vis(t.x, t.y, 120)) cherry(t.x, t.y + 10, t.r, t.x);
    for (let i = 0; i < 200; i++) { const x = H(i, 71) * M.w, y = (H(i, 72) * M.h + now / 30 * (0.6 + H(i, 73))) % M.h; if (vis(x, y)) { g.fillStyle = "rgba(240,150,180,.7)"; g.beginPath(); g.ellipse(x + Math.sin(now / 500 + i) * 10, y, 5, 3, i + now / 600, 0, Math.PI * 2); g.fill(); } }
  }

  // =================== 埃里托德 ===================
  function erit(M) {
    rect(X0, Y0, 1280, 720, "#5a6a4a");
    // 護城河、城牆
    if (visR({ x: 180, y: 160, w: 2440, h: 2400 })) {
      rect(180, 160, 2440, 2360, "#4a7aa0");
      for (let k = 0; k < 6; k++) { const y = 200 + ((now / 40 + k * 400) % 2300); g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 2; g.beginPath(); g.moveTo(190, y); g.lineTo(230, y + 6); g.stroke(); g.beginPath(); g.moveTo(2570, y); g.lineTo(2610, y + 6); g.stroke(); }
      rect(220, 190, 2360, 2290, "#6a6a7a");
    }
    pavers({ x: 260, y: 220, w: 2280, h: 2240 }, "#b8b8c4", "rgba(70,70,90,.45)", 60);
    // 城牆的垛口、四角的塔樓
    for (let x = 220; x < 2580; x += 40) { if (vis(x, 200)) rect(x, 196, 24, 20, "#7a7a8a", "#4a4a5a", 1.5); if (vis(x, 2460)) rect(x, 2458, 24, 20, "#7a7a8a", "#4a4a5a", 1.5); }
    for (let y = 220; y < 2460; y += 40) { if (vis(226, y)) rect(222, y, 20, 24, "#7a7a8a", "#4a4a5a", 1.5); if (vis(2560, y)) rect(2558, y, 20, 24, "#7a7a8a", "#4a4a5a", 1.5); }
    for (const [x, y] of [[240, 210], [2560, 210], [240, 2470], [2560, 2470]]) if (vis(x, y, 200)) { circ(x, y, 70, "#8a8a9a", "#4a4a5a", 4); circ(x, y, 50, "#6a6a7a"); g.fillStyle = "#3a4a8a"; g.beginPath(); g.moveTo(x - 56, y); g.lineTo(x, y - 60); g.lineTo(x + 56, y); g.closePath(); g.fill(); }
    for (const z of M.zones) {
      if (!visR(z, 80)) continue;
      const n = z.name;
      if (/外庭/.test(n)) { rect(z.x, z.y, z.w, z.h, "#cfcfdc"); }
      else if (/騎士訓練場/.test(n)) { rect(z.x, z.y, z.w, z.h, "#c8b48c"); for (let k = 0; k < 30; k++) ell(z.x + H(k, 81) * z.w, z.y + H(k, 82) * z.h, 6, 3, "rgba(120,100,60,.35)"); for (let k = 0; k < 3; k++) { const x = z.x + 380 + k * 40, y = z.y + 60; rect(x - 3, y, 6, 40, "#6a4a2a"); ell(x, y, 12, 16, "#d8c070", "#8a7030", 2); } rect(z.x + 30, z.y + 50, 90, 14, "#6a4a2a"); for (let k = 0; k < 4; k++) rect(z.x + 38 + k * 20, z.y + 20, 4, 34, "#c9cdd6"); }
      else if (/中庭/.test(n)) { rect(z.x, z.y, z.w, z.h, "#9ac08a"); for (let k = 0; k < 10; k++) { const x = z.x + 40 + k * 70; ell(x, z.y + 30, 30, 16, "#4a7a3a"); ell(x, z.y + z.h - 30, 30, 16, "#4a7a3a"); } grassTufts(80, z, "rgba(60,100,50,.6)", 9); }
      else if (/大廳/.test(n)) { pavers(z, "#e2dcea", "rgba(90,80,110,.35)", 40); rect(z.x + z.w / 2 - 50, z.y, 100, z.h, "#a8282e"); rect(z.x + z.w / 2 - 44, z.y, 4, z.h, "#e8c84a"); rect(z.x + z.w / 2 + 40, z.y, 4, z.h, "#e8c84a"); rect(z.x + z.w / 2 - 40, z.y + 30, 80, 50, "#e8c84a", "#8a6a1a", 3); for (let k = 0; k < 4; k++) { flag(z.x + 60 + k * 70, z.y + 90, "#3a4a8a", ""); flag(z.x + z.w - 100 - k * 70, z.y + 90, "#6a3a8a", ""); } }
      else if (/圖書館/.test(n)) { planks(z, "#c8b090", "rgba(90,60,30,.3)"); for (let k = 0; k < 4; k++) { rect(z.x + 30, z.y + 50 + k * 70, z.w - 60, 24, "#6a4a2a"); for (let b = 0; b < 22; b++) rect(z.x + 34 + b * ((z.w - 70) / 22), z.y + 52 + k * 70, (z.w - 80) / 22, 20, ["#8a2a2a", "#2a4a8a", "#2a6a3a", "#8a6a2a"][(b + k) % 4]); } }
      else if (/宿舍/.test(n)) { planks(z, "#d0b898", "rgba(90,60,30,.3)"); for (let k = 0; k < 6; k++) { const x = z.x + 30 + (k % 3) * 170, y = z.y + 60 + Math.floor(k / 3) * 150; rect(x, y, 110, 60, "#e8e0f0", "#6a5a7a", 2); rect(x, y, 28, 60, "#c8b8e0"); } }
      else if (/學生會/.test(n)) { pavers(z, "#dcd6e8", "rgba(90,80,110,.35)", 40); rect(z.x + 120, z.y + 120, 320, 110, "#7a5a3a", "#3a2a1a", 3); for (let k = 0; k < 6; k++) circ(z.x + 140 + k * 56, z.y + 100, 12, "#a8282e"); }
      else if (/地下/.test(n)) { rect(z.x, z.y, z.w, z.h, "#9a92aa"); for (let k = 0; k < 8; k++) rect(z.x + 200 + k * 6, z.y + 120 + k * 22, 160 - k * 12, 20, `rgb(${120 - k * 10},${112 - k * 10},${130 - k * 10})`); }
      else if (/鐘樓/.test(n)) { rect(z.x, z.y, z.w, z.h, "#c8b88e", "#6a5a3a", 4); circ(z.x + z.w / 2, z.y + z.h / 2, 60, "#a08040", "#5a4010", 4); circ(z.x + z.w / 2, z.y + z.h / 2, 20, "#5a4010"); }
      else if (/城門/.test(n)) { rect(z.x, z.y, z.w, z.h, "#8a6a4a"); for (let y = z.y; y < z.y + z.h; y += 18) { g.strokeStyle = "rgba(40,20,10,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(z.x, y); g.lineTo(z.x + z.w, y); g.stroke(); } g.strokeStyle = "#3a3a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(z.x + 10, z.y); g.lineTo(z.x - 40, z.y - 60); g.moveTo(z.x + z.w - 10, z.y); g.lineTo(z.x + z.w + 40, z.y - 60); g.stroke(); }
      else rect(z.x, z.y, z.w, z.h, z.c);
      g.strokeStyle = "rgba(60,60,80,.6)"; g.lineWidth = /外庭|中庭/.test(n) ? 3 : 6; g.strokeRect(z.x, z.y, z.w, z.h);
      label(z);
    }
    // 湖＋噴水
    const L = M.lake;
    if (vis(L.x, L.y, L.r + 60)) {
      circ(L.x, L.y, L.r + 12, "#a8a8b4"); circ(L.x, L.y, L.r, "#7ab0d8"); circ(L.x, L.y, L.r * 0.8, "#6aa4d0");
      for (let k = 0; k < 3; k++) { const rr = 40 + ((now / 25 + k * 45) % 130); circ(L.x, L.y, rr, null, `rgba(255,255,255,${0.35 * (1 - (rr - 40) / 130)})`, 2); }
      circ(L.x, L.y, 34, "#a8a8a0", "#7a7a72", 3);
      g.strokeStyle = "#e8e8f8"; g.lineWidth = 5; g.beginPath(); g.moveTo(L.x, L.y - 4); g.lineTo(L.x, L.y - 64); g.stroke(); rect(L.x - 12, L.y - 44, 24, 5, "#c8a040");
      g.fillStyle = `rgba(255,255,220,${0.3 + 0.2 * Math.sin(now / 300)})`; g.beginPath(); g.arc(L.x, L.y - 60, 10, 0, Math.PI * 2); g.fill();
    }
    // 吊橋的護城河
    if (vis(1400, 2560, 300)) { rect(1250, 2480, 300, 160, "#4a7aa0"); rect(1290, 2470, 220, 180, "#8a6a4a"); for (let y = 2470; y < 2650; y += 16) { g.strokeStyle = "rgba(40,20,10,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(1290, y); g.lineTo(1510, y); g.stroke(); } }
  }

  // =================== 中央競技場 ===================
  function arena(M) {
    rect(X0, Y0, 1280, 720, "#b8a47c");
    const B = M.bowl, F = M.field;
    // 外牆的拱門
    ell(B.x, B.y, B.rx + 40, B.ry + 40, "#a08050", "#5a3a1e", 6);
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, x = B.x + Math.cos(a) * (B.rx + 20), y = B.y + Math.sin(a) * (B.ry + 20); if (vis(x, y)) { g.fillStyle = "#4a2e14"; g.beginPath(); g.ellipse(x, y, 7, 12, a + Math.PI / 2, 0, Math.PI * 2); g.fill(); } }
    // 階梯座位（一圈一圈，按扇形分成三校的看台）
    ell(B.x, B.y, B.rx, B.ry, "#e6d3b3");
    const SEC = [["#3a8a6a", "崙山"], ["#b83a5a", "紅蓮流"], ["#8a6ac8", "埃里托德"]];
    for (let k = 0; k < 7; k++) {
      const rx = F.rx + 30 + (B.rx - F.rx - 40) * (k / 7), ry = F.ry + 20 + (B.ry - F.ry - 30) * (k / 7);
      g.strokeStyle = "rgba(120,90,50,.45)"; g.lineWidth = 3; g.beginPath(); g.ellipse(B.x, B.y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      // 觀眾（小方塊，三校各自的顏色；最近的幾排有人）
      if (k < 5) for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2 + k * 0.05, x = B.x + Math.cos(a) * (rx + 12), y = B.y + Math.sin(a) * (ry + 10);
        if (!vis(x, y) || H(i * 7 + k, 91) < 0.35) continue;
        if (a > Math.PI * 0.4 && a < Math.PI * 0.6) continue;             // 南邊的正門通道
        const sec = SEC[Math.floor(((a + Math.PI * 0.1) / (Math.PI * 2 / 3)) % 3)];
        const bob = Math.sin(now / 220 + i + k) > 0.9 ? -3 : 0;
        rect(x - 5, y - 5 + bob, 10, 10, sec[0], "rgba(0,0,0,.35)", 1);
      }
    }
    // 看台上的大旗
    for (let s = 0; s < 3; s++) { const a = -Math.PI / 2 + (s - 1) * 0.5, x = B.x + Math.cos(a) * (B.rx - 30), y = B.y + Math.sin(a) * (B.ry - 20); if (vis(x, y)) flag(x, y, SEC[s][0], SEC[s][1][0]); }
    // 比賽場地：沙地、耙痕、場中線
    ell(F.x, F.y, F.rx + 16, F.ry + 16, "#8a6a3a");
    ell(F.x, F.y, F.rx, F.ry, "#e2c894");
    g.save(); g.beginPath(); g.ellipse(F.x, F.y, F.rx, F.ry, 0, 0, Math.PI * 2); g.clip();
    g.strokeStyle = "rgba(160,120,60,.25)"; g.lineWidth = 2; for (let y = F.y - F.ry; y < F.y + F.ry; y += 14) { g.beginPath(); for (let x = F.x - F.rx; x < F.x + F.rx; x += 30) g.lineTo(x, y + Math.sin(x / 60 + y) * 3); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 4; g.beginPath(); g.moveTo(F.x, F.y - F.ry + 30); g.lineTo(F.x, F.y + F.ry - 30); g.stroke(); circ(F.x, F.y, 90, null, "rgba(255,255,255,.7)", 4);
    rect(F.x - F.rx * 0.6 - 30, F.y - 30, 60, 60, null, "rgba(255,255,255,.7)", 3); rect(F.x + F.rx * 0.6 - 30, F.y - 30, 60, 60, null, "rgba(255,255,255,.7)", 3);
    ell(F.x, F.y, F.rx, F.ry, null, "#6a4a2a", 5);
    text("比賽場地", F.x, F.y - F.ry + 30, "#6a4a2a", 16, 900);
    // 南邊的正門通道
    if (vis(1200, 1650, 200)) { rect(1080, 1540, 240, 360, "#c8b48c"); pavers({ x: 1080, y: 1540, w: 240, h: 360 }, "#d8c8a4", "rgba(120,90,50,.35)", 40); for (const x of [1070, 1320]) rect(x - 10, 1540, 20, 140, "#8a6a4a", "#4a2e14", 2); }
    for (const z of M.zones) {
      if (!visR(z, 60)) continue;
      if (/正門/.test(z.name)) { label(z); continue; }
      if (/休息室/.test(z.name)) { planks(z, "#e2d2b4", "rgba(110,80,40,.3)"); for (let k = 0; k < 3; k++) rect(z.x + 20, z.y + 60 + k * 80, z.w - 40, 18, "#8a6a4a"); }
      else if (/貴賓/.test(z.name)) { rect(z.x, z.y, z.w, z.h, "#e8d8b0"); rect(z.x + 20, z.y + 40, z.w - 40, 30, "#a8282e"); for (let k = 0; k < 6; k++) rect(z.x + 40 + k * 56, z.y + 80, 30, 30, "#c8a040", "#6a4a10", 2); }
      else if (/接待/.test(z.name)) { pavers(z, "#ece4d4", "rgba(120,100,80,.35)", 40); rect(z.x + 60, z.y + 40, 200, 40, "#8a6a4a", "#4a2e14", 2); }
      else rect(z.x, z.y, z.w, z.h, z.c);
      g.strokeStyle = "rgba(60,40,30,.5)"; g.lineWidth = 3; g.strokeRect(z.x, z.y, z.w, z.h);
      label(z);
    }
  }

  // ---------- 疊在角色上面：崙山的山嵐、紅蓮流飄過鏡頭的花瓣 ----------
  function top(SC, M) {
    if (SC === "lunshan") for (let i = 0; i < 8; i++) { const x = ((H(i, 101) * M.w + now / (40 + i * 6)) % (M.w + 600)) - 300, y = H(i, 102) * M.h; if (vis(x, y, 400)) { const gr = g.createRadialGradient(x, y, 20, x, y, 260); gr.addColorStop(0, "rgba(235,245,235,.32)"); gr.addColorStop(1, "rgba(235,245,235,0)"); g.fillStyle = gr; g.fillRect(x - 260, y - 160, 520, 320); } }
    if (SC === "guren") for (let i = 0; i < 26; i++) { const x = X0 + ((H(i, 111) * 1400 + now / 12 * (0.5 + H(i, 112))) % 1400) - 60, y = Y0 + ((H(i, 113) * 800 + now / 20 * (0.6 + H(i, 114))) % 800) - 40; g.fillStyle = "rgba(246,150,186,.85)"; g.beginPath(); g.ellipse(x, y, 6, 3.5, now / 400 + i, 0, Math.PI * 2); g.fill(); }
  }

  R.SwArt = {
    floor(SC, ctx, M, t, x0, y0, txt) {
      g = ctx; now = t; X0 = x0; Y0 = y0; text = txt;
      ({ city, lunshan, guren, erit, arena })[SC]?.(M);
    },
    top(SC, ctx, M, t, x0, y0, txt) { g = ctx; now = t; X0 = x0; Y0 = y0; text = txt; top(SC, M); },
  };
})();
