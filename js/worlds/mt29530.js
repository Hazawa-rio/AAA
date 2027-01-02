/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/mt29530.js": "20270102104618" });
// #MT29530 退潮後的城市（S；使用者 12/29～12/30）：探索這一邊的玩法
//   月相（q.phase，0 新月 … 4 滿月）：在祭壇點月燈完成儀式就轉到那個月相 → 水位跟著變（比水位低的格子淹掉＝走不過去；崖＝高度差超過 1）
//   木筏跟著水面漂浮；站的地方被淹掉＝被沖到最近的乾地；四面都是水＝被沖回鐘樓
//   信徒獨佔滿月：教堂還在的時候，換成別的月相 revert.sec 秒之後會被拉回滿月；滿月的祭壇在教堂裡
//   正規化＝打倒教堂＋在祭壇把月亮轉到折衷的月相、讓它停在那裡（信徒的家都不淹、海的祭壇都沉在水裡）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "MT29530";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const D = () => R.Data?.get?.("tide") || {};
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  MAP.normalized = (trip) => !!trip?.qdata?.[ID]?.won;
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.[ID] || {}; return q.won ? 1 : q.churchDead ? 0.6 : 0.1; };
  MAP.normalizeText = (trip) => { const q = trip?.qdata?.[ID] || {}, T = D().text || {}; return q.won ? T.goalWon || "" : `${T.goal || ""}${q.churchDead ? "（教堂已經倒了）" : ""}`; };

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, PH = DD.phases || [], L = MAP.level, TD = R.Tide;
    const CELL = TD.CELL, COLS = TD.COLS, ROWS = TD.ROWS, FULL = PH.findIndex((p) => p.id === "full");
    const q = (trip.qdata[ID] = trip.qdata[ID] || {});
    if (!q.seed) q.seed = MAP.seed;
    if (!Number.isFinite(q.phase)) q.phase = FULL;
    const water = () => PH[q.phase]?.water ?? 0;
    const cellAt = (x, y) => { const c = Math.floor(x / CELL), r = Math.floor(y / CELL); return c < 0 || r < 0 || c >= COLS || r >= ROWS ? -1 : r * COLS + c; };
    // 使用者 1/2：漲潮退潮要有動畫——水位 lvl 慢慢漲退到月相的水位，淹到的格子、木筏的高度都跟著 lvl 走
    let lvl = water();
    const dry = (i) => i >= 0 && TD.dry(L, i, lvl);
    const eff = (i) => TD.eff(L, i, lvl);
    const churchBlock = (i) => !q.churchDead && L.church.includes(i);
    const drowned = () => L.houses.filter((i) => L.h[i] < water()).length;
    const exposed = () => L.shrines.filter((i) => L.h[i] >= water()).length;
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#5a6a8a" });

    // ===== 戰鬥回來 =====
    const LB = run.lastBattle;
    if (LB && LB.room === "mtField" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.variant === "mtChurch" && LB.result === "win" && !q.churchDead) {
        q.churchDead = true;
        const got = [];
        for (const id of DD.loot || []) if (R.Items?.LIST?.[id]) { const g = R.Items.give(api.CH.id, id); got.push(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST[id].name}`) : g.text); }
        setTimeout(() => api.dlg("退潮後的城市", who("教堂", "堂", "#8a9ab8"), esc(T.churchWon || "") + (got.length ? "<br><br>" + got.join("<br>") : ""), "", "", true), 700);
      }
    }
    save();
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("退潮後的城市", who("月之信徒", "月", "#8a8aa8"), esc(T.intro || ""), "", "", true), 900); }

    // ===== 月相 =====
    let revertLeft = DD.revert?.sec ?? 90, warned = false;
    function setPhase(p, why) {
      const before = water();
      q.phase = p; save(); api.resetPaths?.(); revertLeft = DD.revert?.sec ?? 90; warned = false;
      api.sfx?.("sounds/guan-chime.mp3");
      if (why) api.toast(why.replace("{phase}", PH[p].name).replace("{dir}", water() > before ? "漲上來" : water() < before ? "退下去" : "沒有變"));
      hud(); washCheck();
    }
    // ===== 被淹、被困住 =====
    let strandT = 0;
    function washCheck() {
      const i = cellAt(me.x, me.y);
      if (i >= 0 && dry(i) && !churchBlock(i)) return;
      // 最近的乾地（從站的地方往外找）
      let best = null, bd = 1e9;
      for (let j = 0; j < L.h.length; j++) if (dry(j) && !churchBlock(j)) { const c = TD.ctr(j), d = dist(me.x, me.y, c.x, c.y); if (d < bd) { bd = d; best = c; } }
      if (!best) best = MAP.arrive;
      me.x = best.x; me.y = best.y; me.target = null; me.then = null; api.resetPaths?.();
      const amt = Math.min(Math.max(1, Math.round(api.maxHp() * (DD.wash?.hp ?? 0.05))), Math.max(0, run.hp - 1));
      run.hp -= amt; save(); api.renderHud?.();
      api.toast((T.wash || "").replace("{hp}", amt));
    }
    // 從站的地方，在現在的水位能走到的格子
    function reach() {
      const s = cellAt(me.x, me.y), seen = new Set(s >= 0 ? [s] : []), qq = s >= 0 ? [s] : [];
      while (qq.length) { const i = qq.shift(); for (const j of TD.nb(i)) if (!seen.has(j) && dry(j) && !churchBlock(j) && Math.abs(eff(i) - eff(j)) <= 1) { seen.add(j); qq.push(j); } }
      return seen;
    }
    function strandCheck(dt) {
      if (!q.churchDead && q.phase !== FULL) { strandT = 0; return; }      // 等一下就會被拉回滿月
      const S0 = reach();
      const ok = [L.A, ...L.altars.filter((a) => !a.church || q.churchDead).map((a) => a.cell)].some((c) => S0.has(c)) || [...S0].some((i) => L.church.some((c) => TD.nb(c).includes(i)));
      if (ok) { strandT = 0; return; }
      if ((strandT += dt) > 3) { strandT = 0; me.x = MAP.arrive.x; me.y = MAP.arrive.y; me.target = null; api.resetPaths?.(); api.toast(T.stranded || ""); }
    }

    // ===== 祭壇：點月燈的儀式 =====
    let rit = null;
    function altar(a) {
      const P = PH[a.phase];
      if (a.church && !q.churchDead) return api.toast(T.altarFull || "");
      if (q.won) return api.toast(T.goalWon || "");
      const glyphs = ["☾", "☽", "●", "○", "✦", "◆"];
      const n = DD.ritual?.n || 4, order = Array.from({ length: n }, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
      rit = { a, order, step: 0, lamps: order.map((g, i) => ({ g, i })).sort(() => Math.random() - 0.5) };
      renderRit("");
    }
    function renderRit(msg) {
      const a = rit.a, P = PH[a.phase];
      const seq = rit.order.map((g, i) => `<span class="mt-seq${i < rit.step ? " on" : ""}">${g}</span>`).join("");
      const lamps = rit.lamps.map((l, k) => `<button type="button" class="ghost mt-lamp${l.done ? " on" : ""}" data-act="mtLamp" data-k="${k}" ${l.done ? "disabled" : ""}>${l.g}</button>`).join("");
      R.BoardUI.open(api, {
        title: `${P.name}的祭壇`, theme: "tide",
        who: who("祭壇", P.glyph, "#c8c8e8"), text: esc(msg || (T.altar || "").replace("{phase}", P.name) + (q.phase === a.phase ? "　" + (T.already || "").replace("{phase}", P.name) : "")),
        body: `<p class="mt-hint">照順序點亮月燈：</p><div class="mt-seqs">${seq}</div><div class="mt-lamps">${lamps}</div><p class="mt-hint">現在：${esc(PH[q.phase].name)}（水位 ${water()}）→ ${esc(P.name)}（水位 ${P.water}）</p>`,
      });
    }
    function lamp(k) {
      if (!rit) return;
      const l = rit.lamps[k];
      if (l.g !== rit.order[rit.step] || l.done) { rit.step = 0; rit.lamps.forEach((x) => (x.done = false)); api.sfx?.("sounds/slime-slam.mp3"); return renderRit(T.ritualBad || ""); }
      // 同一個圖案可能有好幾盞：點到任何一盞都算
      l.done = true; rit.step++;
      if (rit.step < rit.order.length) return renderRit("");
      const a = rit.a; rit = null;
      api.closePanel?.();
      setPhase(a.phase, T.altarDone || "");
      if (q.churchDead && !q.won) setTimeout(() => askFix(a.phase), 500);
    }
    function askFix(p) {
      const P = PH[p];
      api.dlg("折衷的月相", who("月亮", P.glyph, "#c8c8e8"), esc((T.fixAsk || "").replace("{phase}", P.name)) + `<br><small>${esc(T.hudHouse || "")}：${drowned()}　${esc(T.hudShrine || "")}：${exposed()}</small>`, `<button type="button" class="primary" data-act="mtFix">讓月亮停在這裡</button><button type="button" class="ghost" data-close>再想想</button>`, "", true);
    }
    function fix() {
      if (!q.churchDead) return api.toast(T.fixNeedChurch || "");
      const h = drowned(), s = exposed();
      if (h || s) return api.dlg("折衷的月相", who("月亮", PH[q.phase].glyph, "#c8c8e8"), esc(h && s ? (T.fixBoth || "").replace("{h}", h).replace("{s}", s) : h ? (T.fixHouse || "").replace("{n}", h) : (T.fixShrine || "").replace("{n}", s)), "", "", true);
      q.won = true; save(); api.renderHud?.(); hud();
      api.sfx?.("sounds/passion-bell.mp3");
      api.dlg("退潮後的城市", who("月亮", PH[q.phase].glyph, "#c8c8e8"), esc((T.fixOk || "").replace("{phase}", PH[q.phase].name)), "", "", true);
    }
    function challenge() {
      if (q.churchDead) return;
      api.dlg("月之教堂", who("教堂", "堂", "#8a9ab8"), esc(T.churchWarn || ""), `<button type="button" class="primary" data-act="mtFight">開戰</button><button type="button" class="ghost" data-close>先準備一下</button>`, "", true);
    }

    // ===== 畫面上的提示 =====
    let el = document.getElementById("lsHud");
    if (!el) { el = document.createElement("div"); el.id = "lsHud"; el.className = "ls-hud"; document.body.appendChild(el); }
    function hud() {
      if (api.isBusy()) { el.style.display = "none"; return; }
      el.style.display = "";
      const P = PH[q.phase], moving = Math.abs(water() - lvl) > 0.01 ? `<span class="ls-bell"><b style="color:#9ad8ff">${water() > lvl ? "漲潮中 ↑" : "退潮中 ↓"}</b></span>` : "", rv = !q.churchDead && q.phase !== FULL ? `<span class="ls-bell">${revertLeft <= (DD.revert?.warn ?? 15) ? "<b style=\"color:#ff8a7a\">" : ""}被拉回滿月 ${Math.ceil(revertLeft)}s${revertLeft <= (DD.revert?.warn ?? 15) ? "</b>" : ""}</span>` : "";
      el.innerHTML = `<div class="ls-row"><b>${esc(P.glyph)} ${esc(P.name)}</b><span class="ls-doc">水位 ${P.water}</span><span>${esc(T.hudHouse || "")} <b style="color:${drowned() ? "#ff8a7a" : "#a8e8a8"}">${drowned()}</b></span><span>${esc(T.hudShrine || "")} <b style="color:${exposed() ? "#ff8a7a" : "#a8e8a8"}">${exposed()}</b></span>${q.won ? "<span class=\"ls-doc\">折衷</span>" : ""}${moving}${rv}</div>`;
    }
    hud();
    const hudTimer = setInterval(hud, 400);

    // ===== 每一格 =====
    function update(dt) {
      dt = Math.min(0.1, dt || 0.016);
      if (api.isBusy()) return;
      // 漲潮、退潮：每秒 speed 層；跨過整數的時候（某一層淹掉或露出來）重算路線
      const tw = water();
      if (Math.abs(tw - lvl) > 1e-3) {
        const before = Math.floor(lvl + 1e-6), sp = (DD.tide?.speed ?? 0.45) * dt;
        lvl = tw > lvl ? Math.min(tw, lvl + sp) : Math.max(tw, lvl - sp);
        if (Math.floor(lvl + 1e-6) !== before || lvl === tw) api.resetPaths?.();
        if ((tideSfx -= dt) <= 0) { tideSfx = 1.6; api.sfx?.("sounds/slime-move.mp3"); }
      }
      if (!q.churchDead && q.phase !== FULL) {
        revertLeft -= dt;
        if (!warned && revertLeft <= (DD.revert?.warn ?? 15)) { warned = true; api.toast((T.revertWarn || "").replace("{sec}", Math.ceil(revertLeft))); }
        if (revertLeft <= 0) setPhase(FULL, T.revert || "");
      }
      washCheck(); strandCheck(dt);
      if (!q.churchDead && !warnedChurch) { const C = MAP.churchRect; if (me.x > C.x - 70 && me.x < C.x + C.w + 70 && me.y > C.y - 70 && me.y < C.y + C.h + 70) { warnedChurch = true; challenge(); } }
    }
    let warnedChurch = false, tideSfx = 0;

    // ===== 畫 =====
    const HC = ["#2e3a40", "#4a5a5a", "#6a7468", "#8e8c7a", "#b8b29a"];      // 高度 0～4 的地面
    function drawFloor(now) {
      const c = ctx;
      c.fillStyle = "#0e1a28"; c.fillRect(0, 0, MAP.w, MAP.h);
      for (let i = 0; i < L.h.length; i++) {
        const { x, y } = TD.ctr(i), x0 = x - CELL / 2, y0 = y - CELL / 2, h = L.h[i];
        if (L.raft[i]) { c.fillStyle = "#24343c"; c.fillRect(x0, y0, CELL, CELL); continue; }
        if (h < 0) { c.fillStyle = "#0a1826"; c.fillRect(x0, y0, CELL, CELL); c.strokeStyle = "rgba(0,0,0,.6)"; c.lineWidth = 10; c.strokeRect(x0 + 5, y0 + 5, CELL - 10, CELL - 10); continue; }      // 深溝
        c.fillStyle = HC[h]; c.fillRect(x0, y0, CELL, CELL);
        // 高的地方是屋頂（瓦片），低的地方是被泡過的街道（藤壺、海草）
        if (h >= 3) { c.strokeStyle = "rgba(60,40,30,.35)"; c.lineWidth = 2; for (let k = 16; k < CELL; k += 22) { c.beginPath(); c.moveTo(x0 + 4, y0 + k); c.lineTo(x0 + CELL - 4, y0 + k); c.stroke(); } }
        else { c.fillStyle = "rgba(40,80,60,.35)"; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x0 + ((i * 37 + k * 53) % CELL), y0 + ((i * 59 + k * 31) % CELL), 10, 4, k, 0, TAU); c.fill(); } }
        // 高度的刻痕（每一層一條，看得出幾層高）
        c.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < h; k++) c.fillRect(x0 + 6, y0 + 6 + k * 6, 14, 3);
      }
      // 階梯（差 1，細線）、崖（差 2 以上，粗的黑線）
      for (let i = 0; i < L.h.length; i++) for (const j of [i + 1, i + COLS]) {
        if (j >= L.h.length || (j === i + 1 && (i + 1) % COLS === 0) || L.raft[i] || L.raft[j]) continue;
        const d = Math.abs(L.h[i] - L.h[j]); if (!d) continue;
        const a = TD.ctr(i), b = TD.ctr(j), vert = j === i + 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        c.strokeStyle = d >= 2 ? "#0a0a10" : "rgba(20,20,30,.45)"; c.lineWidth = d >= 2 ? 7 : 2;
        c.beginPath(); if (vert) { c.moveTo(mx, my - CELL / 2); c.lineTo(mx, my + CELL / 2); } else { c.moveTo(mx - CELL / 2, my); c.lineTo(mx + CELL / 2, my); } c.stroke();
      }
      // 水
      for (let i = 0; i < L.h.length; i++) {
        const { x, y } = TD.ctr(i), h = L.h[i];
        const depth = Math.max(lvl, 0) - h + (h < 0 ? 0.6 : 0); if (depth <= 0.02) continue;
        c.fillStyle = `rgba(30,80,130,${Math.min(0.85, 0.35 + depth * 0.14)})`; c.fillRect(x - CELL / 2, y - CELL / 2, CELL, CELL);
        // 剛淹上來的地方：水邊的白色浪花（漲退的時候看得到水面在移動）
        if (depth < 0.6 && h >= 0) { c.strokeStyle = `rgba(230,245,255,${0.55 * (1 - depth / 0.6)})`; c.lineWidth = 6; c.setLineDash([18, 12]); c.lineDashOffset = -now / 40; c.strokeRect(x - CELL / 2 + 8, y - CELL / 2 + 8, CELL - 16, CELL - 16); c.setLineDash([]); }
        c.strokeStyle = "rgba(190,220,250,.25)"; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const yy = y - CELL / 2 + 40 + k * 60 + Math.sin(now / 600 + i + k) * 6; c.beginPath(); c.moveTo(x - CELL / 2 + 20, yy); c.quadraticCurveTo(x, yy - 8, x + CELL / 2 - 20, yy); c.stroke(); }
      }
      // 木筏（跟著水面浮起來）
      for (let i = 0; i < L.h.length; i++) if (L.raft[i]) {
        const { x, y } = TD.ctr(i), up = Math.max(L.h[i], lvl), bob = lvl > L.h[i] ? Math.sin(now / 500 + i) * 3 : 0, s = 150 + (up - Math.max(0, L.h[i])) * 4;      // 浮得越高畫得越大一點
        c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(x - s / 2 + 6, y - s / 2 + 8, s, s);
        c.fillStyle = "#8a6a42"; for (let k = 0; k < 6; k++) { c.fillRect(x - s / 2, y - s / 2 + k * (s / 6) + bob, s, s / 6 - 3); }
        c.fillStyle = "#5a4228"; c.fillRect(x - s / 2 + 12, y - s / 2 + bob, 8, s); c.fillRect(x + s / 2 - 20, y - s / 2 + bob, 8, s);
        c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < Math.max(0, Math.round(up)); k++) c.fillRect(x - s / 2 + 26, y - s / 2 + 8 + k * 6 + bob, 14, 3);
      }
    }
    function draw(now) {
      const c = ctx;
      // 信徒的家（窗亮著＝沒淹；淹掉了窗就黑了）
      for (const i of L.houses) {
        const { x, y } = TD.ctr(i), wet = L.h[i] < water();
        c.fillStyle = "#d8d0c0"; c.fillRect(x - 46, y - 30, 92, 64); c.fillStyle = "#5a6a8a"; c.beginPath(); c.moveTo(x - 56, y - 30); c.lineTo(x, y - 70); c.lineTo(x + 56, y - 30); c.closePath(); c.fill();
        for (const dx of [-24, 24]) { c.fillStyle = wet ? "#1a2a3a" : `rgba(255,220,120,${0.8 + 0.2 * Math.sin(now / 300 + i + dx)})`; c.fillRect(x + dx - 10, y - 16, 20, 18); }
        TD_moon(c, x, y - 48, 8, PH[q.phase] ? q.phase / (PH.length - 1) : 1);
        if (dist(me.x, me.y, x, y) < 320) api.text(wet ? "被淹掉的家" : "信徒的家", x, y + 50, wet ? "#ff9a8a" : "#f4e8c0", 11, 800);
      }
      // 海的祭壇（露出來＝在哭；沉在水裡＝安靜）
      for (const i of L.shrines) {
        const { x, y } = TD.ctr(i), out = L.h[i] >= water();
        c.fillStyle = "#8a6a6a"; c.beginPath(); c.ellipse(x, y + 6, 44, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#c86a7a"; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x - 30 + k * 15, y); c.lineTo(x - 36 + k * 15 + Math.sin(now / 400 + k) * 3, y - 30 - (k % 2) * 12); c.lineTo(x - 24 + k * 15, y); c.fill(); }
        if (out) { c.strokeStyle = `rgba(255,120,120,${0.4 + 0.3 * Math.sin(now / 200 + i)})`; c.lineWidth = 3; for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(x, y - 10, 50 + ((now / 20 + k * 30) % 60), 0, TAU); c.stroke(); } }
        if (dist(me.x, me.y, x, y) < 320) api.text(out ? "露出來的海的祭壇（在哭）" : "海的祭壇（沉在水裡）", x, y + 40, out ? "#ff9a8a" : "#a8d8f8", 11, 800);
      }
      // 祭壇
      for (const a of L.altars) {
        const { x, y } = TD.ctr(a.cell), P = PH[a.phase];
        if (a.church && !q.churchDead) continue;
        c.fillStyle = "#9a9ab0"; c.beginPath(); c.ellipse(x, y + 8, 50, 22, 0, 0, TAU); c.fill(); c.fillStyle = "#c8c8d8"; c.fillRect(x - 30, y - 28, 60, 36);
        TD_moon(c, x, y - 10, 14, a.phase / (PH.length - 1));
        for (let k = 0; k < 4; k++) { const ang = (k / 4) * TAU + now / 2000; c.fillStyle = q.phase === a.phase ? "#ffe8a0" : "#6a6a80"; c.beginPath(); c.arc(x + Math.cos(ang) * 46, y + 8 + Math.sin(ang) * 20, 5, 0, TAU); c.fill(); }
        if (dist(me.x, me.y, x, y) < 380) api.text(`${P.name}的祭壇`, x, y - 44, q.phase === a.phase ? "#ffe8a0" : "#e8e8f8", 12, 900);
      }
      // 教堂
      const C = MAP.churchRect, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      if (!q.churchDead) { R.Tide.church(c, cx, cy + 30, 120, now, false, Math.max(0, water() - 0) / 5); api.text("月之教堂", cx, C.y + 10, "#e8e8ff", 15, 900); }
      else { c.fillStyle = "#6a7088"; for (let k = 0; k < 7; k++) { c.save(); c.translate(cx - 120 + k * 40, cy + 40 + (k % 3) * 20); c.rotate(k * 0.7); c.fillRect(-26, -10, 52, 20); c.restore(); } }
    }
    const TD_moon = (c, x, y, s, k) => R.Tide.moon(c, x, y, s, k);
    function drawEnemy(e, now, red) {
      const lead = DD.groups?.[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, hp: 1, maxHp: 1, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, TAU); ctx.stroke(); }
      return true;
    }

    return {
      drawFloor, draw, drawEnemy, update,
      // 擋路：身體碰到的格子有被淹的、或跨在崖上（高度差 > 1），就走不過去；教堂還在的時候，教堂的地基是建築
      blocked(x, y, h) {
        const cs = new Set();
        for (const [dx, dy] of [[-h, -h], [h, -h], [-h, h], [h, h], [0, 0]]) { const i = cellAt(x + dx, y + dy); if (i < 0) return true; cs.add(i); }
        let lo = 9, hi = -9;
        for (const i of cs) { if (!dry(i) || churchBlock(i)) return true; const e0 = eff(i); lo = Math.min(lo, e0); hi = Math.max(hi, e0); }
        return hi - lo > 1;
      },
      click(p) {
        for (const a of L.altars) { const c0 = TD.ctr(a.cell); if (dist(p.x, p.y, c0.x, c0.y) < 60) { if (a.church && !q.churchDead) { api.toast(T.altarFull || ""); return true; } api.goTo({ x: c0.x, y: c0.y + 50 }, { type: "hook", reach: 40, fn: () => altar(a) }); return true; } }
        const C = MAP.churchRect; if (!q.churchDead && p.x > C.x && p.x < C.x + C.w && p.y > C.y && p.y < C.y + C.h) { api.goTo({ x: C.x + C.w / 2, y: C.y + C.h + 40 }, { type: "hook", reach: 60, fn: challenge }); return true; }
        return false;
      },
      act(a, b) {
        if (a === "mtLamp") { lamp(+b.dataset.k); return true; }
        if (a === "mtFix") { api.closePanel?.(); setTimeout(fix, 150); return true; }
        if (a === "mtFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle("mtChurch"), 200); return true; }
        return false;
      },
      mini(dot) {
        for (const a of L.altars) { const c0 = TD.ctr(a.cell); dot(c0.x, c0.y, 5, q.phase === a.phase ? "#ffe8a0" : "#c8c8e8"); }
        for (const i of L.houses) { const c0 = TD.ctr(i); dot(c0.x, c0.y, 3, L.h[i] < water() ? "#ff7a6a" : "#f4d890"); }
        for (const i of L.shrines) { const c0 = TD.ctr(i); dot(c0.x, c0.y, 3, L.h[i] >= water() ? "#ff7a6a" : "#7ac8f8"); }
        const C = MAP.churchRect; dot(C.x + C.w / 2, C.y + C.h / 2, 7, q.churchDead ? "#6a6a6a" : "#e8402a");
      },
      _q: () => q, _setPhase: setPhase, _fix: fix, _lvl: () => lvl,
    };
  };
})();
