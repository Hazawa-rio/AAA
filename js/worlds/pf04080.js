/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/pf04080.js": "20261231112449" });
// #PF04080 紙的城鎮（S；使用者 12/30）：探索這一邊的玩法——摺紙
//   q.at[slot]＝那個位置現在是哪一塊、q.up[panel]＝那一塊現在哪一面朝上（front／back）
//   摺 V1／V2：左右相鄰的兩排對調＋翻面；摺 H：上下兩列對調＋翻面。站在那幾塊上的人、魔物跟著一起被摺過去
//   每一塊都回到原位、正面朝上＝摺回去了 → 摺痕中間出現兩面的 Boss → 打倒 → 攤平＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "PF04080";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const D = () => R.Data?.get?.("paper") || {};
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  MAP.normalized = (trip) => !!trip?.qdata?.[ID]?.won;
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.[ID] || {}; return q.won ? 1 : q.bossDead ? 0.8 : q.solved ? 0.6 : 0.1; };
  MAP.normalizeText = (trip) => { const q = trip?.qdata?.[ID] || {}, T = D().text || {}; return q.won ? T.goalWon || "" : T.goal || ""; };

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, PP = R.Paper, { PC, PR, N, CELL, P, M } = PP;
    const q = (trip.qdata[ID] = trip.qdata[ID] || {});
    // 一開始：從攤平的紙照 scramble 的順序摺
    if (!q.at) {
      q.at = PP.panels.map((p) => p.id); q.up = PP.panels.map(() => "front");
      for (const l of DD.scramble || ["V1", "H", "V2"]) applyFold(l, false);
    }
    const slotXY = (s) => ({ x: M + (s % PC) * P, y: M + Math.floor(s / PC) * P });
    const slotAt = (x, y) => { const c = Math.floor((x - M) / P), r = Math.floor((y - M) / P); return c < 0 || r < 0 || c >= PC || r >= PR ? -1 : r * PC + c; };
    const slotOf = (panel) => q.at.indexOf(panel);
    const wrong = () => q.at.filter((p, s) => p !== s || q.up[p] !== "front").length;
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#3a3a4a" });

    // 摺：哪幾組位置對調（V1＝第 0、1 排；V2＝第 1、2 排；H＝上下）
    function pairs(line) {
      if (line === "H") return Array.from({ length: PC }, (_, c) => [c, PC + c]);
      const c0 = line === "V1" ? 0 : 1;
      return Array.from({ length: PR }, (_, r) => [r * PC + c0, r * PC + c0 + 1]);
    }
    function applyFold(line, live) {
      const moved = [];
      for (const [a, b] of pairs(line)) {
        const pa = q.at[a], pb = q.at[b];
        q.at[a] = pb; q.at[b] = pa;
        q.up[pa] = q.up[pa] === "front" ? "back" : "front"; q.up[pb] = q.up[pb] === "front" ? "back" : "front";
        moved.push([a, b], [b, a]);
      }
      if (!live) return;
      // 站在上面的人跟著被摺過去（位置不變，換到另一個位置、另一面）
      const from = slotAt(me.x, me.y), mv = moved.find(([s]) => s === from);
      if (mv) { const o0 = slotXY(mv[0]), o1 = slotXY(mv[1]); me.x += o1.x - o0.x; me.y += o1.y - o0.y; me.target = null; me.then = null; }
      for (const e of api.enemies || []) { const s = slotAt(e.x, e.y), m0 = moved.find(([x]) => x === s); if (m0) { e._lv = -1; } }
      lv++;
    }
    let lv = 1;

    // ===== 每一塊的格子 =====
    const faceAt = (x, y) => { const s = slotAt(x, y); if (s < 0) return null; const p = PP.panels[q.at[s]]; return { s, p, side: q.up[p.id], g: q.up[p.id] === "front" ? p.front : p.back }; };
    function cellCh(x, y) {
      const f = faceAt(x, y); if (!f) return "table";
      const o = slotXY(f.s), c = Math.floor((x - o.x) / CELL), r = Math.floor((y - o.y) / CELL);
      return f.g[Math.max(0, Math.min(N - 1, r))][Math.max(0, Math.min(N - 1, c))];
    }
    function blocked(x, y, h) {
      if (anim) return true;      // 紙正在翻：先別動
      // 紙外面的桌面：四周一圈都能走；紙上：'#'、'X' 擋路；紙邊的開口才走得上去
      for (const [dx, dy] of [[-h, -h], [h, -h], [-h, h], [h, h], [0, 0]]) { const ch = cellCh(x + dx, y + dy); if (ch === "#" || ch === "X") return true; }
      if (!q.solved || q.bossDead) return false;
      const C = MAP.center; return dist(x, y, C.x, C.y) < 120;      // 摺痕中間站著 Boss
    }
    // 住在紙上的人、魔物：照現在的狀態擺（那一面朝上才在；不然先收起來）
    function place() {
      for (const n of MAP.npcs) {
        const d = MAP.paperNpcs.find((x) => x.id === n.id); if (!d) continue;
        const s = slotOf(d.panel), o = slotXY(s), vis = q.up[d.panel] === d.side && !(d.side === "back" && q.won);
        n.x = vis ? o.x + d.lx : -9999; n.y = vis ? o.y + d.ly : -9999;
      }
      for (const e of api.enemies || []) {
        if (e._lv === lv) continue;
        const d = MAP.foes.find((x) => x.id === e.id); if (!d) continue;
        e._lv = lv;
        const s = slotOf(d.panel), o = slotXY(s), vis = q.up[d.panel] === d.side;
        const x = vis ? o.x + d.lx : -9999, y = vis ? o.y + d.ly : -9999;
        e.x = e.hx = e.tx = x; e.y = e.hy = e.ty = y; e.chasing = false;
      }
    }
    place();

    // ===== 畫面下方：現在的紙 vs 原稿（使用者 12/30：玩家很難理解什麼是「原位」→ 直接畫出來）=====
    //   每一格＝紙上的一塊：字＝哪一塊（ㄅㄆㄇㄈㄉㄊ）、白＝正面、灰＝背面；綠框＝放對了（位置對、正面朝上），紅框＝還不對
    const LET = "ㄅㄆㄇㄈㄉㄊ";
    let hudEl = document.getElementById("pfHud");
    if (!hudEl) { hudEl = document.createElement("div"); hudEl.id = "pfHud"; hudEl.className = "ls-hud pf-hud"; document.body.appendChild(hudEl); }
    function hud() {
      if (api.isBusy() || q.won) { hudEl.style.display = "none"; return; }
      hudEl.style.display = "";
      const cell = (s, cur) => { const p = cur ? q.at[s] : s, up = cur ? q.up[p] : "front", ok = !cur || (p === s && up === "front"); return `<i class="${up === "front" ? "f" : "b"} ${cur ? (ok ? "ok" : "no") : ""}">${LET[p]}</i>`; };
      const grid = (cur) => `<span class="pf-grid">${Array.from({ length: PC * PR }, (_, s) => cell(s, cur)).join("")}</span>`;
      hudEl.innerHTML = `<div class="ls-row"><span><small>現在的紙</small>${grid(true)}</span><span class="pf-arrow">→</span><span><small>原稿（攤平時）</small>${grid(false)}</span><span class="ls-doc">${q.solved ? (q.bossDead ? "去摺線的端點攤平" : "摺回去了！摺痕中間站著 Boss") : `把每一塊摺回原稿的位置、正面（白色）朝上<br><small>還差 ${wrong()} 塊・路和河會接起來</small>`}</span></div>`;
    }
    hud();
    setInterval(hud, 400);

    // ===== 戰鬥回來 =====
    const LB = run.lastBattle;
    if (LB && LB.room === "ppField" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.variant === "ppDuo" && LB.result === "win" && !q.bossDead) {
        q.bossDead = true;
        const got = [];
        for (const id of DD.loot || []) if (R.Items?.LIST?.[id]) { const g = R.Items.give(api.CH.id, id); got.push(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST[id].name}`) : g.text); }
        setTimeout(() => { api.dlg("紙的城鎮", who("摺痕", "摺"), esc(T.bossWon || "") + (got.length ? "<br><br>" + got.join("<br>") : ""), "", "", true); api.afterClose(() => setTimeout(askFlat, 300)); }, 700);
      }
    }
    save();
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("紙的城鎮", who("紙", "紙"), esc(T.intro || ""), "", "", true), 900); }

    // ===== 摺線、攤平 =====
    function tab(t) {
      if (q.won) return api.toast(T.goalWon || "");
      const what = t.line === "H" ? "列（上下）" : "排（左右）";
      api.dlg(`摺線 ${t.line}`, who("摺線", "摺", "#6a6a8a"), esc((T.tabHint || "").replace("{what}", what)), `<button type="button" class="primary" data-act="pfFold" data-line="${t.line}">摺</button>${q.solved && q.bossDead ? `<button type="button" class="primary" data-act="pfFlat">攤平</button>` : ""}<button type="button" class="ghost" data-close>不要</button>`, `還沒放回原稿位置：${wrong()} 塊`, true);
    }
    let anim = null;
    // 摺：先播動畫，紙立起來的那一刻（一半）才真的摺過去（人、魔物也是那時候被帶過去）
    function fold(line) {
      if (q.won || anim) return;
      anim = { line, t0: performance.now(), done: false };
      me.target = null; me.then = null;
      api.sfx?.("sounds/guan-chime.mp3");
    }
    function doFold(line) {
      applyFold(line, true);
      api.resetPaths?.();
      q.solved = wrong() === 0;
      save(); place(); api.renderHud?.();
      api.toast((T.folded || "").replace("{line}", line) + `（還沒放回原稿位置：${wrong()} 塊）`);
      if (q.solved && !q.bossDead) setTimeout(() => api.dlg("紙的城鎮", who("摺痕", "摺"), esc(T.solved || ""), "", "", true), 900);
    }
    function askFlat() {
      if (q.won) return;
      if (!q.solved) return api.toast((T.notSolved || "").replace("{n}", wrong()));
      if (!q.bossDead) return api.toast(T.needBoss || "");
      api.dlg("攤平", who("紙", "紙"), esc(T.flatten || ""), `<button type="button" class="primary" data-act="pfFlat">攤平</button><button type="button" class="ghost" data-close>等一下</button>`, "", true);
    }
    function flatten() {
      if (!q.solved || !q.bossDead || q.won) return askFlat();
      q.won = true; save(); place(); api.renderHud?.();
      api.sfx?.("sounds/passion-bell.mp3");
      api.dlg("紙的城鎮", who("紙", "紙"), esc(T.flatOk || ""), "", "", true);
    }
    function challenge() {
      if (q.bossDead || !q.solved) return;
      api.dlg("紙的兩面", who("紙的兩面", "面", "#2a2a30"), esc(T.bossWarn || ""), `<button type="button" class="primary" data-act="pfFight">開戰</button><button type="button" class="ghost" data-close>先準備一下</button>`, "", true);
    }

    // ===== 畫 =====
    function drawFace(c, s, now, old) {
      const o = slotXY(s), p = PP.panels[old ? old.at[s] : q.at[s]], side = old ? old.up[p.id] : q.up[p.id], g = side === "front" ? p.front : p.back, fr = side === "front";
      // 紙
      c.fillStyle = fr ? p.tint : "#b8b4ac"; c.fillRect(o.x, o.y, P, P);
      if (!fr) { c.fillStyle = "rgba(60,60,70,.08)"; for (let i = 0; i < 40; i++) c.fillRect(o.x + ((i * 97 + p.id * 31) % P), o.y + ((i * 53 + p.id * 17) % P), 3, 3); }
      // 正面的河（攤平時連成一條）
      if (fr && p.river) {
        const mid = { n: [P / 2, 0], s: [P / 2, P], w: [0, P / 2], e: [P, P / 2] }, a = mid[p.river[0]], b = mid[p.river[1]];
        c.strokeStyle = "rgba(70,120,190,.45)"; c.lineWidth = 46; c.lineCap = "round";
        c.beginPath(); c.moveTo(o.x + a[0], o.y + a[1]); c.quadraticCurveTo(o.x + P / 2, o.y + P / 2, o.x + b[0], o.y + b[1]); c.stroke();
        c.strokeStyle = "rgba(40,80,150,.55)"; c.lineWidth = 2; for (const off of [-16, 16]) { c.beginPath(); c.moveTo(o.x + a[0] + (a[0] % P === 0 ? 0 : off), o.y + a[1] + (a[1] % P === 0 ? 0 : off)); c.quadraticCurveTo(o.x + P / 2 + off, o.y + P / 2 + off, o.x + b[0] + (b[0] % P === 0 ? 0 : off), o.y + b[1] + (b[1] % P === 0 ? 0 : off)); c.stroke(); }
        c.lineCap = "butt";
      }
      // 格子
      for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) {
        const ch = g[r][k], x = o.x + k * CELL, y = o.y + r * CELL;
        if (ch === "#") {      // 紙摺的房子（正面：白牆＋墨線；背面：灰色的影子房子）
          c.fillStyle = fr ? "#fbf8f0" : "#8a8680"; c.fillRect(x + 12, y + 30, CELL - 24, CELL - 40);
          c.fillStyle = fr ? ["#c8503a", "#3a6aa8", "#4a8a5a", "#c8a040"][(r + k + p.id) % 4] : "#5a5a60"; c.beginPath(); c.moveTo(x + 6, y + 32); c.lineTo(x + CELL / 2, y + 6); c.lineTo(x + CELL - 6, y + 32); c.closePath(); c.fill();
          c.strokeStyle = fr ? "#2a2a3a" : "#3a3a40"; c.lineWidth = 2; c.strokeRect(x + 12, y + 30, CELL - 24, CELL - 40);
          c.fillStyle = fr ? "#2a2a3a" : "#2a2a30"; c.fillRect(x + CELL / 2 - 8, y + 62, 16, 28);
        } else if (ch === "X") {      // 紙邊（鋸齒的剪口）
          c.fillStyle = fr ? "#d8d0c0" : "#8a867e"; c.fillRect(x, y, CELL, CELL);
          c.strokeStyle = "rgba(40,40,50,.35)"; c.lineWidth = 2; c.beginPath(); for (let t = 0; t <= 10; t++) c.lineTo(x + t * 10, y + CELL / 2 + (t % 2 ? -6 : 6)); c.stroke();
        } else {
          c.strokeStyle = fr ? "rgba(60,60,80,.08)" : "rgba(30,30,40,.12)"; c.lineWidth = 1; c.strokeRect(x, y, CELL, CELL);
        }
      }
      // 背面：透過紙看到的、正面的淡淡的影子（左右顛倒）
      if (!fr) { c.save(); c.globalAlpha = 0.08; c.fillStyle = "#000"; for (let r = 1; r < N - 1; r++) for (let k = 1; k < N - 1; k++) if (p.front[r][N - 1 - k] === "#") c.fillRect(o.x + k * CELL + 20, o.y + r * CELL + 20, CELL - 40, CELL - 40); c.restore(); }
      c.fillStyle = fr ? "rgba(40,40,60,.35)" : "rgba(255,255,255,.35)"; c.font = "900 18px 'Noto Sans TC', sans-serif"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(`${"ㄅㄆㄇㄈㄉㄊ"[p.id]}${fr ? "" : "（背面）"}`, o.x + 14, o.y + 12);
    }
    function drawFloor(now) {
      const c = ctx;
      c.fillStyle = "#6a4a32"; c.fillRect(0, 0, MAP.w, MAP.h);      // 木頭桌面
      c.strokeStyle = "rgba(40,24,12,.25)"; c.lineWidth = 2; for (let y = 20; y < MAP.h; y += 46) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(MAP.w / 3, y + 10, MAP.w * 2 / 3, y - 10, MAP.w, y + 4); c.stroke(); }
      c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(M + 10, M + 12, PC * P, PR * P);      // 紙的影子
      // 摺紙的動畫（使用者 12/30：有動畫比較看得懂摺了什麼）：被摺的那兩排／兩列像書頁一樣，先往摺線收過去（還是原本那一面），
      //   越過摺線之後在另一邊展開（變成另一面）；中間那一刻紙是立起來的（變暗＋影子）
      const DUR = 1100, ak = anim ? (now - anim.t0) / DUR : 1;
      if (anim && ak >= 0.5 && !anim.done) { anim.done = true; doFold(anim.line); }
      if (anim && ak >= 1) anim = null;
      const moving = anim ? new Set(pairs(anim.line).flat()) : new Set();
      for (let s = 0; s < PC * PR; s++) if (!moving.has(s)) drawFace(c, s, now);
      if (anim) {
        const vert = anim.line !== "H", crease = anim.line === "V1" ? M + P : anim.line === "V2" ? M + 2 * P : M + P;
        const e = ak < 0.5 ? 1 - ak * 2 : (ak - 0.5) * 2, sc = Math.max(0.02, Math.sin((e * Math.PI) / 2));      // 1 → 0 → 1
        // 底下：被摺起來之後露出來的桌面
        c.fillStyle = "rgba(40,26,14,.6)"; for (const s of moving) { const o = slotXY(s); c.fillRect(o.x, o.y, P, P); }
        for (const s of moving) {
          c.save();
          if (vert) { c.translate(crease, 0); c.scale(sc, 1); c.translate(-crease, 0); } else { c.translate(0, crease); c.scale(1, sc); c.translate(0, -crease); }
          drawFace(c, s, now);
          const o = slotXY(s); c.fillStyle = `rgba(0,0,0,${0.45 * (1 - sc)})`; c.fillRect(o.x, o.y, P, P);      // 立起來的時候比較暗
          c.restore();
        }
        // 立起來的紙投下的影子＋摺線發亮
        c.fillStyle = `rgba(0,0,0,${0.25 * (1 - sc)})`;
        if (vert) c.fillRect(crease - 40, M, 80, PR * P); else c.fillRect(M, crease - 40, PC * P, 80);
        c.strokeStyle = `rgba(255,232,150,${0.9 - 0.5 * ak})`; c.lineWidth = 6; c.beginPath();
        if (vert) { c.moveTo(crease, M); c.lineTo(crease, M + PR * P); } else { c.moveTo(M, crease); c.lineTo(M + PC * P, crease); } c.stroke();
        // 箭頭：兩邊往對面翻
        c.strokeStyle = "rgba(255,232,150,.9)"; c.fillStyle = "rgba(255,232,150,.9)"; c.lineWidth = 5;
        const arrow = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (vert ? 0 : -60), (y0 + y1) / 2 + (vert ? -60 : 0), x1, y1); c.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.5) * 22, y1 - Math.sin(a - 0.5) * 22); c.lineTo(x1 - Math.cos(a + 0.5) * 22, y1 - Math.sin(a + 0.5) * 22); c.closePath(); c.fill(); };
        if (ak < 0.85) for (const [a, b] of pairs(anim.line)) { const oa = slotXY(a), ob = slotXY(b); if (vert) { const y = oa.y + P / 2; arrow(oa.x + P * 0.3, y - 40, ob.x + P * 0.7, y - 40); arrow(ob.x + P * 0.7, y + 40, oa.x + P * 0.3, y + 40); } else { const x = oa.x + P / 2; arrow(x - 40, oa.y + P * 0.3, x - 40, ob.y + P * 0.7); arrow(x + 40, ob.y + P * 0.7, x + 40, oa.y + P * 0.3); } }
      }
      // 摺痕
      c.strokeStyle = "rgba(40,40,60,.5)"; c.lineWidth = 3; c.setLineDash([16, 10]);
      for (const x of [M + P, M + 2 * P]) { c.beginPath(); c.moveTo(x, M); c.lineTo(x, M + PR * P); c.stroke(); }
      c.beginPath(); c.moveTo(M, M + P); c.lineTo(M + PC * P, M + P); c.stroke(); c.setLineDash([]);
    }
    function draw(now) {
      const c = ctx;
      // 摺線的端點（紙角翹起來）
      for (const t of MAP.tabs) {
        const up = Math.sin(now / 400 + t.x) * 3;
        c.fillStyle = "#f4efe2"; c.strokeStyle = "#3a3a4a"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(t.x - 30, t.y + 18); c.lineTo(t.x + 30, t.y + 18); c.lineTo(t.x, t.y - 22 + up); c.closePath(); c.fill(); c.stroke();
        if (dist(me.x, me.y, t.x, t.y) < 320) api.text(`摺線 ${t.line}`, t.x, t.y - 34, "#ffe8b0", 13, 900);
      }
      // Boss（摺回去之後，站在摺痕的正中間）
      if (q.solved && !q.bossDead) {
        const C = MAP.center; R.Paper.drawDuo?.(c, C.x, C.y, 70, now, "front");
        api.text("紙的兩面", C.x, C.y - 120, "#2a2a3a", 15, 900);
      }
    }
    function drawEnemy(e, now, red) {
      const lead = DD.groups?.[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, TAU); ctx.stroke(); }
      return true;
    }
    let warned = false;
    return {
      drawFloor, draw, drawEnemy, blocked,
      drawNpc(n, now) {
        if (!MAP.paperNpcs.some((d) => d.id === n.id)) return false;
        const d = MAP.paperNpcs.find((x) => x.id === n.id), r = 20, back = d.side === "back";
        c0(ctx, n.x, n.y, r, back);
        return true;
      },
      update() {
        place();
        if (q.solved && !q.bossDead && !warned && !api.isBusy() && dist(me.x, me.y, MAP.center.x, MAP.center.y) < 200) { warned = true; challenge(); }
      },
      click(p) {
        for (const t of MAP.tabs) if (dist(p.x, p.y, t.x, t.y) < 50) { api.goTo({ x: t.x, y: t.y + (t.y < MAP.h / 2 ? 40 : -40) }, { type: "hook", reach: 40, fn: () => tab(t) }); return true; }
        if (q.solved && !q.bossDead && dist(p.x, p.y, MAP.center.x, MAP.center.y) < 100) { api.goTo({ x: MAP.center.x, y: MAP.center.y + 150 }, { type: "hook", reach: 60, fn: challenge }); return true; }
        return false;
      },
      act(a, b) {
        if (a === "pfFold") { api.closePanel?.(); setTimeout(() => fold(b.dataset.line), 120); return true; }
        if (a === "pfFlat") { api.closePanel?.(); setTimeout(flatten, 150); return true; }
        if (a === "pfFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle("ppDuo"), 200); return true; }
        return false;
      },
      mini(dot) {
        for (const t of MAP.tabs) dot(t.x, t.y, 4, "#ffe8b0");
        if (q.solved && !q.bossDead) dot(MAP.center.x, MAP.center.y, 7, "#e8402a");
      },
      _q: () => q, _fold: fold,
    };
  };
  // 紙人（方塊＋剪紙的鋸齒邊、摺痕；背面的是灰色的影子）
  function c0(c, x, y, r, back) {
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x, y + r, r, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = back ? "#5a5a60" : "#fbf8f0"; c.strokeStyle = back ? "#2a2a30" : "#2a2a3a"; c.lineWidth = 2;
    c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x - r + (i * r) / 4, y - r + (i % 2 ? 4 : 0)); for (let i = 0; i <= 8; i++) c.lineTo(x + r - (i % 2 ? 4 : 0), y - r + (i * r) / 4); for (let i = 0; i <= 8; i++) c.lineTo(x + r - (i * r) / 4, y + r - (i % 2 ? 4 : 0)); for (let i = 0; i <= 8; i++) c.lineTo(x - r + (i % 2 ? 4 : 0), y + r - (i * r) / 4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = back ? "rgba(255,255,255,.2)" : "rgba(40,40,60,.25)"; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke();      // 摺痕
    c.fillStyle = back ? "#e8e8f0" : "#2a2a3a"; c.fillRect(x - r * 0.4, y - r * 0.2, r * 0.18, r * 0.18); c.fillRect(x + r * 0.22, y - r * 0.2, r * 0.18, r * 0.18);
  }
})();
