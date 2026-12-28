/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/mf06666.js": "20261229032219" });
// #MF06666 魔王軍的前線要塞（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   潛行：守衛照路線巡邏，前方有視線的扇形（帳篷、箱子會擋住視線）。被看到時警戒值上升（畫面下方的量表）；
//     小步走（點近的地方）視線比較短、站著不動更短；警戒值滿了＝警鐘：一場戰鬥，打完之後警戒值降一半、守衛回到路線上
//   碰到守衛＝戰鬥（巡邏的獸人兵）
//   正規化（兩條路）：① 偷走指揮帳篷桌上的攻城計畫，從南邊的破洞逃出去 ② 破壞三台投石機（站在旁邊幾秒，會發出聲音）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.MF06666 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), IS = R.Isekai, FT = IS.D.fort;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.mf = trip.qdata.mf || { plan: false, escaped: false, cat: [0, 0, 0], alert: 0 });
    const G = MAP.guards.map((g, k) => ({ path: g.path, i: 1, x: g.path[0][0], y: g.path[0][1], a: 0, look: 0, id: k }));
    const blockers = [...MAP.tents, MAP.command, ...MAP.crates];
    const segHit = (ax, ay, bx, by, r) => { // 線段和矩形相交
      const t0 = [0], t1 = [1], dx = bx - ax, dy = by - ay;
      const clip = (p, qq) => { if (p === 0) return qq >= 0; const t = qq / p; if (p < 0) { if (t > t1[0]) return false; if (t > t0[0]) t0[0] = t; } else { if (t < t0[0]) return false; if (t < t1[0]) t1[0] = t; } return true; };
      return clip(-dx, ax - r.x) && clip(dx, r.x + r.w - ax) && clip(-dy, ay - r.y) && clip(dy, r.y + r.h - ay) && t0[0] <= t1[0];
    };
    const seen = (g) => {
      const d = dist(g.x, g.y, me.x, me.y), still = !me.target, rng = still ? FT.stillRange : api.shortStep() ? FT.sneakRange : FT.range;
      if (d > rng) return false;
      let da = Math.abs(Math.atan2(me.y - g.y, me.x - g.x) - g.a); if (da > Math.PI) da = Math.PI * 2 - da;
      if (da > (FT.half * Math.PI) / 180) return false;
      return !blockers.some((b) => segHit(g.x, g.y, me.x, me.y, b));
    };
    let sab = null, alarmed = false, saveT = 0;
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; if (LB.variant === "alarm") q.alert = 0.5; save(); }
    function click(p) {
      const k = MAP.catapults.findIndex((c) => dist(c.x, c.y, p.x, p.y) < 70);
      if (k >= 0) { if (q.cat[k]) { toast("這台已經壞了"); return true; } api.goTo({ x: MAP.catapults[k].x, y: MAP.catapults[k].y + 70 }, { type: "hook", reach: 50, fn: () => { sab = { k, t: 0 }; toast("開始破壞投石機的絞盤……別離開"); } }); return true; }
      const C0 = MAP.command;
      if (p.x > C0.x && p.x < C0.x + C0.w && p.y > C0.y && p.y < C0.y + C0.h) {
        if (q.plan) { toast("攻城計畫已經在你手上了"); return true; }
        api.goTo({ x: C0.x + C0.w / 2, y: C0.y + C0.h + 30 }, { type: "hook", reach: 50, fn: () => { q.plan = true; save(); toast("拿到了攻城計畫！從南邊圍牆的破洞逃出去"); } });
        return true;
      }
      return false;
    }
    function update(dt) {
      if (api.isBusy()) return;
      // 守衛巡邏
      for (const g of G) {
        g.i %= g.path.length; const [tx, ty] = g.path[g.i], d = dist(g.x, g.y, tx, ty);
        if (g.look > 0) { g.look -= dt; g.a += Math.sin(g.look * 3) * dt * 1.2; }
        else if (d < 4) { g.i = (g.i + 1) % g.path.length; g.look = 1.2; }
        else { const ta = Math.atan2(ty - g.y, tx - g.x); let da = ta - g.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; g.a += Math.max(-dt * 4, Math.min(dt * 4, da)); g.x += Math.cos(ta) * Math.min(d, FT.guardSpeed * dt); g.y += Math.sin(ta) * Math.min(d, FT.guardSpeed * dt); }
        if (dist(g.x, g.y, me.x, me.y) < 42) { g.x -= Math.cos(g.a) * 60; g.y -= Math.sin(g.a) * 60; api.ambushBattle("orcs"); return; }
      }
      // 視線
      const any = G.some(seen);
      if (any) q.alert = Math.min(1, q.alert + FT.see * dt * (me.target && !api.shortStep() ? FT.moveMul : 1)); else q.alert = Math.max(0, q.alert - FT.calm * dt);
      if (q.alert >= 1 && !alarmed) { alarmed = true; q.alert = 1; save(); toast("被發現了！警鐘噹噹噹地響了起來！"); api.sfx?.("sounds/boss-electric.mp3"); setTimeout(() => api.ambushBattle("alarm"), 500); return; }
      // 破壞投石機
      if (sab) { const C0 = MAP.catapults[sab.k]; if (dist(me.x, me.y, C0.x, C0.y) > 110) { sab = null; toast("離開了——破壞中斷"); } else if ((sab.t += dt) >= FT.sabotage) { q.cat[sab.k] = 1; if (G.some((g) => dist(g.x, g.y, me.x, me.y) < 520)) q.alert = Math.min(0.99, q.alert + FT.noise); save(); toast(`「喀啦——」投石機的絞盤斷了（${q.cat.filter(Boolean).length} / 3）`); api.sfx?.("sounds/slime-slam.mp3"); sab = null; } }
      // 帶著計畫逃出去
      if (q.plan && !q.escaped && me.y > 1960) { q.escaped = true; save(); toast("帶著攻城計畫逃出了要塞！"); }
      if ((saveT += dt) > 2) { saveT = 0; save(); }
      renderBar();
    }
    let bar = null;
    function renderBar() {
      if (!bar) { bar = document.createElement("div"); bar.className = "et-bar"; document.body.appendChild(bar); const pnl = document.getElementById("wxPanel"), sync = () => bar.classList.toggle("hide", !!pnl && !pnl.classList.contains("hidden")); if (pnl) new MutationObserver(sync).observe(pnl, { attributes: true, attributeFilter: ["class"] }); sync(); }
      bar.innerHTML = `<div class="et-meter"><b>警戒</b><span><i style="width:${Math.round(q.alert * 100)}%;background:linear-gradient(90deg,#f2d048,#e8202a)"></i></span><small>${sab ? `破壞中 ${Math.round((sab.t / FT.sabotage) * 100)}%` : q.plan ? "帶著攻城計畫" : "小步走比較不容易被看到"}</small></div>`;
    }
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "grass", x0, y0, 1280, 720, now);
      IS.ground(ctx, "dirt", 340, 240, 2320, 1620, now);
      for (const Wl of MAP.wall) { ctx.fillStyle = "#7a5a3a"; ctx.fillRect(Wl.x, Wl.y, Wl.w, Wl.h); ctx.fillStyle = "#5a3e22"; const v = Wl.h > Wl.w; for (let k = 0; k < (v ? Wl.h : Wl.w); k += 24) { if (v) ctx.fillRect(Wl.x, Wl.y + k, Wl.w, 4); else ctx.fillRect(Wl.x + k, Wl.y, 4, Wl.h); } }
      for (const T0 of MAP.tents) { ctx.fillStyle = "#5a2a2a"; ctx.beginPath(); ctx.moveTo(T0.x, T0.y + T0.h); ctx.lineTo(T0.x + T0.w / 2, T0.y); ctx.lineTo(T0.x + T0.w, T0.y + T0.h); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#2a1414"; ctx.beginPath(); ctx.moveTo(T0.x + T0.w / 2 - 16, T0.y + T0.h); ctx.lineTo(T0.x + T0.w / 2, T0.y + T0.h * 0.5); ctx.lineTo(T0.x + T0.w / 2 + 16, T0.y + T0.h); ctx.fill(); }
      const C0 = MAP.command; ctx.fillStyle = "#3a1a3a"; ctx.beginPath(); ctx.moveTo(C0.x, C0.y + C0.h); ctx.lineTo(C0.x + 30, C0.y + 30); ctx.lineTo(C0.x + C0.w / 2, C0.y - 20); ctx.lineTo(C0.x + C0.w - 30, C0.y + 30); ctx.lineTo(C0.x + C0.w, C0.y + C0.h); ctx.closePath(); ctx.fill();
      IS.banner(ctx, C0.x + C0.w / 2, C0.y - 10, "#3a1a3a", "魔", now); text(q.plan ? "（攻城計畫被偷走了）" : "指揮帳篷（攻城計畫）", C0.x + C0.w / 2, C0.y + C0.h + 18, "#f2e2c0", 12, 900);
      for (const B of MAP.crates) { ctx.fillStyle = "#a8784a"; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 3; ctx.strokeRect(B.x, B.y, B.w, B.h); }
      MAP.catapults.forEach((C1, k) => { const br = q.cat[k]; ctx.fillStyle = "#6a4a2a"; ctx.fillRect(C1.x - 60, C1.y - 10, 120, 40); ctx.fillStyle = "#3a3a44"; for (const dx of [-44, 44]) { ctx.beginPath(); ctx.arc(C1.x + dx, C1.y + 32, 14, 0, Math.PI * 2); ctx.fill(); } ctx.strokeStyle = "#5a3e22"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(C1.x - 20, C1.y); ctx.lineTo(br ? C1.x + 30 : C1.x + 40, br ? C1.y + 20 : C1.y - 80); ctx.stroke(); if (br) text("壞掉了", C1.x, C1.y - 50, "#8ae88a", 12, 900); else text("投石機", C1.x, C1.y - 96, "#f2e2c0", 12, 900); if (sab && sab.k === k) { ctx.strokeStyle = "#f2d048"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(C1.x, C1.y, 70, -Math.PI / 2, -Math.PI / 2 + (sab.t / FT.sabotage) * Math.PI * 2); ctx.stroke(); } });
      ctx.fillStyle = "#3a2a1a"; ctx.fillRect(1380, 1860, 240, 40); text("圍牆的破洞", 1500, 1930, "#f2e2c0", 12, 900);
    }
    function draw(now) {
      const half = (FT.half * Math.PI) / 180;
      for (const g of G) {
        const rng = !me.target ? FT.stillRange : api.shortStep() ? FT.sneakRange : FT.range, sees = seen(g);
        ctx.fillStyle = sees ? "rgba(229,57,53,.25)" : "rgba(255,240,160,.16)"; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.arc(g.x, g.y, FT.range, g.a - half, g.a + half); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(255,240,160,.35)"; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(g.x, g.y, rng, g.a - half, g.a + half); ctx.stroke(); ctx.setLineDash([]);
        R.EnemyArt.isOrc(ctx, { r: 22, x: g.x, alive: true, def: {} }, { x: g.x, y: g.y }, now);
        if (sees) text("！", g.x, g.y - 46, "#e53935", 22, 900);
      }
      for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
      if (q.plan) { ctx.fillStyle = "#f2e2c0"; ctx.fillRect(me.x + 16, me.y - 34, 18, 14); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2; ctx.strokeRect(me.x + 16, me.y - 34, 18, 14); }
    }
    function mini(dot) { for (const g of G) dot(g.x, g.y, 3.5, "#e53935"); MAP.catapults.forEach((c, k) => dot(c.x, c.y, 4, q.cat[k] ? "#8ae88a" : "#c8a06a")); dot(MAP.command.x + 140, MAP.command.y + 100, 4, q.plan ? "#8ae88a" : "#f2d048"); }
    renderBar();
    return { update, click, draw, drawFloor, mini, _api: api, dbg: { q, G, seen } };
  };
})();
