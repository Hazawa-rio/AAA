/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/kp07070.js": "20261229032521" });
// #KP07070 河童的相撲沼（日式妖怪・C；使用者 12/29）：地圖在 js/maps/kp07070.js
//   正規化＝陪妖怪玩：點河童的橫綱・川太郎 → 先選要不要「行禮」（河童一定會回禮，頭頂盤子的水就灑了＝他變弱）→ 上土俵比相撲（kpSumo／kpSumoBow）
//     把他推出土俵＝贏；打倒他也算。兩種都拿到寶物「河童的皿」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.KP07070, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.KP07070 = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const q = (trip.qdata.KP07070 = trip.qdata.KP07070 || { won: false, lastAt: 0 });
    const D = Y.D.kappa || {}, who = { name: "川太郎", face: "河", color: "#2a7a4a" };
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && (LB.variant === "kpSumo" || LB.variant === "kpSumoBow") && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && !q.won) win(LB.sumoPush ? D.winPush : D.winFight);
      save();
    }
    function win(text) {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykKappaPlate) { const g = R.Items.give(api.CH.id, "ykKappaPlate"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykKappaPlate.name}`) : g.text); }
      save(); setTimeout(() => api.dlg("川太郎", who, esc(text || "") + loot, "", "", true), 500);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#2a3a2a"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      ctx.fillStyle = "#4a6a3a"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      for (let k = 0; k < 160; k++) { const hh = Y.hash(k, 21); ctx.fillStyle = "rgba(90,130,70,.6)"; ctx.fillRect(140 + (hh % (MAP.w - 280)), 180 + ((hh >> 8) % (MAP.h - 260)), 3, 7); }
      // 小河＋太鼓橋
      const Rv = MAP.river; Y.ground(ctx, "water", 120, Rv.y, MAP.w - 240, Rv.h, now);
      ctx.fillStyle = "rgba(110,150,90,.9)"; for (let x = 140; x < MAP.w - 140; x += 46) { ctx.beginPath(); ctx.ellipse(x, Rv.y - 4, 18, 6, 0, 0, Math.PI * 2); ctx.ellipse(x + 20, Rv.y + Rv.h + 4, 18, 6, 0, 0, Math.PI * 2); ctx.fill(); }      // 河岸的草
      for (const b of MAP.bridges) Y.bridge(ctx, b.x + b.w / 2, Rv.y + Rv.h / 2, b.w, Rv.h + 40);
      // 小黃瓜田
      const F = MAP.field; ctx.fillStyle = "#5a4a2e"; ctx.fillRect(F.x, F.y, F.w, F.h);
      for (let r = 0; r < 6; r++) { const y = F.y + 30 + r * 56; ctx.strokeStyle = "#8a7a4a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(F.x + 16, y - 26); ctx.lineTo(F.x + F.w - 16, y - 26); ctx.stroke();
        for (let x = F.x + 30; x < F.x + F.w - 20; x += 40) { ctx.fillStyle = "#3a8a3a"; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#6ab84a"; ctx.fillRect(x - 2, y + 4, 4, 14); } }
      for (const h of MAP.houses) Y.machiya(ctx, h.x, h.y, h.w, h.h, now, { noren: h.noren, mark: h.mark, lit: false, roof: "#5a4a2a" });
      for (const [x, y] of [[300, 700], [900, 700], [1300, 700], [1900, 700]]) Y.willow(ctx, x, y, 1, now);
      // 河邊的土俵（四根柱子、屋頂）
      const Dh = MAP.dohyo; Y.dohyo(ctx, Dh.x, Dh.y, Dh.r, now);
      for (const [dx, dy, c] of [[-1, -1, "#1a1a1a"], [1, -1, "#c8302a"], [1, 1, "#f4ecd8"], [-1, 1, "#3a6ab8"]]) { ctx.fillStyle = c; ctx.fillRect(Dh.x + dx * (Dh.r + 40) - 8, Dh.y + dy * (Dh.r + 40) - 70, 16, 80); }      // 四色的房（柱）
      ctx.fillStyle = "#1a1210"; ctx.fillRect(Dh.x - 90, Dh.y - Dh.r - 140, 180, 26); api.text("河童相撲・土俵", Dh.x, Dh.y - Dh.r - 127, "#ffe8b0", 15, 900);
      // 渡船場（隨機出口）
      const pt = MAP.portal; ctx.fillStyle = "#6a4a2a"; ctx.fillRect(pt.x - 70, pt.y - 10, 140, 40); ctx.fillStyle = "#8a6a3a"; ctx.beginPath(); ctx.moveTo(pt.x - 60, pt.y + 40); ctx.lineTo(pt.x + 60, pt.y + 40); ctx.lineTo(pt.x + 44, pt.y + 64); ctx.lineTo(pt.x - 44, pt.y + 64); ctx.closePath(); ctx.fill();
    }
    function draw(now) {
      const K = MAP.kappa;
      R.EnemyArt.ykKappaBoss(ctx, { r: 34, alive: true, state: {}, def: { color: "#2a7a4a" } }, K, now);
      api.text(q.won ? "川太郎（在做四股）" : "河童的橫綱・川太郎", K.x, K.y - 66, "#ffe8b0", 15, 900);
      if (!q.won && Math.hypot(me.x - K.x, me.y - K.y) < 240) api.text("點他比相撲 ▲", K.x, K.y + 50, "#ffe8b0", 13, 900);
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, drawEnemy,
      click(p) {
        const K = MAP.kappa;
        if (Math.hypot(p.x - K.x, p.y - K.y) < 60) {
          api.goTo({ x: K.x, y: K.y + 70 }, { type: "hook", reach: 20, fn: () => {
            if (q.won) return api.dlg("川太郎", who, esc(D.done || ""));
            api.dlg("川太郎", who, esc(`${D.invite || ""}　${D.bowAsk || ""}`), `<button type="button" class="primary" data-act="kpBow">先行個禮</button><button type="button" class="primary" data-act="kpGo">直接上土俵</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
          } });
          return true;
        }
        return false;
      },
      act(a) {
        if (a === "kpBow") { api.dlg("行禮", who, esc(D.bow || ""), `<button type="button" class="primary" data-act="kpFight" data-v="kpSumoBow">上土俵</button>`, "", true); return true; }
        if (a === "kpGo") { api.closePanel?.(); api.toast(D.noBow || ""); setTimeout(() => api.ambushBattle("kpSumo"), 400); return true; }
        if (a === "kpFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle("kpSumoBow"), 300); return true; }
        return false;
      },
      mini(dot) { dot(MAP.kappa.x, MAP.kappa.y, 6, q.won ? "#8a8a8a" : "#3a8a5a"); },
    };
  };
  MAP.normalizeProgress = (trip) => (trip?.qdata?.KP07070?.won ? 1 : 0);
  MAP.normalized = (trip) => !!trip?.qdata?.KP07070?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.KP07070?.won ? "川太郎認輸了" : "和河童的橫綱・川太郎比相撲（把他推出土俵）");
})();
