/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/faust.js": "20270102154844" });
// #SP10101 浮士德機關屋（S；使用者 12/31）：天型、制動人偶、梅菲斯特的造型（照使用者的設計用程式畫）、彈幕貼圖、梅菲斯特的 AI、戰鬥場地
//   數值、文字在 js/data/faust.js；探索在 js/worlds/sp10101.js
//   梅菲斯特（使用者的圖，多層結構）：六片翅膀（淡橘色的骨架、藍色的刃）、橘色圓頭盔＋冠飾＋藍色寶石眼、胸口的骨架和藍色核心、黃色細長的手臂、深藍色鏤空的長槍、分段的腿
//   招式：隨機直線俯衝（有預覽；穿出場地、再從別的地方穿回來）、長槍揮砍／穿刺（核心充能後更痛）、掃射的雷射、三顆脈衝球（順時針環狀發射小電球）、
//         大招「超臨界爆發」（長槍拋到場地中間，電球一圈一圈旋轉著擴散；拔出長槍＝電球變色、球和球之間閃電連鎖）
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("faust") || {};
  const TAU = Math.PI * 2;
  const OR = "#e8862a", PEACH = "#f4b47a", YEL = "#f4c83a", BLUE = "#2a9ae8", NAVY = "#3a3ab8";

  // ===================== 天型：橘色的方形骨架、八個淡橘色的關節、藍色核心、左右各兩片藍色翅膀 =====================
  function tenkei(c, x, y, r, now, seed = 0) {
    const bob = Math.sin(now / 260 + seed) * r * 0.12, fl = Math.sin(now / 120 + seed) * 0.12;
    y += bob;
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x, y + r * 1.4 - bob, r * 0.9, r * 0.22, 0, 0, TAU); c.fill();
    // 翅膀（左右各兩片，往外掠）
    c.fillStyle = BLUE;
    for (const s of [-1, 1]) for (const k of [-1, 1]) {
      c.save(); c.translate(x + s * r * 0.55, y + k * r * 0.35); c.rotate(s * (k * 0.25 + fl * k));
      c.beginPath(); c.moveTo(0, -r * 0.12); c.quadraticCurveTo(s * r * 0.9, -r * 0.5 * k - r * 0.1, s * r * 1.55, -r * 0.18 * k); c.quadraticCurveTo(s * r * 0.95, r * 0.05, 0, r * 0.12); c.closePath(); c.fill();
      c.restore();
    }
    // 骨架
    const h = r * 0.7;
    c.strokeStyle = OR; c.lineWidth = Math.max(2, r * 0.12); c.lineJoin = "round";
    c.strokeRect(x - h, y - h, h * 2, h * 2);
    c.lineWidth = Math.max(1.5, r * 0.08);
    c.beginPath(); c.moveTo(x - h, y - h * 0.2); c.lineTo(x - h * 0.2, y - h); c.moveTo(x + h, y + h * 0.2); c.lineTo(x + h * 0.2, y + h); c.moveTo(x - h * 0.3, y + h); c.lineTo(x - h, y + h * 0.3); c.moveTo(x + h * 0.3, y - h); c.lineTo(x + h, y - h * 0.3); c.stroke();
    // 藍色核心
    c.fillStyle = BLUE; c.beginPath(); c.arc(x, y, r * 0.32, 0, TAU); c.fill();
    c.fillStyle = "rgba(200,240,255,.7)"; c.beginPath(); c.arc(x - r * 0.08, y - r * 0.1, r * 0.1, 0, TAU); c.fill();
    // 八個關節
    c.fillStyle = PEACH;
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) { c.beginPath(); c.roundRect ? c.roundRect(x + dx * h - r * 0.17, y + dy * h - r * 0.17, r * 0.34, r * 0.34, r * 0.1) : c.rect(x + dx * h - r * 0.17, y + dy * h - r * 0.17, r * 0.34, r * 0.34); c.fill(); }
  }
  // ===================== 制動人偶：黃銅邊框的方塊、鉚釘、背上的上鍊鑰匙、正中間一顆紅色的煞車燈 =====================
  function doll(c, x, y, r, now, seed = 0) {
    const s = r * 1.1;
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + s + 4, s * 0.9, s * 0.25, 0, 0, TAU); c.fill();
    // 上鍊鑰匙（會轉）
    c.save(); c.translate(x, y - s); c.scale(Math.cos(now / 300 + seed), 1);
    c.fillStyle = "#c8a040"; c.fillRect(-2, -r * 0.5, 4, r * 0.5); c.beginPath(); c.ellipse(-r * 0.25, -r * 0.62, r * 0.22, r * 0.14, 0, 0, TAU); c.ellipse(r * 0.25, -r * 0.62, r * 0.22, r * 0.14, 0, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = "#3a3026"; c.fillRect(x - s, y - s, s * 2, s * 2);
    c.strokeStyle = "#c8a040"; c.lineWidth = Math.max(3, r * 0.16); c.strokeRect(x - s, y - s, s * 2, s * 2);
    c.fillStyle = "#e8c860"; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + dx * s * 0.75, y + dy * s * 0.75, r * 0.09, 0, TAU); c.fill(); }
    const on = 0.6 + 0.4 * Math.sin(now / 180 + seed);
    c.fillStyle = `rgba(232,58,42,${on})`; c.beginPath(); c.arc(x, y - s * 0.1, r * 0.3, 0, TAU); c.fill();
    c.strokeStyle = "#8a6a2a"; c.lineWidth = 2; c.beginPath(); c.arc(x, y - s * 0.1, r * 0.42, 0, TAU); c.stroke();
    c.fillStyle = "#8a6a2a"; c.fillRect(x - s * 0.5, y + s * 0.5, s, s * 0.14);
  }
  // ===================== 梅菲斯特（多層） =====================
  function spearArt(c, x0, y0, x1, y1, w, glow) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    c.save(); c.translate(x0, y0); c.rotate(a);
    if (glow) { c.strokeStyle = `rgba(90,200,255,${glow})`; c.lineWidth = w * 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); }
    c.strokeStyle = NAVY; c.lineWidth = Math.max(1.5, w * 0.16);
    // 鏤空的兩個長菱形（一前一後交疊）＋格紋
    for (const [s, e, ww] of [[0.05, 0.62, w], [0.45, 1, w * 0.8]]) {
      c.beginPath(); c.moveTo(L * s, 0); c.lineTo(L * (s + e) / 2, -ww); c.lineTo(L * e, 0); c.lineTo(L * (s + e) / 2, ww); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(L * s, 0); c.lineTo(L * e, 0); c.stroke();
    }
    c.beginPath(); c.moveTo(L * 0.5, -w * 0.9); c.lineTo(L * 0.56, w * 0.9); c.moveTo(L * 0.56, -w * 0.9); c.lineTo(L * 0.5, w * 0.9); c.stroke();
    c.restore();
  }
  // 姿勢（使用者 12/31：要會揮槍、戳槍、拍翅膀、改變姿勢）：AI 出招時寫 u.state.anim = { kind, t0, hit, ang }
  //   slash：舉槍蓄力 → 到判定的那一刻橫掃過去；thrust：往後拉 → 判定時往前戳；dive：翅膀收起、身體往俯衝的方向倒；cast：翅膀張開、雙手舉起（雷射、脈衝球）；charge：核心發光、手往胸口收；throw：把槍丟出去（大招）
  const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  function pose(st, now) {
    const P = { lean: 0, wing: 1, flap: 0.12, armL: 1.85, reach: 0, spearA: null, armR: 1.35, cast: 0, push: 0 };
    const A = st.anim; if (!A) return P;
    const t = now, back = (q) => 1 - ease(q);
    if (A.kind === "slash") {
      const up = A.ang - 1.75, dn = A.ang + 1.75;
      if (t < A.hit) { const k = ease((t - A.t0) / Math.max(1, A.hit - A.t0)); P.spearA = 1.85 + (up - 1.85) * k; P.lean = -0.12 * k * Math.sign(Math.cos(A.ang) || 1); P.wing = 1 + 0.25 * k; }
      else if (t < A.hit + 220) { const k = ease((t - A.hit) / 220); P.spearA = up + (dn - up) * k; P.lean = 0.18 * Math.sign(Math.cos(A.ang) || 1); P.reach = 0.4; P.wing = 1.2; }
      else { const k = (t - A.hit - 220) / 400; if (k < 1) { P.spearA = dn + (1.85 - dn) * ease(k); P.lean = 0.18 * back(k) * Math.sign(Math.cos(A.ang) || 1); } }
    } else if (A.kind === "thrust") {
      if (t < A.hit) { const k = ease((t - A.t0) / Math.max(1, A.hit - A.t0)); P.spearA = 1.85 + (A.ang - 1.85) * k; P.reach = -0.45 * k; P.lean = -0.1 * k; P.wing = 1 - 0.2 * k; }
      else if (t < A.hit + 300) { const k = (t - A.hit) / 300; P.spearA = A.ang; P.reach = k < 0.3 ? 1.5 * ease(k / 0.3) : 1.5; P.lean = 0.12; P.wing = 1.3; }
      else { const k = (t - A.hit - 300) / 400; if (k < 1) { P.spearA = A.ang + (1.85 - A.ang) * ease(k); P.reach = 1.5 * back(k); } }
    } else if (A.kind === "dive") {
      const k = ease((t - A.t0) / 500); P.wing = 1 - 0.65 * k; P.lean = 0.5 * k * Math.cos(A.ang); P.flap = 0.03; P.spearA = A.ang; P.reach = 0.4 * k;
    } else if (A.kind === "cast") {
      const k = ease((t - A.t0) / 400); P.wing = 1 + 0.45 * k; P.cast = k; P.armL = 1.85 - 1.2 * k; P.armR = 1.35 - 1.2 * k; P.flap = 0.22;
    } else if (A.kind === "charge") {
      const k = Math.min(1, (t - A.t0) / 300), q = t - A.t0 > 700 ? back((t - A.t0 - 700) / 300) : 1; P.armR = 1.35 + 0.9 * k * q; P.push = k * q; P.wing = 1 + 0.15 * k * q;
    } else if (A.kind === "throw") {
      const k = ease((t - A.t0) / 500); P.armL = 1.85 - 2.6 * k; P.wing = 1.4; P.lean = -0.15 * k;
    }
    return P;
  }
  function meph(c, x, y, r, now, st = {}) {
    const P = pose(st, now);
    const fl = Math.sin(now / 170) * P.flap, hov = Math.sin(now / 420) * r * 0.08, glow = st.charge ? 0.45 + 0.3 * Math.sin(now / 90) : P.cast ? 0.5 * P.cast : 0;
    c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x, y + r * 2.4, r * 1.2, r * 0.25, 0, 0, TAU); c.fill();
    y += hov;
    c.save(); c.translate(x, y); c.rotate(P.lean); c.translate(-x, -y);
    c.lineCap = "round"; c.lineJoin = "round";
    // 第一層：六片翅膀（從肩膀往上、往外；會拍、會收、會張開）
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const spread = (0.55 + k * 0.38) * P.wing - (1 - P.wing) * 0.35, a = -Math.PI / 2 + s * spread + s * fl * (k + 1) * 0.6, L = r * (2.2 - k * 0.15) * (0.75 + 0.25 * Math.min(1.2, P.wing));
      const sx = x + s * r * 0.3, sy = y - r * 0.95, bend = s * fl * 0.8, mx = sx + Math.cos(a - bend) * L * 0.55, my = sy + Math.sin(a - bend) * L * 0.55, ex = mx + Math.cos(a + bend) * L * 0.45, ey = my + Math.sin(a + bend) * L * 0.45;
      c.strokeStyle = PEACH; c.lineWidth = Math.max(3, r * 0.13); c.beginPath(); c.moveTo(sx, sy); c.lineTo(mx, my); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = "rgba(200,120,60,.55)"; c.lineWidth = Math.max(1.5, r * 0.05); c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = BLUE; c.save(); c.translate(ex, ey); c.rotate(a + bend + s * 0.5);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.55, -r * 0.08); c.lineTo(r * 0.75, 0); c.lineTo(r * 0.55, r * 0.1); c.closePath(); c.fill(); c.restore();
    }
    // 第二層：腿（橘、黃分段，往下收成尖端；跟著身體晃）
    for (const s of [-1, 1]) {
      const hx = x + s * r * 0.26, hy = y + r * 0.55, sw = Math.sin(now / 500 + s) * r * 0.05 - P.lean * r * 0.6;
      c.fillStyle = OR; c.beginPath(); c.moveTo(hx - r * 0.14, hy); c.lineTo(hx + r * 0.14, hy); c.lineTo(hx + r * 0.1 + sw, hy + r * 0.62); c.lineTo(hx - r * 0.12 + sw, hy + r * 0.62); c.closePath(); c.fill();
      c.fillStyle = "#f8d070"; c.beginPath(); c.moveTo(hx - r * 0.12 + sw, hy + r * 0.66); c.lineTo(hx + r * 0.1 + sw, hy + r * 0.66); c.lineTo(hx + r * 0.08 + sw * 2, hy + r * 1.2); c.lineTo(hx - r * 0.1 + sw * 2, hy + r * 1.2); c.closePath(); c.fill();
      c.fillStyle = OR; c.beginPath(); c.moveTo(hx - r * 0.1 + sw * 2, hy + r * 1.24); c.lineTo(hx + r * 0.08 + sw * 2, hy + r * 1.24); c.lineTo(hx + s * r * 0.03 + sw * 3, hy + r * 1.8); c.closePath(); c.fill();
    }
    // 第三層：軀幹（腰、胸口的骨架）
    c.fillStyle = OR; c.beginPath(); c.moveTo(x - r * 0.34, y + r * 0.2); c.lineTo(x + r * 0.34, y + r * 0.2); c.lineTo(x + r * 0.2, y + r * 0.6); c.lineTo(x - r * 0.2, y + r * 0.6); c.closePath(); c.fill();
    c.strokeStyle = YEL; c.lineWidth = Math.max(2, r * 0.07);
    c.beginPath(); c.moveTo(x - r * 0.55, y - r * 0.95); c.lineTo(x + r * 0.55, y - r * 0.95); c.moveTo(x - r * 0.45, y - r * 0.95); c.quadraticCurveTo(x - r * 0.5, y - r * 0.3, x - r * 0.2, y + r * 0.15); c.moveTo(x + r * 0.45, y - r * 0.95); c.quadraticCurveTo(x + r * 0.5, y - r * 0.3, x + r * 0.2, y + r * 0.15); c.stroke();
    c.strokeStyle = PEACH; c.lineWidth = Math.max(1.5, r * 0.05);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.12, y - r * 0.9); c.lineTo(x + s * r * 0.32, y - r * 0.6); c.lineTo(x + s * r * 0.14, y - r * 0.4); c.moveTo(x + s * r * 0.3, y - r * 0.2); c.lineTo(x + s * r * 0.12, y); c.stroke(); }
    // 核心（充能、施放時發光）
    if (glow) { c.fillStyle = `rgba(90,200,255,${glow * 0.6})`; c.beginPath(); c.arc(x, y - r * 0.3, r * (0.32 + 0.12 * P.cast), 0, TAU); c.fill(); }
    c.fillStyle = BLUE; c.beginPath(); c.arc(x, y - r * 0.3, r * 0.15, 0, TAU); c.fill();
    c.strokeStyle = OR; c.lineWidth = 2; c.beginPath(); c.arc(x, y - r * 0.3, r * 0.2, 0, TAU); c.stroke();
    // 第四層：手臂（黃色細長，肩膀 → 手肘 → 手）＋長槍（握在左手，跟著招式轉）
    const shL = { x: x - r * 0.55, y: y - r * 0.92 }, shR = { x: x + r * 0.55, y: y - r * 0.92 };
    const armL = P.spearA != null ? P.spearA - 0.25 : P.armL, aR = P.armR;
    const hl = { x: shL.x + Math.cos(armL) * r * (1.35 + P.reach * 0.35), y: shL.y + Math.sin(armL) * r * (1.35 + P.reach * 0.35) };
    const hr = { x: shR.x + Math.cos(aR) * r * 1.45 - P.push * r * 0.5, y: shR.y + Math.sin(aR) * r * 1.45 - P.push * r * 0.4 };
    c.strokeStyle = YEL; c.lineWidth = Math.max(2.5, r * 0.09);
    c.beginPath(); c.moveTo(shL.x, shL.y); c.lineTo((shL.x + hl.x) / 2 - r * 0.12, (shL.y + hl.y) / 2); c.lineTo(hl.x, hl.y);
    c.moveTo(shR.x, shR.y); c.lineTo((shR.x + hr.x) / 2 + r * 0.12, (shR.y + hr.y) / 2); c.lineTo(hr.x, hr.y); c.stroke();
    if (!st.spearOut) {
      const sa = P.spearA != null ? P.spearA : 1.95, f = r * P.reach * 0.6;
      spearArt(c, hl.x - Math.cos(sa) * r * 0.45 + Math.cos(sa) * f, hl.y - Math.sin(sa) * r * 0.45 + Math.sin(sa) * f, hl.x + Math.cos(sa) * r * 1.75 + Math.cos(sa) * f, hl.y + Math.sin(sa) * r * 1.75 + Math.sin(sa) * f, r * 0.16, glow);
    }
    // 第五層：頭（橘色圓頭盔、冠飾、藍色寶石眼）
    const hy = y - r * 1.3;
    c.fillStyle = "#1a1a1a"; c.fillRect(x - r * 0.1, hy + r * 0.3, r * 0.2, r * 0.15);
    c.fillStyle = OR; c.beginPath(); c.arc(x, hy, r * 0.36, 0, TAU); c.fill();
    c.strokeStyle = PEACH; c.lineWidth = Math.max(1.5, r * 0.05);
    c.beginPath(); c.ellipse(x - r * 0.16, hy - r * 0.05, r * 0.13, r * 0.26, -0.5, 0, TAU); c.ellipse(x + r * 0.16, hy - r * 0.05, r * 0.13, r * 0.26, 0.5, 0, TAU); c.stroke();
    c.fillStyle = OR; c.beginPath(); c.moveTo(x - r * 0.08, hy - r * 0.33); c.lineTo(x, hy - r * 0.55); c.lineTo(x + r * 0.08, hy - r * 0.33); c.closePath(); c.fill();
    c.fillStyle = glow ? "#bff0ff" : BLUE; c.beginPath(); c.moveTo(x, hy - r * 0.26); c.lineTo(x + r * 0.07, hy); c.lineTo(x, hy + r * 0.24); c.lineTo(x - r * 0.07, hy); c.closePath(); c.fill();
    c.lineCap = "butt"; c.lineJoin = "miter";
    c.restore();
  }

  const A = (R.EnemyArt = R.EnemyArt || {});
  A.fsTenkei = (c, u, p, now) => tenkei(c, p.x, p.y, u.r || 26, now, (u.id || "").length);
  A.fsDoll = (c, u, p, now) => doll(c, p.x, p.y, u.r || 30, now, (u.id || "").length);
  A.fsMeph = (c, u, p, now) => meph(c, p.x, p.y, u.r || 56, now, u.state || {});
  A.fsMeph.top = 150;

  // 彈幕：小電球、脈衝
  const PA = (R.ProjArt = R.ProjArt || {});
  PA.fsSpark = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y);
    c.fillStyle = "rgba(90,200,255,.3)"; c.beginPath(); c.arc(0, 0, s * 1.8, 0, TAU); c.fill();
    c.fillStyle = "#e8f8ff"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.strokeStyle = BLUE; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#bff0ff"; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const a = t / 70 + i * 2.1; c.beginPath(); c.moveTo(Math.cos(a) * s, Math.sin(a) * s); c.lineTo(Math.cos(a + 0.4) * s * 1.7, Math.sin(a + 0.4) * s * 1.7); c.stroke(); }
    c.restore();
  };

  // 脈衝球、超臨界爆發的電球（房間的 drawTop 畫）
  function pulseOrb(c, x, y, r, now, k) {
    c.save(); c.globalAlpha = k;
    const g = c.createRadialGradient(x, y, 2, x, y, r * 1.6); g.addColorStop(0, "rgba(220,250,255,.95)"); g.addColorStop(0.45, "rgba(60,170,255,.7)"); g.addColorStop(1, "rgba(60,170,255,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.6, 0, TAU); c.fill();
    c.strokeStyle = "#bff0ff"; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = now / 160 + i * 1.26; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4); c.lineTo(x + Math.cos(a + 0.35) * r * 0.9, y + Math.sin(a + 0.35) * r * 0.9); c.lineTo(x + Math.cos(a + 0.1) * r * 1.3, y + Math.sin(a + 0.1) * r * 1.3); c.stroke(); }
    c.restore();
  }
  function ball(c, x, y, r, now, red) {
    c.fillStyle = red ? "rgba(255,60,80,.3)" : "rgba(90,200,255,.3)"; c.beginPath(); c.arc(x, y, r * 1.5, 0, TAU); c.fill();
    c.fillStyle = red ? "#e8203a" : "#bfeaff"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = red ? "#ffd0d8" : BLUE; c.lineWidth = 2; c.stroke();
  }
  function zig(c, x0, y0, x1, y1, now) {
    const n = 7, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
    c.beginPath(); c.moveTo(x0, y0);
    for (let i = 1; i < n; i++) { const k = i / n, j = (Math.sin(now / 40 + i * 2.3 + x0) * 0.5) * 14; c.lineTo(x0 + dx * k + px * j, y0 + dy * k + py * j); }
    c.lineTo(x1, y1); c.stroke();
  }

  // ===================== 梅菲斯特的 AI =====================
  const M = () => D.meph || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function ultPositions(U, k) {
    const out = [], rot = U.rot0 + (performance.now() - U.t0) / 1000 * 0.6 * (1 - k * 0.3);
    U.rings.forEach(([rr, n], ri) => { const cur = 20 + (rr - 20) * k; for (let i = 0; i < n; i++) { const a = rot * (ri % 2 ? -1 : 1) + (i / n) * TAU + (ri * Math.PI) / n; out.push({ x: U.cx + Math.cos(a) * cur, y: U.cy + Math.sin(a) * cur, ri, i }); } });
    return out;
  }
  R.AI = R.AI || {};
  R.AI.mephisto = {
    init(b, u) { u.state.charge = 0; u.state.ultCd = 2; u.state.orbCd = 0; u.state.p2 = false; },
    async takeTurn(b, u) {
      const MM = M();
      if (u.state.ultCd > 0) u.state.ultCd--;
      if (u.state.orbCd > 0) u.state.orbCd--;
      if (!u.state.p2 && u.hp <= u.maxHp * (MM.p2?.at ?? 0.5)) {
        u.state.p2 = true; u.ap += MM.p2?.ap ?? 1;
        b.say(MM.p2?.line || "");
        b.emit({ type: "bossUlt", unit: u, text: "永動的一束意識", style: "fall" });
        b.emit({ type: "sfx", sound: "sounds/explosion.mp3" });
        await b.wait(1.2); b.emit({ type: "bossUltEnd" });
      }
      let guard = 0;
      while (u.ap > 0 && u.alive && !b.dead && b.phase !== "over" && guard++ < 10) {
        const t = b.aggroTarget(u) || b.player, d = R.dist(u.x, u.y, t.x, t.y);
        if (u.state.ultCd <= 0 && u.ap >= (MM.ult?.ap ?? 3)) await this.ult(b, u, t);      // 使用者 12/31：超臨界爆發不用等到血量降低
        else if (u.state.charge <= 0 && u.ap >= 1 && Math.random() < 0.35) await this.charge(b, u);
        else if (u.state.orbCd <= 0 && u.ap >= (MM.orbs?.ap ?? 3) && Math.random() < 0.45) await this.orbs(b, u, t);
        else if (d <= (MM.spear?.near ?? 280) * 1.6 && u.ap >= 2 && Math.random() < 0.6) await this.spear(b, u, t);
        else if (u.ap >= 2) await (Math.random() < 0.5 ? this.dive(b, u, t) : this.laser(b, u, t));
        else if (u.ap >= 1 && u.state.charge <= 0) await this.charge(b, u);
        else break;
        b.emit();
        if (u.ap > 0) await b.wait(b.cfg.aiDelay);
      }
      u.ap = 0;
    },
    // 核心替長槍充能
    async charge(b, u) {
      const C = M().charge || {};
      b.enemySpend(u, C.ap ?? 1);
      u.state.charge = C.uses ?? 2; u.state.anim = { kind: "charge", t0: performance.now() };
      b.skillTag?.(u, "核心充能");
      b.say(`${u.name} 的核心亮起來，藍光沿著長槍流過去`);
      b.emit({ type: "sfx", sound: "sounds/turn-start.mp3" });
      await b.wait(0.5);
    },
    // 隨機直線俯衝：先往某個方向衝出場地，再從別的地方朝你穿回來（兩段都有預覽）
    async dive(b, u, t) {
      const V = M().dive || {}, A = b.cfg.arena;
      b.enemySpend(u, V.ap ?? 2);
      const a1 = Math.random() * TAU;
      u.state.anim = { kind: "dive", t0: performance.now(), ang: a1 };
      b.say(`${u.name} 收起翅膀，俯衝！`);
      await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: a1, length: 1600, width: V.width ?? 120, reaction: V.reaction ?? 1.0, noCover: true }, { base: V.base ?? 38, sound: "sounds/hoffman-jet.mp3", label: "俯衝" });
      if (!u.alive || b.phase === "over") return;
      const from = { x: u.x, y: u.y };
      u.x = from.x + Math.cos(a1) * 1600; u.y = from.y + Math.sin(a1) * 1600;      // 穿出場地
      b.emit({ type: "afterimage", from, to: { x: clamp(u.x, -60, A.w + 60), y: clamp(u.y, -60, A.h + 60) }, color: "#5ac8ff" }); b.emit();
      await b.wait(0.5);
      // 從某一邊穿回來：瞄準你的位置
      const side = Math.floor(Math.random() * 4), P = [{ x: -40, y: 80 + Math.random() * (A.h - 160) }, { x: A.w + 40, y: 80 + Math.random() * (A.h - 160) }, { x: 80 + Math.random() * (A.w - 160), y: -40 }, { x: 80 + Math.random() * (A.w - 160), y: A.h + 40 }][side];
      // 使用者 12/31：穿回來要完全照預覽的線走——終點不另外夾回場地（會歪掉），而是把預覽的長度算成「沿著這條線、停在場地裡面」
      const p = b.player, a2 = Math.atan2(p.y - P.y, p.x - P.x), dx = Math.cos(a2), dy = Math.sin(a2), m = 90;
      const exit = Math.min(dx > 1e-6 ? (A.w - m - P.x) / dx : dx < -1e-6 ? (m - P.x) / dx : Infinity, dy > 1e-6 ? (A.h - m - P.y) / dy : dy < -1e-6 ? (m - P.y) / dy : Infinity);
      const L = Math.max(60, Math.min(R.dist(P.x, P.y, p.x, p.y) + 220, 1400, exit));
      u.state.anim = { kind: "dive", t0: performance.now() - 500, ang: a2 };
      await b.telegraph(u, { shape: "rect", x: P.x, y: P.y, ang: a2, length: L, width: V.width ?? 120, reaction: V.back ?? 0.9, noCover: true }, { base: V.base ?? 38, sound: "sounds/hoffman-jet.mp3", label: "俯衝" });
      const end = { x: P.x + dx * L, y: P.y + dy * L };
      b.emit({ type: "afterimage", from: { x: P.x, y: P.y }, to: end, color: "#5ac8ff" });
      u.x = end.x; u.y = end.y; u.facing = a2;
      u.state.anim = null;
    },
    // 長槍：近的揮砍（扇形），遠的穿刺（長直線）；核心充能過更痛
    async spear(b, u, t) {
      const S = M().spear || {}, d = R.dist(u.x, u.y, t.x, t.y), a = Math.atan2(t.y - u.y, t.x - u.x), ch = u.state.charge > 0;
      b.enemySpend(u, S.ap ?? 2);
      if (ch) u.state.charge--;
      const mult = ch ? S.charged ?? 1.6 : 1, pre = ch ? "充能長槍・" : "", now0 = performance.now(), rc = (S.reaction ?? 0.9) * 1000;
      u.state.anim = { kind: d <= (S.near ?? 280) ? "slash" : "thrust", t0: now0, hit: now0 + rc, ang: a };
      if (d <= (S.near ?? 280)) await b.telegraph(u, { shape: "sector", x: u.x, y: u.y, ang: a, half: S.slashHalf ?? 1.05, radius: S.slashR ?? 240, reaction: S.reaction ?? 0.9 }, { base: S.base ?? 34, mult, sound: "sounds/ilshu-slash-strong.mp3", label: pre + "揮砍" });
      else await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: a, length: S.thrustL ?? 560, width: S.thrustW ?? 80, reaction: S.reaction ?? 0.9 }, { base: S.base ?? 34, mult, sound: "sounds/ilshu-slash-strong.mp3", label: pre + "穿刺" });
    },
    // 核心脈衝・掃射的雷射：一道一道的直線，從一邊掃到另一邊
    async laser(b, u, t) {
      const L = M().laser || {}, a0 = Math.atan2(t.y - u.y, t.x - u.x), n = L.n ?? 7, st = L.step ?? 0.26, dir = Math.random() < 0.5 ? 1 : -1, start = a0 - dir * st * (n - 1) / 2;
      b.enemySpend(u, L.ap ?? 2);
      u.state.anim = { kind: "cast", t0: performance.now() };
      b.say(`${u.name} 的核心射出雷射，掃過整個場地！`);
      const once = {};
      await Promise.all(Array.from({ length: n }, (_, i) => b.wait(i * (L.stagger ?? 0.16)).then(() => b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: start + dir * st * i, length: L.length ?? 1500, width: L.width ?? 46, reaction: L.reaction ?? 0.75 }, { base: L.base ?? 22, sound: i ? null : "sounds/hoffman-jet.mp3", label: i ? null : "掃射雷射", quiet: i > 0, once }))));
      u.state.anim = null;
    },
    // 核心脈衝・三顆脈衝球：每顆都順時針、環狀地射出小電球
    async orbs(b, u, t) {
      const O = M().orbs || {}, A = b.cfg.arena, p = b.player;
      b.enemySpend(u, O.ap ?? 3); u.state.orbCd = (O.cd ?? 2) + 1;
      b.skillTag?.(u, "脈衝球"); b.say(`${u.name} 的核心放出三顆脈衝球`);
      const a0 = Math.random() * TAU, sp = O.spread ?? 300;
      // 三顆脈衝球從核心射出去，飛到你的周圍才開始放電球（使用者 12/31）
      u.state.anim = { kind: "cast", t0: performance.now() };
      const core = { x: u.x, y: u.y - (u.r || 56) * 0.3 }, now0 = performance.now();
      const orbs = [0, 1, 2].map((i) => ({ fx: core.x, fy: core.y, tx: clamp(p.x + Math.cos(a0 + (i * TAU) / 3) * sp, 70, A.w - 70), ty: clamp(p.y + Math.sin(a0 + (i * TAU) / 3) * sp, 70, A.h - 70), a: Math.random() * TAU, t0: now0 + i * 120, fly: 650 }));
      for (const o of orbs) { o.x = o.tx; o.y = o.ty; }
      b.fsOrbs = orbs; b.emit({ type: "sfx", sound: "sounds/turn-start.mp3" }); b.emit();
      await b.wait(1.0);
      u.state.anim = null;
      const ticks = Math.floor((O.dur ?? 3.4) / (O.tick ?? 0.16));
      for (let k = 0; k < ticks && u.alive && b.phase !== "over"; k++) {
        for (const o of orbs) { o.a += O.turn ?? 0.42; b.spawnBullet(u, o.x + Math.cos(o.a) * 30, o.y + Math.sin(o.a) * 30, o.a, { speed: O.speed ?? 210, r: O.r ?? 9, base: O.base ?? 12, kind: "fsSpark", range: 900 }); }
        if (k % 4 === 0) b.emit({ type: "sfx", sound: "sounds/firsler-load.mp3" });
        await b.wait(O.tick ?? 0.16);
      }
      b.fsOrbs = null; b.emit();
    },
    // 大招：超臨界爆發
    async ult(b, u, t) {
      const UL = M().ult || {}, A = b.cfg.arena;
      b.enemySpend(u, UL.ap ?? 3); u.state.ultCd = (UL.cd ?? 3) + 1;
      b.emit({ type: "bossUlt", unit: u, text: "超臨界爆發" });
      b.emit({ type: "sfx", sound: "sounds/explosion.mp3" });
      await b.wait(1.1); b.emit({ type: "bossUltEnd" });
      const cx = A.w / 2, cy = A.h / 2;
      u.state.anim = { kind: "throw", t0: performance.now() }; await b.wait(0.45);
      u.state.spearOut = true;
      b.fsUlt = { cx, cy, t0: performance.now(), dur: (UL.expand ?? 2.4) * 1000, rings: UL.rings || [[130, 6], [250, 10], [370, 14]], rot0: Math.random() * TAU, red: false };
      b.say("長槍插進場地的正中間——電球一圈一圈地轉著擴散開來！"); b.emit();
      await b.wait(UL.expand ?? 2.4);
      if (!u.alive || b.phase === "over") { b.fsUlt = null; u.state.spearOut = false; return; }
      // 拔出長槍：停住、變色、閃電連鎖
      const U = b.fsUlt, pts = ultPositions(U, 1); U.fixed = pts; U.red = true;
      const from = { x: u.x, y: u.y }; u.x = cx; u.y = cy - 10; b.emit({ type: "afterimage", from, to: { x: u.x, y: u.y }, color: "#ff5a7a" });
      u.state.spearOut = false; u.state.anim = { kind: "slash", t0: performance.now() - 10, hit: performance.now(), ang: -Math.PI / 2 };
      b.say(`${u.name} 用力拔出長槍——電球變成了紅色，彼此連起了閃電！`);
      const segs = [];
      U.rings.forEach(([, n], ri) => { const ring = pts.filter((q) => q.ri === ri); for (let i = 0; i < ring.length; i++) segs.push([ring[i], ring[(i + 1) % ring.length]]); });
      // 內外圈之間：每隔兩顆接一條（留下可以躲的縫）
      for (let ri = 0; ri + 1 < U.rings.length; ri++) { const a = pts.filter((q) => q.ri === ri), bb = pts.filter((q) => q.ri === ri + 1); a.forEach((q, i) => { if (i % 2) return; let best = null, bd = 1e9; for (const w of bb) { const dd = R.dist(q.x, q.y, w.x, w.y); if (dd < bd) { bd = dd; best = w; } } if (best) segs.push([q, best]); }); }
      U.segs = segs; b.emit();
      const once = {}, rc = UL.reaction ?? 1.5, base = UL.base ?? 44;
      const jobs = segs.map(([p0, p1], i) => b.telegraph(u, { shape: "rect", x: p0.x, y: p0.y, ang: Math.atan2(p1.y - p0.y, p1.x - p0.x), length: R.dist(p0.x, p0.y, p1.x, p1.y), width: UL.chainW ?? 22, reaction: rc, noCover: true }, { base, once, quiet: true, label: i ? null : "閃電連鎖", sound: i ? null : "sounds/explosion.mp3" }));
      for (const q of pts) jobs.push(b.telegraph(u, { shape: "circle", x: q.x, y: q.y, radius: UL.ball ?? 26, reaction: rc }, { base, once, quiet: true }));
      await Promise.all(jobs);
      b.fsUlt = null; u.state.anim = null; b.emit();
    },
  };

  // ===================== 戰鬥場地 =====================
  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies;
    for (const [k, f] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/wolf-move.mp3", attack: "sounds/hoffman-wrench.mp3" } }, f);
      if (D.kits?.[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: G0.boss ? [300, 420] : [50, 80], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })),
        help: G0.boss ? "梅菲斯特：隨機直線俯衝（先衝出場地、再從別的地方朝你穿回來）、長槍揮砍／穿刺（核心充能過會更痛）、掃射的雷射、三顆脈衝球（順時針環狀射出小電球）；生命一半以下：超臨界爆發（電球一圈圈擴散，拔槍時球和球之間閃電連鎖——找圈和圈之間的縫）" : kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; variants[k].boss = true; }
    }
    const isBoss = (b) => b.units.some((u) => u.kind === "fsMeph");
    R.CONFIG.rooms.fsFactory = {
      name: "浮士德機關屋", desc: "工廠的產線", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      retreat: { min: 0.3, max: 0.9, near: 100, far: 520 },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        ctx.fillStyle = "#2a2218"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.strokeStyle = "rgba(200,150,70,.12)"; ctx.lineWidth = 2; for (let x = 0; x < Aw; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Ah); ctx.stroke(); } for (let y = 0; y < Ah; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Aw, y); ctx.stroke(); }
        if (isBoss(b)) {      // 機庫：地上一圈圈的充能紋路
          ctx.strokeStyle = "rgba(90,200,255,.12)"; ctx.lineWidth = 3; for (const rr of [130, 250, 370]) { ctx.beginPath(); ctx.arc(Aw / 2, Ah / 2, rr, 0, TAU); ctx.stroke(); }
        } else {      // 產線：一條輸送帶
          ctx.fillStyle = "#3a3026"; ctx.fillRect(0, 40, Aw, 70); ctx.fillStyle = "rgba(200,150,70,.25)"; for (let x = -(now / 20 % 40); x < Aw; x += 40) ctx.fillRect(x, 44, 20, 62);
        }
      },
      drawTop(ctx, now, b) {
        if (b.fsOrbs) for (const o of b.fsOrbs) {
          const k = ease((now - o.t0) / o.fly);
          if (now < o.t0) continue;
          const x = o.fx + (o.tx - o.fx) * k, y = o.fy + (o.ty - o.fy) * k - Math.sin(k * Math.PI) * 60;
          if (k < 1) { ctx.strokeStyle = "rgba(90,200,255,.35)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(o.fx, o.fy); ctx.lineTo(x, y); ctx.stroke(); }
          pulseOrb(ctx, x, y, 14 + 16 * k, now, 1);
        }
        const U = b.fsUlt;
        if (U) {
          if (!U.red) spearArt(ctx, U.cx - 8, U.cy - 120, U.cx + 4, U.cy + 30, 18, 0.4 + 0.2 * Math.sin(now / 80));      // 插在中間的長槍
          const pts = U.fixed || ultPositions(U, Math.min(1, (now - U.t0) / U.dur));
          if (U.segs) { ctx.strokeStyle = `rgba(255,${120 + 80 * Math.sin(now / 50)},140,.85)`; ctx.lineWidth = 3; for (const [p0, p1] of U.segs) zig(ctx, p0.x, p0.y, p1.x, p1.y, now); }
          for (const q of pts) ball(ctx, q.x, q.y, 14, now, U.red);
        }
      },
    };
  }
  R.Faust = Object.assign(R.Faust || {}, { tenkei, doll, meph, pulseOrb });
})();
