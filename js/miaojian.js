/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/miaojian.js": "20261231063325" });
// 妙見物語（S；使用者 12/31）：呢喃肉塊的畫法（照使用者的設計用程式畫）、戰鬥場地 mjField
//   A 型：粉紅色亂線纏成的球、好幾顆不同顏色的眼睛（深紅色的眼眶）、四條細長的手腳
//   B 型：粉紅色亂線的頭、一張滿是白牙的黑色大嘴、很多條末端發紅的觸手、身上一條紅色的血管；沒有眼睛
//   B 型擬人的時候：一個和玩家一樣的方塊（中間一個字）
//   數值、文字在 js/data/miaojian.js；探索在 js/worlds/rt40217-mj.js
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("miaojian") || {};
  const TAU = Math.PI * 2, PINK = "#e2b8b8", RED = "#8a0016";
  const cache = {};
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // 亂線球：一圈一圈歪掉的橢圓（每個 seed 固定）
  function loops(seed) {
    if (cache[seed]) return cache[seed];
    const r = rng(seed), out = [];
    for (let i = 0; i < 16; i++) out.push({ dx: (r() - 0.5) * 0.5, dy: (r() - 0.5) * 0.5, rx: 0.45 + r() * 0.5, ry: 0.35 + r() * 0.5, a: r() * TAU, red: r() < 0.28 });
    return (cache[seed] = out);
  }
  function scribble(c, x, y, s, seed, now) {
    c.lineWidth = Math.max(1.6, s * 0.07); c.lineCap = "round";
    for (const L of loops(seed)) {
      c.strokeStyle = L.red ? RED : PINK;
      c.beginPath(); c.ellipse(x + L.dx * s, y + L.dy * s, L.rx * s, L.ry * s, L.a + Math.sin(now / 900 + L.a) * 0.08, 0, TAU); c.stroke();
    }
    c.lineCap = "butt";
  }
  function limb(c, x0, y0, x1, y1, bend, w, col) { c.strokeStyle = col || PINK; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1); c.stroke(); c.lineCap = "butt"; }
  function foot(c, x, y, s, a) { c.fillStyle = PINK; c.beginPath(); c.ellipse(x, y, s, s * 0.45, a, 0, TAU); c.fill(); }

  // A 型
  const EYES = [[-0.85, -0.55, "#2a9ae8"], [0.75, -0.6, "#111"], [-0.9, 0.35, "#2a9ae8"], [0.9, 0.2, "#2aa84a"], [0.15, 0.85, "#2aa84a"]];
  function drawA(c, x, y, r, now, seed = 7, look = null) {
    const step = Math.sin(now / 110 + seed) * r * 0.25, hy = y - r * 1.25;
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r * 0.9, r * 0.25, 0, 0, TAU); c.fill();
    // 手腳：兩條腿到地上、兩條手垂著
    limb(c, x - r * 0.3, hy + r * 0.6, x - r * 0.45 + step * 0.3, y + r, -r * 0.2, Math.max(2, r * 0.12)); foot(c, x - r * 0.45 + step * 0.3, y + r, r * 0.22, 0.4);
    limb(c, x + r * 0.3, hy + r * 0.6, x + r * 0.5 - step * 0.3, y + r, r * 0.2, Math.max(2, r * 0.12)); foot(c, x + r * 0.5 - step * 0.3, y + r, r * 0.22, -0.4);
    limb(c, x - r * 0.5, hy + r * 0.5, x - r * 1.05, y + r * 0.45 + step * 0.2, -r * 0.3, Math.max(2, r * 0.1)); foot(c, x - r * 1.05, y + r * 0.45 + step * 0.2, r * 0.2, 0.9);
    limb(c, x + r * 0.5, hy + r * 0.5, x + r * 1.05, y + r * 0.4 - step * 0.2, r * 0.3, Math.max(2, r * 0.1)); foot(c, x + r * 1.05, y + r * 0.4 - step * 0.2, r * 0.2, -0.9);
    scribble(c, x, hy, r * 0.75, seed, now);
    // 眼睛
    for (const [ex, ey, col] of EYES) {
      const X = x + ex * r * 0.78, Y = hy + ey * r * 0.78, er = r * 0.24;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(X, Y, er, 0, TAU); c.fill();
      c.strokeStyle = RED; c.lineWidth = Math.max(2, r * 0.1); c.stroke();
      let lx = 0, ly = 0; if (look) { const a = Math.atan2(look.y - Y, look.x - X); lx = Math.cos(a) * er * 0.35; ly = Math.sin(a) * er * 0.35; }
      c.fillStyle = col; c.beginPath(); c.arc(X + lx, Y + ly, er * 0.45, 0, TAU); c.fill();
    }
  }
  // B 型
  function drawB(c, x, y, r, now, seed = 11, open = 1) {
    const hy = y - r * 1.35;
    c.fillStyle = "rgba(0,0,0,.28)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r, r * 0.28, 0, 0, TAU); c.fill();
    // 腳
    limb(c, x - r * 0.1, hy + r * 0.5, x - r * 0.45, y + r * 0.9, -r * 0.15, Math.max(2.5, r * 0.13)); c.strokeStyle = PINK; c.lineWidth = 2; c.beginPath(); c.arc(x - r * 0.45, y + r * 0.95, r * 0.22, 0, TAU); c.stroke();
    limb(c, x + r * 0.1, hy + r * 0.5, x + r * 0.5, y + r * 0.9, r * 0.15, Math.max(2.5, r * 0.13)); c.beginPath(); c.arc(x + r * 0.5, y + r * 0.95, r * 0.22, 0, TAU); c.stroke();
    limb(c, x, hy + r * 0.4, x - r * 0.4, y + r * 0.85, -r * 0.3, Math.max(2, r * 0.09), RED);      // 血管
    // 觸手（末端發紅）
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1, k = i % 3, sw = Math.sin(now / 260 + i * 1.3) * r * 0.25;
      const x1 = x + side * r * (1.5 + k * 0.25), y1 = hy - r * (0.7 - k * 0.6) + sw;
      limb(c, x + side * r * 0.4, hy, x1, y1, side * r * 0.2, Math.max(2, r * 0.09));
      limb(c, x1, y1, x1 + side * r * 0.12, y1 + r * 0.28, 0, Math.max(2.5, r * 0.13), RED);
    }
    scribble(c, x, hy, r * 0.62, seed, now);
    // 嘴
    c.save(); c.translate(x, hy); c.rotate(-0.15);
    c.fillStyle = "#0a0a0a"; c.beginPath(); c.ellipse(0, 0, r * 0.62, r * 0.32 * open, 0, 0, TAU); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * 0.07); c.lineCap = "round";
    for (let i = -3; i <= 3; i++) { const tx = i * r * 0.16; c.beginPath(); c.moveTo(tx, -r * 0.28 * open); c.lineTo(tx + r * 0.03, -r * 0.14 * open); c.stroke(); c.beginPath(); c.moveTo(tx, r * 0.28 * open); c.lineTo(tx - r * 0.03, r * 0.14 * open); c.stroke(); }
    c.lineCap = "butt"; c.restore();
  }
  // B 型擬人：一個和玩家一樣的方塊（中間一個字）；偶爾抽動一下
  function drawFake(c, x, y, now, seed, letter, color) {
    const tw = Math.sin(now / 37 + seed) > 0.985 ? (Math.random() - 0.5) * 4 : 0;
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x, y + 20, 18, 6, 0, 0, TAU); c.fill();
    c.fillStyle = "#fbf8f2"; c.strokeStyle = color || "#5a6a8a"; c.lineWidth = 3;
    c.beginPath(); c.roundRect ? c.roundRect(x - 18 + tw, y - 18, 36, 36, 6) : c.rect(x - 18 + tw, y - 18, 36, 36); c.fill(); c.stroke();
    c.fillStyle = color || "#5a6a8a"; c.font = "900 16px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(letter || "人", x + tw, y + 1);
  }

  const A = (R.EnemyArt = R.EnemyArt || {});
  A.mjA = (c, u, p, now) => drawA(c, p.x, p.y, u.r || 26, now, (u.id || "a").length * 13 + 7);
  A.mjA.top = 70;
  A.mjB = (c, u, p, now) => drawB(c, p.x, p.y, u.r || 36, now, (u.id || "b").length * 17 + 11, 0.8 + 0.2 * Math.sin(now / 300));
  A.mjB.top = 100;

  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies;
    for (const [k, f] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/wolf-move.mp3", attack: "sounds/youyan-flesh.mp3" } }, f);
      if (D.kits?.[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: [40, 70], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: "能撤退就撤退。<br>" + kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
    }
    R.CONFIG.rooms.mjField = {
      name: "妙見物語", desc: "公路旁的空地", hidden: true, bgm: "sounds/bgm-chinon.mp3", variants,
      retreat: { min: 0.3, max: 0.9, near: 100, far: 520 },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h, dk = Math.min(1, Math.max(0, Number(sessionStorage.getItem("rpg.mjDark") || 0)));
        ctx.fillStyle = "#4a5a3a"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.fillStyle = "rgba(30,40,20,.35)"; for (let i = 0; i < 60; i++) { const x = (i * 197) % Aw, y = (i * 113) % Ah; ctx.fillRect(x, y, 3, 9); }
        ctx.fillStyle = "#3a3640"; ctx.fillRect(0, 0, Aw, 70); ctx.fillStyle = "#f0d070"; for (let x = 0; x < Aw; x += 120) ctx.fillRect(x, 34, 60, 4);      // 公路
        ctx.fillStyle = `rgba(10,5,25,${0.15 + dk * 0.55})`; ctx.fillRect(0, 0, Aw, Ah);
      },
      drawTop(ctx, now, b) {
        const p = b.player; if (!p) return;
        const dk = Math.min(1, Math.max(0, Number(sessionStorage.getItem("rpg.mjDark") || 0)));
        if (dk < 0.2) return;
        const g = ctx.createRadialGradient(p.x, p.y, 120, p.x, p.y, 780 - dk * 360);
        g.addColorStop(0, "rgba(5,0,15,0)"); g.addColorStop(1, `rgba(5,0,15,${0.3 + dk * 0.5})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, b.cfg.arena.w, b.cfg.arena.h);
      },
    };
  }
  R.Miaojian = Object.assign(R.Miaojian || {}, { drawA, drawB, drawFake, scribble });
})();
