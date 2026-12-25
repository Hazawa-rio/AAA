/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/am06661-art.js": "20261225230615" });
// #AM06661 共同地獄的場景（使用者 11/26：試做 AM 的場景）——一個夜晚的郊區
//   floor：地面（草地、街道、公路、四個地獄的地面）；objects：紡紗機、線團、翻覆的車、總機處、帳篷、營火、舞台、觀眾、小房子；
//   dark：黑幕——只看得到身邊一圈；遠處只剩零星的光（壞掉的路燈、營火、舞台的燈、監視器、紡紗機的紅燈），看得到光、看不到光旁邊是什麼。
(function () {
  const R = (window.RPG = window.RPG || {});
  const Hs = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  let g, now, X0, Y0, text;
  const vis = (x, y, m = 160) => x > X0 - m && x < X0 + 1280 + m && y > Y0 - m && y < Y0 + 720 + m;
  const rect = (x, y, w, h, f, s, lw = 2) => { if (f) { g.fillStyle = f; g.fillRect(x, y, w, h); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
  const circ = (x, y, r, f, s, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const ell = (x, y, rx, ry, f) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = f; g.fill(); };
  // 路燈：有幾盞是壞的（一閃一閃、偶爾全暗）
  const lampOn = (i, t) => (i % 3 === 0 ? (Math.sin(t / 90 + i) > 0.2 && Math.sin(t / 1300 + i * 3) > -0.6) : true);

  function tree(x, y, r, i) {
    ell(x + 6, y + r * 0.7, r, r * 0.35, "rgba(0,0,0,.35)");
    g.fillStyle = "#1a1410"; g.fillRect(x - 5, y, 10, r * 0.7);
    circ(x, y - r * 0.2, r, i % 2 ? "#0f1c16" : "#12201a"); circ(x - r * 0.4, y - r * 0.5, r * 0.6, "#142619"); circ(x + r * 0.45, y - r * 0.45, r * 0.55, "#10201a");
  }

  function floor(M) {
    rect(X0, Y0, 1280, 720, "#0b1013");
    // 雜草
    for (let i = 0; i < 700; i++) { const x = Hs(i, 1) * M.w, y = Hs(i, 2) * M.h; if (!vis(x, y)) continue; g.strokeStyle = "rgba(40,60,50,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 8); g.moveTo(x + 3, y); g.lineTo(x + 5, y - 7); g.stroke(); }
    // 地獄的地面
    const A = M.areas;
    rect(A.camp.x, A.camp.y, A.camp.w, A.camp.h, "#151a12");
    rect(A.stage.x, A.stage.y, A.stage.w, A.stage.h, "#17141a");
    rect(A.house.x, A.house.y, A.house.w, A.house.h, "#10170f");
    // 街道：柏油、斑馬線、褪色的中線、人行道
    for (const s of M.streets) {
      rect(s.x - 18, s.y - 18, s.w + 36, s.h + 36, "#2a2a2e");
      rect(s.x, s.y, s.w, s.h, "#18191d");
      g.strokeStyle = "rgba(200,180,90,.35)"; g.lineWidth = 4; g.setLineDash([40, 40]); g.beginPath();
      if (s.w > s.h) { g.moveTo(s.x, s.y + s.h / 2); g.lineTo(s.x + s.w, s.y + s.h / 2); } else { g.moveTo(s.x + s.w / 2, s.y); g.lineTo(s.x + s.w / 2, s.y + s.h); }
      g.stroke(); g.setLineDash([]);
    }
    // 紡紗機的廣場：碎掉的柏油、往外拉的紡線（紅）
    const P = A.plaza, m = M.machineAt;
    circ(m.x, m.y, 420, "#151217");
    for (let i = 0; i < 40; i++) { const a = Hs(i, 5) * Math.PI * 2, r = 220 + Hs(i, 6) * 200; g.strokeStyle = "rgba(60,50,60,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r); g.lineTo(m.x + Math.cos(a + 0.05) * (r + 40), m.y + Math.sin(a + 0.05) * (r + 40)); g.stroke(); }
    // 公路（柯莉）：雙黃線、護欄、輪胎痕
    const hw = M.highway;
    rect(hw.x, hw.y - 10, hw.w, hw.h + 20, "#2a2a2e"); rect(hw.x, hw.y, hw.w, hw.h, "#1c1d22");
    g.strokeStyle = "rgba(220,190,60,.55)"; g.lineWidth = 3; for (const d of [-5, 5]) { g.beginPath(); g.moveTo(hw.x, hw.y + hw.h / 2 + d); g.lineTo(hw.x + hw.w, hw.y + hw.h / 2 + d); g.stroke(); }
    g.strokeStyle = "rgba(220,220,220,.35)"; g.setLineDash([30, 30]); for (const yy of [hw.y + 24, hw.y + hw.h - 24]) { g.beginPath(); g.moveTo(hw.x, yy); g.lineTo(hw.x + hw.w, yy); g.stroke(); } g.setLineDash([]);
    for (const yy of [hw.y - 14, hw.y + hw.h + 8]) { rect(hw.x, yy, hw.w, 6, "#5a5a60"); for (let x = hw.x; x < hw.x + hw.w; x += 60) rect(x, yy - 4, 6, 14, "#4a4a50"); }
    g.strokeStyle = "rgba(10,10,10,.7)"; g.lineWidth = 8; g.beginPath(); g.moveTo(400, hw.y + 120); g.bezierCurveTo(520, hw.y + 100, 560, hw.y + 20, 640, hw.y - 20); g.stroke();
    // 露營區：泥土小徑、營火的灰
    g.strokeStyle = "#221d14"; g.lineWidth = 46; g.lineCap = "round"; g.beginPath(); g.moveTo(1900, 640); g.lineTo(2750, 640); g.lineTo(3150, 560); g.stroke(); g.lineCap = "butt";
    // 演唱會：場地的草被踩平、散落的紙杯和螢光棒
    for (let i = 0; i < 70; i++) { const x = A.stage.x + Hs(i, 8) * A.stage.w, y = A.stage.y + 100 + Hs(i, 9) * 560; if (!vis(x, y)) continue; if (i % 3) rect(x, y, 6, 8, "rgba(200,200,190,.4)"); else { g.strokeStyle = ["rgba(120,255,200,.5)", "rgba(255,120,200,.5)"][i % 2]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 4); g.stroke(); } }
    // 小房子：院子的草皮、木柵欄、屋內的木地板
    const hb = M.houseBox;
    rect(hb.x - 120, hb.y - 120, hb.w + 240, hb.h + 240, "#122013");
    for (let x = hb.x - 120; x <= hb.x + hb.w + 120; x += 24) { rect(x, hb.y - 120, 6, 22, "#3a3428"); rect(x, hb.y + hb.h + 98, 6, 22, "#3a3428"); }
    rect(hb.x, hb.y, hb.w, hb.h, "#2a2218");
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.5; for (let y = hb.y; y < hb.y + hb.h; y += 22) { g.beginPath(); g.moveTo(hb.x, y); g.lineTo(hb.x + hb.w, y); g.stroke(); }
    // 地獄的名字（只在走近的時候看得到；黑幕會蓋住）
    for (const a of Object.values(A)) if (a.who && vis(a.x + a.w / 2, a.y + 40)) text(a.name, a.x + a.w / 2, a.y + 40, "rgba(220,200,200,.5)", 16, 900);
  }

  function objects(M, Q) {
    // ===== 樹林（公路兩側、露營區周圍、四處） =====
    for (let i = 0; i < 160; i++) {
      const x = 200 + Hs(i, 11) * 1300, y = 200 + Hs(i, 12) * 900; if (!vis(x, y)) continue;
      if (y > M.highway.y - 60 && y < M.highway.y + M.highway.h + 50) continue;
      if (Math.hypot(x - M.wreck.x, y - M.wreck.y) < 150 || Math.hypot(x - M.booth.x, y - M.booth.y) < 150) continue;
      tree(x, y, 26 + Hs(i, 13) * 18, i);
    }
    for (let i = 0; i < 60; i++) { const x = 2100 + Hs(i, 14) * 1300, y = 200 + Hs(i, 15) * 900; if (!vis(x, y) || Math.hypot(x - M.fire.x, y - M.fire.y) < 300 || M.tents.some((t) => Math.hypot(x - t.x, y - t.y) < 110) || (y > 580 && y < 700)) continue; tree(x, y, 30, i); }
    // ===== 翻覆的車（野獸造成的意外）＋地上的抓痕 =====
    const w = M.wreck;
    if (vis(w.x, w.y, 200)) {
      g.save(); g.translate(w.x, w.y); g.rotate(0.5);
      rect(-70, -34, 140, 68, "#3a4a5a", "#1a2028", 3); rect(-40, -26, 70, 52, "#1a2430"); for (const [cx, cy] of [[-46, -38], [46, -38], [-46, 38], [46, 38]]) circ(cx, cy, 12, "#111", "#333", 2);
      g.restore();
      g.strokeStyle = "rgba(120,30,30,.6)"; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(w.x - 120 + k * 10, w.y + 70); g.lineTo(w.x - 60 + k * 10, w.y + 110); g.stroke(); }
      // 掉在地上的手機，螢幕還亮著
      rect(w.x + 90, w.y + 40, 12, 20, "#111"); rect(w.x + 92, w.y + 43, 8, 13, `rgba(160,220,255,${0.5 + 0.5 * Math.abs(Math.sin(now / 250))})`);
    }
    // ===== 總機處（南邊樹林裡的小亭子） =====
    const b = M.booth;
    if (vis(b.x, b.y, 200)) {
      rect(b.x - 90, b.y - 120, 180, 110, "#2a2a22", "#4a4a3a", 3);
      for (let i = 0; i < 16; i++) { const on = Math.sin(now / 140 + i * 1.7) > 0.4; rect(b.x - 76 + (i % 8) * 19, b.y - 104 + Math.floor(i / 8) * 18, 12, 9, on ? "#ffd84a" : "#3a2a10"); }
      rect(b.x - 70, b.y - 60, 140, 30, "#1a1a14"); g.strokeStyle = "#8a6a2a"; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(b.x - 60 + k * 24, b.y - 58); g.quadraticCurveTo(b.x - 50 + k * 24, b.y - 20, b.x - 40 + k * 20, b.y - 34); g.stroke(); }
      text("總機處", b.x, b.y - 132, "rgba(255,216,74,.7)", 12, 900);
    }
    // ===== 露營區：帳篷、營火、掛在樹上的燈 =====
    for (const [i, t] of M.tents.entries()) {
      if (!vis(t.x, t.y, 150)) continue;
      ell(t.x + 8, t.y + 36, 70, 16, "rgba(0,0,0,.35)");
      g.fillStyle = ["#3a4a2a", "#4a3a2a", "#2a3a4a"][i % 3]; g.beginPath(); g.moveTo(t.x - 66, t.y + 34); g.lineTo(t.x, t.y - 46); g.lineTo(t.x + 66, t.y + 34); g.closePath(); g.fill();
      g.fillStyle = "#0e0c0a"; g.beginPath(); g.moveTo(t.x - 16, t.y + 34); g.lineTo(t.x, t.y - 6); g.lineTo(t.x + 16, t.y + 34); g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(t.x, t.y - 46); g.lineTo(t.x, t.y + 34); g.stroke();
    }
    const f = M.fire;
    if (vis(f.x, f.y, 200)) {
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; circ(f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 22, 9, "#4a4a46"); }
      rect(f.x - 28, f.y - 4, 56, 8, "#3a2414"); rect(f.x - 4, f.y - 28, 8, 56, "#3a2414");
      for (let k = 0; k < 5; k++) { const h = 30 + 16 * Math.abs(Math.sin(now / 120 + k * 1.3)); g.fillStyle = k % 2 ? "rgba(255,140,30,.9)" : "rgba(255,210,90,.9)"; g.beginPath(); g.moveTo(f.x - 16 + k * 8, f.y); g.quadraticCurveTo(f.x - 12 + k * 8, f.y - h * 0.6, f.x - 12 + k * 8 + Math.sin(now / 80 + k) * 4, f.y - h); g.quadraticCurveTo(f.x - 6 + k * 8, f.y - h * 0.5, f.x - 4 + k * 8, f.y); g.closePath(); g.fill(); }
      for (const [x, y] of [[f.x - 140, f.y + 50], [f.x + 130, f.y + 60]]) rect(x - 50, y - 10, 100, 20, "#3a2a1a", "#1a1008", 2);    // 圍著火的木頭
    }
    // ===== 露天演唱會：舞台、桁架、喇叭、觀眾 =====
    const st = M.solids[5];
    if (vis(st.x + st.w / 2, st.y, 600)) {
      rect(st.x, st.y, st.w, st.h, "#1e1a22", "#3a3440", 3);
      for (let x = st.x; x < st.x + st.w; x += 40) { g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, st.y); g.lineTo(x, st.y + st.h); g.stroke(); }
      // 桁架（三角格子）
      for (const x of [st.x - 30, st.x + st.w + 10]) { rect(x, st.y - 160, 20, 300, null, "#6a6a72", 3); for (let y = st.y - 160; y < st.y + 140; y += 24) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y + 24); g.stroke(); } }
      rect(st.x - 30, st.y - 170, st.w + 60, 18, null, "#6a6a72", 3);
      for (const x of [st.x - 90, st.x + st.w + 30]) { rect(x, st.y - 40, 60, 110, "#101014", "#3a3a40", 2); circ(x + 30, st.y, 18, "#1a1a1e", "#4a4a50", 2); circ(x + 30, st.y + 44, 12, "#1a1a1e", "#4a4a50", 2); }
      // 舞台中央：綁著瑟拉的柱子和繩子
      const sx = st.x + st.w / 2 - 40, sy = st.y + 40;
      rect(sx - 6, sy - 70, 12, 110, "#4a3a2a");
      g.strokeStyle = "#c8b890"; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sx - 26, sy - 40 + k * 14); g.lineTo(sx + 26, sy - 34 + k * 14); g.stroke(); }
      // 麥克風架倒在地上
      g.strokeStyle = "#8a8a92"; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 120, sy + 30); g.lineTo(sx + 200, sy + 10); g.stroke(); circ(sx + 204, sy + 9, 6, "#2a2a2e");
    }
    for (const [i, c] of M.crowd.entries()) {
      if (!vis(c.x, c.y)) continue;
      const sway = Math.sin(now / 900 + i) * 1.5;
      ell(c.x + 3, c.y + 18, 16, 6, "rgba(0,0,0,.4)");
      rect(c.x - 13 + sway, c.y - 13, 26, 26, "#24222a", "#3a3842", 2);
      rect(c.x - 7 + sway, c.y - 10, 14, 4, "#14121a");              // 背對著你（看不到臉）
    }
    // ===== 有電腦的小房子：牆、窗、監視器牆、書桌 =====
    const hb = M.houseBox;
    if (vis(hb.x + hb.w / 2, hb.y + hb.h / 2, 500)) {
      for (const s of M.solids.slice(0, 5)) rect(s.x, s.y, s.w, s.h, "#3a3228", "#5a4a38", 1.5);
      g.fillStyle = "#2a2220"; g.beginPath(); g.moveTo(hb.x - 30, hb.y); g.lineTo(hb.x + hb.w / 2, hb.y - 90); g.lineTo(hb.x + hb.w + 30, hb.y); g.closePath(); g.fill();
      for (const x of [hb.x + 80, hb.x + hb.w - 140]) rect(x, hb.y + hb.h - 6, 60, 12, "rgba(150,200,255,.25)");
      // 監視器牆：每一格是一個地獄
      const mx = hb.x + hb.w - 210, my = hb.y + 30;
      const scenes = ["#2a3a5a", "#5a3a1a", "#4a1a3a", "#1a1a1a"];
      for (let i = 0; i < 6; i++) {
        const x = mx + (i % 3) * 64, y = my + Math.floor(i / 3) * 50;
        rect(x, y, 58, 44, "#0a0a0c", "#4a4a50", 2);
        const flick = 0.5 + 0.4 * Math.abs(Math.sin(now / (200 + i * 30) + i));
        g.fillStyle = scenes[i % 4]; g.globalAlpha = flick; g.fillRect(x + 3, y + 3, 52, 38); g.globalAlpha = 1;
        g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 3, y + 6 + k * 6 + ((now / 40) % 6)); g.lineTo(x + 55, y + 6 + k * 6 + ((now / 40) % 6)); g.stroke(); }
      }
      rect(mx - 10, my + 110, 200, 30, "#3a2a1a", "#1a1008", 2);
      // 散落的設計圖
      for (let k = 0; k < 7; k++) { const x = hb.x + 40 + Hs(k, 21) * 300, y = hb.y + 140 + Hs(k, 22) * 200; g.save(); g.translate(x, y); g.rotate(Hs(k, 23) - 0.5); rect(-20, -14, 40, 28, "#dfe8f0"); g.strokeStyle = "rgba(40,90,180,.6)"; g.lineWidth = 1; g.strokeRect(-14, -8, 18, 14); g.beginPath(); g.arc(10, 0, 6, 0, Math.PI * 2); g.stroke(); g.restore(); }
    }
    // ===== 路燈 =====
    M.lamps.forEach((l, i) => { if (!vis(l.x, l.y)) return; rect(l.x - 3, l.y - 70, 6, 76, "#2a2a2e"); rect(l.x - 3, l.y - 70, 26, 5, "#2a2a2e"); circ(l.x + 22, l.y - 64, 7, lampOn(i, now) ? "#ffe8b0" : "#3a3a30"); });
    // ===== 紡紗機：巨大的紡車＋機櫃，紡線拉向四個地獄 =====
    const m = M.machineAt;
    if (vis(m.x, m.y, 900)) {
      // 紡線（紅）：從紡車拉向四個地獄，微微顫動
      for (const a of Object.values(M.areas)) {
        if (!a.who) continue;
        const tx = a.x + a.w / 2, ty = a.y + a.h / 2;
        for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(200,30,50,${0.22 + 0.08 * k})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(m.x, m.y); g.quadraticCurveTo((m.x + tx) / 2 + Math.sin(now / 700 + k) * 30, (m.y + ty) / 2 + Math.cos(now / 900 + k) * 30, tx + (k - 1) * 30, ty); g.stroke(); }
      }
      ell(m.x + 20, m.y + 190, 220, 40, "rgba(0,0,0,.5)");
      // 機櫃（底座）
      rect(m.x - 150, m.y + 60, 300, 120, "#1a1418", "#4a2a32", 4);
      for (let i = 0; i < 14; i++) { const on = Math.sin(now / 200 + i * 2.1) > 0.3; circ(m.x - 130 + i * 20, m.y + 90, 5, on ? "#ff2a3a" : "#3a0a10"); }
      for (let i = 0; i < 5; i++) rect(m.x - 130 + i * 56, m.y + 110, 44, 56, "#120e10", "#3a2a30", 2);
      // 紡車（大輪＋輻條，一直在轉）
      g.save(); g.translate(m.x, m.y - 60); g.rotate(now / 1400);
      circ(0, 0, 170, null, "#5a3a2a", 12); circ(0, 0, 170, null, "#8a5a3a", 3);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.strokeStyle = "#6a4a32"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 165, Math.sin(a) * 165); g.stroke(); }
      circ(0, 0, 26, "#3a2418", "#8a5a3a", 4);
      g.restore();
      // 紡錘（右邊，纏著線）
      const sx = m.x + 200, sy = m.y + 20;
      g.fillStyle = "#4a2a1a"; g.beginPath(); g.moveTo(sx, sy - 70); g.lineTo(sx + 16, sy); g.lineTo(sx, sy + 70); g.lineTo(sx - 16, sy); g.closePath(); g.fill();
      g.strokeStyle = "rgba(220,200,190,.7)"; g.lineWidth = 2; for (let k = 0; k < 10; k++) { const yy = sy - 40 + ((k * 8 + now / 30) % 80); const ww = 14 * (1 - Math.abs(yy - sy) / 70); g.beginPath(); g.moveTo(sx - ww, yy); g.lineTo(sx + ww, yy + 3); g.stroke(); }
      g.strokeStyle = "rgba(220,200,190,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(m.x + 160, m.y - 80); g.lineTo(sx, sy - 30); g.stroke();
      text("紡紗機", m.x, m.y - 250, "rgba(255,140,150,.75)", 16, 900);
    }
    // ===== 線團（包著傳送門）=====
    const ba = M.ballAt;
    if (vis(ba.x, ba.y, 200)) {
      const open = Q?.ballOpen > Date.now();
      ell(ba.x + 6, ba.y + 64, 70, 14, "rgba(0,0,0,.5)");
      if (open) circ(ba.x, ba.y, 70, `rgba(180,220,255,${0.3 + 0.2 * Math.sin(now / 150)})`);
      circ(ba.x, ba.y, 62, "#5a2a32");
      g.save(); g.beginPath(); g.arc(ba.x, ba.y, 62, 0, Math.PI * 2); g.clip();
      for (let k = 0; k < 26; k++) { const a = Hs(k, 31) * Math.PI, o = (Hs(k, 32) - 0.5) * 100; g.strokeStyle = k % 3 ? "rgba(200,140,150,.55)" : "rgba(120,40,50,.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(ba.x + Math.cos(a) * -80 + Math.sin(a) * o, ba.y + Math.sin(a) * -80 - Math.cos(a) * o); g.lineTo(ba.x + Math.cos(a) * 80 + Math.sin(a) * o, ba.y + Math.sin(a) * 80 - Math.cos(a) * o); g.stroke(); }
      g.restore();
      // 線縫裡透出的光（傳送門）
      g.fillStyle = `rgba(200,230,255,${open ? 0.9 : 0.25 + 0.15 * Math.sin(now / 400)})`; g.beginPath(); g.ellipse(ba.x + 6, ba.y - 4, open ? 22 : 6, open ? 34 : 18, 0.3, 0, Math.PI * 2); g.fill();
      text(open ? "線團（鬆開了）" : "線團", ba.x, ba.y - 80, open ? "#d8ecff" : "rgba(255,160,170,.7)", 12, 900);
    }
  }

  // ===== 黑幕：只看得到身邊一圈；遠處的光看得到光點 =====
  const SIGHT = 250;
  function dark(M, me) {
    const W = 1280, Hh = 720, cx = me.x, cy = me.y, x0 = cx - W, y0 = cy - Hh;
    const gr = g.createRadialGradient(cx, cy, SIGHT * 0.45, cx, cy, SIGHT * 1.15);
    gr.addColorStop(0, "rgba(2,2,4,0)"); gr.addColorStop(0.7, "rgba(2,2,4,.78)"); gr.addColorStop(1, "rgba(2,2,4,.97)");
    g.fillStyle = gr; g.fillRect(x0, y0, W * 2, Hh * 2);
    // 遠處的光（畫在黑幕上面：只看得到光，看不到光照著什麼）
    const glow = (x, y, r, col, a) => { if (Math.abs(x - cx) > W || Math.abs(y - cy) > Hh) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col.replace("A", a)); q.addColorStop(1, col.replace("A", 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    M.lamps.forEach((l, i) => { if (lampOn(i, now)) glow(l.x + 22, l.y - 64, 46, "rgba(255,232,176,A)", 0.55); });
    glow(M.fire.x, M.fire.y - 10, 120, "rgba(255,150,50,A)", 0.45 + 0.1 * Math.sin(now / 90));
    glow(M.booth.x, M.booth.y - 80, 50, "rgba(255,216,74,A)", 0.35 + 0.15 * Math.sin(now / 140));
    glow(M.wreck.x + 96, M.wreck.y + 50, 30, "rgba(160,220,255,A)", 0.5 * Math.abs(Math.sin(now / 250)));
    const st = M.solids[5]; glow(st.x + st.w / 2 - 40, st.y + 10, 150, "rgba(255,240,220,A)", Math.sin(now / 2200) > -0.3 ? 0.4 : 0.05);   // 舞台的聚光燈（一陣一陣暗掉）
    const hb = M.houseBox; glow(hb.x + hb.w - 110, hb.y + 80, 110, "rgba(120,170,255,A)", 0.3 + 0.08 * Math.sin(now / 60));
    glow(M.machineAt.x, M.machineAt.y + 90, 160, "rgba(255,40,60,A)", 0.22 + 0.1 * Math.sin(now / 500));
    if (M.ballAt) glow(M.ballAt.x, M.ballAt.y, 60, "rgba(200,230,255,A)", 0.15);
  }

  R.AmScene = {
    floor(ctx, M, t, x0, y0, txt) { g = ctx; now = t; X0 = x0; Y0 = y0; text = txt; floor(M); },
    objects(ctx, M, t, txt, Q) { g = ctx; now = t; text = txt; X0 = window.RPG?.explore?.cam?.x ?? X0; Y0 = window.RPG?.explore?.cam?.y ?? Y0; objects(M, Q); },
    dark(ctx, M, t, me, txt) { g = ctx; now = t; text = txt; dark(M, me); },
  };
})();
