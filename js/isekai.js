/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/isekai.js": "20261229095609" });
// 「劍與魔法的異世界」風格（使用者 12/26）：日式異世界 RPG 冒險的共用畫法、敵人、戰鬥場地
//   明亮的老派 JRPG 地圖感：飽和的顏色、乾淨的線條、地面帶一點格紋
//   R.Isekai：
//     ground(ctx, kind, x, y, w, h, now)  地面（grass 草地、path 石板路、dirt 土路、wood 木板、cave 洞窟、brick 城堡石磚、dungeon 地下城、coin 金幣堆、lava 熔岩）
//     tree / house / chest / banner / fire / crystal / circle / rock / flower / water  場景物件
//     person(ctx, x, y, job, color, letter)  人（方塊＋職業的特徵：sword 劍士、mage 魔法師、cleric 僧侶、thief 盜賊、villager 村民、knight 騎士、fairy 妖精）
//   敵人的樣子（R.EnemyArt）：哥布林、哥布林弓手、骷髏兵、骷髏弓手、寶箱怪、石魔像、巫妖、幼龍、火蜥蜴、古龍（人形的＝方塊＋特徵）
//   數值、文字在 js/data/isekai.js
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("isekai");
  if (!D) return;
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0), IS_hash = hash;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  // ===== 地面 =====
  const G = {
    grass: { base: "#7cc45a", dot: ["#6ab448", "#8ad468", "#5aa43a"], line: "rgba(40,90,20,.08)" },
    path: { base: "#c8b896", dot: ["#b8a684", "#d8c8a6"], line: "rgba(80,60,30,.18)", cob: true },
    dirt: { base: "#b8946a", dot: ["#a8845a", "#c8a47a"], line: "rgba(80,50,20,.06)" },
    wood: { base: "#b88a52", dot: ["#a87a42"], line: "rgba(60,30,10,.25)", plank: true },
    cave: { base: "#5a5048", dot: ["#4a423a", "#6a6058"], line: "rgba(0,0,0,.12)" },
    brick: { base: "#8a8a92", dot: ["#7a7a82"], line: "rgba(30,30,40,.28)", brick: true },
    dungeon: { base: "#4a4652", dot: ["#3e3a46", "#56525e"], line: "rgba(0,0,0,.3)", brick: true },
    coin: { base: "#d8a82a", dot: ["#f2c84a", "#b8881a", "#ffe07a"], line: "rgba(120,80,0,.0)", coin: true },
    lava: { base: "#3a2018", dot: ["#4a2a20"], line: "rgba(0,0,0,.2)", lava: true },
  };
  function ground(c, kind, x, y, w, h, now = 0, T = 64) {
    const g = G[kind] || G.grass;
    c.fillStyle = g.base; c.fillRect(x, y, w, h);
    const i0 = Math.floor(x / T), j0 = Math.floor(y / T), i1 = Math.ceil((x + w) / T), j1 = Math.ceil((y + h) / T);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const hh = hash(i, j), px = i * T, py = j * T;
      if (g.coin) {
        for (let k = 0; k < 7; k++) { const q = (hh >>> (k * 4)) & 255; c.fillStyle = g.dot[q % 3]; c.beginPath(); c.ellipse(px + (q % 16) * 4, py + ((q >> 4) % 16) * 4, 7, 4, 0, 0, Math.PI * 2); c.fill(); }
        if (hh % 23 === 0) { c.fillStyle = `rgba(255,255,220,${0.5 + 0.5 * Math.sin(now / 300 + hh)})`; c.beginPath(); c.arc(px + 30, py + 30, 2.5, 0, Math.PI * 2); c.fill(); }
        continue;
      }
      if (g.lava) {
        c.strokeStyle = `rgba(255,${110 + Math.round(40 * Math.sin(now / 500 + hh))},30,.6)`; c.lineWidth = 3;
        if (hh % 3 === 0) { c.beginPath(); c.moveTo(px + (hh % 40), py); c.lineTo(px + 20 + (hh % 30), py + 30); c.lineTo(px + (hh % 50), py + T); c.stroke(); }
        continue;
      }
      // 小小的點（草、石子）
      for (let k = 0; k < 3; k++) { const q = (hh >>> (k * 7)) & 127; c.fillStyle = g.dot[(q + k) % g.dot.length]; c.fillRect(px + (q % 12) * 5, py + ((q >> 3) % 12) * 5, kind === "grass" ? 3 : 4, kind === "grass" ? 6 : 4); }
      c.strokeStyle = g.line; c.lineWidth = 2;
      if (g.cob) { rr(c, px + 3 + (j % 2) * 8, py + 3, T - 10, T - 10, 12); c.stroke(); }
      else if (g.plank) { c.beginPath(); c.moveTo(px, py + T / 2); c.lineTo(px + T, py + T / 2); c.moveTo(px + ((hh % 2) ? T / 3 : (2 * T) / 3), py); c.lineTo(px + ((hh % 2) ? T / 3 : (2 * T) / 3), py + T / 2); c.stroke(); }
      else if (g.brick) { c.strokeRect(px + 1, py + 1, T - 2, T / 2 - 2); c.strokeRect(px + 1 - (j % 2 ? T / 2 : 0), py + T / 2 + 1, T - 2, T / 2 - 2); }
      else if (kind === "grass" && hh % 9 === 0) { c.fillStyle = ["#f8f0a0", "#f8b8c8", "#ffffff"][hh % 3]; c.beginPath(); c.arc(px + 20, py + 40, 3, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
  }

  // ===== 場景物件 =====
  const shadow = (c, x, y, w, a = 0.18) => { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.3, 0, 0, Math.PI * 2); c.fill(); };
  function tree(c, x, y, s = 1, kind = "round", now = 0) {
    shadow(c, x, y + 8 * s, 34 * s);
    c.fillStyle = "#7a5230"; c.fillRect(x - 7 * s, y - 20 * s, 14 * s, 28 * s);
    const sw = Math.sin(now / 900 + x) * 1.5 * s;
    if (kind === "pine") {
      for (let k = 0; k < 3; k++) { c.fillStyle = ["#2a7a3a", "#348a44", "#3e9a4e"][k]; c.beginPath(); c.moveTo(x + sw, y - (70 + k * 22) * s); c.lineTo(x - (40 - k * 9) * s, y - (16 + k * 22) * s); c.lineTo(x + (40 - k * 9) * s, y - (16 + k * 22) * s); c.closePath(); c.fill(); }
      return;
    }
    c.fillStyle = "#3a8a3a"; c.beginPath(); c.arc(x + sw, y - 46 * s, 34 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#4aa44a"; c.beginPath(); c.arc(x - 12 * s + sw, y - 54 * s, 20 * s, 0, Math.PI * 2); c.arc(x + 14 * s + sw, y - 44 * s, 18 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x - 14 * s + sw, y - 62 * s, 8 * s, 0, Math.PI * 2); c.fill();
  }
  function house(c, x, y, w, h, roof = "#c8402a", label) {
    shadow(c, x + w / 2, y + h + 4, w * 0.55, 0.15);
    c.fillStyle = "#f2e2c0"; c.fillRect(x, y + h * 0.35, w, h * 0.65); c.strokeStyle = "#7a5a3a"; c.lineWidth = 3; c.strokeRect(x, y + h * 0.35, w, h * 0.65);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 12, y + h * 0.4); c.lineTo(x + w / 2, y); c.lineTo(x + w + 12, y + h * 0.4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#7a4a2a"; c.fillRect(x + w / 2 - 14, y + h - 40, 28, 40);
    c.fillStyle = "#9ad0f0"; c.fillRect(x + 16, y + h * 0.5, 22, 18); c.fillRect(x + w - 38, y + h * 0.5, 22, 18);
    if (label) { c.fillStyle = "#fff"; c.font = "900 13px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, x + w / 2, y + h * 0.28); }
  }
  function chest(c, x, y, open = false, now = 0, s = 1) {
    shadow(c, x, y + 14 * s, 24 * s);
    c.fillStyle = "#a8682a"; c.fillRect(x - 22 * s, y - 8 * s, 44 * s, 22 * s);
    c.fillStyle = open ? "#5a3a1a" : "#b8783a"; rr(c, x - 22 * s, y - (open ? 30 : 22) * s, 44 * s, 16 * s, 6 * s); c.fill();
    c.strokeStyle = "#e8c048"; c.lineWidth = 3 * s; c.strokeRect(x - 22 * s, y - 8 * s, 44 * s, 22 * s);
    c.fillStyle = "#f2d048"; c.fillRect(x - 4 * s, y - 10 * s, 8 * s, 10 * s);
    if (!open && Math.sin(now / 400 + x) > 0.96) { c.fillStyle = "rgba(255,255,220,.9)"; c.beginPath(); c.arc(x + 14 * s, y - 20 * s, 3 * s, 0, Math.PI * 2); c.fill(); }
  }
  function banner(c, x, y, color = "#2a5aa8", emblem = "★", now = 0) {
    c.fillStyle = "#5a4a3a"; c.fillRect(x - 3, y - 80, 6, 80);
    const w = Math.sin(now / 400 + x) * 4;
    c.fillStyle = color; c.beginPath(); c.moveTo(x + 3, y - 78); c.lineTo(x + 40 + w, y - 74); c.lineTo(x + 36 + w, y - 46); c.lineTo(x + 3, y - 50); c.closePath(); c.fill();
    c.fillStyle = "#fff"; c.font = "900 14px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(emblem, x + 20 + w / 2, y - 62);
  }
  function fire(c, x, y, now = 0, s = 1) {
    c.fillStyle = "#5a3a1a"; c.fillRect(x - 16 * s, y - 2 * s, 32 * s, 6 * s);
    for (let k = 0; k < 3; k++) { const f = Math.sin(now / 90 + k * 2) * 3 * s; c.fillStyle = ["#e83a1a", "#f8a020", "#ffe070"][k]; c.beginPath(); c.moveTo(x - (14 - k * 4) * s, y); c.quadraticCurveTo(x + f, y - (40 - k * 9) * s, x + (14 - k * 4) * s, y); c.fill(); }
    c.fillStyle = "rgba(255,180,60,.12)"; c.beginPath(); c.arc(x, y - 10 * s, 70 * s, 0, Math.PI * 2); c.fill();
  }
  function crystal(c, x, y, color = "#7ad0f8", now = 0, s = 1) {
    c.fillStyle = `rgba(122,208,248,${0.15 + 0.1 * Math.sin(now / 500 + x)})`; c.beginPath(); c.arc(x, y - 20 * s, 40 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = color; c.beginPath(); c.moveTo(x, y - 50 * s); c.lineTo(x + 14 * s, y - 20 * s); c.lineTo(x, y); c.lineTo(x - 14 * s, y - 20 * s); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.moveTo(x, y - 50 * s); c.lineTo(x + 5 * s, y - 22 * s); c.lineTo(x, y - 4 * s); c.closePath(); c.fill();
  }
  function circle(c, x, y, r, color = "#8a6ae8", now = 0) {
    c.save(); c.translate(x, y); c.rotate(now / 3000);
    c.strokeStyle = color; c.lineWidth = 3; c.globalAlpha = 0.7 + 0.3 * Math.sin(now / 400);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.75, 0, Math.PI * 2); c.stroke();
    c.beginPath(); for (let k = 0; k <= 5; k++) { const a = (k * 4 * Math.PI) / 5 - Math.PI / 2; k ? c.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75) : c.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); } c.stroke();
    c.restore(); c.globalAlpha = 1;
  }
  function rock(c, x, y, s = 1, color = "#8a8478") {
    shadow(c, x, y + 10 * s, 30 * s);
    c.fillStyle = color; c.beginPath(); c.moveTo(x - 30 * s, y + 10 * s); c.lineTo(x - 22 * s, y - 16 * s); c.lineTo(x + 4 * s, y - 26 * s); c.lineTo(x + 28 * s, y - 10 * s); c.lineTo(x + 30 * s, y + 10 * s); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.moveTo(x - 20 * s, y - 14 * s); c.lineTo(x + 2 * s, y - 22 * s); c.lineTo(x - 2 * s, y - 8 * s); c.closePath(); c.fill();
  }
  function water(c, x, y, rx, ry, now = 0, glow = false) {
    c.fillStyle = "#5a8a4a"; c.beginPath(); c.ellipse(x, y, rx + 14, ry + 10, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(x, y, 10, x, y, rx); g.addColorStop(0, glow ? "#c8f4ff" : "#6ac0e8"); g.addColorStop(1, "#2a7ab8");
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const t = ((now / 2600 + k / 3) % 1); c.globalAlpha = 1 - t; c.beginPath(); c.ellipse(x, y, rx * t, ry * t, 0, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = 1;
  }

  // ===== 人（方塊＋職業的特徵）=====
  function person(c, x, y, job, color = "#5a5a64", letter = "", s = 26) {
    shadow(c, x, y + s * 0.95, s * 0.8, 0.16);
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#fbf8f2"; c.fill(); c.lineWidth = 3; c.strokeStyle = color; c.stroke();
    if (letter) { c.fillStyle = color; c.font = `900 ${Math.round(s * 0.7)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(letter, x, y + 1); }
    c.lineWidth = 3;
    if (job === "sword" || job === "knight") { c.strokeStyle = "#8a8a96"; c.beginPath(); c.moveTo(x + s, y + s * 0.6); c.lineTo(x + s * 1.3, y - s * 0.9); c.stroke(); c.strokeStyle = "#a8782a"; c.beginPath(); c.moveTo(x + s * 0.85, y + s * 0.2); c.lineTo(x + s * 1.35, y + s * 0.35); c.stroke(); }
    if (job === "knight") { c.fillStyle = "#8a8a96"; c.fillRect(x - s * 0.8, y - s * 1.05, s * 1.6, s * 0.3); c.fillStyle = "#c8202a"; c.fillRect(x - s * 0.1, y - s * 1.4, s * 0.2, s * 0.4); }
    if (job === "mage") { c.fillStyle = color; c.beginPath(); c.moveTo(x - s * 0.95, y - s * 0.75); c.lineTo(x + s * 0.2, y - s * 1.9); c.lineTo(x + s * 0.95, y - s * 0.75); c.closePath(); c.fill(); c.fillStyle = "#f2d048"; c.beginPath(); c.arc(x + s * 0.2, y - s * 1.9, s * 0.12, 0, Math.PI * 2); c.fill(); }
    if (job === "cleric") { c.fillStyle = "#f2d048"; c.fillRect(x - s * 0.08, y - s * 1.35, s * 0.16, s * 0.5); c.fillRect(x - s * 0.22, y - s * 1.2, s * 0.44, s * 0.14); }
    if (job === "thief") { c.fillStyle = "#3a3a44"; c.fillRect(x - s * 0.85, y - s * 0.85, s * 1.7, s * 0.4); c.beginPath(); c.moveTo(x + s * 0.85, y - s * 0.75); c.lineTo(x + s * 1.3, y - s * 0.4); c.lineTo(x + s * 0.85, y - s * 0.5); c.fill(); }
    if (job === "villager") { c.fillStyle = "#e8c870"; c.beginPath(); c.ellipse(x, y - s * 0.85, s * 1.1, s * 0.22, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - s * 0.5, y - s * 1.2, s, s * 0.35); }
    if (job === "elf") { c.fillStyle = "#fbf8f2"; c.strokeStyle = color; c.lineWidth = 2; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.8, y - s * 0.3); c.lineTo(x + k * s * 1.35, y - s * 0.75); c.lineTo(x + k * s * 0.8, y + s * 0.05); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = "#4aa84a"; c.beginPath(); c.ellipse(x, y - s * 0.8, s * 0.5, s * 0.14, 0, 0, Math.PI * 2); c.fill(); }
    if (job === "fairy") { c.fillStyle = "rgba(200,240,255,.7)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * s * 1.05, y - s * 0.3, s * 0.45, s * 0.75, k * 0.4, 0, Math.PI * 2); c.fill(); } }
  }

  // ===== 敵人的樣子 =====
  const EA = (R.EnemyArt = R.EnemyArt || {});
  const al = (c, u) => { c.globalAlpha = u.alive === false ? 0.3 : 1; };
  const bob = (now, u, k = 3) => Math.sin(now / 220 + (u.x || 0) * 0.01) * k;
  // 人形的：方塊＋特徵
  function boxMon(c, u, p, now, fill, line, feat) {
    const r = u.r || 26, x = p.x, y = p.y - 4 + bob(now, u, 1.5);
    al(c, u); shadow(c, x, p.y + r * 0.9, r * 0.85);
    rr(c, x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.25); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
    feat(c, x, y, r); c.globalAlpha = 1;
  }
  const goblinFace = (c, x, y, r) => {
    c.fillStyle = "#4a8a2a"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.8, y - r * 0.3); c.lineTo(x + k * r * 1.45, y - r * 0.75); c.lineTo(x + k * r * 0.8, y + r * 0.05); c.closePath(); c.fill(); }
    c.fillStyle = "#f2e048"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.33, y - r * 0.15, r * 0.14, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#1a2a10"; for (const k of [-1, 1]) c.fillRect(x + k * r * 0.33 - 2, y - r * 0.22, 4, r * 0.14);
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - r * 0.3, y + r * 0.3); c.lineTo(x - r * 0.2, y + r * 0.52); c.lineTo(x - r * 0.1, y + r * 0.3); c.moveTo(x + r * 0.1, y + r * 0.3); c.lineTo(x + r * 0.2, y + r * 0.52); c.lineTo(x + r * 0.3, y + r * 0.3); c.fill();
  };
  EA.isGoblin = (c, u, p, now) => boxMon(c, u, p, now, "#7ab84a", "#3a6a1a", (c, x, y, r) => { goblinFace(c, x, y, r); c.strokeStyle = "#8a7a6a"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + r, y + r * 0.4); c.lineTo(x + r * 1.4, y - r * 0.3); c.stroke(); });
  EA.isGoblin.top = 20;
  EA.isGoblinArcher = (c, u, p, now) => boxMon(c, u, p, now, "#6aa83a", "#2a5a1a", (c, x, y, r) => { goblinFace(c, x, y, r); c.strokeStyle = "#8a5a2a"; c.lineWidth = 3; c.beginPath(); c.arc(x + r * 1.1, y, r * 0.8, -1.2, 1.2); c.stroke(); c.strokeStyle = "#ddd"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + r * 1.4, y - r * 0.75); c.lineTo(x + r * 1.4, y + r * 0.75); c.stroke(); });
  EA.isGoblinArcher.top = 20;
  const skull = (c, x, y, r, glow) => {
    c.fillStyle = "#1a1a20"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.33, y - r * 0.15, r * 0.2, r * 0.24, 0, 0, Math.PI * 2); c.fill(); }
    if (glow) { c.fillStyle = glow; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.33, y - r * 0.12, r * 0.08, 0, Math.PI * 2); c.fill(); } }
    c.beginPath(); c.moveTo(x, y + r * 0.05); c.lineTo(x - r * 0.08, y + r * 0.22); c.lineTo(x + r * 0.08, y + r * 0.22); c.closePath(); c.fill();
    c.strokeStyle = "#1a1a20"; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * r * 0.12, y + r * 0.36); c.lineTo(x + k * r * 0.12, y + r * 0.52); c.stroke(); }
  };
  EA.isSkeleton = (c, u, p, now) => boxMon(c, u, p, now, "#f2ecda", "#8a8270", (c, x, y, r) => { skull(c, x, y, r, "#f84a3a"); c.strokeStyle = "#e8e2d0"; c.lineWidth = 5; c.beginPath(); c.moveTo(x + r, y + r * 0.5); c.lineTo(x + r * 1.45, y - r * 0.7); c.stroke(); c.fillStyle = "#e8e2d0"; c.beginPath(); c.arc(x + r * 1.45, y - r * 0.75, 5, 0, Math.PI * 2); c.fill(); });
  EA.isSkeleton.top = 18;
  EA.isSkelArcher = (c, u, p, now) => boxMon(c, u, p, now, "#e8e2d0", "#7a7260", (c, x, y, r) => { skull(c, x, y, r, "#4af8a8"); c.strokeStyle = "#e8e2d0"; c.lineWidth = 3; c.beginPath(); c.arc(x + r * 1.1, y, r * 0.8, -1.2, 1.2); c.stroke(); });
  EA.isSkelArcher.top = 18;
  // 寶箱怪：箱子張嘴、舌頭、牙齒
  function mimic(c, u, p, now) {
    const r = u.r || 28, x = p.x, y = p.y + bob(now, u, 2), open = 0.5 + 0.5 * Math.sin(now / 260 + (u.x || 0));
    al(c, u); shadow(c, x, p.y + r * 0.8, r);
    c.fillStyle = "#a8682a"; c.fillRect(x - r, y - r * 0.2, r * 2, r);
    c.strokeStyle = "#e8c048"; c.lineWidth = 3; c.strokeRect(x - r, y - r * 0.2, r * 2, r);
    c.fillStyle = "#3a0a0a"; c.beginPath(); c.moveTo(x - r, y - r * 0.2); c.lineTo(x + r, y - r * 0.2); c.lineTo(x + r * 0.9, y - r * (0.4 + open * 0.6)); c.lineTo(x - r * 0.9, y - r * (0.4 + open * 0.6)); c.closePath(); c.fill();
    c.fillStyle = "#c8343a"; c.beginPath(); c.ellipse(x, y - r * 0.15, r * 0.4, r * 0.18 + open * r * 0.15, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#b8783a"; rr(c, x - r, y - r * (1.0 + open * 0.6), r * 2, r * 0.6, 6); c.fill(); c.strokeStyle = "#e8c048"; c.stroke();
    c.fillStyle = "#fff"; for (let k = 0; k < 5; k++) { const tx = x - r * 0.8 + k * r * 0.4; c.beginPath(); c.moveTo(tx, y - r * 0.2); c.lineTo(tx + r * 0.1, y - r * 0.42); c.lineTo(tx + r * 0.2, y - r * 0.2); c.fill(); c.beginPath(); c.moveTo(tx, y - r * (0.4 + open * 0.6)); c.lineTo(tx + r * 0.1, y - r * (0.18 + open * 0.6)); c.lineTo(tx + r * 0.2, y - r * (0.4 + open * 0.6)); c.fill(); }
    c.fillStyle = "#f2e048"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.45, y - r * (0.7 + open * 0.6), r * 0.1, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  }
  EA.isMimicB = mimic; EA.isMimicB.top = 40; EA.isMimicA = mimic; EA.isMimicA.top = 40;
  // 石魔像：疊起來的石塊＋發光的符文
  EA.isGolem = (c, u, p, now) => {
    const r = u.r || 36, x = p.x, y = p.y + bob(now, u, 1);
    al(c, u); shadow(c, x, p.y + r * 0.9, r);
    const blk = (bx, by, w, h) => { c.fillStyle = "#8a8478"; c.fillRect(bx, by, w, h); c.strokeStyle = "#4a463e"; c.lineWidth = 3; c.strokeRect(bx, by, w, h); c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(bx + 3, by + 3, w * 0.4, 4); };
    blk(x - r * 0.9, y - r * 0.4, r * 1.8, r * 1.2); blk(x - r * 0.6, y - r * 1.2, r * 1.2, r * 0.8);
    blk(x - r * 1.5, y - r * 0.3, r * 0.55, r * 0.9); blk(x + r * 0.95, y - r * 0.3, r * 0.55, r * 0.9);
    const gl = 0.6 + 0.4 * Math.sin(now / 300);
    c.fillStyle = `rgba(90,220,255,${gl})`; c.fillRect(x - r * 0.35, y - r * 0.9, r * 0.2, r * 0.12); c.fillRect(x + r * 0.15, y - r * 0.9, r * 0.2, r * 0.12);
    c.strokeStyle = `rgba(90,220,255,${gl})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - r * 0.2); c.lineTo(x - r * 0.2, y + r * 0.2); c.lineTo(x + r * 0.2, y + r * 0.2); c.closePath(); c.stroke();
    c.globalAlpha = 1;
  };
  EA.isGolem.top = 50;
  // 巫妖：紫色的長袍（方塊）、王冠、發光的眼睛、浮在半空
  EA.isLich = (c, u, p, now) => {
    const r = u.r || 44, x = p.x, fl = Math.sin(now / 500) * 6, y = p.y - 16 + fl;
    al(c, u); shadow(c, x, p.y + r * 0.9, r * 0.7, 0.12);
    c.fillStyle = "rgba(122,74,184,.25)"; c.beginPath(); c.arc(x, y, r * 1.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#4a2a7a"; c.beginPath(); c.moveTo(x - r * 0.9, y - r * 0.6); c.lineTo(x + r * 0.9, y - r * 0.6); c.lineTo(x + r * 1.1, y + r * 1.1); for (let k = 4; k >= 0; k--) c.lineTo(x - r * 1.1 + k * r * 0.55, y + r * (k % 2 ? 0.9 : 1.15)); c.closePath(); c.fill();
    rr(c, x - r * 0.75, y - r * 1.15, r * 1.5, r * 1.1, r * 0.2); c.fillStyle = "#2a1a3a"; c.fill(); c.strokeStyle = "#8a5ad8"; c.lineWidth = 3; c.stroke();
    c.fillStyle = `rgba(120,255,200,${0.7 + 0.3 * Math.sin(now / 200)})`; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.28, y - r * 0.65, r * 0.12, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#e8c048"; c.beginPath(); c.moveTo(x - r * 0.6, y - r * 1.15); for (let k = 0; k < 5; k++) { c.lineTo(x - r * 0.6 + k * r * 0.3, y - r * (k % 2 ? 1.25 : 1.6)); } c.lineTo(x + r * 0.6, y - r * 1.15); c.closePath(); c.fill();
    c.strokeStyle = "#a8a0b0"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + r * 1.2, y + r); c.lineTo(x + r * 1.3, y - r * 1.4); c.stroke();
    c.fillStyle = `rgba(160,90,255,${0.6 + 0.4 * Math.sin(now / 250)})`; c.beginPath(); c.arc(x + r * 1.3, y - r * 1.5, r * 0.2, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  };
  EA.isLich.top = 90;
  // 龍（幼龍、古龍）：正面，身體、翅膀、角、尾巴
  function dragon(c, x, y, r, now, o = {}) {
    const col = o.color || "#c8402a", dark = o.dark || "#7a1a1a", belly = o.belly || "#f2c870", sleep = o.sleep, flap = sleep ? 0.1 : Math.sin(now / (o.small ? 140 : 380));
    // 尾巴
    c.strokeStyle = col; c.lineWidth = r * 0.35; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + r * 0.6); c.quadraticCurveTo(x + r * 1.6, y + r * 1.3, x + r * 1.9 + Math.sin(now / 600) * r * 0.2, y + r * 0.5); c.stroke(); c.lineCap = "butt";
    // 翅膀
    for (const k of [-1, 1]) {
      c.fillStyle = dark; c.beginPath(); c.moveTo(x + k * r * 0.4, y - r * 0.3);
      c.lineTo(x + k * r * (1.9 + flap * 0.3), y - r * (1.3 + flap * 0.6)); c.lineTo(x + k * r * (2.1 + flap * 0.2), y - r * (0.2 + flap * 0.2));
      c.lineTo(x + k * r * 1.5, y + r * 0.1); c.lineTo(x + k * r * 1.1, y - r * 0.05); c.closePath(); c.fill();
      c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x + k * r * 0.4, y - r * 0.3); c.lineTo(x + k * r * (1.9 + flap * 0.3), y - r * (1.3 + flap * 0.6)); c.stroke();
    }
    // 身體
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y + r * 0.2, r * 0.75, r * 0.85, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = belly; c.beginPath(); c.ellipse(x, y + r * 0.35, r * 0.42, r * 0.6, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(0,0,0,.15)"; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - r * 0.35, y + r * (0.05 + k * 0.22)); c.lineTo(x + r * 0.35, y + r * (0.05 + k * 0.22)); c.stroke(); }
    // 頭
    const hy = y - r * 0.75 + (sleep ? r * 0.35 : 0);
    c.fillStyle = col; c.beginPath(); c.ellipse(x, hy, r * 0.55, r * 0.45, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = dark; c.beginPath(); c.ellipse(x, hy + r * 0.22, r * 0.32, r * 0.2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f2e2c0"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.3, hy - r * 0.3); c.lineTo(x + k * r * 0.6, hy - r * 0.85); c.lineTo(x + k * r * 0.45, hy - r * 0.2); c.closePath(); c.fill(); }
    // o.wink：睡著，但睜開一隻眼睛（龍的巢穴：淺眠的時候偷看）
    for (const k of [-1, 1]) {
      if (sleep && !(o.wink && k === 1)) { c.strokeStyle = "#1a0a0a"; c.lineWidth = 3; c.beginPath(); c.arc(x + k * r * 0.25, hy - r * 0.05, r * 0.1, 0.2, Math.PI - 0.2); c.stroke(); continue; }
      c.fillStyle = o.eye || "#ffe048"; c.beginPath(); c.ellipse(x + k * r * 0.25, hy - r * 0.05, r * 0.11, r * 0.08 * (o.wink && sleep ? o.wink : 1), 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#1a0a0a"; c.fillRect(x + k * r * 0.25 - 2, hy - r * 0.12, 4, r * 0.14 * (o.wink && sleep ? o.wink : 1));
    }
  }
  EA.isWyrm = (c, u, p, now) => { const r = u.r || 28; al(c, u); shadow(c, p.x, p.y + r * 0.9, r * 0.8, 0.12); dragon(c, p.x, p.y - r * 0.4 + Math.sin(now / 200 + (u.x || 0)) * 4, r * 0.8, now, { small: true, color: "#d8502a", dark: "#8a2a1a" }); c.globalAlpha = 1; };
  EA.isWyrm.top = 30;
  EA.isSalamander = (c, u, p, now) => {
    const r = u.r || 26, x = p.x, y = p.y; al(c, u); shadow(c, x, y + r * 0.6, r);
    c.fillStyle = "#e8702a"; c.beginPath(); c.ellipse(x, y, r * 1.1, r * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8702a"; c.lineWidth = r * 0.3; c.lineCap = "round"; c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * 1.8, y - r * 0.6 + Math.sin(now / 200) * r * 0.3, x - r * 2.1, y - r * 0.1); c.stroke();
    for (const k of [-1, 1]) for (const m of [-1, 1]) { c.lineWidth = r * 0.18; c.beginPath(); c.moveTo(x + m * r * 0.5, y); c.lineTo(x + m * r * 0.7, y + k * r * 0.65); c.stroke(); }
    c.lineCap = "butt";
    c.fillStyle = "#c8401a"; c.beginPath(); c.ellipse(x + r * 1.1, y - r * 0.1, r * 0.45, r * 0.35, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffe048"; c.beginPath(); c.arc(x + r * 1.25, y - r * 0.2, r * 0.08, 0, Math.PI * 2); c.fill();
    for (let k = 0; k < 4; k++) { const f = Math.sin(now / 120 + k); c.fillStyle = `rgba(255,${150 + k * 20},40,.8)`; c.beginPath(); c.arc(x - r * 0.6 + k * r * 0.4, y - r * 0.5 - Math.abs(f) * r * 0.3, r * 0.12, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  };
  EA.isSalamander.top = 20;
  EA.isDragon = (c, u, p, now) => { const r = u.r || 60; al(c, u); shadow(c, p.x, p.y + r * 1.0, r * 1.3, 0.2); dragon(c, p.x, p.y - r * 0.3, r, now, {}); c.globalAlpha = 1; };
  EA.isDragon.top = 80;

  // ===== 不死者（不死者的宮殿）=====
  // 怨靈：飄著的斗篷，沒有腳，下襬破破爛爛；藍白色的眼睛
  EA.isWraith = (c, u, p, now) => {
    const r = u.r || 26, x = p.x, y = p.y - 14 + Math.sin(now / 300 + (u.x || 0)) * 6;
    al(c, u); c.globalAlpha *= 0.85; shadow(c, x, p.y + r * 0.9, r * 0.6, 0.1);
    c.fillStyle = "rgba(138,184,216,.25)"; c.beginPath(); c.arc(x, y, r * 1.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#2a3448"; c.beginPath(); c.moveTo(x, y - r * 1.2); c.quadraticCurveTo(x + r * 1.1, y - r * 0.9, x + r * 0.95, y + r * 0.3);
    for (let k = 0; k <= 5; k++) c.lineTo(x + r * 0.95 - k * r * 0.38, y + r * (k % 2 ? 0.75 : 1.15) + Math.sin(now / 150 + k) * 4);
    c.quadraticCurveTo(x - r * 1.1, y - r * 0.9, x, y - r * 1.2); c.closePath(); c.fill();
    c.fillStyle = "#0a0e18"; c.beginPath(); c.ellipse(x, y - r * 0.35, r * 0.5, r * 0.45, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = `rgba(180,230,255,${0.7 + 0.3 * Math.sin(now / 200)})`; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.2, y - r * 0.38, r * 0.08, r * 0.12, 0, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  };
  EA.isWraith.top = 40;
  EA.isBoneS = EA.isSkeleton; EA.isMimicS = mimic;
  // 死靈騎士：黑色的鎧甲（方塊）、頭盔的縫透出紅光、羽飾、大黑劍
  EA.isDeathKnight = (c, u, p, now) => boxMon(c, u, p, now, "#3a3448", "#1a1622", (c, x, y, r) => {
    c.fillStyle = "#5a5468"; c.fillRect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 0.55);
    c.fillStyle = `rgba(255,60,60,${0.7 + 0.3 * Math.sin(now / 200)})`; c.fillRect(x - r * 0.55, y - r * 0.5, r * 1.1, r * 0.12);
    c.fillStyle = "#6a1a2a"; c.beginPath(); c.moveTo(x, y - r * 0.85); c.quadraticCurveTo(x - r * 0.6, y - r * 1.6, x - r * 1.1, y - r * 1.2); c.quadraticCurveTo(x - r * 0.4, y - r * 1.2, x, y - r * 0.85); c.fill();
    c.strokeStyle = "#1a1622"; c.lineWidth = r * 0.22; c.beginPath(); c.moveTo(x + r * 1.0, y + r * 0.7); c.lineTo(x + r * 1.5, y - r * 1.1); c.stroke();
    c.strokeStyle = "#7a2a3a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + r * 1.0, y + r * 0.7); c.lineTo(x + r * 1.5, y - r * 1.1); c.stroke();
    c.fillStyle = "#8a7a4a"; c.fillRect(x + r * 0.8, y + r * 0.25, r * 0.5, r * 0.12);
  });
  EA.isDeathKnight.top = 40;
  // 食屍鬼：灰綠色的方塊、縫線、爪子、發光的小眼睛
  EA.isGhoul = (c, u, p, now) => boxMon(c, u, p, now, "#7a9a7a", "#3a4a3a", (c, x, y, r) => {
    c.strokeStyle = "#3a2a2a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * 0.6, y + r * 0.1); c.lineTo(x + r * 0.2, y + r * 0.5); for (let k = 0; k < 4; k++) { const t = k / 3; c.moveTo(x - r * 0.6 + t * r * 0.8 - 4, y + r * (0.1 + t * 0.4) + 5); c.lineTo(x - r * 0.6 + t * r * 0.8 + 4, y + r * (0.1 + t * 0.4) - 5); } c.stroke();
    c.fillStyle = "#f2e048"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.3, y - r * 0.25, r * 0.08, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#3a1a1a"; c.beginPath(); c.ellipse(x, y + r * 0.05, r * 0.25, r * 0.12, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8e0c8"; c.lineWidth = 2; for (const k of [-1, 1]) for (let m = 0; m < 3; m++) { c.beginPath(); c.moveTo(x + k * r * 0.95, y + r * (0.2 + m * 0.18)); c.lineTo(x + k * r * 1.35, y + r * (0.1 + m * 0.22)); c.stroke(); }
  });
  EA.isGhoul.top = 18;
  // 死靈法師：深紫色的兜帽（方塊）、骷髏臉、浮著綠色的魂火
  EA.isNecro = (c, u, p, now) => boxMon(c, u, p, now, "#4a2a5a", "#2a1a3a", (c, x, y, r) => {
    c.fillStyle = "#2a1a3a"; c.beginPath(); c.moveTo(x - r * 0.95, y - r * 0.6); c.lineTo(x, y - r * 1.5); c.lineTo(x + r * 0.95, y - r * 0.6); c.closePath(); c.fill();
    c.fillStyle = "#e8e2d0"; c.beginPath(); c.ellipse(x, y - r * 0.05, r * 0.45, r * 0.5, 0, 0, Math.PI * 2); c.fill(); skull(c, x, y, r * 0.6, "#6af8a8");
    for (let k = 0; k < 3; k++) { const a = now / 600 + (k * Math.PI * 2) / 3; c.fillStyle = "rgba(106,248,168,.8)"; c.beginPath(); c.arc(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.6 - r * 0.3, r * 0.14, 0, Math.PI * 2); c.fill(); }
  });
  EA.isNecro.top = 40;
  // 骷髏王：大方塊、破爛的紫色披風、骷髏臉、藍色的眼睛、王冠、權杖
  EA.isUndeadKing = (c, u, p, now) => {
    const r = u.r || 50, x = p.x, y = p.y - 10;
    al(c, u); shadow(c, x, p.y + r * 0.9, r);
    c.fillStyle = "rgba(74,106,184,.2)"; c.beginPath(); c.arc(x, y, r * 1.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a1a4a"; c.beginPath(); c.moveTo(x - r * 1.1, y - r * 0.6); c.lineTo(x + r * 1.1, y - r * 0.6); c.lineTo(x + r * 1.35, y + r * 1.0); for (let k = 6; k >= 0; k--) c.lineTo(x - r * 1.35 + k * r * 0.45, y + r * (k % 2 ? 0.8 : 1.1) + Math.sin(now / 300 + k) * 3); c.closePath(); c.fill();
    rr(c, x - r * 0.8, y - r * 0.85, r * 1.6, r * 1.5, r * 0.2); c.fillStyle = "#2a2a3a"; c.fill(); c.strokeStyle = "#8a8ab8"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#e8e2d0"; c.beginPath(); c.ellipse(x, y - r * 0.2, r * 0.5, r * 0.55, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a1a20"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.2, y - r * 0.3, r * 0.13, r * 0.15, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = `rgba(120,180,255,${0.7 + 0.3 * Math.sin(now / 220)})`; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.2, y - r * 0.28, r * 0.06, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#1a1a20"; for (let k = -2; k <= 2; k++) c.fillRect(x + k * r * 0.1 - 1, y + r * 0.1, 2, r * 0.14);
    c.fillStyle = "#e8c048"; c.beginPath(); c.moveTo(x - r * 0.55, y - r * 0.7); for (let k = 0; k < 7; k++) c.lineTo(x - r * 0.55 + k * r * 0.183, y - r * (k % 2 ? 0.85 : 1.2)); c.lineTo(x + r * 0.55, y - r * 0.7); c.closePath(); c.fill();
    c.fillStyle = "#c83a5a"; c.beginPath(); c.arc(x, y - r * 0.92, r * 0.07, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#a8a0b0"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - r * 1.3, y + r); c.lineTo(x - r * 1.4, y - r * 1.2); c.stroke();
    c.fillStyle = `rgba(120,180,255,${0.6 + 0.4 * Math.sin(now / 250)})`; c.beginPath(); c.arc(x - r * 1.4, y - r * 1.3, r * 0.18, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  };
  EA.isUndeadKing.top = 70;
  // 藍色的魂火（不死者宮殿的牆上火把）
  function soulFire(c, x, y, now = 0, s = 1) {
    c.fillStyle = "#3a3448"; c.fillRect(x - 10 * s, y - 2 * s, 20 * s, 6 * s);
    for (let k = 0; k < 3; k++) { const f = Math.sin(now / 90 + k * 2) * 3 * s; c.fillStyle = ["#2a4ab8", "#5a8ae8", "#c8e8ff"][k]; c.beginPath(); c.moveTo(x - (12 - k * 4) * s, y); c.quadraticCurveTo(x + f, y - (36 - k * 8) * s, x + (12 - k * 4) * s, y); c.fill(); }
    c.fillStyle = "rgba(90,140,255,.12)"; c.beginPath(); c.arc(x, y - 10 * s, 60 * s, 0, Math.PI * 2); c.fill();
  }

  // ===== 魔王軍 =====
  EA.isOrc = (c, u, p, now) => boxMon(c, u, p, now, "#7a9a5a", "#3a4a2a", (c, x, y, r) => {
    c.fillStyle = "#5a5a64"; c.fillRect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 0.42); c.fillStyle = "#8a8a96"; c.fillRect(x - r * 0.1, y - r * 1.05, r * 0.2, r * 0.3);
    c.fillStyle = "#f2e048"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.32, y - r * 0.12, r * 0.1, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#f4f0e4"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.3, y + r * 0.35); c.lineTo(x + k * r * 0.38, y + r * 0.05); c.lineTo(x + k * r * 0.46, y + r * 0.35); c.fill(); }
    c.strokeStyle = "#5a4a3a"; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x + r * 1.0, y + r * 0.7); c.lineTo(x + r * 1.3, y - r * 0.9); c.stroke(); c.fillStyle = "#9a9aa6"; c.beginPath(); c.moveTo(x + r * 1.3, y - r * 0.9); c.quadraticCurveTo(x + r * 1.9, y - r * 0.7, x + r * 1.3, y - r * 0.2); c.fill();
  });
  EA.isOrc.top = 26;
  EA.isDarkArcher = (c, u, p, now) => boxMon(c, u, p, now, "#5a3a7a", "#2a1a3a", (c, x, y, r) => {
    c.fillStyle = "#5a3a7a"; c.strokeStyle = "#2a1a3a"; c.lineWidth = 2; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.8, y - r * 0.3); c.lineTo(x + k * r * 1.35, y - r * 0.75); c.lineTo(x + k * r * 0.8, y + r * 0.05); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = "#e8e0f0"; c.fillRect(x - r * 0.5, y - r * 0.85, r, r * 0.25);
    c.fillStyle = "#e84a8a"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.3, y - r * 0.12, r * 0.09, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "#2a1a1a"; c.lineWidth = 3; c.beginPath(); c.arc(x + r * 1.1, y, r * 0.8, -1.2, 1.2); c.stroke();
  });
  EA.isDarkArcher.top = 24;

  // ===== 天空神殿 =====
  EA.isHarpy = (c, u, p, now) => boxMon(c, u, p, now, "#e8c89a", "#8a6a3a", (c, x, y, r) => {
    const f = Math.sin(now / 120) * 0.25;
    c.fillStyle = "#b8885a"; c.strokeStyle = "#6a4a2a"; c.lineWidth = 2; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.9, y - r * 0.2); c.quadraticCurveTo(x + k * r * 2.0, y - r * (0.9 + f), x + k * r * 1.9, y + r * 0.5); c.quadraticCurveTo(x + k * r * 1.4, y + r * 0.1, x + k * r * 0.9, y + r * 0.4); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = "#6a4a8a"; c.fillRect(x - r * 0.85, y - r * 0.9, r * 1.7, r * 0.35);
    c.fillStyle = "#f2d048"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.3, y - r * 0.12, r * 0.1, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#e8a040"; c.beginPath(); c.moveTo(x - r * 0.12, y + r * 0.12); c.lineTo(x + r * 0.12, y + r * 0.12); c.lineTo(x, y + r * 0.38); c.fill();
  });
  EA.isHarpy.top = 24;
  EA.isSkyGuard = (c, u, p, now) => boxMon(c, u, p, now, "#e8e0c8", "#8a8470", (c, x, y, r) => {
    c.strokeStyle = "#a89c80"; c.lineWidth = 2; for (const k of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(x + k * r - r * 0.1, y - r); c.lineTo(x + k * r + r * 0.1, y + r); c.stroke(); }
    c.fillStyle = "#5ad0f8"; c.shadowColor = "#5ad0f8"; c.shadowBlur = 8; for (const k of [-1, 1]) c.fillRect(x + k * r * 0.32 - r * 0.12, y - r * 0.2, r * 0.24, r * 0.12); c.shadowBlur = 0;
    c.fillStyle = "#c8c0a8"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.95, y - r * 0.6); c.lineTo(x + k * r * 1.6, y - r * 1.1); c.lineTo(x + k * r * 1.3, y - r * 0.2); c.closePath(); c.fill(); }
  });
  EA.isSkyGuard.top = 32;

  // ===== 沉沒王城 =====
  EA.isDrowned = (c, u, p, now) => boxMon(c, u, p, now, "#7aa8b0", "#2a4a5a", (c, x, y, r) => {
    c.fillStyle = "#5a6a6a"; c.fillRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 0.55); c.fillStyle = "#1a2a2a"; c.fillRect(x - r * 0.7, y - r * 0.5, r * 1.4, r * 0.12);
    c.fillStyle = "#8af0e8"; for (const k of [-1, 1]) c.fillRect(x + k * r * 0.32 - r * 0.1, y - r * 0.5, r * 0.2, r * 0.1);
    c.strokeStyle = "#3a8a4a"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.35); c.quadraticCurveTo(x - r * 0.8, y + r * 0.3, x - r * 0.5, y + r * 0.8); c.moveTo(x + r * 0.5, y - r * 0.35); c.quadraticCurveTo(x + r * 0.75, y + r * 0.2, x + r * 0.6, y + r * 0.7); c.stroke();
    c.fillStyle = "rgba(160,220,240,.7)"; c.beginPath(); c.arc(x + r * 0.9, y - r * (0.9 + ((now / 900) % 1)), r * 0.1, 0, Math.PI * 2); c.fill();
  });
  EA.isDrowned.top = 28;
  EA.isSerpent = (c, u, p, now) => {
    const r = u.r || 28, x = p.x, y = p.y; c.lineCap = "round";
    c.strokeStyle = "#1a5a50"; c.lineWidth = r * 0.9; c.beginPath(); for (let k = 0; k <= 8; k++) { const t = k / 8, px = x - r * 1.6 + t * r * 2.6, py = y + Math.sin(now / 200 + t * 6) * r * 0.35; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    c.strokeStyle = "#2a9a8a"; c.lineWidth = r * 0.6; c.stroke(); c.lineCap = "butt";
    const hx = x + r * 1.0, hy = y + Math.sin(now / 200 + 6) * r * 0.35; c.fillStyle = "#2a9a8a"; c.beginPath(); c.ellipse(hx, hy - r * 0.2, r * 0.6, r * 0.45, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f2e048"; c.beginPath(); c.arc(hx + r * 0.2, hy - r * 0.35, r * 0.1, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e84a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(hx + r * 0.55, hy - r * 0.1); c.lineTo(hx + r * 0.85, hy - r * 0.05); c.stroke();
  };
  EA.isSerpent.top = 26;
  EA.isDrownedKing = (c, u, p, now) => boxMon(c, u, p, now, "#5a9ab0", "#1a3a4a", (c, x, y, r) => {
    c.fillStyle = "#c8a838"; c.beginPath(); c.moveTo(x - r * 0.7, y - r * 0.85); for (let k = 0; k < 5; k++) { c.lineTo(x - r * 0.7 + (k + 0.5) * r * 0.28, y - r * (k % 2 ? 1.05 : 1.35)); c.lineTo(x - r * 0.7 + (k + 1) * r * 0.28, y - r * 0.85); } c.closePath(); c.fill();
    c.fillStyle = "#3a7a4a"; c.beginPath(); c.arc(x - r * 0.35, y - r * 1.0, r * 0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#8af0e8"; c.shadowColor = "#8af0e8"; c.shadowBlur = 10; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * r * 0.3, y - r * 0.15, r * 0.1, 0, Math.PI * 2); c.fill(); } c.shadowBlur = 0;
    c.strokeStyle = "rgba(200,220,220,.8)"; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * r * 0.15, y + r * 0.15); c.quadraticCurveTo(x + k * r * 0.2, y + r * 0.6, x + k * r * 0.1, y + r * 0.9); c.stroke(); }
    c.strokeStyle = "#c8a838"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + r * 1.15, y + r * 0.9); c.lineTo(x + r * 1.15, y - r * 1.0); for (const dx of [-0.2, 0, 0.2]) { c.moveTo(x + r * (1.15 + dx), y - r * 1.0); c.lineTo(x + r * (1.15 + dx), y - r * 1.35); } c.stroke();
  });
  EA.isDrownedKing.top = 50;

  // ===== 三月凶面（財團永的「永夜」；使用者 12/26 的圖：左邊一道「(」、中間一道往右下彎、右上一道、下面一道往右上翹的大弧＝嘴）=====
  //   taper(c, pts, w)：一條兩頭尖、中間粗的筆畫
  function taper(c, pts, w) { for (let k = 1; k < pts.length; k++) { const t = k / (pts.length - 1); c.lineWidth = Math.max(1, w * Math.sin(Math.PI * t) + 1); c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke(); } }
  const arcPts = (cx, cy, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  // 三月凶面（使用者 12/27）：左邊的新月「(」轉向變成右下的嘴，所以凶面本身只有三筆（中、右上、嘴）；左邊那一筆只在永夜的動畫開頭出現
  //   弧的參數 [cx, cy, rx, ry, a0, a1]（乘上 s；以凶面的中心為原點，DX 讓三筆置中）
  const MOON_ARCS = [
    [-0.55, 0.05, 0.42, 0.62, 0.62, 1.42],      // 0 新月「(」（動畫開頭；轉向後就是嘴）
    [0.02, 0.12, 0.28, 0.22, 1.15, 1.95],       // 1 中：往右下彎
    [0.72, -0.12, 0.32, 0.6, 0.9, 1.45],        // 2 右上
    [0.42, -0.12, 0.45, 0.6, 0.05, 0.78],       // 3 下：嘴（右邊往上翹）
  ];
  const MOON_DX = -0.39, MOON_DY = -0.1;
  const moonArc = (A, s) => arcPts((A[0] + MOON_DX) * s, (A[1] + MOON_DY) * s, A[2] * s, A[3] * s, Math.PI * A[4], Math.PI * A[5]);
  const MOON_STROKES = MOON_ARCS.map((A) => (s) => moonArc(A, s));
  // 單獨一筆（idx＝第幾筆、frac＝畫到多長；粗細照整筆的比例）；idx＝"turn" 時 t＝新月轉向成嘴的進度（0＝新月、1＝嘴）
  function moonStroke(c, x, y, s, idx, frac = 1, color = "#e8202a", t = 0) {
    const A0 = MOON_ARCS[0], A3 = MOON_ARCS[3];
    const pts = idx === "turn" ? moonArc(A0.map((v, i) => v + (A3[i] - v) * t), s) : MOON_STROKES[idx](s);
    const n = Math.max(1, Math.round((pts.length - 1) * Math.max(0, Math.min(1, frac)))), w = s * 0.11;
    c.save(); c.translate(x, y); c.strokeStyle = color; c.lineCap = "round"; c.shadowColor = color; c.shadowBlur = s * 0.12;
    for (let k = 1; k <= n; k++) { const tt = k / (pts.length - 1); c.lineWidth = Math.max(1, w * Math.sin(Math.PI * tt) + 1); c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke(); }
    c.restore();
  }
  // 新月那一筆的弧心、大小（給動畫把月亮放在新月的位置）
  moonStroke.newMoon = { cx: MOON_ARCS[0][0] + MOON_DX, cy: MOON_ARCS[0][1] + MOON_DY, r: MOON_ARCS[0][3] };
  function threeMoon(c, x, y, s, alpha = 1, k = 3, color = "#e8202a") {
    c.save(); c.translate(x, y); c.globalAlpha *= alpha; c.strokeStyle = color; c.lineCap = "round";
    c.shadowColor = color; c.shadowBlur = s * 0.12;
    MOON_STROKES.slice(1, 1 + k).forEach((f) => taper(c, f(s), s * 0.11));
    c.restore();
  }

  // ===== 魔皇的手掌（使用者 12/26 的圖：有角的骷髏頭、張開的大嘴、兩側藍色的鬼火翅膀、細長的骨頭身體和手腳；拿著鬼火劍）=====
  function ghostSword(c, x, y, s, now, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const fl = (k) => Math.sin(now / 90 + k) * s * 0.03;
    c.fillStyle = "#3a48c8"; c.beginPath(); c.moveTo(-s * 0.06, s * 0.05); c.quadraticCurveTo(-s * 0.1 + fl(1), s * 0.6, -s * 0.02 + fl(2), s * 1.25); c.lineTo(s * 0.06, s * 0.05); c.closePath(); c.fill();
    c.fillStyle = "#3ab8f0"; c.beginPath(); c.moveTo(-s * 0.015, s * 0.08); c.quadraticCurveTo(-s * 0.03 + fl(3), s * 0.6, 0, s * 1.05); c.lineTo(s * 0.02, s * 0.08); c.closePath(); c.fill();
    c.fillStyle = "#4a48c8"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * s * 0.2, -s * 0.06 + fl(k), k * s * 0.34, -s * 0.02); c.quadraticCurveTo(k * s * 0.2, s * 0.04, 0, s * 0.04); c.fill(); }
    c.fillStyle = "#f4f0e4"; c.strokeStyle = "#1a1a20"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -s * 0.04, s * 0.09, s * 0.08, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#1a1a20"; c.beginPath(); c.arc(-s * 0.03, -s * 0.05, s * 0.022, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f4f0e4"; c.fillRect(-s * 0.025, -s * 0.38, s * 0.05, s * 0.3); c.strokeRect(-s * 0.025, -s * 0.38, s * 0.05, s * 0.3); c.fillRect(-s * 0.05, -s * 0.44, s * 0.1, s * 0.07);
    c.restore();
  }
  function demonPalm(c, x, y, r, now, sword = true) {
    const fl = (k) => Math.sin(now / 160 + k) * r * 0.08;
    // 鬼火翅膀
    for (const k of [-1, 1]) {
      c.fillStyle = "rgba(0,160,230,.85)"; c.beginPath(); c.moveTo(x + k * r * 0.45, y - r * 0.7);
      c.bezierCurveTo(x + k * r * 1.4, y - r * 1.5 + fl(k), x + k * r * 1.8, y - r * 0.9 + fl(k + 1), x + k * r * 2.2, y - r * 0.6 + fl(k + 2));
      c.bezierCurveTo(x + k * r * 1.7, y - r * 0.4, x + k * r * 2.1, y + fl(k + 3), x + k * r * 2.0, y + r * 0.3);
      c.bezierCurveTo(x + k * r * 1.4, y + r * 0.2, x + k * r * 1.2, y + r * 0.7 + fl(k), x + k * r * 0.5, y + r * 0.1); c.closePath(); c.fill();
      c.fillStyle = "#4a48c8"; c.beginPath(); c.ellipse(x + k * r * 0.62, y - r * 0.15, r * 0.08, r * 0.14, 0, 0, Math.PI * 2); c.fill();
    }
    // 身體、手腳（細骨頭）
    c.strokeStyle = "#1a1a20"; c.fillStyle = "#f4f0e4"; c.lineWidth = 2;
    const bone = (x1, y1, x2, y2, w) => { c.save(); c.lineWidth = w + 3; c.strokeStyle = "#1a1a20"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.lineWidth = w; c.strokeStyle = "#f4f0e4"; c.stroke(); c.restore(); };
    c.beginPath(); c.moveTo(x - r * 0.45, y + r * 0.3); c.quadraticCurveTo(x - r * 0.4, y + r * 1.1, x, y + r * 1.25); c.quadraticCurveTo(x + r * 0.4, y + r * 1.1, x + r * 0.45, y + r * 0.3); c.closePath(); c.fill(); c.stroke();
    bone(x - r * 0.4, y + r * 0.5, x - r * 0.7, y + r * 1.5 + fl(1) * 0.3, r * 0.08); bone(x - r * 0.7, y + r * 1.5, x - r * 0.62, y + r * 2.2, r * 0.07);
    bone(x + r * 0.4, y + r * 0.5, x + r * 0.75, y + r * 1.3, r * 0.08); bone(x + r * 0.75, y + r * 1.3, x + r * 0.95, y + r * 1.95, r * 0.07);
    bone(x - r * 0.05, y + r * 1.2, x - r * 0.12, y + r * 1.75, r * 0.08); bone(x - r * 0.12, y + r * 1.75, x - r * 0.05, y + r * 2.5, r * 0.07);
    // 頭：角、骷髏、張開的大嘴
    c.fillStyle = "#f4f0e4";
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.35, y - r * 0.95); c.quadraticCurveTo(x + k * r * 0.9, y - r * 1.3, x + k * r * 0.72, y - r * 1.95); c.quadraticCurveTo(x + k * r * 0.62, y - r * 1.35, x + k * r * 0.2, y - r * 1.05); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(x, y - r * 0.75, r * 0.6, r * 0.45, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.52, y - r * 0.5); c.lineTo(x - r * 0.48, y + r * 0.45); c.quadraticCurveTo(x, y + r * 0.62, x + r * 0.48, y + r * 0.45); c.lineTo(x + r * 0.52, y - r * 0.5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#0a0a10"; c.beginPath(); c.moveTo(x - r * 0.42, y - r * 0.3); c.lineTo(x + r * 0.42, y - r * 0.3); c.lineTo(x + r * 0.38, y + r * 0.35); c.quadraticCurveTo(x, y + r * 0.5, x - r * 0.38, y + r * 0.35); c.closePath(); c.fill();
    c.fillStyle = "#f4f0e4"; for (let k = 0; k < 6; k++) { const tx = x - r * 0.36 + k * r * 0.144; c.fillRect(tx, y - r * 0.3, r * 0.07, r * 0.18); c.fillRect(tx, y + r * 0.2 - (k % 2) * r * 0.04, r * 0.07, r * 0.14); }
    c.fillStyle = "#0a0a10"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.28, y - r * 0.8, r * 0.17, r * 0.13, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = `rgba(255,40,40,${0.7 + 0.3 * Math.sin(now / 200)})`; c.beginPath(); c.arc(x + r * 0.32, y - r * 0.8, r * 0.04, 0, Math.PI * 2); c.fill();
    if (sword) ghostSword(c, x + r * 0.98, y + r * 1.9, r * 1.6, now, Math.PI + 0.25);
  }
  EA.isDemonPalm = (c, u, p, now) => { const r = (u.r || 56) * 0.62; al(c, u); shadow(c, p.x, p.y + r * 2.4, r * 1.1, 0.2); demonPalm(c, p.x, p.y - r * 0.9 + Math.sin(now / 400) * 5, r, now, true); c.globalAlpha = 1; };
  EA.isDemonPalm.top = 120;

  R.Isekai = { D, soulFire, threeMoon, moonStroke, demonPalm, ghostSword, ground, tree, house, chest, banner, fire, crystal, circle, rock, water, person, dragon, shadow, hash, rr };

  // ===== 敵人、戰鬥場地 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies, F = D.enemies, KA = R.EnemyKit?.ASSIGN || {};
    for (const [k, f] of Object.entries(F)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, f, D.melee?.[k] || {}, KA[k] || {});
      if (E[k].ai === "wolf" && !E[k].bite && E.wolf) { E[k].bite = { ...E.wolf.bite }; E[k].pounce = { ...E.wolf.pounce }; }
      if (D.kits[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k] && !E[k].drops) E[k].drops = D.drops[k];      // 使用者 12/29：一般魔物的掉落物
    }
    const variants = {};
    const helpOf = (e) => (D.kits[e] ? D.kits[e].help : E[e].ai === "gunner" ? "遠程：射擊（很長的紅框）" : E[e].ai === "slime" ? "撞擊（正前方的紅框）、踏地（遠處的大圓，下次輪到牠才落下）" : "近戰：揮砍（正前方）、飛撲（很長的紅框）");
    for (const [k, G0] of Object.entries(D.groups)) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, ground: G0.ground, xp: G0.xp, gold: G0.boss ? [120, 180] : [24, 44], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })),
        help: kinds.map((e) => `<b>${E[e].name}</b>：${helpOf(e)}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/bgm-isekai-boss.mp3"; }      // 使用者 12/29 給的 Boss 戰音樂
    }
    R.CONFIG.rooms.isField = {
      name: "劍與魔法的異世界", desc: "異世界的戰鬥", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena, g = B.room?.ground || "forest";
        if (g === "forest") { ground(ctx, "grass", 0, 0, A.w, A.h, now); for (const [x, y] of [[60, 80], [1220, 90], [40, 620], [1240, 640], [640, 30]]) tree(ctx, x, y + 60, 0.9, "round", now); }
        else if (g === "palace") { ground(ctx, "brick", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(20,10,40,.35)"; ctx.fillRect(0, 0, A.w, A.h); for (const [x, y] of [[80, 80], [A.w - 80, 80], [80, A.h - 60], [A.w - 80, A.h - 60]]) soulFire(ctx, x, y, now, 0.9); }
        else if (g === "ruin") {
          ctx.fillStyle = "#0a0614"; ctx.fillRect(0, 0, A.w, A.h);
          threeMoon(ctx, A.w / 2, 110, 110, 0.85, 4);
          ground(ctx, "brick", 0, 200, A.w, A.h - 200, now); ctx.fillStyle = "rgba(60,0,10,.45)"; ctx.fillRect(0, 200, A.w, A.h - 200);
          for (let k = 0; k < 14; k++) { const h0 = IS_hash(k, 7), x = (h0 % A.w), y = 220 + (h0 >> 8) % (A.h - 260); ctx.fillStyle = "#4a4458"; ctx.beginPath(); ctx.moveTo(x - 20, y + 12); ctx.lineTo(x - 8, y - 14); ctx.lineTo(x + 18, y - 6); ctx.lineTo(x + 22, y + 12); ctx.closePath(); ctx.fill(); }
          ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const x = 100 + k * 220; ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x + 40, 320); ctx.lineTo(x + 10, 460); ctx.stroke(); }
        }
        else if (g === "farm") { ground(ctx, "grass", 0, 0, A.w, A.h, now); for (let r = 0; r < 3; r++) { ground(ctx, "dirt", 0, 40 + r * 70, A.w, 40, now); for (let x = 40; x < A.w; x += 70) { ctx.fillStyle = "#4aa84a"; ctx.beginPath(); ctx.arc(x, 58 + r * 70, 14, 0, Math.PI * 2); ctx.fill(); } } }
        else if (g === "sunken") { ground(ctx, "brick", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(30,90,110,.35)"; ctx.fillRect(0, 0, A.w, A.h); ctx.strokeStyle = "rgba(160,230,240,.35)"; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { const y = 40 + k * (A.h / 7); ctx.beginPath(); for (let x = 0; x <= A.w; x += 20) { const yy = y + Math.sin(x / 50 + now / 500 + k) * 5; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } ctx.fillStyle = "#3a8a4a"; for (let k = 0; k < 10; k++) { const x = 60 + k * 130, y = k % 2 ? A.h - 30 : 30; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x + Math.sin(now / 400 + k) * 10, y - 30, x + 4, y - 50); ctx.lineTo(x + 6, y); ctx.fill(); } }
        else if (g === "sky") { const gr = ctx.createLinearGradient(0, 0, 0, A.h); gr.addColorStop(0, "#7ac0f0"); gr.addColorStop(1, "#d8f0ff"); ctx.fillStyle = gr; ctx.fillRect(0, 0, A.w, A.h); ctx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 6; k++) { const cx = ((k * 260 + now / 40) % (A.w + 200)) - 100, cy = 40 + (k % 3) * (A.h / 3); ctx.beginPath(); ctx.ellipse(cx, cy, 90, 22, 0, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = "#c8c0a8"; rr(ctx, 60, 50, A.w - 120, A.h - 100, 40); ctx.fill(); ground(ctx, "path", 80, 70, A.w - 160, A.h - 140, now); }
        else if (g === "camp") { ground(ctx, "dirt", 0, 0, A.w, A.h, now); for (const [x, y] of [[90, 90], [A.w - 90, 90]]) { ctx.fillStyle = "#6a2a2a"; ctx.beginPath(); ctx.moveTo(x - 70, y + 40); ctx.lineTo(x, y - 50); ctx.lineTo(x + 70, y + 40); ctx.closePath(); ctx.fill(); } banner(ctx, A.w / 2, 90, "#3a1a3a", "魔", now); }
        else if (g === "grave") { ground(ctx, "dirt", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(20,20,50,.35)"; ctx.fillRect(0, 0, A.w, A.h); for (let k = 0; k < 8; k++) { const x = 90 + (k % 4) * 360 + (k > 3 ? 180 : 0), y = k > 3 ? A.h - 80 : 70; ctx.fillStyle = "#7a7a84"; rr(ctx, x - 18, y - 30, 36, 46, 14); ctx.fill(); ctx.fillStyle = "#5a5a64"; ctx.fillRect(x - 3, y - 22, 6, 18); ctx.fillRect(x - 9, y - 16, 18, 5); } }
        else if (g === "dungeon") { ground(ctx, "dungeon", 0, 0, A.w, A.h, now); for (const [x, y] of [[80, 80], [A.w - 80, 80]]) fire(ctx, x, y, now, 0.8); }
        else { ground(ctx, "cave", 0, 0, A.w, A.h, now); ground(ctx, "coin", A.w * 0.3, 0, A.w * 0.4, 120, now); ground(ctx, "lava", 0, 0, 120, A.h, now); ground(ctx, "lava", A.w - 120, 0, 120, A.h, now); }
      },
    };
  }
})();
