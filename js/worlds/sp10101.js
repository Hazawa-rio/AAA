/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sp10101.js": "20270101011917" });
// #SP10101 浮士德機關屋（S；使用者 12/31 整改）：探索這一邊
//   委託 SP10101-11「梅菲斯特」（歌德）：
//     fsTest：帶著梅菲斯特的核心，打贏 3 場天型軍團（核心繞著你飛）
//     fsCharge：充能爐的控制台——指針會自己往上爬、偶爾湧上一段；按洩壓閥壓回來，在綠區累積 8 秒＝臨界；衝過 100%＝過載扣血
//     fsInstall：機庫的吊架——裝上核心 → 永動的對話框「正在連接」→ 直接開打梅菲斯特（委託的 boss 步驟）
//     打倒之後：永動的對話框（戰敗的台詞；隊伍裡有霍夫曼再多一句）→ 回報歌德
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "SP10101", QID = "SP10101-11";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const D = () => R.Data?.get?.("faust") || {};
  // 正規化＝完成歌德的委託（使用者 12/31：正規化提早了——原本沒寫條件，走一走、打幾場就算探索完）
  const CMx = () => R.Commissions;
  MAP.normalized = (trip) => !!(trip?.done?.includes(QID));
  MAP.normalizeProgress = (trip) => {
    if (trip?.done?.includes(QID)) return 1;
    const cm = CMx(), c = cm?.get?.(QID); if (!c || !trip?.accepted?.includes(QID)) return 0;
    return Math.min(0.95, (cm.progressOf(trip, QID) || 0) / c.stages.length);
  };
  MAP.normalizeText = (trip) => (trip?.done?.includes(QID) ? "梅菲斯特的實驗結束了" : "完成歌德的委託「梅菲斯特」");
  const TAU = Math.PI * 2;

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc, CM, toast, text } = api, ctx = api.ctx();
    const K = R.BKit(api), DD = D(), T = DD.text || {}, Y = DD.yongdong || {};
    const q = K.q(QID);
    q.test = q.test || 0;
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#8a5a2a" });
    const inR = (p, r, m = 0) => p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m;

    // ===== 戰鬥回來 =====
    const LB = run.lastBattle;
    if (LB && LB.room === "fsFactory" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && LB.variant === "fsTenkei" && K.is(QID, "fsTest")) {
        q.test++; const need = DD.test?.need ?? 3;
        if (q.test >= need) setTimeout(() => K.adv(QID, T.testDone || ""), 600);
        else setTimeout(() => toast((T.testWin || "").replace("{n}", q.test).replace("{need}", need)), 600);
      }
      save();
    }
    // 打倒梅菲斯特之後：永動的話（使用者給的原文；隊伍裡有霍夫曼再多一句）
    if (K.is(QID, "report") && !q.ydShown && R.EiCaption) {
      q.ydShown = true; save();
      setTimeout(async () => {
        api.setBusy?.(true);
        await R.EiCaption.show({ name: "永動", fx: "gears" }, Y.defeat || "");
        if (api.CH.id === "hoffman" && Y.hoffman) await R.EiCaption.show({ name: "永動", fx: "gears" }, Y.hoffman);
        api.setBusy?.(false);
      }, 1200);
    }
    if (!q.seen) { q.seen = true; save(); setTimeout(() => toast(T.arrive || ""), 800); }

    // ===== 充能爐 =====
    let gauge = null;
    function chargePanel() {
      const C = DD.charge || {}, [g0, g1] = C.green || [82, 95];
      gauge = gauge || { v: 30, ok: 0 };
      api.openPanel(T.chargeTitle || "充能爐", `<p class="wx-p">${esc(T.chargeText || "")}</p>
        <div style="position:relative;height:26px;border:2px solid #5a4020;border-radius:6px;background:#2a2218;overflow:hidden;margin:10px 0">
          <div style="position:absolute;left:${g0}%;width:${g1 - g0}%;top:0;bottom:0;background:rgba(80,200,110,.45)"></div>
          <div style="position:absolute;left:96%;right:0;top:0;bottom:0;background:rgba(232,58,42,.55)"></div>
          <div id="fsNeedle" style="position:absolute;top:0;bottom:0;width:4px;background:#5ac8ff;box-shadow:0 0 8px #5ac8ff;left:30%"></div>
        </div>
        <p class="tv-note" id="fsGaugeTxt">臨界：0.0 / ${C.need ?? 8} 秒</p>
        <div class="tv-row"><button type="button" class="primary" data-act="fsVent">${esc(T.chargeVent || "")}</button><button type="button" class="ghost" data-act="fsStop">${esc(T.chargeStop || "")}</button></div>`);
      clearInterval(gauge.iv);
      gauge.iv = setInterval(() => {
        const nd = document.getElementById("fsNeedle"), tx = document.getElementById("fsGaugeTxt");
        if (!nd) { clearInterval(gauge.iv); return; }
        gauge.v += C.rate ?? 0.95;
        if (Math.random() < (C.surgeChance ?? 0.09)) { const [a, b] = C.surge || [6, 13]; gauge.v += a + Math.random() * (b - a); }
        if (gauge.v > 100) {
          gauge.v = 55; const hp = Math.max(1, Math.round(api.maxHp() * (C.hurt ?? 0.15))); run.hp = Math.max(1, run.hp - hp); save(); api.renderHud?.();
          api.sfx?.("sounds/explosion.mp3"); toast((T.chargeOver || "").replace("{hp}", hp));
        }
        if (gauge.v >= g0 && gauge.v <= g1) gauge.ok += 0.1;
        nd.style.left = `${Math.min(99, gauge.v)}%`;
        if (tx) tx.textContent = `臨界：${gauge.ok.toFixed(1)} / ${C.need ?? 8} 秒（${Math.round(gauge.v)}%）`;
        if (gauge.ok >= (C.need ?? 8)) { clearInterval(gauge.iv); gauge = null; api.closePanel?.(); api.sfx?.("sounds/guan-chime.mp3"); K.adv(QID, T.chargeDone || ""); }
      }, 100);
    }

    // ===== 裝上梅菲斯特 =====
    async function install() {
      api.closePanel?.();
      api.setBusy?.(true);
      api.sfx?.("sounds/hoffman-wrench.mp3");
      if (R.EiCaption) { await R.EiCaption.show({ name: "永動", fx: "gears" }, Y.connect || ""); await R.EiCaption.show({ name: "永動", fx: "gears" }, Y.split || ""); }      // 連接 → 梅菲斯特剝離了一束意識（使用者給的台詞）
      api.setBusy?.(false);
      K.adv(QID);
      const st = CM.stage(trip, QID);
      if (st?.type === "boss") api.questBattle({ id: QID, st });
    }

    // ===== 畫 =====
    function drawFloor(now, x0, y0) {
      const c = ctx;
      c.fillStyle = "#120e0a"; c.fillRect(x0, y0, 1280, 720);
      for (const r of MAP.walk) { c.fillStyle = "#3a3026"; c.fillRect(r.x, r.y, r.w, r.h); }
      // 地板的鋼板格線
      c.strokeStyle = "rgba(200,150,70,.1)"; c.lineWidth = 2;
      for (const r of MAP.walk) { for (let x = r.x; x < r.x + r.w; x += 80) { c.beginPath(); c.moveTo(x, r.y); c.lineTo(x, r.y + r.h); c.stroke(); } for (let y = r.y; y < r.y + r.h; y += 80) { c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); } }
      for (const r of Object.values(MAP.rooms)) { c.strokeStyle = "#8a6a3a"; c.lineWidth = 6; c.strokeRect(r.x, r.y, r.w, r.h); }
      // 輸送帶
      for (const cv of MAP.conveyors) {
        c.fillStyle = "#26201a"; c.fillRect(cv.x, cv.y, cv.w, cv.h);
        c.fillStyle = "rgba(200,150,70,.3)"; for (let x = cv.x - ((now / 15) % 50); x < cv.x + cv.w; x += 50) if (x > cv.x) c.fillRect(x, cv.y + 6, 24, cv.h - 12);
        for (let x = cv.x + 120 - ((now / 15) % 400); x < cv.x + cv.w; x += 400) if (x > cv.x + 20) R.Faust?.tenkei(c, x, cv.y + cv.h / 2, 16, 0, 0);      // 輸送帶上的天型骨架（還沒啟動）
      }
      // 組裝台、沖壓機等等
      for (const s of MAP.solids) { if (s === MAP.frame || s === MAP.core || s === MAP.rig) continue; c.fillStyle = "#5a4630"; c.fillRect(s.x, s.y, s.w, s.h); c.strokeStyle = "#c8a040"; c.lineWidth = 3; c.strokeRect(s.x, s.y, s.w, s.h); }
      for (const s of MAP.solids.slice(3, 6)) R.Faust?.tenkei(c, s.x + s.w / 2, s.y + s.h / 2 - 10, 22, now, s.x);      // 組裝台上吊著的天型
      // 斷掉的貓道（矮牆）
      for (const w of MAP.lowWalls) { c.fillStyle = "#1a1410"; c.fillRect(w.x, w.y, w.w, w.h); c.strokeStyle = "#c8a040"; c.setLineDash([6, 6]); c.strokeRect(w.x, w.y, w.w, w.h); c.setLineDash([]); }
      // 充能爐的爐心
      const Co = MAP.core, pulse = 0.5 + 0.5 * Math.sin(now / 400);
      c.fillStyle = "#4a3a26"; c.fillRect(Co.x, Co.y, Co.w, Co.h); c.strokeStyle = "#c8a040"; c.lineWidth = 5; c.strokeRect(Co.x, Co.y, Co.w, Co.h);
      const g = c.createRadialGradient(Co.x + Co.w / 2, Co.y + Co.h / 2, 10, Co.x + Co.w / 2, Co.y + Co.h / 2, 140); g.addColorStop(0, `rgba(120,220,255,${0.6 + 0.3 * pulse})`); g.addColorStop(1, "rgba(60,160,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(Co.x + Co.w / 2, Co.y + Co.h / 2, 140, 0, TAU); c.fill();
      c.fillStyle = "#2a2218"; c.fillRect(MAP.consoleAt.x - 40, MAP.consoleAt.y - 26, 80, 40); c.fillStyle = "#5ac8ff"; c.fillRect(MAP.consoleAt.x - 30, MAP.consoleAt.y - 18, 60, 10);
      // 臨界測試的台架
      const Rg = MAP.rig; c.fillStyle = "#2a2218"; c.fillRect(Rg.x, Rg.y, Rg.w, Rg.h); c.strokeStyle = "#e8862a"; c.lineWidth = 4; c.strokeRect(Rg.x, Rg.y, Rg.w, Rg.h);
      c.strokeStyle = "rgba(90,200,255,.4)"; for (const rr of [30, 60, 90]) { c.beginPath(); c.arc(Rg.x + Rg.w / 2, Rg.y + Rg.h / 2, rr, 0, TAU); c.stroke(); }
      // 梅菲斯特（吊在機庫中央）
      const F = MAP.frame;
      c.strokeStyle = "#6a5a40"; c.lineWidth = 4; c.beginPath(); c.moveTo(F.x + 40, F.y - 40); c.lineTo(F.x + F.w / 2, F.y + 30); c.lineTo(F.x + F.w - 40, F.y - 40); c.stroke();
      if (!(K.is(QID, "report") || trip.done.includes(QID))) R.Faust?.meph(c, F.x + F.w / 2, F.y + F.h * 0.42, 62, now, { charge: K.is(QID, "fsInstall") ? 1 : 0 });
      else { c.fillStyle = "rgba(60,50,40,.8)"; c.fillRect(F.x + 60, F.y + F.h - 80, F.w - 120, 60); text("（梅菲斯特的殘骸）", F.x + F.w / 2, F.y + F.h - 40, "#c8a070", 13, 900); }
      // 牆上的專利證書
      const Pt = MAP.patents; for (let i = 0; i < 5; i++) { c.fillStyle = "#e8dcc0"; c.fillRect(Pt.x + i * 46, Pt.y, 38, 50); c.fillStyle = "#c8302a"; c.beginPath(); c.arc(Pt.x + i * 46 + 19, Pt.y + 34, 8, 0, TAU); c.fill(); }
      // 艙室名
      for (const r of Object.values(MAP.rooms)) text(r.name, r.x + r.w / 2, r.y + 34, "rgba(232,190,110,.75)", 16, 900);
    }
    function draw(now) {
      const c = ctx;
      // 梅菲斯特的核心：臨界測試到裝上去之前，一直繞著你飛
      if (K.is(QID, "fsTest") || K.is(QID, "fsCharge") || K.is(QID, "fsInstall")) {
        const a = now / 500, x = me.x + Math.cos(a) * 38, y = me.y - 30 + Math.sin(a) * 14, hot = K.is(QID, "fsInstall") ? 1 : K.is(QID, "fsCharge") ? 0.6 : 0.3 + q.test * 0.1;
        const g = c.createRadialGradient(x, y, 2, x, y, 22); g.addColorStop(0, `rgba(200,245,255,${0.9})`); g.addColorStop(1, `rgba(60,170,255,0)`);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.fill();
        c.fillStyle = "#2a9ae8"; c.beginPath(); c.arc(x, y, 7 + hot * 3 + Math.sin(now / 80) * hot * 1.5, 0, TAU); c.fill();
        c.strokeStyle = "#e8862a"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.stroke();
      }
      // 提示
      if (K.is(QID, "fsCharge") && Math.hypot(me.x - MAP.consoleAt.x, me.y - MAP.consoleAt.y) < 360) text("充能爐的控制台", MAP.consoleAt.x, MAP.consoleAt.y - 40, "#c8e8ff", 12, 900);
      if (K.is(QID, "fsInstall") && Math.hypot(me.x - MAP.frame.x - 150, me.y - MAP.frame.y - 420) < 420) text("裝上核心", MAP.frame.x + MAP.frame.w / 2, MAP.frame.y + MAP.frame.h + 40, "#c8e8ff", 13, 900);
    }
    function drawEnemy(e, now, red) {
      const F = R.Faust; if (!F) return false;
      if (e.kind === "fsTenkei") { for (let i = 0; i < 3; i++) F.tenkei(ctx, e.x + (i - 1) * 30, e.y + (i % 2) * 10 - 10, 15, now, i + e.x); }
      else if (e.kind === "fsDoll") { for (let i = 0; i < 2; i++) F.doll(ctx, e.x + (i - 0.5) * 36, e.y, 16, now, i + e.x); }
      else return false;
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.strokeRect(e.x - 60, e.y - 40, 120, 76); }
      return true;
    }
    function stageText(id, st) {
      if (id !== QID) return null;
      if (st?.type === "fsTest") return `${st.text}（${q.test} / ${DD.test?.need ?? 3}）`;
      return null;
    }
    function mini(dot) {
      const bl = 0.5 + 0.5 * Math.sin(performance.now() / 250);
      if (K.is(QID, "fsCharge")) dot(MAP.consoleAt.x, MAP.consoleAt.y, 5, `rgba(90,200,255,${bl})`);
      if (K.is(QID, "fsInstall")) dot(MAP.frame.x + 150, MAP.frame.y + 210, 5, `rgba(90,200,255,${bl})`);
    }

    return {
      drawFloor, draw, drawEnemy, stageText, mini,
      click(p) {
        if (inR(p, MAP.frame, 20)) { K.reach({ x: MAP.frame.x + MAP.frame.w / 2, y: MAP.frame.y + MAP.frame.h + 70 }, 70, () => {
          if (K.is(QID, "fsInstall")) api.dlg(T.installTitle || "梅菲斯特", who("梅菲斯特", "梅", "#e8862a"), esc(T.install || ""), `<button type="button" class="primary" data-act="fsInstallGo">${esc(T.installBtn || "")}</button><button type="button" class="ghost" data-close>等一下</button>`, "", true);
          else api.dlg(T.installTitle || "梅菲斯特", who("梅菲斯特", "梅", "#e8862a"), esc(T.frame || ""), "", K.active(QID) ? T.frameNo || "" : "", true);
        }); return true; }
        if (Math.hypot(p.x - MAP.consoleAt.x, p.y - MAP.consoleAt.y) < 60 || inR(p, MAP.core, 10)) { K.reach({ x: MAP.consoleAt.x, y: MAP.consoleAt.y + 60 }, 70, () => { if (K.is(QID, "fsCharge")) chargePanel(); else toast(K.active(QID) ? T.reactorNo || "" : T.reactor || ""); }); return true; }
        if (Math.hypot(p.x - MAP.patents.x - 110, p.y - MAP.patents.y - 25) < 120 && p.y > MAP.patents.y - 20) { K.reach({ x: MAP.patents.x + 110, y: MAP.patents.y - 40 }, 80, () => toast(T.patent || "")); return true; }
        if (MAP.solids.slice(3, 6).some((s) => inR(p, s, 10))) { toast(T.line || ""); return true; }
        return false;
      },
      act(a) {
        if (a === "fsVent") { if (gauge) gauge.v = Math.max(0, gauge.v - (DD.charge?.vent ?? 15)); api.sfx?.("sounds/hoffman-jet.mp3"); return true; }
        if (a === "fsStop") { if (gauge) { clearInterval(gauge.iv); gauge.ok = 0; } api.closePanel?.(); return true; }
        if (a === "fsInstallGo") { install(); return true; }
        return false;
      },
      _q: () => q,
    };
  };
})();
