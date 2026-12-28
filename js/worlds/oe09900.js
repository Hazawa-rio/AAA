/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/oe09900.js": "20261229033744" });
// #OE09900 酒吞童子的大江山（日式妖怪・A；使用者 12/28）：地圖在 js/maps/oe09900.js
//   正規化＝陪妖怪玩（使用者選的）：點酒吞童子直接開戰（使用者 12/28），戰鬥本身就是比酒量（像酒神的餐宴）——
//     場上有酒盅，玩家走上去就喝，酒吞童子也會去喝（js/yokai.js 的 sakeRoom、MOVES.drink）；
//     玩家先喝滿＝贏（他認輸）；酒吞先喝滿＝他喝開了，只能把他打倒。兩種打贏都算正規化，拿到寶物「酒吞童子的酒葫蘆」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.OE09900, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.OE09900 = function (api) {
    const { me, run, trip, toast, save, esc } = api, ctx = api.ctx();
    const q = (trip.qdata.OE09900 = trip.qdata.OE09900 || { won: false, lastAt: 0, tries: 0 });
    const D = Y.D.oeyama || {}, who = { name: "酒吞童子", face: "酒", color: "#a8202a" };
    // 打完酒吞童子回來
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "oeShuten" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && !q.won) win(LB.sakeWin ? D.winDrink : D.winFight);
      save();
    }
    function win(text) {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykGourd) { const g = R.Items.give(api.CH.id, "ykGourd"); loot = "<br><br>" + esc(g.ok ? `得到寶物：${R.Items.LIST.ykGourd.name}` : g.text); }
      save(); setTimeout(() => api.dlg("酒吞童子", who, esc(text || "") + loot, "", "", true), 500);
    }

    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1a1620"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      Y.ground(ctx, "dirt", 120, 160, MAP.w - 240, MAP.h - 220, now);
      ctx.fillStyle = "rgba(30,60,40,.35)"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      // 山路（石階）
      ctx.fillStyle = "#3a3846"; for (const p of MAP.roads) { ctx.beginPath(); ctx.arc(p.x, p.y, 110, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "rgba(0,0,0,.18)"; for (let i = 0; i < MAP.roads.length; i += 2) { const p = MAP.roads[i]; ctx.fillRect(p.x - 70, p.y, 140, 4); }
      // 山腳的鳥居
      Y.torii(ctx, 1000, 2330, 200, 170, "#c8302a", 0.3);
      // 兩旁的杉樹、櫻花
      for (let k = 0; k < 40; k++) { const hh = Y.hash(k, 99), x = 160 + (hh % (MAP.w - 320)), y = 600 + ((hh >> 8) % (MAP.h - 800)); if (MAP.roads.some((p) => Math.hypot(p.x - x, p.y - y) < 160)) continue; k % 5 ? cedar(x, y) : Y.sakura(ctx, x, y, 0.8, now); }
      // 鬼的館
      const Hh = MAP.hall;
      ctx.fillStyle = "#2a1a14"; ctx.fillRect(Hh.x, Hh.y, Hh.w, Hh.h);
      Y.ground(ctx, "wood", Hh.x + 300, Hh.y + 60, 200, Hh.h - 60, now);
      Y.machiya(ctx, Hh.x, Hh.y - 20, 300, 240, now, { roof: "#3a1a1a", noren: "#a8202a", mark: "鬼" });
      Y.machiya(ctx, Hh.x + 500, Hh.y - 20, 300, 240, now, { roof: "#3a1a1a", noren: "#a8202a", mark: "酒" });
      ctx.fillStyle = "#a8202a"; ctx.fillRect(Hh.x + 290, Hh.y + 20, 220, 30); ctx.fillStyle = "#ffd890"; ctx.font = "900 18px 'Noto Sans TC',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("大江山 鬼之館", Hh.x + 400, Hh.y + 36);
      for (const [x, y] of [[Hh.x + 320, Hh.y + 90], [Hh.x + 480, Hh.y + 90]]) Y.lantern(ctx, x, y, true, now, 1.2, "酒");
      // 酒宴：酒杯、酒樽
      ctx.fillStyle = "#c8902a"; for (const [x, y] of [[Hh.x + 340, Hh.y + 260], [Hh.x + 460, Hh.y + 270]]) { ctx.beginPath(); ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#6a3a1a"; ctx.fillRect(x - 26, y - 4, 52, 4); ctx.fillStyle = "#c8902a"; }
      ctx.fillStyle = "#c8302a"; ctx.beginPath(); ctx.ellipse(1000, 400, 34, 10, 0, 0, Math.PI * 2); ctx.fill();      // 大酒杯
      // 山腳的小路（隨機出口）
      const pt = MAP.portal; ctx.fillStyle = "rgba(160,130,90,.4)"; ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 80, 30, 0, 0, Math.PI * 2); ctx.fill();
    }
    function cedar(x, y) { Y.shadow(ctx, x, y + 4, 22); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(x - 5, y - 20, 10, 24); ctx.fillStyle = "#1e3a2a"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 34 + k * 7, y - 14 - k * 26); ctx.lineTo(x, y - 60 - k * 26); ctx.lineTo(x + 34 - k * 7, y - 14 - k * 26); ctx.closePath(); ctx.fill(); } }
    function draw(now) {
      const S = MAP.shuten;
      R.EnemyArt.ykShuten(ctx, { r: 32, alive: true, state: {} }, S, now);
      api.text(q.won ? "酒吞童子（醉倒了）" : "酒吞童子", S.x, S.y - 70, "#ffd890", 15, 900);
      if (!q.won && Math.hypot(me.x - S.x, me.y - S.y) < 220) api.text("點他比酒量 ▲", S.x, S.y + 48, "#ffd890", 13, 900);
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, drawEnemy,
      click(p) {
        const S = MAP.shuten;
        if (Math.hypot(p.x - S.x, p.y - S.y) < 60) { api.goTo({ x: S.x, y: S.y + 60 }, { type: "hook", reach: 20, fn: () => { if (q.won) return api.dlg("酒吞童子", who, esc(D.done || "")); api.toast(D.invite || ""); setTimeout(() => api.ambushBattle("oeShuten"), 400); } }); return true; }      // 使用者 12/28：直接進入戰鬥（比酒量在戰鬥裡）
        return false;
      },
      act(a) {
        return false;
      },
      mini(dot) { dot(MAP.shuten.x, MAP.shuten.y, 6, q.won ? "#8a8a8a" : "#c8302a"); },
    };
  };
  MAP.normalizeProgress = (trip) => (trip?.qdata?.OE09900?.won ? 1 : 0);
  MAP.normalized = (trip) => !!trip?.qdata?.OE09900?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.OE09900?.won ? "酒吞童子認輸了" : "爬上大江山，和酒吞童子比酒量（比輸了就要陪他打一場）");
})();
