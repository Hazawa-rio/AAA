/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/enemy-art-sw.js": "20261206180851" });
// #SW00003 索德綜合學院：六大劍鬼的外觀（使用者 11/26 的設計圖；武器畫得精緻一點）
//   R.SwGhosts[id] = { name, sword, host, draw(ctx, x, y, r, now, o) }：方塊（和玩家一樣）＋各自的特徵，武器浮在右手邊
//   R.EnemyArt["swg_" + id]：之後做成敵人時直接用（戰鬥畫面的 R.EnemyArt[kind](ctx, u, p, now)）
//   R.SwGhostWeapon[id](ctx, x, y, len, ang, now)：單獨畫武器（圖鑑、演出用）
//   干將莫邪是一對（渦沐、柳桔），算一個劍鬼。
(function () {
  const R = (window.RPG = window.RPG || {});
  const A = (R.EnemyArt = R.EnemyArt || {});
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, fill, stroke, lw = 3, r = 6) { rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
  function poly(c, pts, fill, stroke, lw = 2) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = "round"; c.stroke(); } }
  function curve(c, pts, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const L = pts[pts.length - 1]; c.lineTo(L[0], L[1]); c.stroke(); }
  function glyph(c, ch, x, y, size, col, stroke) { c.font = `900 ${Math.round(size)}px 'Noto Sans TC', sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; if (stroke) { c.lineWidth = size * 0.12; c.strokeStyle = stroke; c.strokeText(ch, x, y); } c.fillStyle = col; c.fillText(ch, x, y); }
  const lerp = (a, b, k) => a + (b - a) * k;
  // 劍身的漸層：沿著刀背到刀刃
  function steel(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); return g; }

  // ====================== 武器（本地座標：劍柄底端在 (0,0)，劍尖朝 -y；len＝全長） ======================
  const W = {};
  // 蚩尤：上古戰刀——寬厚的弧形單刃、刀背有缺口（鋸齒）、刀身刻著「十」字的符文、木柄纏繩
  W.chiyou = (c, L, now) => {
    const h = L * 0.24, bl = L - h;
    // 刀柄：木頭＋纏繩＋銅環
    box(c, -L * 0.035, -h, L * 0.07, h, "#b07848", "#3a2010", 2, 3);
    c.strokeStyle = "#5a3418"; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(-L * 0.035, -h * k / 6); c.lineTo(L * 0.035, -h * k / 6 - 4); c.stroke(); }
    box(c, -L * 0.05, -L * 0.03, L * 0.1, L * 0.03, "#8a5a2a", "#2a1408", 2, 3);
    box(c, -L * 0.06, -h - L * 0.03, L * 0.12, L * 0.035, "#6a4a2a", "#1a0a04", 2, 3);
    // 刀身
    const tip = [L * 0.2, -L], back = [[-L * 0.05, -h - 2], [-L * 0.07, -h - bl * 0.3], [-L * 0.02, -h - bl * 0.62], [L * 0.08, -h - bl * 0.86]];
    const edge = [[L * 0.06, -h - 2], [L * 0.13, -h - bl * 0.35], [L * 0.19, -h - bl * 0.7], [L * 0.22, -h - bl * 0.92]];
    c.beginPath(); c.moveTo(back[0][0], back[0][1]);
    // 刀背的缺口
    c.lineTo(-L * 0.06, -h - bl * 0.08); c.lineTo(-L * 0.025, -h - bl * 0.1); c.lineTo(-L * 0.065, -h - bl * 0.14); c.lineTo(-L * 0.03, -h - bl * 0.16); c.lineTo(-L * 0.07, -h - bl * 0.2);
    c.quadraticCurveTo(back[1][0], back[1][1], back[2][0], back[2][1]); c.quadraticCurveTo(back[3][0], back[3][1], tip[0], tip[1]);
    c.quadraticCurveTo(edge[3][0], edge[3][1], edge[2][0], edge[2][1]); c.quadraticCurveTo(edge[1][0], edge[1][1], edge[0][0], edge[0][1]); c.closePath();
    c.fillStyle = steel(c, -L * 0.07, 0, L * 0.22, 0, [[0, "#5a0008"], [0.55, "#8a0010"], [0.85, "#b81a24"], [1, "#e85a60"]]); c.fill();
    c.lineWidth = 3; c.strokeStyle = "#140004"; c.stroke();
    // 刃口的亮線
    c.strokeStyle = "rgba(255,170,170,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(edge[0][0] - 3, edge[0][1]); c.quadraticCurveTo(edge[1][0] - 3, edge[1][1], edge[2][0] - 3, edge[2][1]); c.quadraticCurveTo(edge[3][0] - 3, edge[3][1], tip[0] - 2, tip[1] + 8); c.stroke();
    // 符文「十」：一閃一閃的紅光
    const gx = L * 0.08, gy = -h - bl * 0.5, s = L * 0.07, pulse = 0.6 + 0.4 * Math.sin(now / 300);
    c.save(); c.shadowColor = "#ff2a2a"; c.shadowBlur = 10 * pulse; c.strokeStyle = `rgba(255,${60 + 60 * pulse},60,1)`; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(gx - s * 0.6, gy); c.lineTo(gx + s * 0.6, gy - s * 0.1); c.moveTo(gx + s * 0.05, gy - s); c.lineTo(gx - s * 0.08, gy + s); c.stroke(); c.restore();
  };
  // 干將：細長的藍色直劍，護手兩邊掛著兩個環
  W.ganjiang = (c, L, now) => {
    const h = L * 0.2;
    box(c, -L * 0.022, -h, L * 0.044, h, "#2a3ab8", "#0a1050", 2, 3);
    c.strokeStyle = "#6a7af0"; c.lineWidth = 1.5; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-L * 0.022, -h * k / 5); c.lineTo(L * 0.022, -h * k / 5 - 3); c.stroke(); }
    dot(c, 0, 2, L * 0.03, "#2a3ab8", "#0a1050");
    // 護手＋兩個環
    poly(c, [[-L * 0.08, -h], [L * 0.08, -h], [L * 0.04, -h - L * 0.025], [-L * 0.04, -h - L * 0.025]], "#3a4ad0", "#0a1050", 2);
    for (const sx of [-1, 1]) { c.strokeStyle = "#1ab8e8"; c.lineWidth = 3; c.beginPath(); c.arc(sx * L * 0.09, -h + L * 0.02 + Math.sin(now / 240 + sx) * 2, L * 0.03, 0, Math.PI * 2); c.stroke(); }
    // 劍身：雙刃、中間有一道血槽
    poly(c, [[-L * 0.026, -h - L * 0.025], [L * 0.026, -h - L * 0.025], [L * 0.018, -L * 0.94], [0, -L], [-L * 0.018, -L * 0.94]], steel(c, -L * 0.026, 0, L * 0.026, 0, [[0, "#0a78c8"], [0.5, "#6ad8ff"], [1, "#0a88d8"]]), "#063a6a", 2);
    c.strokeStyle = "rgba(10,40,120,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -h - L * 0.04); c.lineTo(0, -L * 0.88); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-L * 0.012, -h - L * 0.05); c.lineTo(-L * 0.008, -L * 0.9); c.stroke();
  };
  // 莫邪：細長的紅色直劍，劍柄垂著捲曲的紅色劍穗
  W.moye = (c, L, now) => {
    const h = L * 0.2;
    box(c, -L * 0.022, -h, L * 0.044, h, "#7a0a18", "#2a0008", 2, 3);
    c.strokeStyle = "#c83a4a"; c.lineWidth = 1.5; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-L * 0.022, -h * k / 5); c.lineTo(L * 0.022, -h * k / 5 + 3); c.stroke(); }
    poly(c, [[-L * 0.07, -h], [L * 0.07, -h], [L * 0.03, -h - L * 0.025], [-L * 0.03, -h - L * 0.025]], "#9a0a1a", "#2a0008", 2);
    // 劍穗（捲捲的紅繩）
    const sw = Math.sin(now / 300) * 6;
    curve(c, [[0, 4], [L * 0.06, L * 0.06], [-L * 0.02 + sw * 0.3, L * 0.1], [-L * 0.08 + sw, L * 0.06], [-L * 0.06 + sw, L * 0.13], [-L * 0.12 + sw, L * 0.16]], "#e8202a", 3);
    dot(c, 0, 4, L * 0.022, "#e8202a", "#5a0008");
    poly(c, [[-L * 0.024, -h - L * 0.025], [L * 0.024, -h - L * 0.025], [L * 0.016, -L * 0.94], [0, -L], [-L * 0.016, -L * 0.94]], steel(c, -L * 0.024, 0, L * 0.024, 0, [[0, "#b80a1a"], [0.5, "#ff7a80"], [1, "#c81a2a"]]), "#4a0008", 2);
    c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-L * 0.01, -h - L * 0.05); c.lineTo(-L * 0.007, -L * 0.9); c.stroke();
  };
  // 村正：打刀——銀色的弧形刀身、刃口泛紅光，圓形的紅色鍔，鍔上燒著藍紫色的火，暗紅色的柄卷（菱形）
  W.muramasa = (c, L, now) => {
    const h = L * 0.24, bend = L * 0.08;
    // 柄：鮫皮底＋菱形柄卷
    box(c, -L * 0.03, -h, L * 0.06, h, "#e8e0d0", "#1a0a08", 2, 3);
    c.fillStyle = "#7a0a14"; for (let k = 0; k < 5; k++) { const y = -h + 4 + k * (h - 8) / 5; poly(c, [[-L * 0.03, y], [0, y + (h - 8) / 10], [L * 0.03, y], [0, y + (h - 8) / 5]], "#7a0a14"); }
    box(c, -L * 0.034, -L * 0.03, L * 0.068, L * 0.035, "#c8a040", "#3a2808", 1.5, 3);   // 柄頭
    // 鍔上的鬼火
    for (let k = 0; k < 3; k++) {
      const fh = L * (0.16 + 0.05 * Math.sin(now / 130 + k * 2)), fx = -L * 0.07 + k * L * 0.02;
      c.fillStyle = k === 1 ? "rgba(90,70,220,.85)" : "rgba(40,170,240,.75)";
      c.beginPath(); c.moveTo(fx - L * 0.035, -h - L * 0.01); c.quadraticCurveTo(fx - L * 0.06, -h - fh * 0.5, fx + Math.sin(now / 90 + k) * L * 0.02, -h - fh); c.quadraticCurveTo(fx + L * 0.03, -h - fh * 0.45, fx + L * 0.025, -h - L * 0.01); c.closePath(); c.fill();
    }
    // 鍔（紅色的圓環）
    c.strokeStyle = "#e8202a"; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -h - L * 0.01, L * 0.07, L * 0.025, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#5a0008"; c.lineWidth = 1.5; c.stroke();
    box(c, -L * 0.03, -h - L * 0.05, L * 0.06, L * 0.03, "#c8a040", "#3a2808", 1.5, 2);      // 鎺
    // 刀身：往刀背彎
    const top = [bend, -L];
    c.beginPath(); c.moveTo(-L * 0.026, -h - L * 0.05);
    c.quadraticCurveTo(-L * 0.02, -L * 0.62, top[0] - L * 0.006, top[1] + L * 0.04);
    c.lineTo(top[0], top[1]);
    c.quadraticCurveTo(L * 0.06, -L * 0.6, L * 0.028, -h - L * 0.05); c.closePath();
    c.fillStyle = steel(c, -L * 0.03, 0, L * 0.06, 0, [[0, "#9a9aa4"], [0.45, "#e8e8f0"], [0.75, "#c8c8d0"], [1, "#ff4050"]]); c.fill();
    c.strokeStyle = "#1a1a20"; c.lineWidth = 2; c.stroke();
    // 刃紋（波浪）＋紅色的刃光
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 1.5; c.beginPath();
    for (let k = 0; k <= 12; k++) { const t = k / 12, y = lerp(-h - L * 0.06, -L * 0.95, t), x = lerp(L * 0.016, bend * 0.9, t * t) + Math.sin(k * 1.9) * L * 0.006; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.save(); c.shadowColor = "#ff2030"; c.shadowBlur = 8 + 4 * Math.sin(now / 200); c.strokeStyle = "rgba(255,40,60,.9)"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(L * 0.028, -h - L * 0.05); c.quadraticCurveTo(L * 0.06, -L * 0.6, top[0], top[1]); c.stroke(); c.restore();
  };
  // 天叢雲：細長的紫色直劍，劍槽是淡紫色的光，T 字護手、鉤狀的柄頭，劍柄纏著雲
  W.amanomurakumo = (c, L, now) => {
    const h = L * 0.2;
    box(c, -L * 0.024, -h, L * 0.048, h, "#4a0a8a", "#1a0438", 2, 3);
    c.strokeStyle = "#4a0a8a"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-L * 0.02, L * 0.04, -L * 0.07, L * 0.03); c.stroke();     // 鉤狀柄頭
    poly(c, [[-L * 0.1, -h], [L * 0.1, -h], [L * 0.1, -h - L * 0.02], [L * 0.03, -h - L * 0.035], [-L * 0.03, -h - L * 0.035], [-L * 0.1, -h - L * 0.02]], "#5a1aa8", "#1a0438", 2);
    poly(c, [[-L * 0.03, -h - L * 0.035], [L * 0.03, -h - L * 0.035], [L * 0.02, -L * 0.93], [0, -L], [-L * 0.02, -L * 0.93]], steel(c, -L * 0.03, 0, L * 0.03, 0, [[0, "#3a0880"], [0.5, "#7a3ad0"], [1, "#4a10a0"]]), "#14022e", 2);
    // 劍槽的光
    c.save(); c.shadowColor = "#c8b8ff"; c.shadowBlur = 8; box(c, -L * 0.006, -L * 0.82, L * 0.012, L * 0.38, `rgba(200,190,255,${0.7 + 0.3 * Math.sin(now / 400)})`, null, 0, 3); c.restore();
    // 纏著劍柄的雲
    for (let k = 0; k < 3; k++) { const a = now / 600 + k * 2.1, cx = Math.cos(a) * L * 0.06, cy = -h * 0.5 + Math.sin(a) * L * 0.03; c.fillStyle = "rgba(180,190,240,.8)"; c.beginPath(); c.arc(cx, cy, L * 0.025, 0, Math.PI * 2); c.arc(cx + L * 0.02, cy - L * 0.01, L * 0.02, 0, Math.PI * 2); c.fill(); }
    curve(c, [[L * 0.03, -h - L * 0.02], [L * 0.08, -h - L * 0.06], [L * 0.06, -h - L * 0.1], [L * 0.1, -h - L * 0.14]], "rgba(180,190,240,.85)", 4);
  };
  // 格拉墨：巨劍——灰色的寬刃、橘色的血槽、華麗的金橘色護手（兩端捲起來）、橘色的柄和柄頭
  W.gram = (c, L, now) => {
    const h = L * 0.22;
    box(c, -L * 0.03, -h, L * 0.06, h, "#e87a1a", "#4a2004", 2, 3);
    c.strokeStyle = "#ffb84a"; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-L * 0.03, -h * k / 5); c.lineTo(L * 0.03, -h * k / 5 - 4); c.stroke(); }
    poly(c, [[-L * 0.05, 0], [L * 0.05, 0], [L * 0.03, L * 0.05], [-L * 0.03, L * 0.05]], "#e87a1a", "#4a2004", 2);   // 柄頭
    dot(c, 0, L * 0.025, L * 0.015, "#ffd84a");
    // 護手：兩端往下捲
    c.fillStyle = "#f0a020"; c.strokeStyle = "#4a2004"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-L * 0.04, -h); c.quadraticCurveTo(-L * 0.12, -h - L * 0.02, -L * 0.15, -h + L * 0.03); c.quadraticCurveTo(-L * 0.12, -h + L * 0.005, -L * 0.1, -h + L * 0.04); c.quadraticCurveTo(-L * 0.08, -h - L * 0.04, -L * 0.04, -h - L * 0.04);
    c.lineTo(L * 0.04, -h - L * 0.04); c.quadraticCurveTo(L * 0.08, -h - L * 0.04, L * 0.1, -h + L * 0.04); c.quadraticCurveTo(L * 0.12, -h + L * 0.005, L * 0.15, -h + L * 0.03); c.quadraticCurveTo(L * 0.12, -h - L * 0.02, L * 0.04, -h); c.closePath(); c.fill(); c.stroke();
    dot(c, 0, -h - L * 0.02, L * 0.022, "#ffe080", "#4a2004");
    // 劍身
    poly(c, [[-L * 0.06, -h - L * 0.04], [L * 0.06, -h - L * 0.04], [L * 0.055, -L * 0.9], [L * 0.02, -L], [-L * 0.03, -L * 0.98], [-L * 0.055, -L * 0.9]], steel(c, -L * 0.06, 0, L * 0.06, 0, [[0, "#9a9aa0"], [0.3, "#d8d8de"], [0.7, "#c0c0c8"], [1, "#8a8a92"]]), "#2a2a30", 2.5);
    // 橘色的血槽（發著光）
    c.save(); c.shadowColor = "#ff8a1a"; c.shadowBlur = 6 + 4 * Math.sin(now / 260); box(c, -L * 0.009, -L * 0.86, L * 0.018, L * 0.56, "#ff8a1a", null, 0, 4); c.restore();
    c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-L * 0.045, -h - L * 0.06); c.lineTo(-L * 0.042, -L * 0.88); c.stroke();
  };
  // 達因斯萊夫：藍色的直劍，劍身帶著紫色的影子；藍色的護手、紫色的柄頭（拔出來就一定要見血）
  W.dainsleif = (c, L, now) => {
    const h = L * 0.2;
    box(c, -L * 0.025, -h, L * 0.05, h, "#4a1a8a", "#14042e", 2, 3);
    c.strokeStyle = "#8a5ad0"; c.lineWidth = 1.5; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-L * 0.025, -h * k / 5); c.lineTo(L * 0.025, -h * k / 5 - 3); c.stroke(); }
    poly(c, [[-L * 0.045, 0], [L * 0.045, 0], [0, L * 0.06]], "#5a1aa0", "#14042e", 2);
    poly(c, [[-L * 0.11, -h + L * 0.005], [L * 0.11, -h + L * 0.005], [L * 0.09, -h - L * 0.025], [-L * 0.09, -h - L * 0.025]], "#1a9ae8", "#04305a", 2);
    // 紫色的影子（劍身後面錯開一點）
    poly(c, [[-L * 0.02, -h - L * 0.02], [L * 0.04, -h - L * 0.02], [L * 0.03, -L * 0.92], [L * 0.012, -L * 0.99], [-L * 0.01, -L * 0.92]], "rgba(90,30,170,.75)");
    poly(c, [[-L * 0.035, -h - L * 0.025], [L * 0.03, -h - L * 0.025], [L * 0.02, -L * 0.93], [0, -L], [-L * 0.022, -L * 0.93]], steel(c, -L * 0.035, 0, L * 0.03, 0, [[0, "#0a78c8"], [0.45, "#7ad8ff"], [1, "#1a98e8"]]), "#04305a", 2);
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-L * 0.014, -h - L * 0.04); c.lineTo(-L * 0.01, -L * 0.9); c.stroke();
    // 劍尖一滴紅（必須見血）
    dot(c, L * 0.002, -L * 0.96 + ((now / 30) % (L * 0.05)), L * 0.008, `rgba(220,20,40,${0.8})`);
  };
  function dot(c, x, y, r, fill, stroke) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); } }
  function weapon(id, c, x, y, len, ang, now) { if (!W[id]) return; c.save(); c.translate(x, y); c.rotate(ang); W[id](c, len, now); c.restore(); }

  // ====================== 劍鬼本體（方塊＋特徵） ======================
  //   r＝方塊的半徑（和戰鬥裡的 u.r 一樣）
  const G = {};
  // 蚩尤（宿主：天荒）——白方塊、深紅「尤」；黑色的牛角頭盔（角像兩片翅膀往上翹，裡面有暗紅的紋路）、額前一顆紅心形寶石、兩側紅色的護耳和往外彎的獠牙、下巴一條黑色的帶子
  G.chiyou = (c, x, y, r, now) => {
    const k = Math.sin(now / 500) * 0.03;
    // 角（翅膀狀）
    for (const s of [-1, 1]) {
      poly(c, [[x + s * r * 0.3, y - r * 0.85], [x + s * r * 0.9, y - r * 1.35], [x + s * r * 2.0, y - r * (1.55 + k)], [x + s * r * 1.55, y - r * 1.2], [x + s * r * 1.2, y - r * 0.55], [x + s * r * 0.95, y + r * 0.15], [x + s * r * 0.75, y - r * 0.45]], "#141014", "#000", 2);
      curve(c, [[x + s * r * 0.55, y - r * 0.95], [x + s * r * 1.05, y - r * 1.3], [x + s * r * 1.6, y - r * 1.42]], "#7a0a14", r * 0.08);
      curve(c, [[x + s * r * 0.95, y - r * 0.7], [x + s * r * 1.05, y - r * 0.25]], "#7a0a14", r * 0.07);
    }
    box(c, x - r, y - r, r * 2, r * 2, "#fffaf0", "#141014", 4, r * 0.3);
    // 頭盔的額甲
    poly(c, [[x - r * 0.95, y - r * 0.98], [x + r * 0.95, y - r * 0.98], [x + r * 0.7, y - r * 0.6], [x + r * 0.2, y - r * 0.72], [x, y - r * 0.5], [x - r * 0.2, y - r * 0.72], [x - r * 0.7, y - r * 0.6]], "#141014", "#000", 2);
    poly(c, [[x, y - r * 0.9], [x + r * 0.12, y - r * 0.78], [x, y - r * 0.64], [x - r * 0.12, y - r * 0.78]], "#c8141e", "#3a0004", 1.5);
    glyph(c, "尤", x, y + r * 0.05, r * 0.85, "#8a0010");
    // 護耳、獠牙
    for (const s of [-1, 1]) {
      c.fillStyle = "#e8202a"; c.beginPath(); c.ellipse(x + s * r * 1.0, y + r * 0.6, r * 0.28, r * 0.4, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#5a0008"; c.lineWidth = 2; c.stroke();
      poly(c, [[x + s * r * 1.1, y + r * 0.35], [x + s * r * 1.55, y + r * 0.1], [x + s * r * 1.35, y + r * 0.45], [x + s * r * 1.2, y + r * 0.75]], "#8a0010", "#3a0004", 1.5);
    }
    // 下巴的帶子
    poly(c, [[x - r * 0.8, y + r * 0.62], [x + r * 0.8, y + r * 0.52], [x + r * 0.8, y + r * 0.72], [x - r * 0.8, y + r * 0.82]], "#141014");
    c.strokeStyle = "#7a0a14"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.7); c.lineTo(x + r * 0.5, y + r * 0.62); c.stroke();
  };
  // 干將（宿主：渦沐）——紅方塊、白字「干」；頭上、兩側長出暗紅色的荊棘火焰（像王冠的框）
  G.ganjiang = (c, x, y, r, now) => {
    const f = (i) => Math.sin(now / 200 + i) * r * 0.05;
    for (const [dx, h, w] of [[-0.55, 0.85, 0.16], [-0.2, 1.1, 0.14], [0.2, 1.1, 0.14], [0.55, 0.85, 0.16]]) {
      poly(c, [[x + (dx - w) * r, y - r * 0.6], [x + dx * r + f(dx * 9), y - r * (1 + h)], [x + (dx + w) * r, y - r * 0.6]], "#7a0a14", "#3a0004", 1.5);
      curve(c, [[x + (dx + w * 0.3) * r, y - r * 0.75], [x + dx * r + f(dx * 9) * 0.6, y - r * (0.95 + h * 0.6)]], "#e8303a", r * 0.05);
    }
    box(c, x - r, y - r, r * 2, r * 2, "#c8141e", "#e8303a", 4, r * 0.3);
    glyph(c, "干", x, y + r * 0.05, r * 0.95, "#fff");
    for (const s of [-1, 1]) poly(c, [[x + s * r * 0.6, y + r * 0.4], [x + s * r * 1.6 + f(s), y + r * 0.35], [x + s * r * 0.75, y + r * 0.62]], "#7a0a14", "#3a0004", 1.5);
    c.strokeStyle = "#7a0a14"; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x, y + r * 0.9); c.lineTo(x, y + r * 1.25); c.stroke();
  };
  // 莫邪（宿主：柳桔）——淡藍紫色的方塊、白字「莫」；頭上兩支分岔的藍色角、兩側淡藍色的新月、臉上一條藍色鋸齒狀的面紋
  G.moye = (c, x, y, r, now) => {
    for (const s of [-1, 1]) {
      // 新月
      c.save(); c.translate(x + s * r * 1.15, y - r * 0.8); c.rotate(s * 0.4 + Math.sin(now / 700) * 0.05);
      c.fillStyle = "#9ad8ec"; c.beginPath(); c.arc(0, 0, r * 0.55, Math.PI * 0.5, Math.PI * 1.5, s > 0); c.arc(s * r * 0.2, 0, r * 0.42, Math.PI * 1.5, Math.PI * 0.5, s < 0); c.fill(); c.restore();
      // 分岔的角
      curve(c, [[x + s * r * 0.35, y - r * 0.85], [x + s * r * 0.38, y - r * 1.4]], "#3a4ad0", r * 0.09);
      curve(c, [[x + s * r * 0.37, y - r * 1.2], [x + s * r * 0.55, y - r * 1.45]], "#3a4ad0", r * 0.07);
      curve(c, [[x + s * r * 0.37, y - r * 1.25], [x + s * r * 0.2, y - r * 1.5]], "#3a4ad0", r * 0.07);
    }
    c.strokeStyle = "#9ad8ec"; c.lineWidth = r * 0.08; c.beginPath(); c.arc(x, y - r * 1.05, r * 0.22, Math.PI, 0); c.stroke();
    box(c, x - r, y - r, r * 2, r * 2, "#aab4f0", "#9a9aa8", 4, r * 0.3);
    // 面紋（鋸齒）
    c.strokeStyle = "#3a4ad0"; c.lineWidth = r * 0.08; c.lineJoin = "round"; c.beginPath();
    c.moveTo(x - r * 0.8, y - r * 0.45); c.lineTo(x - r * 0.5, y - r * 0.6); c.lineTo(x - r * 0.25, y - r * 0.35); c.lineTo(x, y - r * 0.5); c.lineTo(x + r * 0.25, y - r * 0.35); c.lineTo(x + r * 0.5, y - r * 0.6); c.lineTo(x + r * 0.8, y - r * 0.45); c.lineTo(x + r * 0.55, y - r * 0.15); c.lineTo(x + r * 0.2, y - r * 0.1); c.lineTo(x, y - r * 0.25); c.lineTo(x - r * 0.2, y - r * 0.1); c.lineTo(x - r * 0.55, y - r * 0.15); c.closePath(); c.stroke();
    glyph(c, "莫", x, y + r * 0.3, r * 0.8, "#fff");
  };
  // 村正（宿主：鬼原）——灰方塊、深紅「正」；右側戴著（半掛著）一張紅色的鬼面（兩支長角、藍眼、獠牙），左側紅色的破袖、胸前一條黑帶
  G.muramasa = (c, x, y, r, now) => {
    // 破破爛爛的紅袖（左）
    for (let k = 0; k < 5; k++) { const a = Math.PI + 0.25 - k * 0.12 + Math.sin(now / 300 + k) * 0.04; curve(c, [[x - r * 0.8, y + r * 0.1], [x - r * 0.8 + Math.cos(a) * r * 0.9, y + r * 0.25 + Math.sin(a) * r * 0.9 + k * r * 0.12]], k % 2 ? "#e8202a" : "#b8101e", r * 0.12); }
    box(c, x - r, y - r, r * 2, r * 2, "#7a7a7e", "#3a3a40", 4, r * 0.3);
    glyph(c, "正", x - r * 0.15, y + r * 0.15, r * 0.9, "#8a1a24");
    // 黑帶
    poly(c, [[x + r * 0.1, y + r * 1.05], [x + r * 1.25, y + r * 0.05], [x + r * 1.4, y + r * 0.25], [x + r * 0.35, y + r * 1.2]], "#141014");
    // 鬼面
    const mx = x + r * 0.55, my = y - r * 0.35, s = r * 0.7, tilt = 0.15 + Math.sin(now / 900) * 0.03;
    c.save(); c.translate(mx, my); c.rotate(tilt);
    for (const d of [-1, 1]) curve(c, [[d * s * 0.45, -s * 0.6], [d * s * 0.6, -s * 1.2], [d * s * 0.45, -s * 1.9]], "#7a1a2a", s * 0.16);
    poly(c, [[-s * 0.85, -s * 0.55], [-s * 0.4, -s * 0.85], [s * 0.4, -s * 0.85], [s * 0.85, -s * 0.55], [s * 0.9, s * 0.2], [s * 0.55, s * 0.75], [0, s * 0.95], [-s * 0.55, s * 0.75], [-s * 0.9, s * 0.2]], "#8a1a2e", "#e8202a", 3);
    // 眉、眼（藍）、鼻、嘴（獠牙）
    for (const d of [-1, 1]) {
      poly(c, [[d * s * 0.1, -s * 0.25], [d * s * 0.6, -s * 0.45], [d * s * 0.55, -s * 0.3]], "#3a0a10");
      poly(c, [[d * s * 0.18, -s * 0.12], [d * s * 0.55, -s * 0.28], [d * s * 0.5, -s * 0.02]], "#fff", "#1a0004", 1.5);
      dot(c, d * s * 0.38, -s * 0.13, s * 0.08, "#1aa0e8");
    }
    poly(c, [[-s * 0.1, s * 0.05], [s * 0.1, s * 0.05], [0, s * 0.22]], "#e8202a");
    poly(c, [[-s * 0.55, s * 0.35], [s * 0.6, s * 0.28], [s * 0.4, s * 0.62], [-s * 0.4, s * 0.62]], "#141014");
    for (let k = 0; k < 4; k++) poly(c, [[-s * 0.35 + k * s * 0.2, s * 0.33], [-s * 0.25 + k * s * 0.2, s * 0.33], [-s * 0.3 + k * s * 0.2, s * 0.48]], "#fff");
    c.restore();
  };
  // 天叢雲（宿主：物哀）——白方塊、紫框、紫字「天」；上緣掛著一條注連繩（紫色的繩結），兩隻暗紫色的骨爪從上面垂下來，肩上冒出淡紫色的雲
  G.amanomurakumo = (c, x, y, r, now) => {
    for (const s of [-1, 1]) {
      // 雲（從肩膀往外飄）
      for (let k = 0; k < 4; k++) { const t = (now / 1400 + k * 0.25) % 1, cx = x + s * r * (0.9 + t * 1.2), cy = y - r * 0.6 - t * r * 0.5; c.fillStyle = `rgba(170,180,235,${0.85 * (1 - t)})`; c.beginPath(); c.arc(cx, cy, r * (0.28 + t * 0.2), 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#aab4ec"; c.beginPath(); c.moveTo(x + s * r * 0.8, y - r * 0.7); c.quadraticCurveTo(x + s * r * 1.6, y - r * 1.1, x + s * r * 1.9, y - r * 0.6); c.quadraticCurveTo(x + s * r * 1.5, y - r * 0.5, x + s * r * 1.2, y - r * 0.2); c.closePath(); c.fill();
    }
    box(c, x - r, y - r, r * 2, r * 2, "#fbf6ff", "#9a4aa8", 4, r * 0.3);
    glyph(c, "天", x, y + r * 0.12, r * 0.85, "#5a1aa8");
    // 骨爪
    for (const s of [-1, 1]) {
      const sw = Math.sin(now / 500 + s) * r * 0.05;
      curve(c, [[x + s * r * 0.85, y - r * 0.75], [x + s * r * 1.05, y - r * 0.2], [x + s * r * 0.95 + sw, y + r * 0.5], [x + s * r * 1.05 + sw, y + r * 1.1]], "#5a1aa8", r * 0.16);
      for (const j of [0.05, 0.55]) dot(c, x + s * r * (1.0 + (j > 0.3 ? -0.02 : 0.05)) + sw * j, y - r * 0.2 + j * r * 1.1, r * 0.1, "#5a1aa8");
      for (const d of [-0.18, 0, 0.18]) curve(c, [[x + s * r * 1.05 + sw, y + r * 1.1], [x + s * r * (1.05 + d) + sw, y + r * 1.35], [x + s * r * (1.0 + d * 1.6) + sw, y + r * 1.42]], "#5a1aa8", r * 0.07);
    }
    // 注連繩
    c.strokeStyle = "#5a1aa8"; c.lineWidth = r * 0.07;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x - r * 0.75 + k * r * 0.3, y - r * 0.88, r * 0.16, r * 0.09, 0, 0, Math.PI * 2); c.stroke(); }
  };
  // 格拉墨（宿主：尼伯龍根）——白方塊、金黃色的框；右邊蓋著一顆灰色的龍頭骨（角、黑眼窩、牙），左邊張開暗紅色的翅膀、紅色的尖刺往外放射
  G.gram = (c, x, y, r, now) => {
    const fl = Math.sin(now / 400) * 0.06;
    // 紅色的尖刺（放射）
    for (const [a, l] of [[Math.PI * 1.08, 1.9], [Math.PI * 0.98, 2.1], [Math.PI * 0.88, 1.8]]) { const aa = a + fl; poly(c, [[x - r * 0.4, y + r * 0.0], [x - r * 0.4 + Math.cos(aa + 0.08) * r * l * 0.5, y + Math.sin(aa + 0.08) * r * l * 0.5], [x - r * 0.4 + Math.cos(aa) * r * l * 1.05, y + Math.sin(aa) * r * l * 1.05], [x - r * 0.4 + Math.cos(aa - 0.08) * r * l * 0.5, y + Math.sin(aa - 0.08) * r * l * 0.5]], "#e8202a"); }
    // 暗紅的翅膀（膜）
    poly(c, [[x - r * 0.2, y - r * 0.3], [x - r * 0.75, y - r * 1.3], [x - r * 0.35, y - r * 1.0], [x - r * 0.1, y - r * 1.25], [x + r * 0.1, y - r * 0.8], [x + r * 0.1, y + r * 0.6], [x - r * 0.5, y + r * 0.9], [x - r * 0.2, y + r * 0.35], [x - r * 0.75, y + r * 0.2]], "#7a0a14", "#3a0004", 2);
    box(c, x - r, y - r, r * 2, r * 2, "rgba(255,250,240,.85)", "#f0c020", 4, r * 0.3);
    poly(c, [[x - r * 0.3, y - r * 0.5], [x - r * 0.95, y - r * 1.2], [x - r * 0.45, y - r * 0.95], [x - r * 0.15, y - r * 1.2], [x + r * 0.05, y - r * 0.6], [x - r * 0.05, y + r * 0.5], [x - r * 0.6, y + r * 0.75], [x - r * 0.35, y + r * 0.2]], "#8a1a24", "#3a0004", 2);
    // 龍頭骨
    const sx = x + r * 0.35, sy = y - r * 0.2;
    poly(c, [[sx - r * 0.45, sy - r * 0.2], [sx - r * 0.25, sy - r * 1.15], [sx - r * 0.05, sy - r * 0.5], [sx + r * 0.2, sy - r * 1.0], [sx + r * 0.3, sy - r * 0.45], [sx + r * 0.75, sy - r * 0.35], [sx + r * 0.5, sy - r * 0.1], [sx + r * 1.15, sy + r * 0.9], [sx + r * 0.85, sy + r * 1.05], [sx + r * 0.2, sy + r * 0.45], [sx - r * 0.35, sy + r * 0.3]], "#8a8a8e", "#3a3a40", 2);
    c.fillStyle = "#0a0a0a"; c.beginPath(); c.ellipse(sx + r * 0.02, sy - r * 0.05, r * 0.18, r * 0.13, 0.3, 0, Math.PI * 2); c.fill();
    dot(c, sx + r * 0.04, sy - r * 0.05, r * 0.04, `rgba(255,120,30,${0.5 + 0.5 * Math.sin(now / 300)})`);
    for (let k = 0; k < 4; k++) poly(c, [[sx + r * (0.35 + k * 0.17), sy + r * (0.42 + k * 0.13)], [sx + r * (0.42 + k * 0.17), sy + r * (0.48 + k * 0.13)], [sx + r * (0.3 + k * 0.17), sy + r * (0.6 + k * 0.13)]], "#e8e8e0", "#3a3a40", 1);
  };
  // 達因斯萊夫（宿主：達里恩）——白方塊、紫框；頭頂紅色的髮飾（火焰般的羽、紅寶石），紅鍊從額前垂成 V 字，兩側披著暗紅色的斗篷（紅色的毛邊、黃色的內襯）
  G.dainsleif = (c, x, y, r, now) => {
    const sw = Math.sin(now / 600) * r * 0.04;
    for (const s of [-1, 1]) {
      // 斗篷
      poly(c, [[x + s * r * 0.55, y - r * 0.7], [x + s * r * 1.25, y - r * 0.6], [x + s * r * 1.45 + sw * s, y + r * 1.4], [x + s * r * 1.05 + sw * s, y + r * 1.3], [x + s * r * 0.75, y + r * 1.55], [x + s * r * 0.6, y - r * 0.1]], "#7a0a14", "#3a0004", 2);
      curve(c, [[x + s * r * 0.62, y - r * 0.2], [x + s * r * 0.85, y + r * 0.8], [x + s * r * 0.8, y + r * 1.45]], "#f0d020", r * 0.08);
      for (const d of [0.95, 1.15]) curve(c, [[x + s * r * d, y - r * 0.3], [x + s * r * (d + 0.05), y + r * 0.6], [x + s * r * (d + 0.08), y + r * 1.2]], "#e8202a", r * 0.04);
      // 肩上的毛邊
      c.fillStyle = "#8a0a18"; c.beginPath(); for (let k = 0; k <= 8; k++) { const t = k / 8, px = x + s * r * (0.5 + t * 0.85), py = y - r * (0.75 - Math.sin(t * Math.PI) * 0.25) + (k % 2 ? r * 0.12 : 0); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineTo(x + s * r * 1.3, y - r * 0.25); c.lineTo(x + s * r * 0.55, y - r * 0.3); c.closePath(); c.fill(); c.strokeStyle = "#e8202a"; c.lineWidth = 2; c.stroke();
    }
    box(c, x - r, y - r, r * 2, r * 2, "#fffaf0", "#4a1a8a", 4, r * 0.3);
    // 紅鍊（V 字）＋寶石
    c.strokeStyle = "#c8141e"; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x - r * 0.65, y - r * 0.6); c.quadraticCurveTo(x - r * 0.3, y + r * 0.1, x, y + r * 0.2); c.quadraticCurveTo(x + r * 0.3, y + r * 0.1, x + r * 0.65, y - r * 0.6); c.stroke();
    dot(c, x, y + r * 0.22, r * 0.1, "#e8202a", "#5a0008");
    // 頭頂的髮飾
    const fx = x, fy = y - r * 1.0;
    for (const [a, l] of [[-Math.PI / 2, 0.85], [-Math.PI / 2 - 0.7, 0.6], [-Math.PI / 2 + 0.7, 0.6]]) { const aa = a + Math.sin(now / 250 + a) * 0.06; poly(c, [[fx + Math.cos(aa - 0.5) * r * 0.12, fy + Math.sin(aa - 0.5) * r * 0.12], [fx + Math.cos(aa) * r * l, fy + Math.sin(aa) * r * l], [fx + Math.cos(aa + 0.5) * r * 0.12, fy + Math.sin(aa + 0.5) * r * 0.12]], "#e8202a", "#7a0008", 1.5); }
    for (const s of [-1, 1]) curve(c, [[fx + s * r * 0.12, fy], [fx + s * r * 0.6, fy - r * 0.15], [fx + s * r * 0.85, fy - r * 0.45]], "#e8202a", r * 0.08);
    dot(c, fx, fy, r * 0.13, "#e8202a", "#5a0008");
    dot(c, fx - r * 0.03, fy - r * 0.04, r * 0.04, "rgba(255,255,255,.8)");
  };

  // 設定（名字、宿主、武器的位置）
  const INFO = {
    chiyou: { name: "蚩尤", host: "天荒", school: "崙山" },
    ganjiang: { name: "干將", host: "渦沐", school: "崙山", pair: "moye" },
    moye: { name: "莫邪", host: "柳桔", school: "崙山", pair: "ganjiang" },
    muramasa: { name: "村正", host: "鬼原", school: "紅蓮流" },
    amanomurakumo: { name: "天叢雲", host: "物哀", school: "紅蓮流" },
    gram: { name: "格拉墨", host: "尼伯龍根", school: "埃里托德" },
    dainsleif: { name: "達因斯萊夫", host: "達里恩", school: "埃里托德" },
  };
  // 畫一個劍鬼：本體＋浮在右手邊的武器（干將莫邪的武器交叉：干將拿藍劍、莫邪拿紅劍——照設計圖）
  const WEAPON_OF = { chiyou: "chiyou", ganjiang: "ganjiang", moye: "moye", muramasa: "muramasa", amanomurakumo: "amanomurakumo", gram: "gram", dainsleif: "dainsleif" };
  const LEN = { chiyou: 2.6, ganjiang: 3.0, moye: 3.0, muramasa: 3.0, amanomurakumo: 3.1, gram: 3.2, dainsleif: 2.9 };
  function drawGhost(id, c, x, y, r, now, o = {}) {
    const side = id === "ganjiang" ? -1 : 1, fl = Math.sin(now / 420 + x * 0.01) * r * 0.06;
    const wx = x + side * r * 1.75, wy = y + r * 1.25 + fl, ang = side * (0.35 + Math.sin(now / 900) * 0.04);
    if (o.weapon !== false && side < 0) weapon(WEAPON_OF[id], c, wx, wy, r * LEN[id], ang, now);
    G[id](c, x, y, r, now);
    if (o.weapon !== false && side > 0) weapon(WEAPON_OF[id], c, wx, wy, r * LEN[id], ang, now);
  }
  R.SwGhosts = Object.fromEntries(Object.keys(INFO).map((id) => [id, { ...INFO[id], draw: (c, x, y, r, now, o) => drawGhost(id, c, x, y, r, now, o) }]));
  R.SwGhostWeapon = Object.fromEntries(Object.keys(W).map((id) => [id, (c, x, y, len, ang, now) => weapon(id, c, x, y, len, ang, now)]));
  // 之後做成敵人時：R.EnemyArt["swg_蚩尤的 id"]
  for (const id of Object.keys(INFO)) A["swg_" + id] = (c, u, p, now) => { c.globalAlpha = u.alive === false ? 0.3 : 1; drawGhost(id, c, p.x, p.y + Math.sin(now / 380) * 1.5, u.r, now); c.globalAlpha = 1; };
})();
