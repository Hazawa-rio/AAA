/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/isekai-lair.js": "20261228041321" });
// 劍與魔法的國度：「打 Boss 正規化」的獨立時空共用的做法（使用者 12/28：這個主題多一些打 Boss、打怪的時空，協會的懸賞選項就越多）
//   R.Isekai.Lair.make(代號, 設定) → 地圖（R.MAPS）＋玩法（R.WorldHooks）
//     設定：name、ground（frost 雪原／cliff 斷崖／arena 競技場）、w／h、arrive、minions（地圖上遊蕩的魔物群）、
//           boss { variant, kind, x, y, warn, win }（碰到／點牠：開戰；打贏＝正規化）
//           rounds [variant…]（競技場：一場一場打，最後一場打贏＝正規化）、npcs、decor
//   新的魔物 Boss 和戰鬥地面也放在這裡：斷崖的獅鷲、冰霜巨狼（＋冰原狼）、聖騎士（見習、聖騎士、團長）
//   數值、招式在 js/data/isekai.js（enemies／kits／groups），文字在 js/data/isekai.js 的 lairs
(function () {
  const R = (window.RPG = window.RPG || {});
  const IS = R.Isekai;
  if (!IS) return;
  const D = IS.D, L = D.lairs || {};
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const EA = (R.EnemyArt = R.EnemyArt || {});

  // ===== 魔物的樣子 =====
  // 斷崖的獅鷲：鷹頭獅身、張開的大翅膀
  EA.isGriffin = function (c, u, p, t) {
    const s = u.r || 46, flap = Math.sin(t / 160), y = p.y + Math.sin(t / 320) * 5;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.3, s * 1.1, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    for (const side of [-1, 1]) {      // 翅膀
      c.save(); c.translate(p.x + side * s * 0.35, y - s * 0.2); c.scale(side, 1); c.rotate(-0.25 - flap * 0.3);
      c.fillStyle = "#e8d8b0"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 1.0, -s * 1.2, s * 2.0, -s * 0.8);
      for (let k = 0; k < 4; k++) c.lineTo(s * (1.8 - k * 0.45), -s * 0.35 + k * s * 0.12 + (k % 2) * s * 0.22);
      c.closePath(); c.fill(); c.strokeStyle = "#a88a5a"; c.lineWidth = 2; c.stroke(); c.restore();
    }
    c.fillStyle = "#c8902a"; c.beginPath(); c.ellipse(p.x, y + s * 0.25, s * 0.75, s * 0.55, 0, 0, Math.PI * 2); c.fill();      // 獅子的身體
    c.strokeStyle = "#a8701a"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x + s * 0.6, y + s * 0.4); c.quadraticCurveTo(p.x + s * 1.2, y + s * 0.5, p.x + s * 1.1, y - s * 0.1); c.stroke();      // 尾巴
    c.fillStyle = "#f4ecd8"; c.beginPath(); c.arc(p.x, y - s * 0.45, s * 0.42, 0, Math.PI * 2); c.fill();      // 鷹頭
    c.fillStyle = "#f2b02a"; c.beginPath(); c.moveTo(p.x - s * 0.12, y - s * 0.4); c.lineTo(p.x, y - s * 0.05); c.lineTo(p.x + s * 0.12, y - s * 0.4); c.fill();
    c.fillStyle = u.state?.phase2 ? "#f2c040" : "#2a1a0a"; c.beginPath(); c.arc(p.x - s * 0.16, y - s * 0.55, 4, 0, Math.PI * 2); c.arc(p.x + s * 0.16, y - s * 0.55, 4, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  EA.isGriffin.top = 40;
  // 冰霜巨狼：雪白的巨狼、身上結冰、呼出白氣
  function wolf(c, u, p, t, s, body, dark, frost) {
    const y = p.y + Math.sin(t / 400) * 2;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.9, s * 1.1, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = body; c.beginPath(); c.ellipse(p.x, y + s * 0.2, s * 0.9, s * 0.6, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(p.x - s * 0.55, y - s * 0.2); c.lineTo(p.x - s * 0.35, y - s * 0.95); c.lineTo(p.x - s * 0.1, y - s * 0.35); c.lineTo(p.x + s * 0.1, y - s * 0.35); c.lineTo(p.x + s * 0.35, y - s * 0.95); c.lineTo(p.x + s * 0.55, y - s * 0.2); c.closePath(); c.fill();      // 頭和耳朵
    c.fillStyle = dark; c.beginPath(); c.moveTo(p.x - s * 0.2, y - s * 0.05); c.lineTo(p.x, y + s * 0.22); c.lineTo(p.x + s * 0.2, y - s * 0.05); c.fill();      // 鼻子
    c.fillStyle = frost ? "#3ac8f8" : "#e8402a"; c.shadowColor = c.fillStyle; c.shadowBlur = 8; c.beginPath(); c.ellipse(p.x - s * 0.24, y - s * 0.3, s * 0.09, s * 0.05, 0.3, 0, Math.PI * 2); c.ellipse(p.x + s * 0.24, y - s * 0.3, s * 0.09, s * 0.05, -0.3, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    if (frost) {
      c.fillStyle = "rgba(200,240,255,.9)"; for (const k of [-0.6, -0.2, 0.2, 0.6]) { c.beginPath(); c.moveTo(p.x + k * s, y - s * 0.05); c.lineTo(p.x + k * s - s * 0.08, y + s * 0.35); c.lineTo(p.x + k * s + s * 0.08, y + s * 0.35); c.fill(); }      // 冰柱
      c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 3; k++) { const o = ((t / 600 + k / 3) % 1); c.beginPath(); c.arc(p.x + o * s * 0.6, y + s * 0.3 - o * s * 0.4, s * (0.1 + o * 0.15), 0, Math.PI * 2); c.fill(); }      // 白氣
    }
    c.restore();
  }
  EA.isFrostWolf = (c, u, p, t) => wolf(c, u, p, t, u.r || 50, "#eef6fa", "#3a4a5a", true);
  EA.isFrostWolf.top = 30;
  EA.isIceWolf = (c, u, p, t) => wolf(c, u, p, t, u.r || 26, "#c8e0ee", "#3a4a5a", false);
  // 聖騎士：方塊＋頭盔的十字縫、金邊；聖騎士多一面盾；團長戴披風、頭上的羽飾
  function knight(c, u, p, now, fill, line, shield, cmd) {
    const s = u.r || 28, x = p.x, y = p.y + Math.sin(now / 500) * 1.5;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(x, p.y + s * 1.05, s * 0.9, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    if (cmd) { c.fillStyle = "#a8202a"; c.beginPath(); c.moveTo(x - s * 0.9, y - s * 0.6); c.lineTo(x - s * 1.25, y + s * 1.05); c.lineTo(x + s * 1.25, y + s * 1.05); c.lineTo(x + s * 0.9, y - s * 0.6); c.closePath(); c.fill(); }      // 披風
    IS.rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
    c.fillStyle = "#2a2a32"; c.fillRect(x - s * 0.55, y - s * 0.25, s * 1.1, s * 0.12); c.fillRect(x - s * 0.06, y - s * 0.5, s * 0.12, s * 0.7);      // 頭盔的十字縫
    c.strokeStyle = "#f2d048"; c.lineWidth = 2; IS.rr(c, x - s * 0.7, y - s * 0.7, s * 1.4, s * 1.4, s * 0.2); c.stroke();
    if (cmd) { c.fillStyle = "#f4f4f8"; c.beginPath(); c.moveTo(x, y - s * 0.85); c.quadraticCurveTo(x + s * 0.5, y - s * 1.5, x + s * 0.1, y - s * 1.7); c.quadraticCurveTo(x - s * 0.1, y - s * 1.2, x, y - s * 0.85); c.fill(); }      // 羽飾
    if (shield) { c.fillStyle = "#e8e0c8"; c.beginPath(); c.moveTo(x + s * 0.7, y - s * 0.3); c.lineTo(x + s * 1.3, y - s * 0.3); c.lineTo(x + s * 1.3, y + s * 0.3); c.quadraticCurveTo(x + s * 1.0, y + s * 0.8, x + s * 0.7, y + s * 0.3); c.closePath(); c.fill(); c.strokeStyle = "#c8a030"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#c8a030"; c.fillRect(x + s * 0.97, y - s * 0.2, s * 0.06, s * 0.5); c.fillRect(x + s * 0.82, y - s * 0.02, s * 0.36, s * 0.06); }
    c.strokeStyle = "#d8dce4"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 0.9, y + s * 0.6); c.lineTo(x - s * 1.4, y - s * 0.4); c.stroke();      // 劍
    c.restore();
  }
  EA.isTrainee = (c, u, p, now) => knight(c, u, p, now, "#f4ecd8", "#a88a4a", false, false);
  EA.isPaladin = (c, u, p, now) => knight(c, u, p, now, "#f8f2e0", "#c8a030", true, false);
  EA.isHolyCommander = (c, u, p, now) => knight(c, u, p, now, "#fffaf0", "#f2c040", true, true);
  EA.isHolyCommander.top = 30;

  // ===== 地面 =====
  function groundOf(kind, c, x0, y0, w, h, now) {
    if (kind === "frost") {
      c.fillStyle = "#eef4f8"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 90); j * 90 < y0 + h; j++) for (let i = Math.floor(x0 / 90); i * 90 < x0 + w; i++) { const hh = IS.hash(i, j); if (hh % 5) continue; c.fillStyle = hh % 2 ? "rgba(160,210,235,.45)" : "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(i * 90 + (hh % 60), j * 90 + ((hh >> 4) % 60), 30 + (hh % 30), 10, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 40; k++) { const hh = IS.hash(k, 99); c.fillRect(x0 + ((hh % w) + now / 20 * (1 + k % 3)) % w, y0 + (((hh >> 8) % h) + now / 12) % h, 3, 3); }      // 雪
    } else if (kind === "cliff") {
      IS.ground(c, "grass", x0, y0, w, h, now);
      c.fillStyle = "rgba(120,100,80,.25)"; for (let j = Math.floor(y0 / 120); j * 120 < y0 + h; j++) for (let i = Math.floor(x0 / 120); i * 120 < x0 + w; i++) { const hh = IS.hash(i, j + 7); if (hh % 4) continue; c.beginPath(); c.ellipse(i * 120 + (hh % 80), j * 120 + ((hh >> 4) % 80), 40, 16, 0, 0, Math.PI * 2); c.fill(); }
    } else if (kind === "arena") {
      c.fillStyle = "#d8c49a"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 60); j * 60 < y0 + h; j++) for (let i = Math.floor(x0 / 60); i * 60 < x0 + w; i++) { const hh = IS.hash(i, j + 3); if (hh % 6) continue; c.fillStyle = "rgba(160,130,90,.3)"; c.beginPath(); c.arc(i * 60 + (hh % 50), j * 60 + ((hh >> 4) % 50), 4 + (hh % 6), 0, Math.PI * 2); c.fill(); }
    } else IS.ground(c, "grass", x0, y0, w, h, now);
  }
  // 戰鬥地面（isField 的變體；isekai.js 不認得的地面在這裡補上）
  const room = R.CONFIG?.rooms?.isField;
  if (room) {
    const base = room.drawUnder;
    room.drawUnder = function (ctx, now, B) {
      const g = B.room?.ground, A = B.cfg.arena;
      if (!["frost", "cliff", "arena"].includes(g)) return base.call(this, ctx, now, B);
      groundOf(g, ctx, 0, 0, A.w, A.h, now);
      if (g === "arena") { ctx.strokeStyle = "rgba(120,90,50,.5)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(A.w / 2, A.h / 2, A.w * 0.46, A.h * 0.44, 0, 0, Math.PI * 2); ctx.stroke(); for (const [x, y] of [[60, 90], [A.w - 60, 90], [60, A.h - 40], [A.w - 60, A.h - 40]]) IS.banner(ctx, x, y - 30, "#f2d048", "✚", now); }
      if (g === "frost") for (const [x, y] of [[70, 110], [A.w - 70, 130], [60, A.h - 40], [A.w - 70, A.h - 40]]) IS.tree(ctx, x, y, 0.9, "pine", now);
      if (g === "cliff") { ctx.fillStyle = "#3a5a7a"; ctx.fillRect(0, 0, A.w, 26); ctx.fillStyle = "#8a7a6a"; for (let x = 0; x < A.w; x += 40) ctx.fillRect(x, 20, 30, 14 + (x % 3) * 4); }
    };
  }

  // ===== 地圖＋玩法的產生器 =====
  function make(id, cfg) {
    const W = cfg.w || 2400, H = cfg.h || 1800;
    // 裝飾（樹、石頭、冰）：固定種子，避開路、Boss 的巢、魔物
    let sd = cfg.seed || 777; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const path = { x: W / 2 - 60, y: 380, w: 120, h: H - 420 }, nest = cfg.boss || cfg.gate;
    const deco = [];
    for (let i = 0; i < 260 && deco.length < (cfg.decorN ?? 70); i++) {
      const x = 80 + rnd() * (W - 160), y = 200 + rnd() * (H - 260);
      if (Math.abs(x - W / 2) < 160 || dist(x, y, nest.x, nest.y) < 320 || dist(x, y, cfg.arrive.x, cfg.arrive.y) < 200 || (cfg.minions || []).some((m) => dist(x, y, m.x, m.y) < 150) || (cfg.npcs || []).some((n) => dist(x, y, n.x, n.y) < 140) || deco.some((d) => dist(d.x, d.y, x, y) < 110)) continue;
      deco.push({ x, y, s: 0.8 + rnd() * 0.5, k: rnd() });
    }
    R.MAPS = R.MAPS || {};
    const MAP = (R.MAPS[id] = {
      indoor: true, battleRoom: "isField",
      bgm: cfg.bgm || "sounds/bgm-chinon.mp3",
      w: W, h: H, deco, path,
      walk: [{ x: 40, y: 140, w: W - 80, h: H - 180 }],
      solids: [...deco.map((d) => ({ x: d.x - 18 * d.s, y: d.y - 14 * d.s, w: 36 * d.s, h: 24 * d.s })), ...(cfg.solids || [])],
      arrive: cfg.arrive, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
      randomSpots: cfg.randomSpots || [{ x: cfg.arrive.x, y: cfg.arrive.y + 20, label: "入口" }],
      enemyWander: 120, enemySpeed: 52,
      enemies: (cfg.minions || []).map((m, i) => ({ id: "m" + i, kind: m.kind, x: m.x, y: m.y })),
      normalizeProgress: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? 1 : cfg.rounds ? Math.min(0.95, (q.round || 0) / cfg.rounds.length) : 0; },
      normalized: (trip) => !!trip?.qdata?.[id]?.won,
      normalizeText: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? cfg.doneText : cfg.rounds ? `${cfg.goalText}（${q.round || 0} / ${cfg.rounds.length}）` : cfg.goalText; },
      npcs: (cfg.npcs || []).map((n) => ({ ...n })),
    });
    R.WorldHooks = R.WorldHooks || {};
    R.WorldHooks[id] = function (api) {
      const { me, run, trip, toast, save, esc } = api;
      const ctx = api.ctx(), q = (trip.qdata[id] = trip.qdata[id] || { won: false, round: 0, lastAt: 0 });
      // 剛打完一場 → 記下結果
      const LB = run.lastBattle, want = cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant;
      if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0) && (LB.variant === want)) {
        q.lastAt = LB.at;
        if (LB.result === "win") {
          if (cfg.rounds) { q.round = (q.round || 0) + 1; if (q.round >= cfg.rounds.length) q.won = true; }
          else q.won = true;
          save();
          const msg = q.won ? cfg.winText : cfg.roundText?.[q.round - 1];
          if (msg) setTimeout(() => api.dlg(cfg.name, cfg.speaker || { name: cfg.name, face: "!", color: "#8a6a3a" }, esc(msg), "", "", true), 700);
        }
      }
      let warned = false;
      const fight = (variant) => { api.closePanel(); setTimeout(() => api.ambushBattle(variant), 150); };
      function challenge() {
        if (q.won) { toast(cfg.doneText); return; }
        if (cfg.rounds) {
          const k = q.round || 0, g = D.groups[cfg.rounds[k]];
          api.dlg(cfg.gateName || "競技場", cfg.speaker, esc(cfg.roundIntro?.[k] || g?.name || "下一場"), `<button type="button" class="primary" data-act="lairFight">上場</button><button type="button" class="ghost" data-close>還沒準備好</button>`, "", true);
          return;
        }
        api.dlg(cfg.boss.name, { name: cfg.boss.name, face: cfg.boss.face || "!", color: cfg.boss.color || "#8a2a2a" }, esc(cfg.boss.warn), `<button type="button" class="primary" data-act="lairFight">開戰</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
      }
      function drawFloor(now, x0, y0) {
        groundOf(cfg.ground, ctx, x0 - 100, y0 - 100, 1480, 920, now);
        // 路
        ctx.fillStyle = cfg.ground === "frost" ? "rgba(150,180,200,.25)" : cfg.ground === "arena" ? "rgba(140,110,70,.25)" : "rgba(160,130,90,.35)"; ctx.fillRect(MAP.path.x, MAP.path.y, MAP.path.w, MAP.path.h);
        // 北邊：Boss 的巢／競技場的大門
        cfg.drawNest?.(ctx, now, MAP, q, api);
        for (const d of MAP.deco) {
          if (cfg.ground === "frost") { if (d.k < 0.7) IS.tree(ctx, d.x, d.y, d.s, "pine", now); else { ctx.fillStyle = "rgba(170,220,245,.85)"; ctx.beginPath(); ctx.moveTo(d.x, d.y - 40 * d.s); ctx.lineTo(d.x - 18 * d.s, d.y + 10); ctx.lineTo(d.x + 18 * d.s, d.y + 10); ctx.closePath(); ctx.fill(); } }      // 松樹、冰柱
          else if (cfg.ground === "arena") IS.rock(ctx, d.x, d.y, d.s * 0.8, "#b8a888");
          else if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "round", now); else IS.rock(ctx, d.x, d.y, d.s);
        }
      }
      function draw(now) {
        if (cfg.boss && !q.won) {      // 睡在巢裡的 Boss（照戰鬥的畫法，放大）
          const k = cfg.boss.kind, r = R.CONFIG.enemies[k]?.r || 44;
          R.EnemyArt[k]?.(ctx, { r: r * 1.2, alive: true, state: {}, def: R.CONFIG.enemies[k] || {} }, { x: cfg.boss.x, y: cfg.boss.y }, now);
          api.text(cfg.boss.name, cfg.boss.x, cfg.boss.y - r * 2.4, "#fff8e8", 16, 900);
          if (dist(me.x, me.y, cfg.boss.x, cfg.boss.y) < 260) api.text("點牠挑戰 ▲", cfg.boss.x, cfg.boss.y + r * 1.9, "#f4d890", 13, 900);
        }
      }
      function drawEnemy(e, now, red) {
        const lead = D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
        R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
        return true;
      }
      function mini(dot) { if (nest) dot(nest.x, nest.y, 6, q.won ? "#8a8a8a" : "#e8402a"); }
      return {
        drawFloor, draw, drawEnemy, mini,
        update() { if (cfg.boss && !q.won && dist(me.x, me.y, cfg.boss.x, cfg.boss.y) < 90 && !api.isBusy() && !warned) { warned = true; challenge(); } },
        click(p) {
          if (nest && dist(p.x, p.y, nest.x, nest.y) < 110) { api.goTo({ x: nest.x, y: nest.y + 120 }, { type: "hook", reach: 80, fn: challenge }); return true; }
          return false;
        },
        talk(n) { if (cfg.talk?.(api, n, q)) return true; return false; },
        act(a) { if (a === "lairFight") { fight(cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant); return true; } return false; },
      };
    };
    return MAP;
  }
  IS.Lair = { make, groundOf };

  // ===== 這次的三個時空 =====
  const T = (k) => L[k] || {};
  // #GR04040 獅鷲的斷崖（A）
  make("GR04040", {
    name: T("GR04040").name, ground: "cliff", seed: 4040, arrive: { x: 1200, y: 1660 },
    minions: [{ kind: "cliffHarpies", x: 700, y: 1100 }, { kind: "cliffHarpies", x: 1700, y: 900 }, { kind: "harpies", x: 900, y: 600 }],
    boss: { variant: "griffin", kind: "isGriffin", x: 1200, y: 330, name: "斷崖的獅鷲", face: "獅", color: "#c8902a", warn: T("GR04040").warn },
    goalText: T("GR04040").goal, doneText: T("GR04040").done, winText: T("GR04040").win,
    drawNest(c, now, M) { c.fillStyle = "#3a5a7a"; c.fillRect(0, 0, M.w, 150); c.fillStyle = "#8a7a6a"; for (let x = 0; x < M.w; x += 50) c.fillRect(x, 140, 44, 20 + (x % 3) * 6); c.fillStyle = "#a89070"; c.beginPath(); c.ellipse(1200, 380, 220, 90, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#6a5030"; c.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.moveTo(1200 + Math.cos(a) * 160, 380 + Math.sin(a) * 60); c.lineTo(1200 + Math.cos(a + 0.4) * 220, 380 + Math.sin(a + 0.4) * 90); c.stroke(); } },
  });
  // #FW06060 冰霜巨狼的雪原（S）
  make("FW06060", {
    name: T("FW06060").name, ground: "frost", seed: 6060, arrive: { x: 1200, y: 1660 },
    minions: [{ kind: "iceWolves", x: 600, y: 1200 }, { kind: "iceWolves3", x: 1800, y: 1100 }, { kind: "iceWolves", x: 700, y: 650 }, { kind: "iceWolves3", x: 1750, y: 600 }],
    boss: { variant: "frostWolf", kind: "isFrostWolf", x: 1200, y: 340, name: "冰霜巨狼", face: "狼", color: "#5aa8d8", warn: T("FW06060").warn },
    goalText: T("FW06060").goal, doneText: T("FW06060").done, winText: T("FW06060").win,
    drawNest(c, now) { c.fillStyle = "rgba(160,210,240,.6)"; c.beginPath(); c.ellipse(1200, 380, 260, 110, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.beginPath(); c.moveTo(1200 + Math.cos(a) * 230, 380 + Math.sin(a) * 90 - 60); c.lineTo(1200 + Math.cos(a) * 230 - 16, 380 + Math.sin(a) * 90 + 10); c.lineTo(1200 + Math.cos(a) * 230 + 16, 380 + Math.sin(a) * 90 + 10); c.closePath(); c.fill(); } },
  });
  // #HK00777 聖騎士的試煉場（A）：三場連戰（見習聖騎士 → 聖騎士 → 聖騎士團長）
  make("HK00777", {
    name: T("HK00777").name, ground: "arena", seed: 777, arrive: { x: 1200, y: 1660 }, decorN: 30,
    gate: { x: 1200, y: 420 }, gateName: "試煉場的大門",
    speaker: { name: "試煉場的傳令官", face: "令", color: "#c8a030" },
    rounds: ["hkRound1", "hkRound2", "hkRound3"], roundIntro: T("HK00777").rounds, roundText: T("HK00777").after,
    goalText: T("HK00777").goal, doneText: T("HK00777").done, winText: T("HK00777").win,
    npcs: [{ id: "herald", name: "試煉場的傳令官", x: 1000, y: 760, color: "#c8a030", face: "令", job: "knight", lines: T("HK00777").herald || [] }],
    drawNest(c, now, M, q) {
      c.fillStyle = "#b8a888"; c.fillRect(0, 0, M.w, 160); for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? "#a89878" : "#c8b898"; c.fillRect(0, 20 + k * 34, M.w, 30); }      // 看台
      for (let x = 100; x < M.w; x += 300) IS.banner(c, x, 110, "#f2d048", "✚", now);
      c.fillStyle = "#6a5a4a"; c.fillRect(1080, 300, 240, 150); c.fillStyle = q.won ? "#3a3a3a" : "#2a1a0a"; c.beginPath(); c.moveTo(1110, 450); c.lineTo(1110, 340); c.arc(1200, 340, 90, Math.PI, 0); c.lineTo(1290, 450); c.closePath(); c.fill();
      api0text(c, `第 ${Math.min(3, (q.round || 0) + 1)} 場`, 1200, 290);
    },
  });
  function api0text(c, s, x, y) { c.font = "900 18px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff8e8"; c.fillText(s, x, y); }
})();
