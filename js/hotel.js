/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/hotel.js": "20261230215506" });
// #RS12344 客房服務（A；使用者 12/30）：住戶、經理的外觀（使用者畫的圖：img/rs12344/guest.png、manager.png）、彈幕貼圖、戰鬥場地 rsHall
//   數值、文字在 js/data/hotel.js；探索在 js/worlds/rs12344.js
//   住戶彼此相食：戰鬥裡經理的回合開始時，會吃掉身邊的住戶回血
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("hotel") || {};
  const TAU = Math.PI * 2;
  const IM = {};
  const img = (k) => { if (!IM[k]) { IM[k] = new Image(); IM[k].src = `img/rs12344/${k}.png`; } return IM[k]; };

  // 住戶：使用者畫的圖（黑色圓角方塊＋白色五角形的臉＋一把斧頭）；臉的中心放在單位的位置
  //   圖還沒載入時：畫一個一樣的方塊
  function guest(c, x, y, r, now, big, eating) {
    const im = img("guest"), sh = eating ? Math.sin(now / 40) * 2 : 0;
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r * 1.1, r * 0.3, 0, 0, TAU); c.fill();
    if (im.complete && im.naturalWidth) {
      const w = r * 2.95, h = (w * im.naturalHeight) / im.naturalWidth;
      c.drawImage(im, x - w * 0.655 + sh, y - h * 0.52, w, h);
    } else {
      c.fillStyle = "#111"; c.beginPath(); c.roundRect ? c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.3) : c.rect(x - r, y - r, r * 2, r * 2); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - r * 0.5, y - r); c.lineTo(x + r * 0.5, y - r); c.lineTo(x + r * 0.7, y + r * 0.2); c.lineTo(x, y + r); c.lineTo(x - r * 0.7, y + r * 0.2); c.closePath(); c.fill();
    }
    if (big) { c.fillStyle = "rgba(120,0,0,.55)"; c.beginPath(); c.ellipse(x + r * 0.1, y + r * 0.55, r * 0.35, r * 0.12, 0, 0, TAU); c.fill(); }      // 嘴邊的血
  }
  function manager(c, x, y, r, now, p2) {
    const im = img("manager"), br = 1 + Math.sin(now / 500) * 0.02;
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + r * 1.1, r * 1.3, r * 0.35, 0, 0, TAU); c.fill();
    if (im.complete && im.naturalWidth) {
      const h = r * 3.1 * br, w = (h * im.naturalWidth) / im.naturalHeight;
      c.drawImage(im, x - w * 0.5, y - h * 0.58, w, h);
      if (p2) { c.fillStyle = `rgba(160,0,0,${0.15 + 0.1 * Math.sin(now / 120)})`; c.beginPath(); c.ellipse(x, y - r * 0.2, r * 1.3, r * 1.5, 0, 0, TAU); c.fill(); }
    } else { c.fillStyle = "#0a0a0a"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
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
      name: "客房服務", desc: "飯店的走廊", hidden: true, bgm: "sounds/bgm-hotel.mp3", variants,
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
  R.Hotel = Object.assign(R.Hotel || {}, { guest, manager, img });
})();
