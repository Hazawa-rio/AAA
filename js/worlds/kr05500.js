/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/kr05500.js": "20261229024712" });
// #KR05500 鞍馬山的天狗（日式妖怪・A；使用者 12/29）：地圖在 js/maps/kr05500.js
//   正規化＝陪妖怪玩：大天狗・僧正坊要你和他的徒弟小天狗玩捉鬼——時間內（tengu.seconds）碰到小天狗 tengu.need 次
//     ・小天狗會一直往離你遠的地方跑（速度＝你的 tengu.run 倍），隔一陣子颳一陣風，瞬間移動到別的地方；被抓到也會被風吹走
//     ・時間到＝失敗，可以再玩；也可以直接和僧正坊過招（krTengu），打贏也算
//   成功 → 正規化＋寶物「天狗的一本齒下駄」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.KR05500, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.KR05500 = function (api) {
    const { me, run, trip, save, esc, toast } = api, ctx = api.ctx();
    const T = Y.D.tengu || {}, NEED = T.need || 3;
    const q = (trip.qdata.KR05500 = trip.qdata.KR05500 || { won: false, tries: 0, lastAt: 0 });
    const boss = { name: "大天狗・僧正坊", face: "天", color: "#c83a2a" };
    // 捉鬼（不存檔：離開地圖就結束）
    const G = { on: false, left: 0, caught: 0, x: MAP.kotengu.x, y: MAP.kotengu.y, gustAt: 0, gust: null, a: 0 };
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "krTengu" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && !q.won) win(T.winFight);
      save();
    }
    function win(text) {
      q.won = true; G.on = false;
      let loot = "";
      if (R.Items?.LIST?.ykTenguGeta) { const g = R.Items.give(api.CH.id, "ykTenguGeta"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykTenguGeta.name}`) : g.text); }
      save(); setTimeout(() => api.dlg("鞍馬山", boss, esc(text || "") + loot, "", "", true), 500);
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    function gust(now) {
      const from = { x: G.x, y: G.y };
      for (let k = 0; k < 40; k++) {
        const x = rnd(220, MAP.w - 220), y = rnd(300, MAP.h - 260);
        if (Math.hypot(x - me.x, y - me.y) < 650 || api.blocked(x, y, 18)) continue;
        G.x = x; G.y = y; break;
      }
      G.gust = { from, to: { x: G.x, y: G.y }, t: now };
      const [a, b] = T.gustEvery || [6, 10]; G.gustAt = now + rnd(a, b) * 1000;
      api.sfx?.("sounds/guan-chime.mp3");
    }
    function start() {
      if (q.won) return;
      G.on = true; G.left = T.seconds || 120; G.caught = 0; q.tries = (q.tries || 0) + 1; save();
      G.x = MAP.kotengu.x; G.y = MAP.kotengu.y; gust(performance.now());
      toast(T.start || "來抓我呀！");
    }
    function update(dt, now) {
      if (!G.on) return;
      G.left -= dt;
      if (G.left <= 0) { G.on = false; G.x = MAP.kotengu.x; G.y = MAP.kotengu.y; api.dlg("時間到", { name: "小天狗", face: "小", color: "#c83a2a" }, esc(T.fail || "")); return; }
      const d = Math.hypot(me.x - G.x, me.y - G.y);
      if (d < (T.catchR || 48)) {
        G.caught++;
        if (G.caught >= NEED) { win(T.win); return; }
        toast(`${T.caught || "抓到了！"}（${G.caught} / ${NEED}）`); gust(now); return;
      }
      if (now >= G.gustAt) { gust(now); return; }
      // 逃跑：往離你遠的方向；撞到東西就轉個角度
      const sp = d < 480 ? me.speed * (T.run || 0.86) : 70;
      let base = Math.atan2(G.y - me.y, G.x - me.x) + Math.sin(now / 700) * 0.5;
      for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.3, -2.3]) {
        const a = base + off, nx = G.x + Math.cos(a) * sp * dt, ny = G.y + Math.sin(a) * sp * dt;
        if (!api.blocked(nx, ny, 18)) { G.x = nx; G.y = ny; G.a = a; break; }
      }
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#14201a"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      Y.ground(ctx, "dirt", 120, 160, MAP.w - 240, MAP.h - 220, now);
      ctx.fillStyle = "rgba(30,60,40,.45)"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      Y.ground(ctx, "steps", 1040, 420, 120, MAP.h - 480, now);      // 參道（石階）
      Y.ground(ctx, "stone", 760, 380, 680, 260, now);      // 修行場
      // 僧坊
      const Tp = MAP.temple; Y.machiya(ctx, Tp.x, Tp.y, Tp.w, Tp.h, now, { roof: "#2a2a34", noren: "#c83a2a", mark: "天", lit: true });
      ctx.fillStyle = "#1a1210"; ctx.fillRect(Tp.x + Tp.w / 2 - 70, Tp.y - 30, 140, 24); api.text("鞍馬山 僧正坊", Tp.x + Tp.w / 2, Tp.y - 18, "#ffd890", 14, 900);
      Y.torii(ctx, 1100, 2000, 180, 150, "#c8302a", 0.2);      // 山門
      for (const r of MAP.stones) { Y.shadow(ctx, r.x, r.y + r.r * 0.4, r.r); ctx.fillStyle = "#5a5a62"; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.ellipse(r.x - r.r * 0.3, r.y - r.r * 0.25, r.r * 0.4, r.r * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
      for (const t of MAP.cedars) Y.cedar(ctx, t.x, t.y, 1.2);
      // 下山的小路（隨機出口）
      const pt = MAP.portal; ctx.fillStyle = "rgba(160,130,90,.4)"; ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 80, 30, 0, 0, Math.PI * 2); ctx.fill();
    }
    function draw(now) {
      // 大天狗（坐在杉樹上）
      const B = MAP.daitengu; Y.cedar(ctx, B.x - 90, B.y + 40, 1.5);
      R.EnemyArt.ykDaitengu(ctx, { r: 30, alive: true, state: {} }, B, now);
      api.text(q.won ? "大天狗・僧正坊（打瞌睡）" : "大天狗・僧正坊", B.x, B.y - 70, "#ffd890", 15, 900);
      if (!q.won && !G.on && Math.hypot(me.x - B.x, me.y - B.y) < 240) api.text("點他修行 ▲", B.x, B.y + 48, "#ffd890", 13, 900);
      // 小天狗
      const g = G.gust, k = g ? Math.min(1, (now - g.t) / 400) : 1;
      if (g && k < 1) { ctx.strokeStyle = "rgba(220,240,255,.6)"; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(g.from.x, g.from.y, 20 + k * 60 + i * 12, i, i + 2.5); ctx.stroke(); } }
      Y.person(ctx, G.x, G.y - Math.abs(Math.sin(now / 160)) * (G.on ? 6 : 2), "tengu", "#c83a2a", "", 20, now);
      if (G.on) {
        api.text(`捉鬼　${G.caught} / ${NEED}　剩 ${Math.ceil(G.left)} 秒`, me.x, me.y - 60, "#bfefff", 14, 900);
        const d = Math.hypot(me.x - G.x, me.y - G.y); if (d > 600) { const a = Math.atan2(G.y - me.y, G.x - me.x); api.text("▶", me.x + Math.cos(a) * 70, me.y + Math.sin(a) * 70, "#ffd890", 18, 900); }      // 方向提示
      } else if (!q.won) api.text("小天狗", G.x, G.y - 40, "#ffd890", 12, 900);
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, update, drawEnemy,
      click(p) {
        const B = MAP.daitengu;
        if (Math.hypot(p.x - B.x, p.y - B.y) < 60 && !G.on) {
          api.goTo({ x: B.x, y: B.y + 70 }, { type: "hook", reach: 24, fn: () => {
            if (q.won) return api.dlg("大天狗・僧正坊", boss, esc(T.done || ""));
            api.dlg("大天狗・僧正坊", boss, esc(T.intro || ""), `<button type="button" class="primary" data-act="krTag">和小天狗玩捉鬼</button><button type="button" class="primary" data-act="krFight">直接過招</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
          } });
          return true;
        }
        return false;
      },
      act(a) {
        if (a === "krTag") { api.closePanel?.(); start(); return true; }
        if (a === "krFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle("krTengu"), 300); return true; }
        return false;
      },
      mini(dot) { dot(MAP.daitengu.x, MAP.daitengu.y, 6, q.won ? "#8a8a8a" : "#c83a2a"); if (G.on) dot(G.x, G.y, 5, "#ffd890"); },
    };
  };
  MAP.normalizeProgress = (trip) => (trip?.qdata?.KR05500?.won ? 1 : 0);
  MAP.normalized = (trip) => !!trip?.qdata?.KR05500?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.KR05500?.won ? "大天狗承認你了" : "和小天狗玩捉鬼（兩分鐘內抓到三次），或直接和大天狗過招");
})();
