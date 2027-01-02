/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/mall.js": "20270102154844" });
// #SH23590 打烊後的商場（A；使用者 12/30）：敵人外觀、戰鬥場地 slField
//   數值、文字在 js/data/mall.js；探索在 js/worlds/sh23590.js
//   店員（機器人）：方塊＋制服背帶、前面的感應燈條、名牌；只會走直線（直線衝撞）、原地轉向
//   很難打，可以撤退（使用者：能撤退就撤退）——撤退回到地圖時，附近的店員不會馬上看到你
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("mall") || {};
  const TAU = Math.PI * 2;

  function robot(c, x, y, r, now, boss, ang) {
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r, r * 0.3, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y);
    c.fillStyle = boss ? "#d0d0e0" : "#e8e8ee"; c.strokeStyle = "#4a4a5a"; c.lineWidth = Math.max(2, r * 0.12);
    c.fillRect(-r, -r, r * 2, r * 2); c.strokeRect(-r, -r, r * 2, r * 2);
    c.fillStyle = boss ? "#6a2a2a" : "#2a5a9a"; c.fillRect(-r * 0.75, -r, r * 0.3, r * 2); c.fillRect(r * 0.45, -r, r * 0.3, r * 2);      // 制服背帶
    const blink = 0.6 + 0.4 * Math.sin(now / 160);
    c.fillStyle = `rgba(74,216,255,${blink})`; c.fillRect(-r * 0.6, -r * 0.45, r * 1.2, r * 0.22);      // 感應燈條（臉的位置）
    c.fillStyle = "#f4f0e0"; c.fillRect(-r * 0.5, r * 0.15, r, r * 0.4); c.fillStyle = "#1a1a2a"; c.font = `900 ${Math.round(r * 0.3)}px 'Noto Sans TC', sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(boss ? "店長" : "店員", 0, r * 0.36);
    // 輪子
    c.fillStyle = "#2a2a32"; for (const s of [-1, 1]) c.fillRect(s * r * 0.7 - r * 0.15, r * 0.95, r * 0.3, r * 0.18);
    c.restore();
  }
  const A = (R.EnemyArt = R.EnemyArt || {});
  A.slStaff = (c, u, p, now) => robot(c, p.x, p.y, u.r || 26, now, false);
  A.slManager = (c, u, p, now) => robot(c, p.x, p.y, u.r || 30, now, true);

  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies;
    for (const [k, f] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, f);
      if (D.kits?.[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: [30, 50], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: "很難打——能撤退就撤退。<br>" + kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
    }
    R.CONFIG.rooms.slField = {
      name: "打烊後的商場", desc: "賣場的走道（燈只亮一半）", hidden: true, retreat: D.retreat || { min: 0.35, max: 0.95, near: 100, far: 520 }, bgm: "sounds/bgm-battle.mp3", variants,
      onStart(b) { b.say("店員原地轉向你。——很難打，能撤退就撤退。"); },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        for (let y = 0; y < Ah; y += 80) for (let x = 0; x < Aw; x += 80) { ctx.fillStyle = ((x + y) / 80) % 2 ? "#b8b4a8" : "#b0aca0"; ctx.fillRect(x, y, 80, 80); }
        // 兩側的貨架
        for (const yy of [0, Ah - 60]) { ctx.fillStyle = "#4a6a8a"; ctx.fillRect(0, yy, Aw, 60); for (let x = 10; x < Aw; x += 40) { ctx.fillStyle = ["#e8c050", "#c84a3a", "#4a8a5a", "#e8e0d0"][(x / 40) % 4 | 0]; ctx.fillRect(x, yy + 14, 28, 30); } }
      },
      drawTop(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h, p = b.player;
        if (!p) return;
        const g = ctx.createRadialGradient(p.x, p.y, 120, p.x, p.y, 700);
        g.addColorStop(0, "rgba(0,0,8,0)"); g.addColorStop(1, "rgba(0,0,8,.5)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, Aw, Ah);
      },
    };
  }
  R.Mall = Object.assign(R.Mall || {}, { robot });
})();
