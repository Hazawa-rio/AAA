/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/hotel.js": "20261231230405" });
// #RS12344 客房服務（A；使用者 12/30）：住戶、經理的外觀（照使用者的設計用程式畫）、彈幕貼圖、戰鬥場地 rsHall
//   數值、文字在 js/data/hotel.js；探索在 js/worlds/rs12344.js
//   住戶彼此相食：戰鬥裡經理的回合開始時，會吃掉身邊的住戶回血
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("hotel") || {};
  const TAU = Math.PI * 2;
  // 用程式照使用者的設計畫（使用者 12/30：直接用圖會有白邊）
  //   臉：白色五角形（上面平、往下收成尖角），兩條橫的眼睛、一團嘴
  function mask(c, x, y, s, now, tears, wob) {
    const w = s * 0.62;
    c.fillStyle = "#f6f4ee";
    c.beginPath(); c.moveTo(x - w * 0.55, y - s); c.lineTo(x + w * 0.55, y - s); c.lineTo(x + w, y + s * 0.15); c.lineTo(x, y + s * 0.95); c.lineTo(x - w, y + s * 0.15); c.closePath(); c.fill();
    const blink = wob && Math.sin(now / 700 + x) > 0.97 ? 0.3 : 1;
    c.fillStyle = "#111";
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * w * 0.5, y - s * 0.25, w * 0.24, s * 0.09 * blink, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(x, y + s * 0.3, w * 0.17, s * 0.1, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - w * 0.03, y + s * 0.47, w * 0.12, s * 0.07, 0, 0, TAU); c.fill();
    if (tears) { c.strokeStyle = "#111"; c.lineWidth = Math.max(1.5, s * 0.06); c.lineCap = "round"; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * w * 0.55, y - s * 0.2); c.quadraticCurveTo(x + sx * w * 0.62, y + s * 0.1, x + sx * w * 0.5, y + s * 0.4); c.stroke(); } c.lineCap = "butt"; }
  }
  // 住戶：黑色圓角方塊＋白色的臉＋左手邊一把斧頭
  function guest(c, x, y, r, now, big, eating) {
    const sh = eating ? Math.sin(now / 40) * 2 : 0, sway = Math.sin(now / 300 + x * 0.01) * 0.08;
    x += sh;
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r * 1.1, r * 0.3, 0, 0, TAU); c.fill();
    // 斧頭（柄斜斜地靠在身體左邊）
    c.save(); c.translate(x - r * 1.05, y + r * 0.9); c.rotate(-0.18 + sway);
    c.strokeStyle = "#111"; c.lineWidth = Math.max(2, r * 0.08); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 2.1); c.stroke();
    c.fillStyle = "#111"; c.beginPath(); c.moveTo(-r * 0.05, -r * 2.15); c.quadraticCurveTo(-r * 0.75, -r * 2.5, -r * 0.6, -r * 1.85); c.quadraticCurveTo(-r * 0.75, -r * 1.35, -r * 0.05, -r * 1.65); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(r * 0.02, -r * 2.1); c.lineTo(r * 0.35, -r * 2.25); c.lineTo(r * 0.35, -r * 1.6); c.lineTo(r * 0.02, -r * 1.75); c.fill();
    c.restore();
    // 身體
    c.fillStyle = "#111"; c.strokeStyle = "#2a2a2a"; c.lineWidth = 2;
    c.beginPath(); c.roundRect ? c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.32) : c.rect(x - r, y - r, r * 2, r * 2); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.32) : c.rect(x - r, y - r, r * 2, r * 2); c.clip();
    mask(c, x, y + r * 0.02, r * 1.02, now, false, true);
    c.restore();
    if (big) { c.fillStyle = "rgba(130,0,0,.75)"; c.beginPath(); c.ellipse(x - r * 0.05, y + r * 0.62, r * 0.28, r * 0.1, 0, 0, TAU); c.fill(); c.fillRect(x - r * 0.1, y + r * 0.62, r * 0.06, r * 0.25); }      // 嘴邊的血
  }
  // 經理：一大團黑色，正中間是哭著的臉（圓角方塊裡），身上嵌著好幾張被吞下去的住戶的臉（會抽動）
  function blobPath(c, x, y, r, now) {
    const P = [[-0.8, -1.55], [0.2, -1.6], [1.15, -1.45], [1.25, -1.15], [0.75, -0.95], [0.8, -0.2], [1.05, 0.5], [1.45, 1.05], [1.35, 1.45], [0, 1.5], [-1.35, 1.45], [-1.45, 1.0], [-0.95, 0.35], [-0.95, -0.5], [-1.05, -1.2]];
    c.beginPath();
    P.forEach(([px, py], i) => { const k = 1 + Math.sin(now / 420 + i * 1.7) * 0.025, X = x + px * r * k, Y = y + py * r * k; if (i === 0) c.moveTo(X, Y); else { const [qx, qy] = P[i - 1]; c.quadraticCurveTo(x + ((qx + px) / 2) * r * 1.08, y + ((qy + py) / 2) * r * 1.08, X, Y); } });
    c.closePath();
  }
  function manager(c, x, y, r, now, p2) {
    y -= r * 0.15;
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + r * 1.5, r * 1.4, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = "#0b0b0b"; blobPath(c, x, y, r, now); c.fill();
    if (p2) { c.strokeStyle = `rgba(190,20,20,${0.55 + 0.3 * Math.sin(now / 120)})`; c.lineWidth = 4; c.stroke(); }      // 營業中：邊緣滲出紅色
    // 被吞下去的臉（會抽動）
    for (const [fx, fy, s, a] of [[-0.55, -1.15, 0.32, -0.3], [-0.75, 1.0, 0.36, 0.25], [0.65, 0.95, 0.34, -0.4], ...(p2 ? [[0.55, -1.2, 0.26, 0.5], [0.05, 1.05, 0.28, 0.1]] : [])]) {
      const tw = Math.sin(now / 90 + fx * 9) > 0.8 ? 0.12 : 0;
      c.save(); c.translate(x + fx * r, y + fy * r); c.rotate(a + tw);
      mask(c, 0, 0, s * r, now, false, false); c.restore();
    }
    // 正中間的臉
    const s = r * 0.62;
    c.fillStyle = "#111"; c.strokeStyle = "#333"; c.lineWidth = 2;
    c.beginPath(); c.roundRect ? c.roundRect(x - s, y - s, s * 2, s * 2, s * 0.25) : c.rect(x - s, y - s, s * 2, s * 2); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(x - s, y - s, s * 2, s * 2, s * 0.25) : c.rect(x - s, y - s, s * 2, s * 2); c.clip(); mask(c, x, y, s * 1.02, now, true, true); c.restore();
  }
  const A = (R.EnemyArt = R.EnemyArt || {});
  A.rsGuest = (c, u, p, now) => guest(c, p.x, p.y, u.r || 28, now, false);
  A.rsGorged = (c, u, p, now) => guest(c, p.x, p.y, u.r || 36, now, true);
  A.rsManager = (c, u, p, now) => manager(c, p.x, p.y, u.r || 70, now, !!u.state?.p2);
  A.rsManager.top = 140;

  // 彈幕貼圖：旋轉的斧頭、白色五角形的臉
  const PA = (R.ProjArt = R.ProjArt || {});
  PA.rsAxe = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(t / 90 + b.x * 0.01);
    c.strokeStyle = "#3a2a1a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-s * 1.3, 0); c.lineTo(s * 1.1, 0); c.stroke();
    c.fillStyle = "#111"; c.beginPath(); c.moveTo(s * 0.5, -s * 1.1); c.quadraticCurveTo(s * 1.5, 0, s * 0.5, s * 1.1); c.lineTo(s * 0.2, s * 0.3); c.lineTo(s * 0.2, -s * 0.3); c.closePath(); c.fill();
    c.restore();
  };
  PA.rsFace = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(t / 200 + b.x) * 0.3);
    c.fillStyle = "#f4f4f0"; c.strokeStyle = "#111"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-s * 0.7, -s); c.lineTo(s * 0.7, -s); c.lineTo(s, s * 0.2); c.lineTo(0, s * 1.1); c.lineTo(-s, s * 0.2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#111"; c.fillRect(-s * 0.55, -s * 0.35, s * 0.35, s * 0.18); c.fillRect(s * 0.2, -s * 0.35, s * 0.35, s * 0.18); c.beginPath(); c.arc(0, s * 0.35, s * 0.2, 0, TAU); c.fill();
    c.restore();
  };

  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies;
    for (const [k, f] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/wolf-move.mp3", attack: "sounds/pirate-slash.mp3" } }, f);
      if (D.kits?.[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: G0.boss ? [180, 260] : [30, 50], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: (G0.boss ? "" : "很難打——能撤退就撤退。<br>") + kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; variants[k].boss = true; }
    }
    const isMeeting = (b) => b.units.some((u) => u.kind === "rsManager");
    R.CONFIG.rooms.rsHall = {
      name: "客房服務", desc: "飯店的走廊", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      retreat: { min: 0.35, max: 0.95, near: 100, far: 520 },
      onStart(b) {
        if (!isMeeting(b)) { b.say("門被劈開了。——很難打，能撤退就撤退。"); return; }
        b.say("會議室裡的住戶們正在互相撕咬。經理會吃掉靠近牠的住戶回血。");
        // 經理的回合開始時：吃掉身邊的一個住戶（彼此相食）
        const orig = b.nextTurn.bind(b), DV = D.devour || {};
        b.nextTurn = function () {
          const r = orig(), M = this.current;
          if (M?.kind === "rsManager" && M.alive && this.phase !== "over") {
            const prey = this.enemies().filter((e) => e.alive && e.kind === "rsGuest" && R.dist(e.x, e.y, M.x, M.y) <= (DV.dist ?? 170) + e.r)[0];
            if (prey) {
              prey.hp = 0; prey.keepAlive = false; this.emit({ type: "death", unit: prey });
              const n = Math.round(M.maxHp * (DV.heal ?? 0.06)); M.hp = Math.min(M.maxHp, M.hp + n);
              this.emit({ type: "heal", unit: M, amount: n }); this.skillTag?.(M, "吞下住戶");
              this.say(`經理把身邊的住戶吞了下去（回復 ${n}）`);
            }
          }
          return r;
        };
      },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        if (isMeeting(b)) {
          // 會議室：灰藍色地毯、一張長桌（被撞歪了）
          ctx.fillStyle = "#3a3e4a"; ctx.fillRect(0, 0, Aw, Ah);
          ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1; for (let x = 0; x < Aw; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Ah); ctx.stroke(); }
          ctx.save(); ctx.translate(Aw / 2, Ah * 0.45); ctx.rotate(-0.04); ctx.fillStyle = "#5a3a22"; ctx.fillRect(-380, -50, 760, 100); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(-380, -50, 760, 12); ctx.restore();
          ctx.fillStyle = "rgba(110,0,0,.45)"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse((i * 257) % Aw, (i * 173 + 90) % Ah, 40, 16, i, 0, TAU); ctx.fill(); }
          return;
        }
        // 走廊：暗紅色的地毯（菱形花紋）、兩邊的牆和門
        ctx.fillStyle = "#6a1a1e"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.strokeStyle = "rgba(220,170,90,.18)"; ctx.lineWidth = 2;
        for (let y = 0; y < Ah; y += 80) for (let x = (y / 80) % 2 ? 40 : 0; x < Aw; x += 80) { ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x + 22, y); ctx.lineTo(x, y + 22); ctx.lineTo(x - 22, y); ctx.closePath(); ctx.stroke(); }
        for (const yy of [0, Ah - 50]) { ctx.fillStyle = "#d8c8a8"; ctx.fillRect(0, yy, Aw, 50); for (let x = 60; x < Aw; x += 220) { ctx.fillStyle = "#5a3a22"; ctx.fillRect(x, yy + 6, 70, 38); ctx.fillStyle = "#c8a040"; ctx.fillRect(x + 56, yy + 22, 6, 6); } }
      },
      drawTop(ctx, now, b) {
        const p = b.player; if (!p) return;
        const g = ctx.createRadialGradient(p.x, p.y, 140, p.x, p.y, 720);
        g.addColorStop(0, "rgba(10,0,0,0)"); g.addColorStop(1, "rgba(10,0,0,.45)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, b.cfg.arena.w, b.cfg.arena.h);
      },
    };
  }
  R.Hotel = Object.assign(R.Hotel || {}, { guest, manager, mask });
})();
