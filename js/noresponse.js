/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/noresponse.js": "20261226060502" });
// #NO09080 無人響應（SS 級；使用者 12/26）：敵人、戰鬥房間、畫法（R.NoArt：戰鬥、地圖共用）、罹難者的 AI
//   資料在 js/data/noresponse.js；玩法在 js/worlds/no09080.js
//   畫風：人形＝方塊＋特徵（凍僵的遇難者＝結霜的方塊；揮手的人＝白色的方塊，頭上一盞搖晃的提燈——不畫手）
//   罹難者（使用者原本的設定）：大雪下藏著會擬聲、散發訊號、伸出節肢模擬人影的大型機械蜘蛛——揮手的人就是它的節肢
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("noresponse");
  if (!D) return;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";
  const nameOf = () => { try { return R.Profile?.get()?.name || "旅人"; } catch (e) { return "旅人"; } };

  // ===== 畫法 =====
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function box(c, x, y, s, col, face, frost) {
    c.fillStyle = "rgba(60,80,100,.18)"; c.beginPath(); c.ellipse(x, y + s * 0.95, s * 0.8, s * 0.2, 0, 0, Math.PI * 2); c.fill();
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#fbfdff"; c.fill(); c.lineWidth = Math.max(2, s * 0.09); c.strokeStyle = col; c.stroke();
    if (frost) { c.fillStyle = "rgba(200,225,245,.75)"; c.beginPath(); c.moveTo(x - s * 0.8, y - s * 0.55); for (let i = 0; i <= 8; i++) c.lineTo(x - s * 0.8 + (i * s * 1.6) / 8, y - s * 0.8 + (i % 2 ? s * 0.22 : 0)); c.lineTo(x + s * 0.8, y - s * 0.8); c.lineTo(x - s * 0.8, y - s * 0.8); c.fill();
      c.strokeStyle = "rgba(140,180,210,.8)"; c.lineWidth = 1.5; for (const [a, b] of [[-0.4, 0.3], [0.35, -0.1], [0.1, 0.5]]) { c.beginPath(); c.moveTo(x + a * s, y + b * s); c.lineTo(x + a * s + s * 0.2, y + b * s - s * 0.18); c.moveTo(x + a * s + s * 0.1, y + b * s); c.lineTo(x + a * s + s * 0.1, y + b * s - s * 0.25); c.stroke(); } }
    if (face) { c.fillStyle = col; c.font = `900 ${Math.round(s * 0.85)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(face, x, y + s * 0.05); }
  }
  // 揮手的人：白色方塊、看不清楚的臉、頭上一根桿子吊著搖晃的提燈（燈是亮的——極星七號的燈早就沒電了）
  function waver(c, x, y, s, now, reveal) {
    // 底下是一根從雪裡伸出來的節肢（被識破的時候看得清楚）
    c.strokeStyle = reveal ? "#3a4654" : "rgba(90,110,130,.35)"; c.lineWidth = s * 0.18; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y + s * 0.8); c.lineTo(x - s * 0.35, y + s * 1.35); c.lineTo(x + s * 0.1, y + s * 1.9); c.stroke(); c.lineCap = "butt";
    c.fillStyle = "rgba(240,246,252,.95)"; c.beginPath(); c.ellipse(x + s * 0.1, y + s * 1.9, s * 0.5, s * 0.14, 0, 0, Math.PI * 2); c.fill();
    box(c, x, y, s, reveal ? "#5a7a9a" : "#c8d8e8", null, true);
    c.fillStyle = reveal ? "#1a2a3a" : "rgba(80,100,120,.4)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * s * 0.3, y - s * 0.1, s * 0.1, reveal ? s * 0.22 : s * 0.06, 0, 0, Math.PI * 2); c.fill(); }
    const sw = Math.sin(now / 260) * 0.6;
    c.strokeStyle = "#4a5a6a"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + s * 0.55, y - s * 0.8); c.lineTo(x + s * 0.55, y - s * 1.6); c.stroke();
    const lx = x + s * 0.55 + Math.sin(sw) * s * 0.7, ly = y - s * 1.6 + Math.cos(sw) * s * 0.5;
    c.beginPath(); c.moveTo(x + s * 0.55, y - s * 1.6); c.lineTo(lx, ly); c.stroke();
    const g = c.createRadialGradient(lx, ly + 6, 2, lx, ly + 6, s * 1.4); g.addColorStop(0, "rgba(255,220,140,.55)"); g.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(lx, ly + 6, s * 1.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a3a42"; c.fillRect(lx - s * 0.18, ly, s * 0.36, s * 0.08); c.fillStyle = "#ffd890"; c.fillRect(lx - s * 0.14, ly + s * 0.08, s * 0.28, s * 0.3); c.fillStyle = "#3a3a42"; c.fillRect(lx - s * 0.18, ly + s * 0.38, s * 0.36, s * 0.06);
  }
  // 罹難者：藏在雪下的大型機械蜘蛛——結霜的鉚釘鋼殼、一圈發光的感應眼、喇叭網（擬聲）、背上的天線（散發訊號）、八根關節腳
  //   opts.lure：前面兩根腳的末端掛著模擬成人影的方塊（揮手的人）
  function responder(c, x, y, s, now, opts = {}) {
    c.save(); c.globalAlpha = opts.alpha ?? 1;
    const R0 = s * 1.15;
    c.fillStyle = "rgba(40,60,80,.25)"; c.beginPath(); c.ellipse(x, y + s * 0.9, s * 2.2, s * 0.5, 0, 0, Math.PI * 2); c.fill();
    // 腳：上節往外上抬、下節插進雪裡
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1, k = i % 4, ang = (-0.75 + k * 0.5) ;
      const wob = Math.sin(now / 340 + i * 1.7) * s * 0.06;
      const hx = x + side * R0 * 0.75, hy = y + (k - 1.5) * s * 0.32;
      const kx = x + side * (R0 + s * 0.9), ky = hy - s * 0.75 + ang * s * 0.5 + wob;
      const fx = x + side * (R0 + s * 1.35 + k * s * 0.08), fy = y + s * 0.85 + (k - 1.5) * s * 0.2;
      c.strokeStyle = "#2a3440"; c.lineWidth = s * 0.16; c.lineCap = "round"; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
      c.strokeStyle = "#7a8a98"; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
      c.fillStyle = "#b8c4ce"; c.beginPath(); c.arc(kx, ky, s * 0.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(240,246,252,.9)"; c.beginPath(); c.ellipse(fx, fy + s * 0.04, s * 0.2, s * 0.07, 0, 0, Math.PI * 2); c.fill();   // 腳尖埋在雪裡
    }
    c.lineCap = "butt";
    // 天線（訊號）
    const ay = y - R0 * 0.8;
    c.strokeStyle = "#3a4654"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + s * 0.3, ay); c.lineTo(x + s * 0.5, ay - s * 1.2); c.stroke();
    const pulse = (now / 900) % 1;
    c.strokeStyle = `rgba(150,190,230,${0.7 * (1 - pulse)})`; c.lineWidth = 2; c.beginPath(); c.arc(x + s * 0.5, ay - s * 1.2, s * (0.2 + pulse * 0.9), Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.fillStyle = "#e8f2fa"; c.beginPath(); c.arc(x + s * 0.5, ay - s * 1.2, 3.5, 0, Math.PI * 2); c.fill();
    // 鋼殼
    const g = c.createRadialGradient(x - s * 0.4, y - s * 0.5, s * 0.2, x, y, R0 * 1.1); g.addColorStop(0, "#9aa8b4"); g.addColorStop(1, "#4a5866");
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, R0, R0 * 0.8, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1e2832"; c.lineWidth = 3; c.stroke();
    c.strokeStyle = "rgba(30,40,50,.5)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - R0, y); c.quadraticCurveTo(x, y + R0 * 0.25, x + R0, y); c.moveTo(x, y - R0 * 0.8); c.lineTo(x, y - R0 * 0.1); c.stroke();
    c.fillStyle = "#c8d2da"; for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(t) * R0 * 0.88, y + Math.sin(t) * R0 * 0.7, 2.2, 0, Math.PI * 2); c.fill(); }
    // 背上的積雪
    c.fillStyle = "rgba(248,252,255,.95)"; c.beginPath(); c.ellipse(x - s * 0.15, y - R0 * 0.55, R0 * 0.7, R0 * 0.24, -0.1, 0, Math.PI * 2); c.fill();
    // 感應眼：一排，平常是冷白色，說話時變亮
    const lit = opts.talk ? 1 : 0.55 + 0.25 * Math.sin(now / 400);
    for (let i = -3; i <= 3; i++) { const ex = x + i * s * 0.22, ey = y - s * 0.02 + Math.abs(i) * s * 0.05, er = i === 0 ? s * 0.13 : s * 0.08;
      c.fillStyle = "#12181e"; c.beginPath(); c.arc(ex, ey, er + 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = `rgba(200,230,255,${lit})`; c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill(); }
    // 喇叭網（擬聲）
    const talk = opts.talk ? 1 + Math.sin(now / 60) * 0.15 : 1;
    c.fillStyle = "#1a2228"; c.beginPath(); c.ellipse(x, y + R0 * 0.42, s * 0.42 * talk, s * 0.24 * talk, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#56646f"; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) if ((i * i) / 10 + j * j <= 1.2) { c.beginPath(); c.arc(x + i * s * 0.11, y + R0 * 0.42 + j * s * 0.1, s * 0.03, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  function wolf(c, x, y, s, now) {
    c.save(); c.fillStyle = "#e8eef4"; c.strokeStyle = "rgba(80,100,120,.6)"; c.lineWidth = 2;
    rr(c, x - s * 0.8, y - s * 0.3, s * 1.5, s * 0.7, s * 0.3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.5, y - s * 0.2); c.lineTo(x + s * 1.2, y - s * 0.05); c.lineTo(x + s * 0.6, y + s * 0.2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.55, y - s * 0.25); c.lineTo(x + s * 0.65, y - s * 0.75); c.lineTo(x + s * 0.85, y - s * 0.2); c.fill(); c.stroke();
    c.fillStyle = "#8ab0c8"; c.fillRect(x + s * 0.72, y - s * 0.12, s * 0.16, s * 0.05);      // 被雪刺瞎的眼睛（一條線）
    c.fillStyle = "#a8b8c8"; for (const dx of [-0.6, -0.3, 0.2, 0.45]) c.fillRect(x + dx * s, y + s * 0.35, s * 0.12, s * 0.45);
    c.restore();
  }
  R.NoArt = { box, waver, responder, wolf };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies, EA = (R.EnemyArt = R.EnemyArt || {});
    for (const [k, F] of Object.entries(D.enemies)) E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/wolf-move.mp3" } }, F);
    const B0 = D.boss;
    E.noResponder = { name: B0.name, ai: "noResponder", bigBar: true, color: "#5a6a7a", hp: B0.hp, atk: B0.atk, df: B0.df, spd: B0.spd, ap: B0.ap, moveCost: 1, r: B0.r, sounds: { move: "sounds/slime-move.mp3" },
      bxSkills: [["回應", `照你上一回合走過的路打回來・傷害 ${B0.echo.base}（不要走回頭路）`], ["雜訊", `落點 ${B0.static.n} 個・傷害 ${B0.static.base}`], ["冰裂", `半個場地裂開・傷害 ${B0.crack.base}`], ["呼喚", `叫來揮手的人（最多 ${B0.call.max} 個）`], ["第二階段", "回應你兩個回合走過的路、行動點 +1"]] };
    const variants = {};
    for (const [k, G] of Object.entries(D.groups)) {
      const kinds = G.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G.name, desc: `無人響應：${G.name}`, xp: G.xp, gold: [90, 130], playerStart: { x: 640, y: 600 }, wave: G.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${D.enemies[e].name}</b>`).join("、") };
    }
    variants.boss = { name: B0.name, desc: "雪下的大型機械蜘蛛", xp: 3200, gold: [200, 260], playerStart: { x: 640, y: 600 }, wave: [{ kind: "noResponder", x: 640, y: 180 }], retreat: null, reward: B0.reward, bgm: "sounds/boss-bgm.mp3",
      help: "<b>罹難者</b>：<br>・<b>回應</b>：把你上一回合走過的路原封不動地打回來——不要走回頭路，也不要停在路上<br>・<b>雜訊</b>：落點；<b>冰裂</b>：半個場地裂開（跨過去）<br>・<b>呼喚</b>：叫來揮手的人<br>・第二階段：回應你兩個回合的路" };
    R.CONFIG.rooms.noField = {
      name: "無人響應", desc: "冰原", hidden: true,
      retreat: { min: 0.15, max: 0.85, near: 120, far: 650 },
      bgm: null, variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        const g = ctx.createLinearGradient(0, 0, 0, A.h); g.addColorStop(0, "#e6eef5"); g.addColorStop(1, "#f6f9fc"); ctx.fillStyle = g; ctx.fillRect(0, 0, A.w, A.h);
        let s = 9; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
        ctx.fillStyle = "rgba(150,175,200,.18)"; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(rnd() * A.w, rnd() * A.h, 60 + rnd() * 80, 12 + rnd() * 10, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = "rgba(120,150,180,.25)"; ctx.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const x = rnd() * A.w, y = rnd() * A.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 10); ctx.lineTo(x + 50, y - 6); ctx.stroke(); }
        // 你上一回合走過的路（罹難者會回應它）
        if (B._noPath?.length) { ctx.strokeStyle = "rgba(90,110,140,.22)"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); for (const [a, b2] of B._noPath) { ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); } ctx.stroke(); ctx.lineCap = "butt"; }
      },
      drawTop(ctx, now, B) {
        // 雪：斜斜飄過整個畫面
        const A = B.cfg.arena; ctx.fillStyle = "rgba(255,255,255,.8)";
        for (let i = 0; i < 70; i++) { const x = ((i * 137 + now * (0.05 + (i % 5) * 0.02)) % (A.w + 100)) - 50, y = ((i * 91 + now * (0.08 + (i % 3) * 0.03)) % (A.h + 40)) - 20; ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 3)); }
      },
    };
    // 戰鬥畫法
    EA.noFrozen = (ctx, u, p) => box(ctx, p.x, p.y, u.r * 0.95, u.def.color, u.def.face, true); EA.noFrozen.top = 30;
    EA.noWaver = (ctx, u, p, now) => waver(ctx, p.x, p.y, u.r * 0.9, now, true); EA.noWaver.top = 56;
    EA.noWolf = (ctx, u, p, now) => wolf(ctx, p.x, p.y, u.r, now); EA.noWolf.top = 14;
    EA.noResponder = (ctx, u, p, now) => responder(ctx, p.x, p.y, u.r * 0.8, now, { talk: u.state.talkUntil && now < u.state.talkUntil }); EA.noResponder.top = 80;
  }

  // ===== 罹難者的 AI =====
  R.AI = R.AI || {};
  const say = (b, u, t) => { u.state.talkUntil = performance.now() + 1800; t = t.replace("{name}", nameOf()); b.say(t.startsWith("（") ? t : `罹難者：「${t}」`); };
  R.AI.noResponder = {
    init(b, u) {
      // 記下玩家每一次移動的路線（回應用）：包住 battle.move
      b._noPath = []; b._noPrev = [];
      const mv = b.move.bind(b);
      b.move = (x, y) => { const from = { x: b.player.x, y: b.player.y }; const r = mv(x, y); if (dist(from.x, from.y, b.player.x, b.player.y) > 8) b._noPath.push([from, { x: b.player.x, y: b.player.y }]); return r; };
      u.state.lastHp = u.hp;
    },
    async takeTurn(b, u) {
      const B0 = D.boss, t = b.aggroTarget(u) || b.player;
      if (!u.state.started) { u.state.started = true; say(b, u, B0.lines.start); await b.wait(0.5); }
      if (!u.state.p2 && u.hp <= u.maxHp * B0.phase2.at) {
        u.state.p2 = true; b.emit({ type: "bossUlt", unit: u, text: "收到。收到。收到。" }); say(b, u, B0.lines.phase2);
        u.maxAp = (u.maxAp || u.def.ap) + B0.phase2.ap; u.ap += B0.phase2.ap; await b.wait(0.8);
      }
      // 這回合要回應的路：上一回合（第二階段：上兩回合）
      const segs = u.state.p2 ? [...(b._noPrev || []), ...(b._noPath || [])] : [...(b._noPath || [])];
      b._noPrev = b._noPath || []; b._noPath = [];
      let guard = 0, echoed = false;
      while (u.ap > 0 && alive(b, u) && guard++ < 8) {
        if (!echoed && segs.length && u.ap >= 2) {
          echoed = true; u.ap -= 2;
          say(b, u, pick(B0.lines.echo)); b.say(`罹難者回應了你走過的路（${segs.length} 段）`);
          const once = { hit: false }, E0 = B0.echo;
          await Promise.all(segs.slice(-8).map(([a, c]) => { const ang = Math.atan2(c.y - a.y, c.x - a.x), L = Math.max(40, dist(a.x, a.y, c.x, c.y)); return b.telegraph(u, { shape: "rect", x: a.x - Math.cos(ang) * 20, y: a.y - Math.sin(ang) * 20, ang, length: L + 40, width: E0.width, reaction: E0.reaction, vis: "wave" }, { base: E0.base, label: "罹難者的回應", quiet: true, once }); }));
          await b.wait(0.2); continue;
        }
        const M = R.AI.bossKit?.MOVES;
        const r = Math.random(), wavers = b.units.filter((x) => x.alive && x.kind === "noWaver").length;
        if (M && r < 0.25 && wavers < B0.call.max && u.ap >= 2) { await M.call(b, u, { use: "call", kind: "noWaver", ap: 2, max: B0.call.max, line: "……大家，都過來。" }, t); continue; }
        if (M && r < 0.6 && u.ap >= 2) { await M.rain(b, u, Object.assign({ use: "rain", name: "雜訊", pattern: "around", ap: 2, stagger: 0.1 }, B0.static), t); continue; }
        if (M && u.ap >= 2) { await M.half(b, u, Object.assign({ use: "half", name: "冰裂", ap: 2 }, B0.crack), t); continue; }
        if (!b.enemyMoveToward(u, t, 220)) break;
      }
      u.ap = 0;
    },
    resolveCharge(b, c) { return R.AI.bossKit?.resolveCharge?.(b, c); },
    onDeath(b, u) { say(b, u, D.boss.lines.down); },
  };
})();
