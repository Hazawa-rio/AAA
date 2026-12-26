/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-back1.js": "20261226160614" });
// #LB51726 洛比遊戲秀：第一關的通風管（vent1）→ 第一關舞台的後台（back1）→ 中場休息室（lounge）（使用者 11/29）
//   洛比在一二三之後現身，門關上；從攝影棚牆上的通風口爬進來（洛比進不來）。
//   back1：洛比（羽化失敗的蝴蝶）守在中場休息室的門口。他**看得到也聽得到**：前方的扇形是他的視線（地上淡淡的紅色），被看到會先「？」再「！」然後追過來。
//     後台裡自動躡手躡腳（很小聲、比較慢）；按住 Shift（或畫面下方的按鈕）用跑的：快，但很大聲。
//     道具倉庫的「舞台提示鈴」按下去會響很久——把洛比引過去，趁他不在，溜進中場休息室。
//     三間鎖著的休息間（鑰匙圈在器材室，離洛比很近）：A＝一號阿傑（自己從通風管走）、B＝空的（淘汰者處理流程）、C＝阿哲（扶著他一起走，比較大聲）。
//     走廊中間地上的圓蓋子是蓋德的特殊通道：偶爾聽得到下面有東西爬過去（蓋德之後的後台才會出來）。
//   碰到洛比＝jumpscare＋這輪冒險結束。lounge：空蕩蕩的休息室，唯一能回血的地方＋小獎勵。數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.WorldHooks.LB51726 = function (api) {
    const M = api.MAP;
    if (M.lbVent1) return vent1(api);
    if (M.lbBack1) return back1(api);
    if (M.lbLounge) return lounge(api);   // 第一間、第二間休息室（MAP.loungeId）
    return base(api);
  };
  const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  function setup(api) {
    const K = R.LbKit(api), BK = R.BKit(api);
    const miniEl = document.getElementById("mini"); if (miniEl && api.MAP.noMini) miniEl.style.visibility = "hidden";
    window.addEventListener("keydown", (e) => { if (e.code === "Space" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { api.me.target = null; e.preventDefault(); } });
    return { K, BK, Q: K.Q, ctx: api.ctx() };
  }
  function ductDraw(ctx, MAP) {
    for (const r of MAP.walk) {
      ctx.fillStyle = "#3a3c42"; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = "#5a5c64"; ctx.lineWidth = 4; ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      const horiz = r.w > r.h;
      for (let k = 0; k < (horiz ? r.w : r.h); k += 120) {
        const sx = horiz ? r.x + k : r.x, sy = horiz ? r.y : r.y + k;
        ctx.fillStyle = "#2a2c32"; if (horiz) ctx.fillRect(sx, sy, 4, r.h); else ctx.fillRect(sx, sy, r.w, 4);
        ctx.fillStyle = "#6a6c74"; for (const [dx, dy] of horiz ? [[8, 8], [8, r.h - 8]] : [[8, 8], [r.w - 8, 8]]) { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, 2.5, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    for (let i = 0; i < 50; i++) { const r = MAP.walk[i % MAP.walk.length]; ctx.fillStyle = "rgba(160,150,130,.12)"; ctx.beginPath(); ctx.arc(r.x + rng(i) * r.w, r.y + rng(i + 50) * r.h, 2 + rng(i + 9) * 3, 0, Math.PI * 2); ctx.fill(); }
  }
  function grateDraw(ctx, g, glow) {
    if (glow) { const gl = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, 90); gl.addColorStop(0, glow); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.fillRect(g.x - 90, g.y - 90, 180, 180); }
    ctx.fillStyle = "#14141a"; ctx.fillRect(g.x - 30, g.y - 30, 60, 60);
    ctx.strokeStyle = "#8a8c94"; ctx.lineWidth = 2; for (let i = -24; i <= 24; i += 8) { ctx.beginPath(); ctx.moveTo(g.x - 28, g.y + i); ctx.lineTo(g.x + 28, g.y + i); ctx.moveTo(g.x + i, g.y - 28); ctx.lineTo(g.x + i, g.y + 28); ctx.stroke(); }
  }
  function dark(ctx, K, me, r, a) {
    const c = K.camC();
    ctx.save(); const g = ctx.createRadialGradient(me.x, me.y, r * 0.4, me.x, me.y, r); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(c.x - 660, c.y - 380, 1320, 760); ctx.restore();
  }

  // ================= 通風管（第一關）=================
  function vent1(api) {
    const { MAP, me, text, toast, save, dist } = api;
    const { K, BK, Q, ctx } = setup(api);
    // 活下來了：第一個遊戲算過關
    if (BK.is(K.QID, "lbGame")) setTimeout(() => BK.adv(K.QID, "活下來了……暫時。"), 300);
    if (Q.phase === "vent1" && Q.ventFrom && MAP.from[Q.ventFrom] && !Q.ventIn) { Q.ventIn = true; me.x = MAP.from[Q.ventFrom].x; me.y = MAP.from[Q.ventFrom].y; save(); }
    Q.phase = "back1"; save();
    let hearT = 2;
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy()) return;
      // 經過攝影棚的網子：底下傳來的聲音
      if ((hearT -= dt) <= 0) { hearT = 6; for (const g of MAP.grates) if (g.stage && dist(me.x, me.y, g.x, g.y) < 220) { toast("網子底下傳來吸東西的聲音。還有掌聲——錄音的掌聲，一直在放。"); api.sfx("sounds/youyan-flesh.mp3"); } }
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#08080a"; ctx.fillRect(x0, y0, 1280, 720);
      ductDraw(ctx, MAP);
      for (const g of MAP.grates) {
        grateDraw(ctx, g, g.stage ? `rgba(200,30,40,${0.25 + 0.1 * Math.sin(now / 200)})` : "rgba(200,220,255,.22)");
        text(g.name, g.x, g.y - 40, g.stage ? "#c86a6a" : "#f4e6c0", 12, 900);
      }
    }
    function drawTop() {
      const c = K.camC();
      ctx.save(); ctx.fillStyle = "rgba(0,0,0,.78)"; ctx.beginPath(); ctx.rect(c.x - 660, c.y - 380, 1320, 760); ctx.arc(me.x, me.y, 270, 0, Math.PI * 2, true); ctx.fill("evenodd");
      const g = ctx.createRadialGradient(me.x, me.y, 120, me.x, me.y, 272); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.78)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(me.x, me.y, 272, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      for (const gr of MAP.grates) if (dist(me.x, me.y, gr.x, gr.y) > 270) { ctx.fillStyle = gr.stage ? "rgba(220,40,50,.4)" : "rgba(200,220,255,.3)"; ctx.fillRect(gr.x - 4, gr.y - 4, 8, 8); }
    }
    function click(p) {
      for (const g of MAP.grates) if (BK.hit(p, g, 50)) {
        BK.reach({ x: g.x, y: g.y }, 40, () => {
          if (g.stage) { toast("網子底下就是攝影棚。洛比還在下面。"); return; }
          const bg = R.MAPS["LB51726/back1"].grates.find((x) => x.id === g.id);
          save(); api.changeScene("back1", { x: bg.x, y: bg.y + 50 }, `後台・${g.name.replace("後台・", "")}`);
        });
        return true;
      }
      return false;
    }
    return { update, drawFloor, drawTop, click, speedMul: () => 0.6, act: K.act };
  }

  // ================= 第一關舞台的後台 =================
  function back1(api) {
    const { MAP, me, text, toast, save, dist, openPanel, esc } = api;
    const { K, BK, Q, ctx } = setup(api);
    const now0 = () => performance.now();
    Q.unlocked = Q.unlocked || [];
    // ---- 跑步（Shift／按鈕）；預設躡手躡腳 ----
    let shift = false, runLock = false;
    const running = () => shift || runLock;
    window.addEventListener("keydown", (e) => { if (e.key === "Shift") shift = true; });
    window.addEventListener("keyup", (e) => { if (e.key === "Shift") shift = false; });
    window.addEventListener("blur", () => { shift = false; });
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "lb-sneak"; btn.textContent = "用跑的：關（Shift）";
    btn.addEventListener("click", () => { runLock = !runLock; btn.textContent = `用跑的：${runLock ? "開" : "關"}（Shift）`; btn.classList.toggle("on", runLock); });
    document.body.appendChild(btn);

    // ---- 聲音 ----
    const rings = [];
    function noise(x, y, r) { rings.push({ x, y, r, t: now0() }); RB.hear(x, y, r); }
    let stepT = 0, lastX = me.x, lastY = me.y;
    function playerNoise(dt) {
      const moved = dist(me.x, me.y, lastX, lastY); lastX = me.x; lastY = me.y;
      if (moved < 0.5 || (stepT -= dt) > 0) return;
      stepT = running() ? 0.3 : 0.55;
      noise(me.x, me.y, (running() ? 320 : 60) * (Q.zhe === "follow" ? 1.6 : 1));
    }

    // ---- 格子路徑（BFS）----
    const CS = 30, GW = Math.ceil(MAP.w / CS), GH = Math.ceil(MAP.h / CS);
    let grid = null;
    const locked = (id) => !Q.unlocked.includes(id);
    function blockedHook(x, y, h) { for (const L of MAP.locks) if (locked(L.id) && x + h > L.x && x - h < L.x + L.w && y + h > L.y && y - h < L.y + L.h) return true; return false; }
    function buildGrid() { grid = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = api.blocked(i * CS + CS / 2, j * CS + CS / 2, 12) ? 0 : 1; }
    function path(ax, ay, bx, by) {
      if (!grid) buildGrid();
      const s = [Math.floor(ax / CS), Math.floor(ay / CS)], t = [Math.floor(bx / CS), Math.floor(by / CS)];
      const id = (i, j) => j * GW + i, prev = new Int32Array(GW * GH).fill(-1), q = [id(...s)]; prev[id(...s)] = id(...s);
      let found = false;
      while (q.length) {
        const c = q.shift(), ci = c % GW, cj = (c / GW) | 0;
        if (ci === t[0] && cj === t[1]) { found = true; break; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue; const n = id(ni, nj); if (!grid[n] || prev[n] >= 0) continue; prev[n] = c; q.push(n); }
      }
      if (!found) return null;
      const out = []; let c = id(...t);
      while (c !== id(...s)) { out.push({ x: (c % GW) * CS + CS / 2, y: ((c / GW) | 0) * CS + CS / 2 }); c = prev[c]; }
      return out.reverse().filter((_, i, a) => i % 2 === 1 || i === a.length - 1);
    }
    function los(ax, ay, bx, by) { const d = dist(ax, ay, bx, by), n = Math.ceil(d / 18); for (let i = 1; i < n; i++) { const k = i / n; if (api.blocked(ax + (bx - ax) * k, ay + (by - ay) * k, 3)) return false; } return true; }

    // ---- 洛比（Q.rb 保存；換場景、重新整理都在原地）----
    const NEST = MAP.nest;
    Q.rb = Q.rb || { x: NEST.x, y: NEST.y, st: "guard" };
    // 換場景（爬進通風管再下來）會重新載入頁面：洛比照存下來的狀態繼續（被鈴聲引走的，還在被引走的路上）
    const RB = { x: Q.rb.x, y: Q.rb.y, st: Q.rb.st === "chase" ? "search" : Q.rb.st, fx: -1, fy: 0, path: null, tgt: Q.rb.tx != null ? { x: Q.rb.tx, y: Q.rb.ty } : null, wait: Q.rb.wait || (Q.rb.st === "chase" ? 3 : 0), react: 0, seenAt: 0, lastSeen: null, patrolT: 9 + Math.random() * 5, pi: 0 };
    if ((RB.st === "inv" || RB.st === "patrol" || RB.st === "home") && !RB.tgt) RB.st = "home";
    // 剛下來的時候：洛比不會貼在你旁邊
    if (dist(RB.x, RB.y, me.x, me.y) < 260) { RB.x = NEST.x; RB.y = NEST.y; RB.st = "guard"; RB.tgt = null; }
    const graceUntil = now0() + 1500;
    const VR = 430, VA = 0.62;   // 視線距離、半角
    setTimeout(() => { if (RB.st === "inv" && RB.tgt) RB.path = path(RB.x, RB.y, RB.tgt.x, RB.tgt.y); else if (RB.st === "home" || RB.st === "patrol") { RB.st = "home"; RB.path = path(RB.x, RB.y, NEST.x, NEST.y); } }, 0);
    RB.hear = function (x, y, r) {
      if (dist(x, y, RB.x, RB.y) > r || RB.st === "chase") return;
      RB.st = "inv"; RB.tgt = { x, y }; RB.path = path(RB.x, RB.y, x, y); RB.wait = 0; RB.heardAt = now0();
    };
    function sees() {
      if (S.inLounge) return false;
      const dx = me.x - RB.x, dy = me.y - RB.y, d = Math.hypot(dx, dy);
      if (d > VR) return false;
      const ang = Math.acos(Math.max(-1, Math.min(1, (dx * RB.fx + dy * RB.fy) / (d || 1))));
      if (d > 90 && ang > VA) return false;
      return los(RB.x, RB.y - 10, me.x, me.y);
    }
    Q.bell = Q.bell || { until: 0, cd: 0 };
    const S = { act: null, bellNext: 0, hatchT: 6, hatchAt: 0, inLounge: false };
    const bellOn = () => Date.now() < Q.bell.until, bellCd = () => Date.now() < Q.bell.cd;   // 用真實時間：爬進通風管的時候鈴還在響
    function rbUpdate(dt) {
      const t = now0();
      // 看得到你：先「？」（0.55 秒）再「！」→ 追
      if (sees()) {
        if (RB.st !== "chase") { RB.react += dt; if (RB.react > 0.55) { RB.st = "chase"; RB.seenAt = t; api.sfx("sounds/boss-electric.mp3"); } }
        RB.lastSeen = { x: me.x, y: me.y }; RB.lostT = 0;
      } else RB.react = Math.max(0, RB.react - dt * 0.5);
      let tgt = null, sp = 95;
      if (RB.st === "guard") {
        // 守在門口：頭左右看；偶爾走一小段巡邏
        const look = Math.sin(t / 1300);
        RB.fx = -Math.cos(look * 0.9); RB.fy = Math.sin(look * 0.9) * 0.9;
        if (dist(RB.x, RB.y, NEST.x, NEST.y) > 12) { if (!RB.path?.length) RB.path = path(RB.x, RB.y, NEST.x, NEST.y) || []; tgt = RB.path[0]; }
        if ((RB.patrolT -= dt) <= 0) { RB.patrolT = 10 + Math.random() * 6; RB.pi = (RB.pi + 1) % MAP.patrol.length; const p = MAP.patrol[RB.pi]; RB.st = "patrol"; RB.path = path(RB.x, RB.y, p[0], p[1]) || []; }
      } else if (RB.st === "patrol" || RB.st === "inv" || RB.st === "home") {
        sp = RB.st === "inv" ? 135 : 95;
        tgt = RB.path && RB.path[0];
        if (!tgt) { if (RB.st === "inv") { RB.st = "search"; RB.wait = 4.5; } else if (RB.st === "patrol") { RB.st = "home"; RB.path = path(RB.x, RB.y, NEST.x, NEST.y) || []; } else RB.st = "guard"; }
      } else if (RB.st === "search") {
        RB.wait -= dt; const a = t / 500; RB.fx = Math.cos(a); RB.fy = Math.sin(a) * 0.7;
        if (RB.wait <= 0) { RB.st = "home"; RB.path = path(RB.x, RB.y, NEST.x, NEST.y) || []; }
      } else if (RB.st === "chase") {
        sp = 172;
        if (!sees()) { RB.lostT = (RB.lostT || 0) + dt; if (RB.lostT > 1.6) { RB.st = "inv"; RB.path = path(RB.x, RB.y, RB.lastSeen.x, RB.lastSeen.y) || []; } }
        if (!RB.cpT || t - RB.cpT > 350) { RB.cpT = t; RB.path = path(RB.x, RB.y, RB.lastSeen.x, RB.lastSeen.y) || []; }
        tgt = RB.path[0] || RB.lastSeen;
      }
      if (tgt) {
        const dx = tgt.x - RB.x, dy = tgt.y - RB.y, d = Math.hypot(dx, dy);
        if (d < 6) RB.path?.shift();
        else { RB.x += (dx / d) * Math.min(d, sp * dt); RB.y += (dy / d) * Math.min(d, sp * dt); if (RB.st !== "search") { RB.fx = dx / d; RB.fy = dy / d; } }
      }
      Q.rb = { x: RB.x, y: RB.y, st: RB.st, tx: RB.tgt?.x, ty: RB.tgt?.y, wait: RB.wait };
      // 碰到＝死
      if (t > graceUntil && !S.inLounge && dist(RB.x, RB.y, me.x, me.y) < 52) K.die("robbie", "洛比的長脖子從轉角垂了下來。三根口器，同時伸向你。");
      // 追逐音樂
      if (RB.st === "chase") { K.chase(true); RB.calm = 0; } else if (K._chase) { RB.calm = (RB.calm || 0) + dt; if (RB.calm > 4) K.chase(false); }
    }

    // ---- 互動（需要一點時間、會有聲音）----
    function doAct(label, dur, loud, done) { me.target = null; S.act = { t: 0, dur, label, done }; if (loud) noise(me.x, me.y, loud); }
    // 阿哲：跟在你後面
    const ZH = { x: 0, y: 0, trail: [] };
    if (Q.zhe === "follow") { ZH.x = me.x - 30; ZH.y = me.y; }
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy()) return;
      if (K.over) return;
      const t = now0();
      if (S.act) { me.target = null; S.act.t += dt; if (S.act.t >= S.act.dur) { const d = S.act.done; S.act = null; d(); } }
      playerNoise(dt);
      // 舞台提示鈴：響的時候每秒一次很大的聲音
      if (bellOn() && t > S.bellNext) { S.bellNext = t + 900; noise(MAP.bell.x, MAP.bell.y, 3000); if (dist(me.x, me.y, MAP.bell.x, MAP.bell.y) < 900) api.sfx("sounds/passion-bell.mp3"); }
      // 蓋德的通道：偶爾有東西在下面爬過去
      if ((S.hatchT -= dt) <= 0) { S.hatchT = 14 + Math.random() * 10; S.hatchAt = t; if (dist(me.x, me.y, MAP.hatch.x, MAP.hatch.y) < 700) { api.sfx("sounds/slime-move.mp3"); toast("走廊地上的圓蓋子底下，有東西爬過去了。……ㄏㄏㄏ。"); } }
      // 阿哲跟著你
      if (Q.zhe === "follow") {
        const hd = ZH.trail[0];
        if (!hd || dist(hd.x, hd.y, me.x, me.y) > 4) { ZH.trail.unshift({ x: me.x, y: me.y }); ZH.trail.length = Math.min(ZH.trail.length, 24); }
        const tg = ZH.trail[ZH.trail.length - 1]; if (tg && ZH.trail.length >= 12) { ZH.x += (tg.x - ZH.x) * Math.min(1, dt * 8); ZH.y += (tg.y - ZH.y) * Math.min(1, dt * 8); }
      }
      rbUpdate(dt);
    }

    // ================= 畫 =================
    const R0 = MAP.rooms;
    function room(r, floor, wall) {
      ctx.fillStyle = wall; ctx.fillRect(r.x - 14, r.y - 50, r.w + 28, 50);
      ctx.fillStyle = floor; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 14; ctx.strokeRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14);
      text(r.name, r.x + 60, r.y - 24, "#c8c0b0", 13, 900);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0a090c"; ctx.fillRect(x0, y0, 1280, 720);
      // 走廊
      ctx.fillStyle = "#2c2a30"; ctx.fillRect(120, 520, 1860, 160);
      for (let x = 120; x < 1980; x += 100) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, 520, 2, 160); }
      ctx.strokeStyle = "#141216"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(120, 668); for (let x = 120; x < 1980; x += 60) ctx.lineTo(x, 664 + Math.sin(x / 70) * 6); ctx.stroke();
      for (const ex of [500, 1150, 1750]) { const on = Math.floor(now / 700 + ex) % 2; ctx.fillStyle = on ? "#c8142a" : "#4a0a10"; ctx.fillRect(ex - 14, 512, 28, 8); if (on) { const g = ctx.createRadialGradient(ex, 530, 4, ex, 530, 150); g.addColorStop(0, "rgba(200,20,40,.16)"); g.addColorStop(1, "rgba(200,20,40,0)"); ctx.fillStyle = g; ctx.fillRect(ex - 150, 512, 300, 180); } }
      // 道具倉庫：佈景板、箱子、提示鈴的控制盤
      room(R0.store, "#34303a", "#24202a");
      for (const [bx, by, bw, bh] of [[160, 360, 120, 90], [300, 400, 90, 70], [480, 140, 160, 60]]) { ctx.fillStyle = "#5a4a32"; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by + bh); ctx.stroke(); }
      ctx.save(); ctx.translate(620, 330); ctx.rotate(-0.2); ctx.fillStyle = "#5a8ad8"; ctx.fillRect(-50, -80, 100, 160); ctx.fillStyle = "#f8e060"; ctx.beginPath(); ctx.arc(0, -40, 22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const B = MAP.bell, ringing = bellOn();
      ctx.fillStyle = "#3a3a42"; ctx.fillRect(B.x - 34, B.y - 30, 68, 60); ctx.fillStyle = ringing && Math.floor(now / 120) % 2 ? "#ffd84a" : "#8a6a1a"; ctx.beginPath(); ctx.arc(B.x, B.y - 4, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e8423a"; ctx.beginPath(); ctx.arc(B.x, B.y + 18, 6, 0, Math.PI * 2); ctx.fill();
      text(ringing ? "鈴鈴鈴鈴——！" : bellCd() ? "（還在冷卻）" : "舞台提示鈴", B.x, B.y - 40, ringing ? "#ffd84a" : "#c8c0b0", 12, 900);
      if (ringing) for (let i = 0; i < 3; i++) { const k = ((now / 600 + i / 3) % 1); ctx.strokeStyle = `rgba(255,216,74,${0.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(B.x, B.y, 30 + k * 120, 0, Math.PI * 2); ctx.stroke(); }
      // 器材室：燈架、纜線、鑰匙圈
      room(R0.equip, "#2e3034", "#1e2024");
      for (let i = 0; i < 4; i++) { const sx = 1360 + i * 90; ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, 470); ctx.lineTo(sx, 380); ctx.stroke(); ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.arc(sx, 370, 14, 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 5; i++) { ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1700 + i * 8, 420, 30 - i * 4, 0, Math.PI * 2); ctx.stroke(); }
      if (!Q.keys) { const k = MAP.keys, gl = 0.5 + 0.5 * Math.sin(now / 300); ctx.fillStyle = `rgba(255,216,74,${0.15 + 0.2 * gl})`; ctx.beginPath(); ctx.arc(k.x, k.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#c8a83a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "#c8a83a"; ctx.fillRect(k.x - 2, k.y + 6, 4, 16); ctx.fillRect(k.x + 6, k.y + 4, 4, 14); text("鑰匙圈", k.x, k.y - 30, "#ffd84a", 11, 900); }
      // 三間休息間
      for (const id of ["A", "B", "C"]) {
        const r = R0[id]; room(r, "#3a3236", "#2a2226");
        ctx.fillStyle = "#c8d0d8"; ctx.fillRect(r.x + 20, r.y + 14, 70, 46); ctx.fillStyle = "#5a5a62"; ctx.fillRect(r.x + r.w - 90, r.y + r.h - 80, 70, 60);
        const L = MAP.locks.find((l) => l.id === id), lk = locked(id);
        ctx.fillStyle = lk ? "#5a2a2a" : "#2a2a2e"; ctx.fillRect(L.x, L.y + 10, L.w, lk ? 40 : 8);
        if (lk) { ctx.fillStyle = "#c8a83a"; ctx.fillRect(L.x + L.w / 2 - 8, L.y + 22, 16, 16); text("鎖著", L.x + L.w / 2, L.y + 4, "#c8a8a8", 11, 900); }
      }
      // B：空的。地上有抓痕、號碼牌、掉在地上的資料
      const rb = R0.B; ctx.strokeStyle = "rgba(160,140,130,.5)"; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(rb.x + 40 + i * 8, rb.y + 120); ctx.lineTo(rb.x + 70 + i * 8, rb.y + 220); ctx.stroke(); }
      ctx.fillStyle = "#fff"; ctx.fillRect(rb.x + 180, rb.y + 150, 26, 20); text("6", rb.x + 193, rb.y + 165, "#e8423a", 11, 900);
      if (!Q.doc1) { const d = MAP.doc, k = 0.5 + 0.5 * Math.sin(now / 300); ctx.fillStyle = `rgba(255,230,140,${0.15 + 0.2 * k})`; ctx.beginPath(); ctx.arc(d.x, d.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ead0"; ctx.fillRect(d.x - 12, d.y - 15, 24, 30); }
      // A：阿傑、C：阿哲（門打開才看得到）
      if (!locked("A") && !Q.aje) K.rivalBox({ n: 1, col: "#3a7ac8" }, R0.A.x + 140, R0.A.y + 200, now);
      if (!locked("C") && !Q.zhe) { K.rivalBox({ n: 3, col: "#8a8a92" }, R0.C.x + 160, R0.C.y + 230 + Math.sin(now / 60), now, { pale: true }); }
      // 蓋德的特殊通道（圓蓋子）
      const H = MAP.hatch, rattle = now - S.hatchAt < 1600 ? Math.sin(now / 30) * 2 : 0;
      ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(H.x + rattle, H.y, 34, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 2; for (let a = 0; a < 6; a++) { ctx.beginPath(); ctx.moveTo(H.x + rattle, H.y); ctx.lineTo(H.x + rattle + Math.cos(a) * 30, H.y + Math.sin(a) * 30); ctx.stroke(); }
      ctx.fillStyle = "rgba(26,154,224,.35)"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(H.x - 50 + i * 26, H.y + 40 + (i % 2) * 6, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); }   // 藍色的黏液
      // 網子（回通風管）
      for (const g of MAP.grates) { grateDraw(ctx, g, null); text("通風管", g.x, g.y - 38, "#c8d0e8", 11, 900); }
      // 中場休息室的門
      const LD = MAP.loungeDoor;
      ctx.fillStyle = "#3a3020"; ctx.fillRect(LD.x - 50, LD.y - 70, 60, 140); ctx.fillStyle = "#e8c84a"; ctx.fillRect(LD.x - 44, LD.y - 4, 8, 20);
      text("中場休息室", LD.x - 20, LD.y - 82, "#ffd84a", 12, 900);
      // 洛比的視線（地上淡淡的紅色扇形）
      if (!S.inLounge) {
        const a0 = Math.atan2(RB.fy, RB.fx), col = RB.st === "chase" ? "rgba(255,40,60,.16)" : RB.react > 0 ? "rgba(255,160,60,.14)" : "rgba(255,60,80,.07)";
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(RB.x, RB.y); ctx.arc(RB.x, RB.y, VR, a0 - VA, a0 + VA); ctx.closePath(); ctx.fill();
      }
    }
    function drawTop(now) {
      if (Q.zhe === "follow") { K.rivalBox({ n: 3, col: "#8a8a92" }, ZH.x, ZH.y, now, { pale: true }); text("阿哲", ZH.x, ZH.y - 26, "#c8b8a8", 10, 900); }
      // 洛比（面向他走的方向）
      const dir = RB.fx < 0 ? -1 : 1;
      K.moth(RB.x - dir * 60, RB.y - 10, 0.62, now, { dir, neck: 1, look: 0.3 + RB.fy * 0.4, spit: RB.st === "chase" ? 1 : 0.5 });
      if (RB.react > 0 && RB.st !== "chase") text("？", RB.x, RB.y - 160, "#ffb84a", 26, 900);
      if (RB.st === "chase" && now - RB.seenAt < 1200) text("！", RB.x, RB.y - 160, "#ff4a5a", 30, 900);
      if (RB.st === "inv" && now - (RB.heardAt || 0) < 1000) text("？", RB.x, RB.y - 160, "#c8c0b0", 22, 900);
      // 聲波
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i], k = Math.max(0, (now - r.t) / 700); if (k > 1) { rings.splice(i, 1); continue; } if (r.r > 1500) continue; ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * k, 0, Math.PI * 2); ctx.stroke(); }
      dark(ctx, K, me, 560, 0.62);
      // 洛比靠近：心跳
      const c = K.camC(), gd = dist(RB.x, RB.y, me.x, me.y);
      if (gd < 480) { const beat = Math.pow(Math.max(0, Math.sin(now / (gd < 240 ? 160 : 260))), 6), a = (1 - gd / 480) * 0.45 * beat; const v = ctx.createRadialGradient(c.x, c.y, 260, c.x, c.y, 760); v.addColorStop(0, "rgba(160,0,20,0)"); v.addColorStop(1, `rgba(160,0,20,${a})`); ctx.fillStyle = v; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); }
      if (S.act) { const k = S.act.t / S.act.dur; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(me.x - 50, me.y - 64, 100, 12); ctx.fillStyle = "#ffd84a"; ctx.fillRect(me.x - 48, me.y - 62, 96 * k, 8); text(S.act.label, me.x, me.y - 74, "#ffd84a", 12, 900); }
      text(running() ? "用跑的（很大聲）" : "躡手躡腳", me.x, me.y + 32, running() ? "#ff8a8a" : "#8ad4f0", 11, 900);
    }
    function click(p) {
      if (S.act) return true;
      for (const g of MAP.grates) if (BK.hit(p, g, 46)) {
        BK.reach({ x: g.x, y: g.y + 30 }, 46, () => doAct("爬上通風管", 0.8, 100, () => {
          if (Q.zhe === "follow") toast("阿哲爬不上去。他太虛弱了——只能走門。");
          const vg = R.MAPS["LB51726/vent1"].grates.find((x) => x.id === g.id);
          if (Q.zhe === "follow") { Q.zhe = "left"; }   // 把他留在原地（之後回來再帶）
          save(); api.changeScene("vent1", { x: vg.x, y: vg.y }, "通風管");
        }));
        return true;
      }
      const B = MAP.bell;
      if (BK.hit(p, B, 50)) {
        BK.reach({ x: B.x + 40, y: B.y + 40 }, 50, () => {
          if (bellCd()) { toast("控制盤還在冷卻。"); return; }
          doAct("按下提示鈴", 0.4, 0, () => { Q.bell = { until: Date.now() + 10000, cd: Date.now() + 30000 }; S.bellNext = 0; save(); toast("鈴聲響遍整個後台——洛比會過來。快躲起來（通風管！）"); });
        });
        return true;
      }
      const KY = MAP.keys;
      if (!Q.keys && BK.hit(p, KY, 46)) { BK.reach({ x: KY.x - 30, y: KY.y + 50 }, 50, () => doAct("拿鑰匙圈", 0.8, 120, () => { Q.keys = true; save(); toast("拿到鑰匙圈了。上面掛著 A、B、C 三把鑰匙。"); })); return true; }
      for (const L of MAP.locks) if (locked(L.id) && BK.hit(p, { x: L.x + L.w / 2, y: L.y + 30 }, 60)) {
        BK.reach({ x: L.x + L.w / 2, y: L.y - 20 }, 50, () => {
          if (!Q.keys) { toast(L.id === "C" ? "門鎖著。裡面傳來很小的聲音：「……不要動……不要動……」" : L.id === "A" ? "門鎖著。裡面有人屏住了呼吸。" : "門鎖著。裡面很安靜。"); return; }
          doAct(`打開休息間 ${L.id}`, 1.2, 200, () => { Q.unlocked.push(L.id); grid = null; save(); toast(`休息間 ${L.id} 的門打開了。`); });
        });
        return true;
      }
      const A = R0.A;
      if (!locked("A") && !Q.aje && BK.hit(p, { x: A.x + 140, y: A.y + 200 }, 50)) {
        BK.reach({ x: A.x + 140, y: A.y + 140 }, 50, () => { Q.aje = true; save(); K.talk([["aje", "你也逃出來了？……我還以為只剩我一個。"], ["aje", "這間的天花板上有通風口，我從那裡走。休息室見——如果那裡真的有休息室的話。"]]); });
        return true;
      }
      const C = R0.C;
      if (!locked("C") && !Q.zhe && BK.hit(p, { x: C.x + 160, y: C.y + 230 }, 50)) {
        BK.reach({ x: C.x + 160, y: C.y + 170 }, 50, () => doAct("扶起他", 1.4, 160, () => { Q.zhe = "follow"; ZH.x = me.x; ZH.y = me.y + 20; save(); K.talk([["doc", "縮在角落的人，胸前的號碼牌不見了。他瘦得只剩骨頭。"], ["zhe", "不要動……不要動……燈……"], ["doc", "你扶起他。他很輕。他抓著你的手，指甲陷進你的手臂裡。"], ["doc", "阿哲會跟在你後面（他走路比較大聲）。他爬不上通風管——要從中場休息室的門走。"]]); }));
        return true;
      }
      if (Q.zhe === "left" && BK.hit(p, ZH, 40)) { Q.zhe = "follow"; save(); toast("阿哲還在這裡等你。"); return true; }
      const d = MAP.doc;
      if (!Q.doc1 && !locked("B") && BK.hit(p, d, 40)) { BK.reach(d, 46, () => doAct("撿起資料", 0.6, 80, () => { Q.doc1 = true; save(); showDoc(); })); return true; }
      const LD = MAP.loungeDoor;
      if (BK.hit(p, LD, 70)) {
        BK.reach({ x: LD.x - 70, y: LD.y }, 40, () => doAct("推開門", 1.0, 140, () => {
          S.inLounge = true; K.chase(false);
          if (Q.zhe === "follow") Q.zheSaved = true;
          save(); api.changeScene("lounge", R.MAPS["LB51726/lounge"].arrive, "中場休息室");
        }));
        return true;
      }
      return false;
    }
    function showDoc() {
      K.talk([["doc", "【第 41 集　淘汰者處理】淘汰者：2 名（5 號、8 號）。"], ["doc", "處理：遊戲結束後，請勿靠近收容對象進食中的舞台。待收容對象回到休息位置後，回收號碼牌、清理舞台。"], ["doc", "注意事項：洛比是用號碼認人的——號碼牌不見的參賽者，洛比會一直找。"], ["doc", "（板子背面用原子筆寫著：觀眾席那邊的補充也拜託了。今天的觀眾也很安靜。）"]], null, "淘汰者處理流程");
    }
    if (Q.zhe === "left") { const C = R0.C; ZH.x = C.x + 160; ZH.y = 600; }
    const speedMul = () => (running() ? 1 : 0.55) * (Q.zhe === "follow" ? 0.8 : 1);
    function stageText(id, st) {
      if (id === K.QID && st?.type === "lbBack1") return `逃到中場休息室——洛比守在門口（舞台提示鈴可以把他引開）`;
      if (id === K.FID && st?.type === "lbRescue") return Q.zhe === "follow" ? "帶阿哲走中場休息室的門" : "休息間 C 好像有人（鑰匙圈在器材室）";
      return null;
    }
    function mini(dot) { dot(MAP.loungeDoor.x, MAP.loungeDoor.y, 6, "#ffd84a"); if (dist(RB.x, RB.y, me.x, me.y) < 600) dot(RB.x, RB.y, 6, "#c8102a"); for (const g of MAP.grates) dot(g.x, g.y, 4, "#c8d0e8"); }
    return { update, drawFloor, drawTop, click, speedMul, stageText, mini, blocked: blockedHook, act: K.act, _lb: { RB, Q, S } };
  }

  // ================= 中場休息室 =================
  function lounge(api) {
    const { MAP, me, run, text, toast, save, openPanel, trip } = api;
    const { K, BK, Q, ctx } = setup(api);
    const LID = MAP.loungeId || 1, LK = LID === 1 ? "lounge" : "lounge" + LID;
    Q.phase = LK; Q[LK] = Q[LK] || { aid: false, cooler: false, lockers: [], aje: false, zhe: false };
    const L = Q[LK];
    if (LID > 1) K.chase(false);
    setTimeout(() => {
      if (LID === 3 && BK.is(K.QID, "lbEscape3")) BK.adv(K.QID, "逃出道具倉庫了……第三間休息室");
      if (BK.is(K.QID, "lbBack1")) BK.adv(K.QID, "逃進中場休息室了");
      if (Q.zheSaved) {
        if (BK.is(K.FID, "talk")) BK.adv(K.FID, "");
        if (BK.is(K.FID, "lbRescue")) BK.adv(K.FID, "阿哲得救了");
      }
    }, 400);
    save();
    const heal = (pct, label) => { const mx = api.maxHp(), n = Math.min(mx - run.hp, Math.round(mx * pct)); run.hp += n; save(); api.renderHud(); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `+${n}`, color: "#4ac85a", t: performance.now(), dur: 900 }); toast(`${label}（生命 +${n}）`); };
    const gold = (n, label) => { run.gold += n; save(); api.renderHud(); toast(`${label}（+${n} 金幣）`); };
    const LOCK = {
      1: [{ gold: 80, msg: "置物櫃裡有一個信封，寫著「獎金（預付）」。" }, { gold: 0, msg: "置物櫃裡只有一張紙條：「不要相信掌聲。掌聲是給洛比聽的。」" }, { gold: 40, msg: "置物櫃裡有一點零錢，和一張拍立得：一位阿姨和一個年輕人，笑得很開心。" }],
      2: [{ gold: 60, msg: "置物櫃裡有一張車票：「托萊號・單程」。背面寫著：沒有回程。……底下壓著一點零錢。" }, { gold: 0, msg: "置物櫃的門內側，用指甲刻著很多個「正」字。數到一半就停了。" }, { gold: 90, msg: "置物櫃裡有一疊鈔票，用橡皮筋綁著。" }],
      3: [{ gold: 120, msg: "置物櫃裡有一疊鈔票，上面夾著一張保密切結書——還沒簽名。" }, { gold: 0, msg: "置物櫃裡有一本被翻爛的兒童百科：「蝴蝶是怎麼長大的？」那一頁被撕掉了。" }, { gold: 60, msg: "置物櫃裡有一點零錢，和一張揉爛的節目表：「第四個遊戲：博士的對對碰」。" }],
      4: [{ gold: 150, msg: "置物櫃裡有一個信封：「第四關通過獎金」。" }, { gold: 0, msg: "置物櫃裡只有一套洛比的道具服。頭套裡面是濕的。" }, { gold: 80, msg: "置物櫃裡有一點零錢。" }],
    }[LID];
    const SODA = 30;
    function update() { if (K.pending()) return; }
    function drawFloor(now) {
      ctx.fillStyle = "#16141c"; ctx.fillRect(0, 0, 1280, 720);
      // 牆：褪色的洛比壁紙
      for (let x = 0; x < 1280; x += 40) { ctx.fillStyle = (x / 40) % 2 ? "#6a6040" : "#3a4a6a"; ctx.fillRect(x, 0, 40, 210); }
      ctx.fillStyle = "rgba(20,16,28,.6)"; ctx.fillRect(0, 0, 1280, 210);
      ctx.fillStyle = "#2a2632"; ctx.fillRect(0, 200, 1280, 20);
      // 地板
      for (let x = 120; x < 1160; x += 52) for (let y = 220; y < 660; y += 52) { ctx.fillStyle = ((x + y) / 52) % 2 ? "#3a3640" : "#34303a"; ctx.fillRect(x, y, 52, 52); }
      // 電視（一直在播攝影棚）
      const T = MAP.tv; ctx.fillStyle = "#0a0a10"; ctx.fillRect(T.x - 90, T.y - 60, 180, 110); ctx.fillStyle = "#2a1a1e"; ctx.fillRect(T.x - 82, T.y - 52, 164, 94);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,255,${rng(i + Math.floor(now / 90)) * 0.25})`; ctx.fillRect(T.x - 80 + rng(i * 3 + Math.floor(now / 90)) * 160, T.y - 50 + rng(i * 7 + Math.floor(now / 90)) * 90, 3, 2); }
      text("中場休息", T.x, T.y - 10, "#ffd84a", 18, 900); text("下一個遊戲，馬上開始！", T.x, T.y + 18, "#f4e6c0", 11, 900);
      // 自動販賣機
      const V = MAP.vending; ctx.fillStyle = "#c8423a"; ctx.fillRect(V.x - 50, V.y - 70, 100, 150); ctx.fillStyle = "#1a1a20"; ctx.fillRect(V.x - 40, V.y - 60, 60, 100);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#f8e060", "#3a78e0"][i % 2]; ctx.fillRect(V.x - 34 + (i % 3) * 18, V.y - 52 + Math.floor(i / 3) * 40, 12, 26); }
      ctx.fillStyle = "#ffd84a"; ctx.fillRect(V.x + 26, V.y - 40, 16, 30); text(`洛比汽水 ${SODA}`, V.x, V.y + 96, "#f4e6c0", 11, 900);
      // 急救箱
      const A = MAP.aid; ctx.fillStyle = L.aid ? "#5a5a62" : "#f4f4f8"; ctx.fillRect(A.x - 34, A.y - 26, 68, 52); ctx.fillStyle = L.aid ? "#3a3a42" : "#e8423a"; ctx.fillRect(A.x - 6, A.y - 18, 12, 36); ctx.fillRect(A.x - 18, A.y - 6, 36, 12);
      text(L.aid ? "（空了）" : "急救箱", A.x, A.y - 36, "#c8c0b0", 11, 900);
      // 飲水機
      const W = MAP.cooler; ctx.fillStyle = "#c8d0d8"; ctx.fillRect(W.x - 26, W.y - 30, 52, 90); ctx.fillStyle = L.cooler ? "rgba(120,160,220,.2)" : "rgba(120,180,255,.7)"; ctx.fillRect(W.x - 20, W.y - 64, 40, 36); text(L.cooler ? "（沒水了）" : "飲水機", W.x, W.y + 76, "#c8c0b0", 11, 900);
      // 置物櫃
      for (const lk of MAP.lockers) { const open = L.lockers.includes(lk.id); ctx.fillStyle = open ? "#3a3a42" : "#5a6a7a"; ctx.fillRect(lk.x - 26, lk.y - 50, 52, 110); ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 2; ctx.strokeRect(lk.x - 26, lk.y - 50, 52, 110); ctx.fillStyle = "#2a2a30"; for (let i = 0; i < 3; i++) ctx.fillRect(lk.x - 14, lk.y - 38 + i * 6, 28, 2); text(String(lk.id + 1), lk.x, lk.y + 10, "#c8d0e8", 12, 900); }
      // 沙發
      const SF = MAP.sofa; ctx.fillStyle = "#5a3a5a"; ctx.fillRect(SF.x - 140, SF.y - 30, 280, 60); ctx.fillStyle = "#4a2a4a"; ctx.fillRect(SF.x - 150, SF.y - 50, 300, 24);
      // STAFF ONLY（第二關的後台）
      const SD = MAP.staffDoor || { x: -999, y: -999 }; ctx.fillStyle = "#2a2a30"; ctx.fillRect(SD.x - 6, SD.y - 60, 30, 120); ctx.fillStyle = "#c8a83a"; ctx.fillRect(SD.x + 14, SD.y - 6, 6, 14); text("STAFF ONLY", SD.x + 40, SD.y - 70, "#8a8a92", 11, 900);
      // 下一個遊戲的門
      const N = MAP.nextDoor; ctx.fillStyle = "#3a1a24"; ctx.fillRect(N.x - 6, N.y - 80, 40, 150); ctx.fillStyle = Math.floor(now / 500) % 2 ? "#ff2a3a" : "#3a0a10"; ctx.fillRect(N.x - 40, N.y - 120, 90, 28); text("NEXT", N.x + 4, N.y - 102, "#fff", 14, 900);
    }
    function drawTop(now) {
      const SF = MAP.sofa;
      if (Q.aje && !(LID > 1 && (Q.tolayDead || []).includes(1))) { K.rivalBox({ n: 1, col: "#3a7ac8" }, SF.x - 70, SF.y - 30, now); text("阿傑", SF.x - 70, SF.y - 58, "#c8d0e8", 11, 900); }
      if (Q.zheSaved && LID === 1) { K.rivalBox({ n: 3, col: "#8a8a92" }, SF.x + 60, SF.y - 30 + Math.sin(now / 60), now, { pale: true }); text("阿哲", SF.x + 60, SF.y - 58, "#c8b8a8", 11, 900); }
    }
    function click(p) {
      const near = (o, r = 60) => BK.hit(p, o, r);
      const V = MAP.vending;
      if (near(V, 70)) { BK.reach({ x: V.x, y: V.y + 110 }, 50, () => { if (run.gold < SODA) { toast(`洛比汽水要 ${SODA} 金幣。`); return; } if (run.hp >= api.maxHp()) { toast("現在不需要。"); return; } run.gold -= SODA; heal(0.25, "喝了一罐洛比汽水。甜得發膩"); }); return true; }
      const A = MAP.aid;
      if (near(A)) { BK.reach({ x: A.x, y: A.y + 60 }, 50, () => { if (L.aid) { toast("急救箱已經空了。"); return; } L.aid = true; heal(0.5, "用了急救箱。繃帶上印著洛比的笑臉"); }); return true; }
      const W = MAP.cooler;
      if (near(W)) { BK.reach({ x: W.x, y: W.y + 90 }, 50, () => { if (L.cooler) { toast("飲水機沒水了。"); return; } L.cooler = true; heal(0.1, "喝了幾口水"); }); return true; }
      for (const lk of MAP.lockers) if (near(lk, 34)) {
        BK.reach({ x: lk.x, y: lk.y + 80 }, 40, () => { if (L.lockers.includes(lk.id)) { toast("空的。"); return; } L.lockers.push(lk.id); const o = LOCK[lk.id]; if (o.gold) gold(o.gold, o.msg); else toast(o.msg); save(); });
        return true;
      }
      const SF = MAP.sofa;
      if (Q.aje && near({ x: SF.x - 70, y: SF.y - 30 }, 40)) { BK.reach({ x: SF.x - 70, y: SF.y + 40 }, 40, () => { if (!L.aje) { L.aje = true; gold(50, "阿傑：「你真的來了。……這個給你，我在通風管裡撿到的。」"); } else toast("阿傑：「下一個遊戲……我們真的要去嗎？」"); }); return true; }
      if (Q.zheSaved && LID === 1 && near({ x: SF.x + 60, y: SF.y - 30 }, 40)) { BK.reach({ x: SF.x + 60, y: SF.y + 40 }, 40, () => { if (!L.zhe) { L.zhe = true; save(); toast("阿哲：「……謝謝你。小萍……她還在外面等我嗎？」"); } else toast("阿哲一直盯著電視。他的手在發抖。"); }); return true; }
      if (near(MAP.tv, 90)) { toast("電視一直在播攝影棚。畫面角落，舞台上有什麼東西在動。……錄音的掌聲。"); return true; }
      const SD = MAP.staffDoor;
      const BACK = { 1: "back2", 2: "back3", 3: "back4" }[LID];
      if (SD && BACK && near(SD, 60)) { BK.reach({ x: SD.x + 50, y: SD.y }, 40, () => { if (!R.MAPS["LB51726/" + BACK]) { toast("門鎖著。"); return; } save(); api.changeScene(BACK, R.MAPS["LB51726/" + BACK].arrive, "後台"); }); return true; }
      const N = MAP.nextDoor;
      const NEXT = { 1: ["tolay", "第二個遊戲：和托萊一起玩！"], 2: ["storage", "第三個遊戲：躲貓貓！"], 3: ["lab", "第四個遊戲：博士的對對碰！"], 4: ["final", "最後一個遊戲！"] }[LID];
      if (near(N, 70) && LID > 1) { BK.reach({ x: N.x - 40, y: N.y }, 50, () => { if (!NEXT || !R.MAPS["LB51726/" + NEXT[0]]) { toast("門上的燈一閃一閃：「下一個遊戲」……門還沒開。（待補）"); return; } save(); api.changeScene(NEXT[0], R.MAPS["LB51726/" + NEXT[0]].arrive, NEXT[1]); }); return true; }
      if (near(N, 70)) { BK.reach({ x: N.x - 40, y: N.y }, 50, () => { if (R.LbTolay) { save(); api.changeScene("tolay", R.MAPS["LB51726/tolay"].arrive, "第二個遊戲：和托萊一起玩！"); } else toast("門上的燈一閃一閃：「第二個遊戲：和托萊一起玩！」……門還沒開。（製作中）"); }); return true; }
      return false;
    }
    function stageText(id, st) { if (id === K.QID && LID < 4 && ["lbTolay", "lbHide", "lbDoctor"].includes(st?.type)) return "休息室。NEXT＝下一個遊戲；STAFF ONLY＝那一關的後台（可以先去作弊）"; if (id === K.QID && LID === 4 && st?.type === "lbFinal") return "第四間休息室。NEXT＝最後一個遊戲"; return null; }
    return { update, drawFloor, drawTop, click, stageText, act: K.act };
  }
})();
