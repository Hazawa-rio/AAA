/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/entropy.js": "20261226191909" });
// #ET11789 熵的妥善處理方法（C 級；使用者 12/26）：敵人、戰鬥房間、敵人的樣子（用程式畫，照使用者的三張圖）
//   廢料：五顏六色的雜訊一團（中間最密），兩隻紅色橢圓眼睛、一張紅色的小嘴；行為和史萊姆一樣
//   堆積廢料：淡紫色的雜訊一團，頭上兩根彎彎的觸角（末端圓球）、底下兩隻腳；紅色圓眼睛；行為也是史萊姆（比較硬）
//   錯化熵（Boss）：紅色的邊、裡面黑的一團，兩個白色的大橢圓眼睛、一個白色的小圓嘴；會順移、會分身（js/data/entropy.js 的 bossKit）
//   數值、文字在 js/data/entropy.js
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("entropy");
  if (!D) return;

  // ===== 雜訊的貼圖（先畫好，畫的時候縮放）=====
  function seeded(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const TEX = {};
  function noiseBlob(key, palette, base, seed, density = 1) {
    if (TEX[key]) return TEX[key];
    const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d"), rnd = seeded(seed);
    if (base) { const gr = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S * 0.44); gr.addColorStop(0, base); gr.addColorStop(0.85, base); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S * 0.46, 0, Math.PI * 2); g.fill(); }
    const n = 2600 * density;
    for (let i = 0; i < n; i++) {
      // 越靠中間越密：半徑用平方根的分布再往內縮
      const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), 0.75) * S * 0.5;
      const x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r;
      if (r > S * 0.4 && rnd() < 0.55) continue;
      g.fillStyle = palette[Math.floor(rnd() * palette.length)];
      const sz = rnd() < 0.2 ? 3 : 2; g.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
    return (TEX[key] = cv);
  }
  const PAL_WASTE = ["#000", "#000", "#f08a2a", "#f08a2a", "#ffd800", "#d8e800", "#f070b0", "#30b8f0", "#801020", "#c040c0", "#a8e020"];
  const PAL_PILE = ["#c4bce4", "#c4bce4", "#c4bce4", "#000", "#1a9a3a", "#7a2a7a", "#fff"];
  const PAL_DIRT = PAL_WASTE;

  // 小小的抖動（像史萊姆在呼吸）
  const squash = (now, k = 1, ph = 0) => 1 + Math.sin(now / 260 + ph) * 0.05 * k;

  function eyesWaste(ctx, x, y, r, now) {
    const blink = Math.floor(now / 2400 + x) % 7 === 0 && (now % 2400) < 140;
    ctx.fillStyle = "#ee2028";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.5, y - r * 0.05, r * 0.15, blink ? r * 0.03 : r * 0.33, s * 0.12, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x - r * 0.02, y + r * 0.62, r * 0.16, r * 0.08, 0.1, 0, Math.PI * 2); ctx.fill();
  }

  const EA = (R.EnemyArt = R.EnemyArt || {});
  const alive = (ctx, u) => { ctx.globalAlpha = u.alive === false ? 0.3 : 1; };
  const shadow = (ctx, x, y, w) => { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.28, 0, 0, Math.PI * 2); ctx.fill(); };

  // 廢料
  EA.etWaste = function (ctx, u, p, now) {
    const r = u.r || 30, k = squash(now, 1.4, (u.x || 0) * 0.01), x = p.x, y = p.y - r * 0.1;
    alive(ctx, u); shadow(ctx, x, p.y + r * 0.85, r * 0.95);
    const T = noiseBlob("waste", PAL_WASTE, null, 7, 1.3), w = r * 3.1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / k, k);
    // 邊緣一粒一粒地跳動：疊兩張，偏一點點
    ctx.drawImage(T, -w / 2, -w / 2, w, w);
    ctx.globalAlpha *= 0.5; ctx.drawImage(T, -w / 2 + Math.sin(now / 90) * 2, -w / 2 + Math.cos(now / 110) * 2, w, w);
    ctx.restore(); alive(ctx, u);
    eyesWaste(ctx, x, y, r, now);
    ctx.globalAlpha = 1;
  };
  EA.etWaste.top = 16;

  // 堆積廢料：觸角、雙腳
  EA.etPile = function (ctx, u, p, now) {
    const r = u.r || 36, k = squash(now, 1, (u.x || 0) * 0.01), x = p.x, y = p.y - r * 0.55, step = Math.sin(now / 220 + (u.x || 0));
    alive(ctx, u); shadow(ctx, x, p.y + r * 0.95, r * 0.9);
    const col = "#c4bce4"; ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round";
    // 腳
    ctx.lineWidth = r * 0.32;
    for (const s of [-1, 1]) {
      const fx = x + s * r * 0.55 + (s > 0 ? step : -step) * r * 0.12, fy = p.y + r * 0.82 - Math.max(0, s * step) * r * 0.12;
      ctx.beginPath(); ctx.moveTo(x + s * r * 0.3, y + r * 0.4); ctx.quadraticCurveTo(x + s * r * 0.35, y + r * 1.1, fx, fy); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(fx + s * r * 0.1, fy, r * 0.26, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    }
    // 觸角（彎回來，末端圓球）
    ctx.lineWidth = r * 0.26;
    for (const s of [-1, 1]) {
      const sw = Math.sin(now / 400 + s) * r * 0.08;
      const tx = x + s * r * 1.35 + sw, ty = y - r * 1.25;
      ctx.beginPath(); ctx.moveTo(x + s * r * 0.3, y - r * 0.5);
      ctx.bezierCurveTo(x + s * r * 0.35, y - r * 1.6, x + s * r * 1.5 + sw, y - r * 1.9, tx, ty); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tx - s * r * 0.08, ty + r * 0.08, r * 0.24, 0, Math.PI * 2); ctx.fill();
    }
    const T = noiseBlob("pile", PAL_PILE, "rgba(196,188,228,.85)", 19, 1.1), w = r * 2.4;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / k, k); ctx.drawImage(T, -w / 2, -w / 2, w, w); ctx.restore(); alive(ctx, u);
    // 紅色圓眼睛、小嘴
    ctx.fillStyle = "#ee2028";
    ctx.beginPath(); ctx.arc(x - r * 0.4, y - r * 0.12, r * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.24, r * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.05, y + r * 0.42, r * 0.17, r * 0.08, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.lineCap = "butt";
  };
  EA.etPile.top = 64;

  // 錯化熵：紅邊、黑裡、白色的大眼睛和小嘴；偶爾錯位一下（往旁邊跳一格、拉長）
  function drawEntropy(ctx, u, p, now, echo) {
    const r = u.r || 42, seed = (u.x || 0) * 0.013 + (echo ? 3 : 0);
    let x = p.x, y = p.y - r * 0.2;
    const glitch = Math.sin(now / 170 + seed * 9) > 0.93;
    if (glitch) x += (Math.random() - 0.5) * r * 0.5;
    alive(ctx, u); if (echo) ctx.globalAlpha *= 0.82 + Math.sin(now / 120 + seed) * 0.12;
    shadow(ctx, p.x, p.y + r * 0.85, r);
    const sx = glitch ? 1.25 : 1, sy = glitch ? 0.85 : 1;
    // 不規則的圓（邊緣慢慢起伏）
    const blob = (rr) => { ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, w = rr * (1 + Math.sin(a * 3 + now / 500 + seed) * 0.05 + Math.sin(a * 5 - now / 700) * 0.03); const px = x + Math.cos(a) * w * 1.08 * sx, py = y + Math.sin(a) * w * 0.92 * sy; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
    ctx.fillStyle = "#ff2030"; blob(r); ctx.fill();
    ctx.fillStyle = "#1a0204"; blob(r * 0.8); ctx.fill();
    // 眼睛、嘴
    ctx.fillStyle = "#fff";
    const look = Math.sin(now / 900 + seed) * r * 0.05;
    ctx.beginPath(); ctx.ellipse(x - r * 0.52 * sx + look, y - r * 0.12, r * 0.24, r * 0.27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.55 * sx + look, y - r * 0.12, r * 0.24, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - r * 0.08 + look, y + r * 0.46, r * 0.09, 0, Math.PI * 2); ctx.fill();
    // 錯位時的殘影條
    if (glitch) { ctx.globalAlpha = 0.5; ctx.fillStyle = "#ff2030"; ctx.fillRect(x - r * 1.4, y - r * 0.1, r * 2.8, r * 0.12); ctx.fillStyle = "#fff"; ctx.fillRect(x - r * 0.9, y + r * 0.2, r * 1.6, r * 0.05); }
    ctx.globalAlpha = 1;
  }
  EA.etBoss = (ctx, u, p, now) => drawEntropy(ctx, u, p, now, false);
  EA.etBoss.top = 30;
  EA.etEcho = (ctx, u, p, now) => drawEntropy(ctx, u, p, now, true);
  EA.etEcho.top = 30;

  // 地上的熵（地圖、戰鬥場地共用）：一格一格畫
  const GLY = D.glyphs, ERR = D.errs;
  function drawDirt(ctx, type, x, y, s, amt, i, now) {
    if (amt <= 0) return;
    const a = Math.min(1, 0.25 + amt / 100 * 0.85), h = (i * 2654435761) >>> 0;
    ctx.globalAlpha = a;
    if (type === "glyph") {
      ctx.fillStyle = ["#2a2a3a", "#4a2a6a", "#1a4a5a", "#5a3a1a"][h % 4];
      ctx.font = `900 ${Math.round(s * 0.42)}px 'Noto Sans TC',monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const n = amt > 60 ? 3 : amt > 25 ? 2 : 1;
      for (let k = 0; k < n; k++) { const hh = (h >>> (k * 5)) & 1023; ctx.fillText(GLY[(hh + Math.floor(now / 900) * (k === 0 && hh % 9 === 0 ? 1 : 0)) % GLY.length], x + s * (0.25 + ((hh >> 3) % 50) / 100), y + s * (0.3 + ((hh >> 6) % 40) / 100)); }
    } else if (type === "noise") {
      const T = noiseBlob("dirt", PAL_DIRT, null, 31 + (h % 5), 0.9), q = (h % 4) * 0.5;
      ctx.drawImage(T, x - s * 0.25 - q, y - s * 0.25, s * 1.5, s * 1.5);
    } else if (type === "goo") {
      ctx.fillStyle = h % 2 ? "rgba(168,20,60,.85)" : "rgba(120,30,140,.8)";
      ctx.beginPath(); ctx.ellipse(x + s / 2, y + s / 2, s * 0.52, s * 0.44, h % 3, 0, Math.PI * 2); ctx.fill();
      if (amt > 40) { ctx.fillStyle = "rgba(255,220,230,.85)"; ctx.font = `900 ${Math.round(s * 0.26)}px monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ERR[h % ERR.length], x + s / 2, y + s / 2); }
    } else if (type === "crust") {
      ctx.fillStyle = "#16161c"; const m = s * 0.08; ctx.fillRect(x + m, y + m, s - m * 2, s - m * 2);
      ctx.fillStyle = "#3a3a46"; for (let k = 0; k < 3; k++) { const hh = (h >>> (k * 4)) & 255; ctx.fillRect(x + m + (hh % 4) * s * 0.2, y + m + ((hh >> 2) % 4) * s * 0.2, s * 0.18, s * 0.18); }
      ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1; ctx.strokeRect(x + m, y + m, s - m * 2, s - m * 2);
    } else if (type === "soft") {
      ctx.fillStyle = "rgba(120,110,90,.55)"; ctx.beginPath(); ctx.ellipse(x + s / 2, y + s / 2, s * 0.5, s * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a4436"; ctx.font = `900 ${Math.round(s * 0.36)}px monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("▒", x + s / 2, y + s / 2);
    }
    ctx.globalAlpha = 1;
  }

  R.Entropy = { D, noiseBlob, drawDirt, drawEntropy, seeded };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies, F = D.enemies;
    const slime = E.slime || {};
    const KA = R.EnemyKit?.ASSIGN || {};      // enemy-kit.js 比這裡早載入：ASSIGN 要自己套
    E.etWaste = Object.assign({}, slime, F.etWaste, { ai: "slime" }, KA.etWaste || {});
    E.etPile = Object.assign({}, slime, F.etPile, { ai: "slime", block: true,
      slam: Object.assign({}, slime.slam || {}, { radius: Math.round((slime.slam?.radius || 110) * 1.15) }) }, KA.etPile || {});
    E.etBoss = Object.assign({ ai: "bossKit", moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, F.etBoss, { kit: D.bossKit, meltOnDeath: ["etEcho"] });
    E.etEcho = Object.assign({ ai: "bossKit", moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, F.etEcho, { kit: D.echoKit });
    const variants = {};
    for (const [k, G] of Object.entries(D.groups)) {
      const kinds = G.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G.name, desc: `#ET11789：${G.name}`, xp: G.xp, gold: G.boss ? [40, 60] : [12, 22], playerStart: { x: 640, y: 600 }, wave: G.list.map(([kind, x, y]) => ({ kind, x, y })),
        help: kinds.map((e) => `<b>${E[e].name}</b>：${e === "etBoss" ? D.bossKit.help : "和史萊姆一樣：撞擊（正前方的紅框）、壓制（遠處的大圓，下次輪到牠才落下）"}`).join("<br>") };
      if (G.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; }
    }
    R.CONFIG.rooms.etField = {
      name: "#ET11789 熵處理場", desc: "地上滿是亂碼的處理場", hidden: true,
      bgm: "sounds/bgm-battle.mp3", variants,      // 使用者 12/26：戰鬥用一般戰鬥音樂，不用地圖音樂
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena, s = 64;
        ctx.fillStyle = "#b8b8b0"; ctx.fillRect(0, 0, A.w, A.h);
        ctx.strokeStyle = "rgba(0,0,0,.08)"; ctx.lineWidth = 2;
        for (let x = 0; x < A.w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, A.h); ctx.stroke(); }
        for (let y = 0; y < A.h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(A.w, y); ctx.stroke(); }
        // 四周還沒清的熵
        const types = ["glyph", "noise", "goo", "crust"];
        for (let j = 0; j * s < A.h; j++) for (let i = 0; i * s < A.w; i++) {
          const h = ((i * 73856093) ^ (j * 19349663)) >>> 0, edge = Math.min(i, j, Math.floor(A.w / s) - i, Math.floor(A.h / s) - j);
          if (edge > 0 && h % 9) continue;
          drawDirt(ctx, types[h % 4], i * s, j * s, s, 40 + (h % 50), h, now);
        }
      },
    };
  }
  // 錯化熵的「分身」招式：分裂出一模一樣的分身，再和其中一隻換位置
  const addMove = () => {
    const M = R.AI?.bossKit?.MOVES; if (!M || M.etSplit) return;
    M.etSplit = async function (b, u, Mv) {
      b.enemySpend(u, Mv.ap);
      const w = Mv.words?.length ? Mv.words[Math.floor(Math.random() * Mv.words.length)] : null;
      b.say(`${u.name}：「${w || "……"}」——分裂了！`);
      const A = b.cfg.arena, have = b.mainEnemies().filter((e) => e.kind === Mv.kind && e.alive).length;
      for (let i = have; i < (Mv.max || 2); i++) {
        let pt = null;
        for (let k = 0; k < 20; k++) { const q = { x: 120 + Math.random() * (A.w - 240), y: 120 + Math.random() * (A.h - 260) }; if (Math.hypot(q.x - b.player.x, q.y - b.player.y) > 220 && !b.blocked(u, q.x, q.y)) { pt = q; break; } }
        if (!pt) continue;
        b.emit({ type: "leap", unit: u, from: { x: u.x, y: u.y }, to: pt, duration: 0.15 });
        const e = b.summonEnemy(Mv.kind, pt.x, pt.y); e.hp = e.maxHp;
        await b.wait(0.15);
      }
      // 和其中一隻分身換位置
      const echoes = b.mainEnemies().filter((e) => e.kind === Mv.kind && e.alive);
      if (echoes.length && Math.random() < 0.75) {
        const e = echoes[Math.floor(Math.random() * echoes.length)], p = { x: u.x, y: u.y };
        u.x = e.x; u.y = e.y; e.x = p.x; e.y = p.y;
        b.emit({ type: "move", unit: u }); b.emit({ type: "move", unit: e });
        b.say("……牠和分身換了位置。哪一個才是真的？");
      }
    };
  };
  addMove();
  if (!R.AI?.bossKit) window.addEventListener("DOMContentLoaded", addMove);
})();
