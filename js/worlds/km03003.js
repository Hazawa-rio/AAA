/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/km03003.js": "20261231214332" });
// #KM03003 過境的旋風（日式妖怪・B；使用者 12/29）：地圖在 js/maps/km03003.js
//   正規化＝躲風走到底，再陪鐮鼬三兄弟玩一場（使用者：分段的難度、最後有輕鬆的戰鬥）
//     ・旋風從山口那頭一陣一陣橫掃過來；來之前草會先倒、葉子會先飛、頭上會出現「風來了」
//     ・風掃過你的時候，要站在稻草堆、地藏、石牆旁邊（kamaitachi.safeR）
//     ・被捲到：三隻鐮鼬照傳說演一遍「撞倒 → 劃一刀 → 擦藥」，不扣血，送回上一個躲風的地方
//     ・難度分三段（kamaitachi.stages：until＝到哪個 x 為止、speed 風速、gap 間隔、warn 預兆的秒數、double 連續兩陣的機率）
//     ・走到底 → 三兄弟現身，陪玩的戰鬥 kmTrio（spar：輸了不會死，可以再玩）；打贏＝正規化，寶物「鐮鼬的小鐮」＋鐮鼬的傷藥
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.KM03003, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.KM03003 = function (api) {
    const { me, run, trip, save, esc, toast } = api, ctx = api.ctx();
    const D = Y.D.kamaitachi || {}, ST = D.stages || [], SAFE = D.safeR || 64, PY = MAP.PY;
    const who = { name: "鐮鼬三兄弟", face: "鼬", color: "#c8a060" };
    const q = (trip.qdata.KM03003 = trip.qdata.KM03003 || { won: false, reached: false, lastAt: 0, seen: false });
    const G = { gusts: [], next: performance.now() + 3000, msg: 0 };
    const stage = () => ST.find((s) => me.x < s.until) || ST[ST.length - 1] || { speed: 600, gap: [5, 6], warn: 2 };
    const rnd = ([a, b]) => a + Math.random() * (b - a);
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "kmTrio" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at; save();
      if (LB.result === "win" && !q.won) win();
      else if (!q.won) setTimeout(() => api.dlg("鐮鼬三兄弟", who, esc(D.lose || "")), 700);
    }
    function win() {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykKamaSickle) { const g = R.Items.give(api.CH.id, "ykKamaSickle"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykKamaSickle.name}`) : g.text); }
      if (R.Bag?.add?.(run.items, "ykKamaSalve", 2) > 0) loot += "<br>" + esc("得到 鐮鼬的傷藥 ×2");
      save(); setTimeout(() => api.dlg("鐮鼬三兄弟", who, esc(D.win || "") + loot, "", "", true), 700);
    }
    const safeNow = () => MAP.shelters.some((s) => Math.hypot(me.x - s.x, me.y - s.y) < SAFE + 22);
    function caught() {
      G.gusts = []; G.next = performance.now() + 2600;
      const cp = MAP.shelters.filter((s) => s.x < me.x - 20).pop();
      const to = cp ? { x: cp.x - 50, y: PY } : MAP.start;
      api.sfx?.("sounds/ilshu-slash.mp3");
      api.dlg("被旋風捲到了", who, (D.gag || ["咻——！"]).map(esc).join("<br>") + "<br>" + esc(D.back || ""), "", "", true);
      me.x = to.x; me.y = to.y; me.path = []; me.target = null;
    }
    function update(dt, now) {
      if (q.won || q.reached) return;
      if (me.x > MAP.end.x - 150) { q.reached = true; save(); G.gusts = []; api.dlg("鐮鼬三兄弟", who, esc(D.end || ""), `<button type="button" class="primary" data-act="kmPlay">陪他們玩</button>`, "", true); return; }
      if (me.x < 420) { G.next = Math.max(G.next, now + 1500); return; }      // 還在路口：先不起風
      const S = stage();
      if (now >= G.next) {
        G.gusts.push({ x: me.x + S.speed * S.warn, sp: S.speed, warn: S.warn });
        if (S.double && Math.random() < S.double) G.gusts.push({ x: me.x + S.speed * (S.warn + 0.9), sp: S.speed, warn: S.warn });
        G.next = now + rnd(S.gap) * 1000;
      }
      for (const g of G.gusts) {
        const px = g.x; g.x -= g.sp * dt;
        if (px >= me.x && g.x < me.x) { if (safeNow()) { if (now - G.msg > 4000) { G.msg = now; toast("躲過了！"); } } else { caught(); return; } }
      }
      G.gusts = G.gusts.filter((g) => g.x > me.x - 1600);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#2a3a22"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      ctx.fillStyle = "#c8a848"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      // 稻子：風越近倒得越厲害
      const near = G.gusts.length ? Math.min(...G.gusts.map((g) => Math.abs(g.x - me.x))) : 9999;
      ctx.strokeStyle = "rgba(140,110,40,.7)"; ctx.lineWidth = 2;
      for (let k = 0; k < 900; k++) {
        const hh = Y.hash(k, 93), x = 130 + (hh % (MAP.w - 260)), y = 170 + ((hh >> 9) % (MAP.h - 240)); if (Math.abs(y - PY) < 70) continue;
        const gd = G.gusts.length ? Math.min(...G.gusts.map((g) => Math.abs(g.x - x))) : 9999, bend = Math.max(0, 1 - gd / 700) * 14;
        const sw = Math.sin(now / 300 + x / 80) * 3 - bend;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y - 10, x + sw * 1.6, y - 18); ctx.stroke();
      }
      Y.ground(ctx, "dirt", 120, PY - 60, MAP.w - 240, 120, now);      // 田埂
      // 三段的界線（立在路邊的小木牌）
      ST.forEach((s, i) => { if (s.until > MAP.w) return; ctx.fillStyle = "#6a4a2a"; ctx.fillRect(s.until - 3, PY - 100, 6, 40); ctx.fillStyle = "#e8d8b0"; ctx.fillRect(s.until - 22, PY - 118, 44, 20); api.text(["一", "二", "三"][i + 1] ? `${["一", "二", "三"][i + 1]}之風` : "", s.until, PY - 108, "#3a2214", 11, 900); });
      const pt = MAP.portal; ctx.fillStyle = "#8a8a82"; Y.rr(ctx, pt.x - 14, pt.y - 40, 28, 40, 10); ctx.fill();
      void near;
    }
    function drawShelter(s, now) {
      const x = s.x, y = s.y, safe = Math.hypot(me.x - x, me.y - y) < SAFE + 22;
      ctx.fillStyle = safe ? "rgba(140,220,140,.22)" : "rgba(255,255,255,.08)"; ctx.beginPath(); ctx.ellipse(x, y + 4, SAFE + 10, (SAFE + 10) * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      if (s.k === "hay") { ctx.fillStyle = "#d8b860"; ctx.beginPath(); ctx.moveTo(x - 30, y + 10); ctx.quadraticCurveTo(x, y - 70, x + 30, y + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24, y - 10); ctx.lineTo(x + 24, y - 10); ctx.stroke(); }
      else if (s.k === "jizo") { ctx.fillStyle = "#8a8a82"; Y.rr(ctx, x - 14, y - 44, 28, 50, 12); ctx.fill(); ctx.fillStyle = "#c8302a"; ctx.fillRect(x - 15, y - 22, 30, 9); ctx.fillStyle = "#6a6a62"; ctx.beginPath(); ctx.arc(x, y - 44, 12, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillStyle = "#7a7468"; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { Y.rr(ctx, x - 30 + i * 20 + (j % 2) * 8, y - 30 + j * 16, 18, 14, 3); ctx.fill(); } }
    }
    function draw(now) {
      for (const s of MAP.shelters) drawShelter(s, now);
      // 終點：三兄弟
      const E = MAP.end;
      for (let k = 0; k < 3; k++) Y.weasel(ctx, E.x - 30 + k * 34, E.y - 50 + (k % 2) * 16, 13, now + k * 300, ["#c8a060", "#b89050", "#d8b070"][k]);
      api.text(q.won ? "鐮鼬三兄弟（在稻草堆上打滾）" : "鐮鼬三兄弟", E.x, E.y - 90, "#3a2214", 13, 900);
    }
    function drawTop(now) {
      for (const g of G.gusts) {
        // 旋風本體：一道直的、捲著葉子的風牆
        ctx.save(); ctx.globalAlpha = 0.85;
        for (let k = 0; k < 14; k++) { const y = 200 + k * 50 + Math.sin(now / 120 + k) * 10; ctx.strokeStyle = "rgba(230,245,255,.7)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.x + Math.sin(now / 90 + k) * 10, y, 22 + (k % 3) * 6, now / 100 + k, now / 100 + k + 2.4); ctx.stroke(); }
        for (let k = 0; k < 10; k++) { const lx = g.x + 20 + ((now / 3 + k * 47) % 140), ly = 220 + ((k * 83) % 600); ctx.fillStyle = k % 2 ? "#c86a2a" : "#e8b040"; ctx.save(); ctx.translate(lx, ly); ctx.rotate(now / 100 + k); ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        ctx.restore();
        // 預兆：快到了就在頭上提醒
        const t = (g.x - me.x) / g.sp; if (t > 0 && t < g.warn + 0.2) { const k = 1 - t / (g.warn + 0.2); api.text(safeNow() ? "躲好了！" : "風來了！快躲！", me.x, me.y - 70 - k * 10, safeNow() ? "#2a6a2a" : "#c8302a", Math.round(14 + 8 * k), 900); ctx.strokeStyle = `rgba(255,255,255,${0.3 + 0.5 * k})`; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(me.x + 40 + i * 14, me.y - 30 + i * 8); ctx.lineTo(me.x + 70 + i * 14, me.y - 30 + i * 8); ctx.stroke(); } }
      }
    }
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("山間的田埂", { name: "路口的老農夫", face: "農", color: "#6a5a3a" }, esc(D.intro || "")), 900); }
    return {
      drawFloor, draw, drawTop, update,
      click(p) {
        const E = MAP.end;
        if (Math.hypot(p.x - E.x, p.y - (E.y - 40)) < 80 && q.reached) {
          api.goTo({ x: E.x - 60, y: E.y }, { type: "hook", reach: 30, fn: () => {
            if (q.won) return api.dlg("鐮鼬三兄弟", who, esc(D.done || ""));
            api.dlg("鐮鼬三兄弟", who, esc("「再來再來！」「這次不會輸了吧？」「有擦藥，不用怕！」"), `<button type="button" class="primary" data-act="kmPlay">陪他們玩</button>`, "", true);
          } });
          return true;
        }
        return false;
      },
      act(a) { if (a === "kmPlay") { api.closePanel?.(); setTimeout(() => api.ambushBattle("kmTrio"), 300); return true; } return false; },
      _dbg: () => G,      // 測試用
      mini(dot) { for (const s of MAP.shelters) dot(s.x, s.y, 3, "#8ac86a"); dot(MAP.end.x, MAP.end.y, 6, q.won ? "#8a8a8a" : "#c8a060"); for (const g of G.gusts) dot(g.x, PY, 5, "#e8f4ff"); },
    };
  };
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.KM03003; return q?.won ? 1 : q?.reached ? 0.8 : 0; };
  MAP.normalized = (trip) => !!trip?.qdata?.KM03003?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.KM03003?.won ? "陪鐮鼬三兄弟玩過了" : "看準時機躲風，走到田埂的盡頭（越後面風越快），再陪鐮鼬三兄弟玩一場");
})();
