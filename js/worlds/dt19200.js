/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/dt19200.js": "20270101011917" });
// #DT19200 百鬼夜行的帝都（日式妖怪・B；使用者 12/28）：地圖在 js/maps/dt19200.js
//   正規化＝陪妖怪玩（使用者選的）：在稻荷神社前的狐面屋拿到狐面 → 混進百鬼夜行的隊伍，跟著走完一整圈，不被見越入道識破
//     ・跟緊自己的位置（隊伍裡空著的那一格）：離開太遠超過幾秒＝落隊 → 識破
//     ・見越入道會突然回頭（先有提示）：回頭的時候亂動＝識破；隊伍也會停下來
//     ・識破 → 和見越入道打一場（dtCaught），隊伍散掉，要重新排隊
//   走完 → 正規化＋寶物「百鬼夜行的提燈」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.DT19200, Y = R.Yokai;
  if (!MAP || !Y) return;
  const T = () => Y.D.teito || {};
  // 路線：累積長度、在 s 的位置
  const P = MAP.route, segs = [];
  let total = 0;
  for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0); segs.push({ x0, y0, x1, y1, L, s0: total }); total += L; }
  const at = (s) => { s = Math.max(0, Math.min(total, s)); for (const g of segs) if (s <= g.s0 + g.L) { const f = (s - g.s0) / g.L; return { x: g.x0 + (g.x1 - g.x0) * f, y: g.y0 + (g.y1 - g.y0) * f, dx: (g.x1 - g.x0) / g.L, dy: (g.y1 - g.y0) / g.L }; } const g = segs[segs.length - 1]; return { x: g.x1, y: g.y1, dx: 0, dy: 1 }; };
  // 隊伍：0＝見越入道（最前面），其他是妖怪；SLOT＝玩家的位置
  const MEMBERS = ["mikoshi", "chochin", "kasa", "kitsune", "hitotsume", "rokuro", "PLAYER", "kappa", "onibi", "neko", "chochin", "kasa"], GAP = 72, SLOT = MEMBERS.indexOf("PLAYER");
  const N = MEMBERS.length;

  R.WorldHooks.DT19200 = function (api) {
    const { me, run, trip, toast, save, esc } = api, ctx = api.ctx();
    const q = (trip.qdata.DT19200 = trip.qdata.DT19200 || { won: false, mask: false, lastAt: 0, tries: 0 });
    const D = Y.D.teito || {};
    // 遊戲的狀態（不存檔：離開地圖＝隊伍散掉）
    const G = { on: false, s: 0, stray: 0, look: null, nextLook: 0, lastMe: null, moved: 0, endAt: 0 };
    const SPEED = () => D.speed || 62;      // 隊伍前進的速度（每秒）
    // 識破後打完回來
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "dtCaught" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      // 使用者 12/29：打敗見越入道也算正規化，但獎勵變少（沒有提燈寶物，只有一點金幣和素材）
      if (LB.result === "win" && !q.won) {
        q.won = true; q.byFight = true;
        const gold = D.fightGold ?? 60; run.gold += gold;
        const got = (D.fightItems || []).filter(([id, n]) => R.Bag?.add?.(run.items, id, n) > 0).map(([id, n]) => `${R.Bag.get(id)?.name || id} ×${n}`);
        save(); setTimeout(() => api.dlg("百鬼夜行", { name: "見越入道", face: "入", color: "#5a4a3a" }, esc(D.winFight || "") + "<br><br>" + esc(`得到 ${gold} 金幣${got.length ? "、" + got.join("、") : ""}（走完全程的話，還會拿到寶物「百鬼夜行的提燈」）`), "", "", true), 700);
      } else save();
    }

    function start() {
      if (q.won) { toast("百鬼夜行已經走完了"); return; }
      G.on = true; G.s = GAP * N + 30; G.stray = 0; G.look = null; G.nextLook = performance.now() + 6000; G.lastMe = { x: me.x, y: me.y }; q.tries = (q.tries || 0) + 1; save();
      const slot = slotPos(); me.x = slot.x; me.y = slot.y; me.path = []; me.target = null; api.resetPaths?.();
      toast("隊伍出發了——跟緊你的位置，見越入道回頭時不要動");
    }
    function caught(why) {
      G.on = false; api.closePanel?.();
      api.dlg("被識破了！", { name: "見越入道", face: "入", color: "#5a4a3a" }, esc(why + "　" + (D.caught || "")), "", "", true);
      setTimeout(() => { api.closePanel?.(); api.ambushBattle("dtCaught"); }, 1800);
    }
    function finish() {
      G.on = false; q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykParadeLantern) { const g = R.Items.give(api.CH.id, "ykParadeLantern"); loot = "<br><br>" + esc(g.ok ? `得到寶物：${R.Items.LIST.ykParadeLantern.name}` : g.text); }
      save(); api.dlg("百鬼夜行", { name: "見越入道", face: "入", color: "#5a4a3a" }, esc(D.win || "") + loot, "", "", true);
    }
    const memberPos = (k) => at(G.s - k * GAP);
    const slotPos = () => memberPos(SLOT);
    function update(dt, now) {
      if (!G.on) return;
      // 見越入道回頭：先提示（warn），再回頭（look）
      if (!G.look && now >= G.nextLook) { G.look = { phase: "warn", t: now }; api.sfx?.("sounds/guan-chime.mp3"); }
      if (G.look) {
        const L = G.look;
        if (L.phase === "warn" && now - L.t > (D.warn || 1300)) { L.phase = "look"; L.t = now; G.moved = 0; G.lastMe = { x: me.x, y: me.y }; }
        else if (L.phase === "look") {
          G.moved += Math.hypot(me.x - G.lastMe.x, me.y - G.lastMe.y); G.lastMe = { x: me.x, y: me.y };
          if (G.moved > 10) return caught(D.caughtMove || "見越入道回頭的時候，你動了。");
          if (now - L.t > (D.look || 2200)) { G.look = null; G.nextLook = now + 4500 + Math.random() * 4500; }
          return;      // 回頭的時候隊伍停下來
        }
      }
      G.s += SPEED() * dt;
      // 跟緊自己的位置
      const sp = slotPos(), d = Math.hypot(me.x - sp.x, me.y - sp.y);
      G.stray = d > (D.slotR || 110) ? G.stray + dt : Math.max(0, G.stray - dt * 2);
      if (G.stray > (D.strayMax || 2.5)) return caught(D.caughtStray || "你離開了自己的位置，隊伍裡空了一格。");
      if (G.s - SLOT * GAP >= total) finish();
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#14121c"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      Y.ground(ctx, "dirt", 120, 160, MAP.w - 240, MAP.h - 220, now);
      ctx.fillStyle = "rgba(10,10,30,.35)"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      for (const r of MAP.roads) Y.ground(ctx, "stone", r.x, r.y, r.w, r.h, now);
      // 路面電車的軌道（大路）
      ctx.strokeStyle = "#8a8a92"; ctx.lineWidth = 4; for (const y of [880, 920]) { ctx.beginPath(); ctx.moveTo(1215, y); ctx.lineTo(2385, y); ctx.stroke(); }
      ctx.strokeStyle = "rgba(60,60,70,.8)"; ctx.lineWidth = 3; for (let x = 1220; x < 2385; x += 26) { ctx.beginPath(); ctx.moveTo(x, 874); ctx.lineTo(x, 926); ctx.stroke(); }
      // 路線（隊伍要走的路）：淡淡的狐火
      if (!q.won) { ctx.strokeStyle = "rgba(122,216,240,.18)"; ctx.lineWidth = 10; ctx.setLineDash([16, 22]); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); }
      for (const b of MAP.buildings) b.kind === "brick" ? Y.brick(ctx, b.x, b.y, b.w, b.h, now, b.sign) : Y.machiya(ctx, b.x, b.y, b.w, b.h, now, { noren: b.noren, mark: b.mark });
      // 瓦斯燈：路的兩旁
      for (const [x, y] of [[420, 300], [1200, 300], [420, 1100], [1200, 1100], [1420, 820], [2200, 820], [1420, 1600], [2200, 1600], [2420, 1100], [220, 700]]) Y.gasLamp(ctx, x, y, now);
      // 稻荷神社：小鳥居、狐狸像
      const S = MAP.shrine; Y.torii(ctx, S.x, S.y - 10, 110, 110, "#c8302a", 0.4);
      for (const k of [-1, 1]) { ctx.fillStyle = "#e8e0d0"; ctx.beginPath(); ctx.ellipse(S.x + k * 70, S.y - 20, 12, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(S.x + k * 70 - 8, S.y - 32); ctx.lineTo(S.x + k * 70 - 4, S.y - 46); ctx.lineTo(S.x + k * 70, S.y - 34); ctx.moveTo(S.x + k * 70 + 8, S.y - 32); ctx.lineTo(S.x + k * 70 + 4, S.y - 46); ctx.lineTo(S.x + k * 70, S.y - 34); ctx.fill(); }
      // 停車場的路面電車（隨機出口）
      const pt = MAP.portal; ctx.fillStyle = "#3a5a4a"; Y.rr(ctx, pt.x - 90, pt.y - 60, 180, 70, 10); ctx.fill(); ctx.fillStyle = "#e8c040"; for (let k = 0; k < 4; k++) ctx.fillRect(pt.x - 78 + k * 42, pt.y - 48, 30, 24); ctx.fillStyle = "#1a1a1a"; ctx.fillRect(pt.x - 70, pt.y + 6, 20, 10); ctx.fillRect(pt.x + 50, pt.y + 6, 20, 10);
    }
    function figure(kind, x, y, now, k) {
      if (kind === "mikoshi") { R.EnemyArt.ykMikoshi(ctx, { r: 34, alive: true, state: {} }, { x, y }, now); return; }
      if (kind === "chochin") return R.EnemyArt.ykChochin(ctx, { r: 22, alive: true, state: {} }, { x, y }, now + k * 100);
      if (kind === "kasa") return R.EnemyArt.ykKasa(ctx, { r: 20, alive: true, state: {}, def: {} }, { x, y }, now + k * 100);
      if (kind === "onibi") return R.EnemyArt.ykOnibi(ctx, { r: 18, alive: true, state: {} }, { x, y }, now + k * 100);
      Y.person(ctx, x, y, kind === "kitsune" ? "mask" : kind, { kitsune: "#c8302a", hitotsume: "#4a6aa8", rokuro: "#7a4a8a", kappa: "#3a8a5a", neko: "#5a5a5a" }[kind] || "#5a5a64", "", 22, now);
    }
    function draw(now) {
      if (G.on) {
        for (let k = N - 1; k >= 0; k--) { if (k === SLOT) continue; const p = memberPos(k); figure(MEMBERS[k], p.x, p.y, now, k); }
        // 自己的位置
        const sp = slotPos(), bad = G.stray > 0.2; ctx.strokeStyle = bad ? "rgba(229,57,53,.9)" : "rgba(122,216,240,.8)"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(sp.x, sp.y, Y.D.teito?.slotR || 110, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        // 見越入道回頭的提示
        const head = memberPos(0);
        if (G.look) {
          const warn = G.look.phase === "warn";
          api.text(warn ? "……見越入道要回頭了！" : "見越入道在看！不要動！", head.x, head.y - 150, warn ? "#ffd890" : "#ff5a4a", 18, 900);
          ctx.fillStyle = warn ? "rgba(255,216,144,.9)" : "rgba(255,90,74,.95)"; ctx.beginPath(); ctx.ellipse(head.x, head.y - 120, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#1a1a1a"; ctx.beginPath(); ctx.arc(head.x, head.y - 120, 7, 0, Math.PI * 2); ctx.fill();
        }
        // 進度
        const pr = Math.max(0, Math.min(1, (G.s - SLOT * GAP) / total));
        api.text(`百鬼夜行　${Math.round(pr * 100)}%`, me.x, me.y - 60, "#bfefff", 13, 900);
        if (G.stray > 0) api.text(`落隊 ${G.stray.toFixed(1)} 秒`, me.x, me.y - 78, "#ff8a7a", 12, 900);
      } else if (!q.won) {
        // 隊伍集合中：神社前
        const S = MAP.shrine; api.text(q.mask ? "百鬼夜行的集合處 ▲ 找狐面屋的老闆" : "狐面屋", S.x + 130, S.y - 110, "#ffd890", 13, 900);
      }
    }
    function talk(n) {
      if (n.id !== "fox") return false;
      const who = { name: n.name, face: "狐", color: "#c8302a" };
      if (q.won) { api.dlg(n.name, who, esc(D.foxDone || "")); return true; }
      if (G.on) { api.dlg(n.name, who, esc("快回隊伍裡去！")); return true; }
      if (!q.mask) { q.mask = true; save(); api.dlg(n.name, who, esc(D.foxGive || ""), `<button type="button" class="primary" data-act="dtJoin">戴上狐面，混進隊伍</button><button type="button" class="ghost" data-close>等一下</button>`, "", true); return true; }
      api.dlg(n.name, who, esc(D.foxAgain || ""), `<button type="button" class="primary" data-act="dtJoin">混進隊伍</button><button type="button" class="ghost" data-close>等一下</button>`, "", true);
      return true;
    }
    // 地圖上的妖怪群：用帶頭那隻的樣子畫
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, update, talk, drawEnemy,
      act(a) { if (a === "dtJoin") { api.closePanel?.(); start(); return true; } return false; },
      blocked() { return false; },
      speedMul() { return G.on ? 0.75 : 1; },      // 在隊伍裡走得慢一點（跟得上就好）
      mini(dot) { dot(MAP.shrine.x, MAP.shrine.y, 6, "#c8302a"); if (G.on) { const h = memberPos(0); dot(h.x, h.y, 5, "#ffd890"); } },
    };
  };
  // 正規化：走完百鬼夜行
  MAP.normalizeProgress = (trip) => (trip?.qdata?.DT19200?.won ? 1 : 0);
  MAP.normalized = (trip) => !!trip?.qdata?.DT19200?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.DT19200?.won ? (trip.qdata.DT19200.byFight ? "打敗了見越入道" : "百鬼夜行走完了") : "戴上狐面，混進百鬼夜行走完全程（不被見越入道識破）；被識破時打敗見越入道也算（獎勵比較少）");
})();
