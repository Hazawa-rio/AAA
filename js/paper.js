/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/paper.js": "20270102133251" });
// #PF04080 紙的城鎮（S；使用者 12/30）：敵人、外觀、戰鬥場地 ppField、Boss「紙的兩面」
//   數值、文字在 js/data/paper.js
//   Boss（做法二：同一場戰鬥，戰場可以翻面）：一個單位、兩條生命——正面＝報紙摺成的巨龍、背面＝影子剪紙
//     同一時間只打得到看得到的那一面；回合結束時站在場地中間的摺痕上＝翻面；每三回合牠自己翻一次
//     一面被打掉一半以上，另一面受到的傷害 ×1.3（血量互相牽動）；一面撕破了就只能打另一面，兩面都撕破才算贏
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("paper") || {};
  const TAU = Math.PI * 2;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // 報紙巨龍（正面）：一節一節摺出來的報紙，印著鉛字
  function dragon(c, x, y, r, now) {
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(0, r * 0.9, r * 1.4, r * 0.3, 0, 0, TAU); c.fill();
    const seg = 6;
    for (let i = seg - 1; i >= 0; i--) {      // 身體：越後面越小、擺動
      const k = i / seg, sx = -r * 1.2 * k + Math.sin(now / 500 + i) * 6, sy = r * 0.2 * k - Math.sin(now / 400 + i * 0.7) * 10 * k, s = r * (0.7 - k * 0.35);
      c.fillStyle = i % 2 ? "#ece6d6" : "#f8f4e8"; c.strokeStyle = "#2a2a2a"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sx - s, sy); c.lineTo(sx, sy - s); c.lineTo(sx + s, sy); c.lineTo(sx, sy + s * 0.8); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "rgba(30,30,30,.45)"; c.lineWidth = 1; for (let l = 0; l < 4; l++) { c.beginPath(); c.moveTo(sx - s * 0.5, sy - s * 0.4 + l * s * 0.25); c.lineTo(sx + s * 0.5, sy - s * 0.4 + l * s * 0.25); c.stroke(); }      // 鉛字
    }
    // 頭：摺紙的龍頭
    c.fillStyle = "#fbf8f0"; c.strokeStyle = "#1a1a1a"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(r * 0.1, -r * 0.2); c.lineTo(r * 0.9, -r * 0.55); c.lineTo(r * 1.2, -r * 0.2); c.lineTo(r * 0.85, r * 0.1); c.lineTo(r * 0.2, r * 0.25); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(r * 0.45, -r * 0.35); c.lineTo(r * 0.35, -r * 0.95); c.lineTo(r * 0.65, -r * 0.45); c.closePath(); c.fill(); c.stroke();      // 角
    c.fillStyle = "#c8201e"; c.font = `900 ${Math.round(r * 0.28)}px 'Noto Serif TC', serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("號外", r * 0.6, -r * 0.05);
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(r * 0.82, -r * 0.32, r * 0.07, 0, TAU); c.fill();
    c.restore();
  }
  // 影子剪紙（背面）：黑色的剪影，身上鏤空出窗花一樣的洞
  function shade(c, x, y, r, now) {
    c.save(); c.translate(x, y + Math.sin(now / 600) * 4);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(0, r * 0.95, r * 1.1, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = "#121216"; c.beginPath(); c.moveTo(-r * 0.9, r * 0.8);
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, rr0 = r * (1 + (i % 2 ? 0.12 : 0)); c.lineTo(Math.cos(a) * rr0 * 0.9, Math.sin(a) * rr0 * 1.1); }
    c.lineTo(r * 0.9, r * 0.8); c.closePath(); c.fill();
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + now / 3000, d = r * 0.45; c.beginPath(); c.ellipse(Math.cos(a) * d, -r * 0.2 + Math.sin(a) * d * 0.8, r * 0.12, r * 0.2, a, 0, TAU); c.fill(); }      // 窗花的洞
    c.beginPath(); c.arc(-r * 0.28, -r * 0.45, r * 0.1, 0, TAU); c.arc(r * 0.28, -r * 0.45, r * 0.1, 0, TAU); c.fill();      // 眼睛＝洞
    c.restore();
  }
  function drawDuo(c, x, y, r, now, side) { side === "back" ? shade(c, x, y, r, now) : dragon(c, x, y, r, now); }
  R.Paper = Object.assign(R.Paper || {}, { drawDuo, dragon, shade });

  const A = (R.EnemyArt = R.EnemyArt || {});
  A.ppInk = (c, u, p, now) => {
    const r = u.r || 22; c.fillStyle = "#14141c";
    c.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, rr0 = r * (1 + Math.sin(a * 3 + now / 300) * 0.15 + (i % 3 === 0 ? 0.15 : 0)); c.lineTo(p.x + Math.cos(a) * rr0, p.y + Math.sin(a) * rr0 * 0.9); } c.closePath(); c.fill();
    c.fillStyle = "#14141c"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(p.x - r + k * r, p.y + r * 1.05 + ((now / 200 + k) % 4), 3, 0, TAU); c.fill(); }      // 滴下來的墨
    c.fillStyle = "#f4f0e0"; c.fillRect(p.x - r * 0.4, p.y - r * 0.2, r * 0.22, r * 0.22); c.fillRect(p.x + r * 0.2, p.y - r * 0.2, r * 0.22, r * 0.22);
  };
  A.ppCrab = (c, u, p, now) => {
    const r = u.r || 24, op = Math.abs(Math.sin(now / 250)) * 0.5;
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(p.x, p.y + r, r, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = "#e8e4dc"; c.strokeStyle = "#2a2a3a"; c.lineWidth = 2; rr(c, p.x - r, p.y - r * 0.7, r * 2, r * 1.5, r * 0.4); c.fill(); c.stroke();
    for (const s of [-1, 1]) {      // 剪刀的鉗子
      c.save(); c.translate(p.x + s * r * 1.1, p.y - r * 0.6); c.strokeStyle = "#5a5a68"; c.lineWidth = 4;
      for (const t of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * r * 0.7 * Math.cos(t * op), -r * 0.4 + t * r * 0.3 * Math.sin(op + 0.3)); c.stroke(); }
      c.strokeStyle = "#c8201e"; c.lineWidth = 2; c.beginPath(); c.arc(0, r * 0.15, r * 0.18, 0, TAU); c.stroke(); c.restore();
    }
    c.fillStyle = "#1a1a2a"; c.fillRect(p.x - r * 0.4, p.y - r * 0.3, r * 0.18, r * 0.18); c.fillRect(p.x + r * 0.22, p.y - r * 0.3, r * 0.18, r * 0.18);
  };
  A.ppShade = (c, u, p, now) => {
    const r = u.r || 23; c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(p.x, p.y + r, r, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = "#2a2a30"; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(p.x - r + (i * r) / 4, p.y - r + (i % 2 ? 4 : 0)); for (let i = 0; i <= 8; i++) c.lineTo(p.x + r - (i % 2 ? 4 : 0), p.y - r + (i * r) / 4); for (let i = 0; i <= 8; i++) c.lineTo(p.x + r - (i * r) / 4, p.y + r - (i % 2 ? 4 : 0)); for (let i = 0; i <= 8; i++) c.lineTo(p.x - r + (i % 2 ? 4 : 0), p.y + r - (i * r) / 4); c.closePath(); c.fill();
    c.fillStyle = "#e8e8f0"; c.fillRect(p.x - r * 0.4, p.y - r * 0.2, r * 0.18, r * 0.18); c.fillRect(p.x + r * 0.22, p.y - r * 0.2, r * 0.18, r * 0.18);
  };
  A.ppDuo = (c, u, p, now) => drawDuo(c, p.x, p.y, (u.r || 60) * 1.1, now, R._B?._pp?.side || "front");
  A.ppDuo.top = 90;

  const PA = (R.ProjArt = R.ProjArt || {});
  PA.ppType = (c, b, t) => {      // 鉛字：飛出來的方塊字
    c.save(); c.translate(b.x, b.y); c.rotate(t / 200 + b.x * 0.02);
    c.fillStyle = "#f8f4e8"; c.strokeStyle = "#1a1a1a"; c.lineWidth = 1.5; c.fillRect(-b.r, -b.r, b.r * 2, b.r * 2); c.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2);
    c.fillStyle = "#1a1a1a"; c.font = `900 ${Math.round(b.r * 1.4)}px 'Noto Serif TC', serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("號外新聞頭條"[Math.floor(Math.abs(b.x + b.y)) % 6], 0, 1);
    c.restore();
  };
  PA.ppCut = (c, b, t) => {      // 碎紙：黑色的剪紙碎片
    c.save(); c.translate(b.x, b.y); c.rotate(t / 140 + b.y * 0.02);
    c.fillStyle = "#121216"; c.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; c.lineTo(Math.cos(a) * b.r * 1.3, Math.sin(a) * b.r * 1.3); c.lineTo(Math.cos(a + 0.6) * b.r * 0.5, Math.sin(a + 0.6) * b.r * 0.5); } c.closePath(); c.fill();
    c.restore();
  };

  // ===== 戰鬥場地 ppField =====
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
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: G0.boss ? [150, 220] : [26, 46], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; }
    }
    const S = (b) => (b._pp = b._pp || { side: "front", pool: null, flipAt: 0 });
    const CREASE = 44;
    function flip(b, why) {
      const s = S(b); s.side = s.side === "front" ? "back" : "front"; s.flipT = performance.now();
      const U = b.units.find((u) => u.kind === "ppDuo");
      if (U) { U.state.p2 = s.side === "back"; U.name = s.side === "front" ? "紙的兩面・報紙巨龍" : "紙的兩面・影子剪紙"; }
      b.say(`${why}——紙翻到了${s.side === "front" ? "正面：報紙巨龍" : "背面：影子剪紙"}`);
      b.emit({ type: "sfx", sound: "sounds/guan-chime.mp3" });
      b.emit();
    }
    const room = {
      name: "紙的城鎮", desc: "紙上的戰鬥", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      onStart(b) {
        const s = S(b), U = b.units.find((u) => u.kind === "ppDuo");
        b.enemyMoveToward = ((mv) => function (u, t, st) { return u?.kind === "ppDuo" ? false : mv(u, t, st); })(b.enemyMoveToward.bind(b));
        if (U) {
          const half = Math.round(U.maxHp / 2); s.pool = { front: half, back: U.maxHp - half }; s.max = { front: half, back: U.maxHp - half };
          U.state.p2 = false; U.name = "紙的兩面・報紙巨龍";
          b.say("紙的兩面：同一時間只打得到看得到的那一面。回合結束時站在中間的摺痕上，紙就會翻面");
          const dmg = b.damage.bind(b);
          b.damage = function (src, dst, base, mult = 1, note = "") {
            if (dst?.kind !== "ppDuo" || !dst.alive) return dmg(src, dst, base, mult, note);
            const s0 = S(this), side = s0.side, other = side === "front" ? "back" : "front";
            if (s0.pool[side] <= 0) { this.emit({ type: "buff", unit: dst, text: "這一面已經撕破了", color: "#8a8a9a" }); return 0; }
            if (s0.pool[other] < s0.max[other] * 0.5) mult *= 1.3;      // 另一面被打掉一半以上：這一面也撐不住了
            const keep = s0.pool[other], buf = keep > 0 ? 1e9 : 0;      // 另一面還在：這一下不會打死（多出來的傷害不會穿到另一面）
            dst.hp = s0.pool[side] + buf;
            const got = dmg(src, dst, base, mult, note);
            const dealt = s0.pool[side] + buf - Math.max(0, dst.hp);
            s0.pool[side] = Math.max(0, s0.pool[side] - dealt);
            if (dst.alive) dst.hp = s0.pool.front + s0.pool.back;
            if (s0.pool[side] <= 0 && keep > 0) this.say(`${side === "front" ? "報紙巨龍" : "影子剪紙"}撕破了！——可是紙的另一面還在，翻過去吧`);
            return got;
          };
        }
        // 回合結束：站在摺痕上＝翻面；每三回合 Boss 自己翻一次
        const orig = b.nextTurn.bind(b);
        b.nextTurn = function () {
          const prev = this.current, s0 = S(this);
          if (U?.alive && prev === this.player && this.phase !== "over" && Math.abs(this.player.x - this.cfg.arena.w / 2) < CREASE) flip(this, "你站在摺痕上");
          const r0 = this.round, r = orig();
          if (U?.alive && this.round !== r0 && r0 >= 1 && this.round % 3 === 0 && this.phase !== "over") flip(this, "紙的兩面把紙翻了過去");
          return r;
        };
      },
      drawUnder(ctx, now, b) {
        const s = S(b), Aw = b.cfg.arena.w, Ah = b.cfg.arena.h, back = s.side === "back";
        ctx.fillStyle = back ? "#a8a49c" : "#f4efe2"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.strokeStyle = back ? "rgba(30,30,40,.12)" : "rgba(60,60,80,.1)"; ctx.lineWidth = 1; for (let x = 0; x < Aw; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Ah); ctx.stroke(); } for (let y = 0; y < Ah; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Aw, y); ctx.stroke(); }
        if (back) { ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = "#000"; ctx.font = "900 64px 'Noto Serif TC', serif"; ctx.textAlign = "center"; ctx.scale(-1, 1); for (let i = 0; i < 4; i++) ctx.fillText("號外 號外 號外", -Aw / 2, 160 + i * 140); ctx.restore(); }      // 背面透過來的字（左右顛倒）
        if (b.units.some((u) => u.kind === "ppDuo" && u.alive)) {      // 中間的摺痕
          ctx.fillStyle = back ? "rgba(255,255,255,.15)" : "rgba(60,60,90,.1)"; ctx.fillRect(Aw / 2 - CREASE, 0, CREASE * 2, Ah);
          ctx.strokeStyle = back ? "rgba(255,255,255,.5)" : "rgba(40,40,60,.5)"; ctx.lineWidth = 3; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(Aw / 2, 0); ctx.lineTo(Aw / 2, Ah); ctx.stroke(); ctx.setLineDash([]);
        }
      },
      drawTop(ctx, now, b, h) {
        const s = S(b), Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        if (s.flipT && now - s.flipT < 500) { const k = (now - s.flipT) / 500, sc = Math.abs(Math.cos(k * Math.PI)); ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; ctx.fillRect(Aw / 2 - (Aw / 2) * sc, 0, Aw * sc, Ah); }
        if (!s.pool) return;
        // 兩面的生命（下方）
        const bar = (x, side, label) => { const k = s.pool[side] / Math.max(1, s.max[side]); ctx.fillStyle = "rgba(20,20,30,.75)"; ctx.fillRect(x, Ah - 34, 250, 24); ctx.fillStyle = side === "front" ? "#c8a040" : "#6a6a7a"; ctx.fillRect(x + 4, Ah - 30, 242 * k, 16); ctx.fillStyle = "#fff"; ctx.font = "900 12px 'Noto Sans TC', sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(`${label}${s.side === side ? "（看得到）" : ""}　${s.pool[side]}`, x + 8, Ah - 22); };
        bar(Aw / 2 - 260, "front", "正面・報紙巨龍"); bar(Aw / 2 + 10, "back", "背面・影子剪紙");
      },
    };
    R.CONFIG.rooms.ppField = room;
  }
})();
