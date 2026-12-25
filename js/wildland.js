/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/wildland.js": "20261226060502" });
// #WL35471 狂野之地（使用者 12/26，S 級）：敵人、戰鬥房間、畫法（R.WildArt：戰鬥、地圖共用）
//   數值、招式表、台詞在 js/data/wildland.js；玩法在 js/worlds/wl35471.js
//   亡命之徒的 Boss 用 js/ai-bosses.js 的 bossKit（每個人一組招式）；傑德・「獠牙」・摩根的 Boss 戰等使用者設計（這裡不註冊）
//   畫風：人＝方塊＋特徵（牛仔帽、頭巾、一個字），不畫手腳
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("wildland");
  if (!D) return;

  // ===== 畫法 =====
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  // 牛仔帽：帽沿（扁橢圓）＋帽冠（中間凹一道）
  function hat(c, x, y, s, col, band = "#c8a060") {
    c.save(); c.fillStyle = col; c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = Math.max(1.5, s * 0.05);
    c.beginPath(); c.ellipse(x, y, s * 0.95, s * 0.22, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.02); c.quadraticCurveTo(x - s * 0.52, y - s * 0.62, x - s * 0.2, y - s * 0.6); c.quadraticCurveTo(x, y - s * 0.46, x + s * 0.2, y - s * 0.6); c.quadraticCurveTo(x + s * 0.52, y - s * 0.62, x + s * 0.5, y - s * 0.02); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = band; c.fillRect(x - s * 0.5, y - s * 0.16, s, s * 0.1);
    c.restore();
  }
  // 人：方塊＋一個字＋牛仔帽（opts：bandana 頭巾顏色、wolf 狼耳、star 警徽、noHat）
  function person(c, x, y, s, col, face, hatCol, o = {}) {
    c.save();
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, y + s * 0.95, s * 0.8, s * 0.2, 0, 0, Math.PI * 2); c.fill();
    if (o.wolf) { c.fillStyle = col; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.85, y - s * 0.6); c.lineTo(x + k * s * 0.55, y - s * 1.35); c.lineTo(x + k * s * 0.25, y - s * 0.8); c.closePath(); c.fill(); c.strokeStyle = "rgba(0,0,0,.5)"; c.stroke(); } }
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#fffdf8"; c.fill(); c.lineWidth = Math.max(2, s * 0.09); c.strokeStyle = col; c.stroke();
    if (o.bandana) { c.fillStyle = o.bandana; c.fillRect(x - s * 0.8, y + s * 0.1, s * 1.6, s * 0.36); }
    if (o.star) { c.fillStyle = "#e8c040"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.12 : s * 0.26; c.lineTo(x + s * 0.45 + Math.cos(a) * r, y + s * 0.42 + Math.sin(a) * r); } c.fill(); }
    if (face) { c.fillStyle = col; c.font = `900 ${Math.round(s * 0.85)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(face, x, y - (o.bandana ? s * 0.12 : 0)); }
    if (!o.noHat) hat(c, x, y - s * 0.78, s * 1.05, hatCol || "#6a4a2a");
    c.restore();
  }
  // 馬（側面的方塊馬：身體、頭、四條腿用短方塊、鬃毛）
  function horse(c, x, y, s, col = "#8a5a32", face = 1, now = 0, run = false) {
    c.save(); c.translate(x, y); c.scale(face < 0 ? -1 : 1, 1);
    const k = run ? Math.sin(now / 70) * s * 0.18 : 0;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, s * 0.95, s * 1.2, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a2414"; for (const [dx, ph] of [[-0.75, 1], [-0.45, -1], [0.45, -1], [0.75, 1]]) c.fillRect(dx * s - s * 0.08, s * 0.25 + ph * k * 0.3, s * 0.16, s * 0.7);
    rr(c, -s * 1.05, -s * 0.35, s * 2.1, s * 0.75, s * 0.3); c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(s * 0.95, -s * 0.35); c.rotate(-0.6); rr(c, -s * 0.15, -s * 0.75, s * 0.42, s * 0.85, s * 0.15); c.fillStyle = col; c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.ellipse(s * 1.42, -s * 0.95, s * 0.38, s * 0.22, -0.3, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.stroke();
    c.fillStyle = "#2a1a10"; c.beginPath(); c.moveTo(s * 0.7, -s * 0.4); c.quadraticCurveTo(s * 0.85, -s * 1.2, s * 1.25, -s * 1.15); c.lineTo(s * 1.1, -s * 0.8); c.closePath(); c.fill();
    c.strokeStyle = "#2a1a10"; c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(-s * 1.05, -s * 0.2); c.quadraticCurveTo(-s * 1.4, s * 0.1 + k * 0.4, -s * 1.3, s * 0.5); c.stroke();
    c.fillStyle = "#1a1010"; c.beginPath(); c.arc(s * 1.5, -s * 1.02, s * 0.05, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function snake(c, x, y, s, col, now) {
    c.save(); c.strokeStyle = col; c.lineWidth = s * 0.38; c.lineCap = "round";
    c.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12, px = x - s + t * s * 2, py = y + s * 0.4 + Math.sin(t * 8 + now / 200) * s * 0.25; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    c.strokeStyle = "rgba(60,40,20,.6)"; c.lineWidth = s * 0.1; c.setLineDash([s * 0.15, s * 0.2]); c.stroke(); c.setLineDash([]);
    c.fillStyle = col; c.beginPath(); c.ellipse(x + s * 1.05, y + s * 0.1, s * 0.34, s * 0.26, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + s * 1.15, y + s * 0.02, s * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#c83a2a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * 1.35, y + s * 0.12); c.lineTo(x + s * 1.55, y + s * 0.08); c.stroke();
    c.fillStyle = "#e8d8a0"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - s * 1.05 - i * s * 0.12, y + s * 0.4 + Math.sin(now / 40) * 2, s * 0.08, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  function vulture(c, x, y, s, col, now) {
    const f = Math.sin(now / 160) * 0.35;
    c.save(); c.fillStyle = col; c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2;
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * s * 0.9, y - s * (0.7 + f), x + k * s * 1.6, y - s * (0.1 + f)); c.lineTo(x + k * s * 1.1, y + s * 0.15); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(x, y + s * 0.1, s * 0.4, s * 0.55, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#d8a8a0"; c.beginPath(); c.arc(x, y - s * 0.5, s * 0.22, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#e8d8b0"; c.beginPath(); c.moveTo(x - s * 0.06, y - s * 0.42); c.lineTo(x, y - s * 0.2); c.lineTo(x + s * 0.06, y - s * 0.42); c.fill();
    c.restore();
  }
  function coyote(c, x, y, s, col, now) {
    c.save(); c.fillStyle = col; c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 2;
    rr(c, x - s * 0.8, y - s * 0.3, s * 1.5, s * 0.7, s * 0.3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.5, y - s * 0.2); c.lineTo(x + s * 1.2, y - s * 0.05); c.lineTo(x + s * 0.6, y + s * 0.2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.55, y - s * 0.25); c.lineTo(x + s * 0.65, y - s * 0.75); c.lineTo(x + s * 0.85, y - s * 0.2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - s * 0.8, y - s * 0.1); c.quadraticCurveTo(x - s * 1.4, y - s * 0.3 + Math.sin(now / 150) * 4, x - s * 1.3, y + s * 0.3); c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke();
    c.fillStyle = "#3a2a1a"; for (const dx of [-0.6, -0.3, 0.2, 0.45]) c.fillRect(x + dx * s, y + s * 0.35, s * 0.12, s * 0.45);
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + s * 0.8, y - s * 0.08, s * 0.06, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  R.WildArt = { hat, person, horse, snake, vulture, coyote, rr };
  // 子彈（使用者 12/26：不要紅色雷射）：黃銅色的彈頭＋後面一小段煙；牙彈的鐵丸＝深灰色的鐵珠
  const PA = (R.ProjArt = R.ProjArt || {});
  PA.wlBullet = function (ctx, b) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
    const L = Math.min(70, Math.hypot(b.vx, b.vy) * 0.05);
    const g = ctx.createLinearGradient(-L, 0, 0, 0); g.addColorStop(0, "rgba(230,225,210,0)"); g.addColorStop(1, "rgba(240,235,220,.75)");
    ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-4, 0); ctx.stroke();
    ctx.fillStyle = "#c89a3a"; ctx.beginPath(); ctx.moveTo(-6, -3.2); ctx.lineTo(3, -3.2); ctx.quadraticCurveTo(9, 0, 3, 3.2); ctx.lineTo(-6, 3.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5a3a0a"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "rgba(255,240,200,.8)"; ctx.fillRect(-4, -2.2, 6, 1.4);
    ctx.restore();
  };
  PA.wlFang = function (ctx, b) {
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.arc(2, 3, b.r, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.35, 1, 0, 0, b.r); g.addColorStop(0, "#c8c8cc"); g.addColorStop(0.5, "#6a6a72"); g.addColorStop(1, "#2a2a30");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#1a1a1e"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies, EA = (R.EnemyArt = R.EnemyArt || {});
    const persons = {};
    for (const [k, F] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/wolf-move.mp3" } }, F, k === "wlGunman" ? { bulletKind: "wlBullet" } : {});
      if (F.face) persons[k] = { face: F.face, color: F.color, hat: k === "wlBrawler" ? "#3a2a1a" : "#5a4632", bandana: "#a82a2a" };
    }
    // 亡命之徒（Boss）：一般的一人一隻；雙胞胎是兩隻
    const oKind = (id, i) => (i == null ? `wlO_${id}` : `wlO_${id}${i}`);
    const variants = {};
    for (const [id, O] of Object.entries(D.outlaws)) {
      const list = O.pair ? O.pair.map((P, i) => ({ kind: oKind(id, i), P, x: P.x, y: P.y })) : [{ kind: oKind(id), P: Object.assign({ name: O.name, face: O.face, color: O.color }, O.boss), x: 640, y: 180 }];
      for (const { kind, P } of list) {
        E[kind] = { name: P.name, ai: "bossKit", kit: P.kit, bigBar: true, bulletKind: "wlBullet", color: P.color, hp: P.hp, atk: P.atk, df: P.df, spd: P.spd, ap: P.ap, moveCost: 1, r: P.r, sounds: { move: "sounds/wolf-move.mp3" } };
        persons[kind] = { face: P.face, color: P.color, hat: O.hat, big: true };
      }
      const help = list.map(({ P }) => `<b>${P.name}</b>：${P.kit.help}`).join("<br>");
      // 使用者 12/26：亡命徒的戰鬥用 Boss 戰音樂（決鬥的那首留給傑德）
      variants[`o_${id}`] = { bgm: "sounds/boss-bgm.mp3", name: O.name, desc: `通緝：${O.name}`, xp: 600 + O.danger * 260, gold: [0, 0], playerStart: { x: 640, y: 600 }, wave: list.map(({ kind, x, y }) => ({ kind, x, y })), help, outlaw: id };
    }
    for (const [k, G] of Object.entries(D.groups)) {
      const kinds = G.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G.name, desc: `狂野之地：${G.name}`, xp: G.xp, gold: [60, 90], playerStart: { x: 640, y: 600 }, wave: G.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${D.enemies[e].name}</b>`).join("、") };
    }
    R.CONFIG.rooms.wildland = {
      name: "狂野之地", desc: "荒野", hidden: true,
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      bgm: "sounds/bgm-battle.mp3", variants,       // 一般的戰鬥（手下、動物）用一般戰鬥音樂
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        const g = ctx.createLinearGradient(0, 0, 0, A.h); g.addColorStop(0, "#e8c890"); g.addColorStop(1, "#d8a868");
        ctx.fillStyle = g; ctx.fillRect(0, 0, A.w, A.h);
        // 地上的裂紋、小石頭、乾草（固定位置）
        let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
        ctx.strokeStyle = "rgba(120,80,40,.18)"; ctx.lineWidth = 2;
        for (let i = 0; i < 26; i++) { const x = rnd() * A.w, y = rnd() * A.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20 + rnd() * 30, y + (rnd() - 0.5) * 20); ctx.lineTo(x + 30 + rnd() * 40, y + (rnd() - 0.5) * 30); ctx.stroke(); }
        ctx.fillStyle = "rgba(120,90,60,.35)"; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(rnd() * A.w, rnd() * A.h, 2 + rnd() * 4, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = "rgba(140,110,50,.5)"; for (let i = 0; i < 10; i++) { const x = rnd() * A.w, y = rnd() * A.h; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 5, y - 12); ctx.stroke(); } }
      },
    };
    // 戰鬥畫法
    for (const [k, P] of Object.entries(persons)) {
      EA[k] = function (ctx, u, p) { person(ctx, p.x, p.y, u.r * 0.95, P.color, P.face, P.hat, { bandana: P.bandana }); };
      EA[k].top = P.big ? 46 : 34;
    }
    EA.wlCoyote = (ctx, u, p, now) => coyote(ctx, p.x, p.y, u.r, u.def.color, now); EA.wlCoyote.top = 14;
    EA.wlRattler = (ctx, u, p, now) => snake(ctx, p.x - 6, p.y - 8, u.r * 0.9, u.def.color, now); EA.wlRattler.top = 8;
    EA.wlVulture = (ctx, u, p, now) => vulture(ctx, p.x, p.y, u.r, u.def.color, now); EA.wlVulture.top = 20;
  }
})();
