/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/wi00210.js": "20261229094535" });
// #WI00210 稍等一會（過渡時空；使用者 12/28）：多個輸送帶組合的工廠
//   全員到中央（起點）→ 倒數三秒（三顆紅燈一顆一顆熄掉）→ 閘門打開、輸送帶啟動
//   輸送帶會一直把人往前送，在上面可以大致移動（自己走路＋輸送帶的速度）；分岔的地方往哪邊走就上哪一條
//   拉桿平台：數量＝玩家數（六個位置隨機挑；單人＝1 個）。拉下拉桿＝打開那座平台通往終點的黃色輸送帶
//     沒有拉桿的平台：黃色輸送帶一開始就開著（不會被困住），但不算獎勵
//   全員到終點 → 照拉下的拉桿數，所有人拿到金幣（沒拉到＝沒獎勵）→ 終點隨機離開
//   地圖在 js/maps/wi00210.js，數值和文字在 js/data/stations.js 的 belt
//   多人：之後接 js/net.js——倒數要等全員到中央、獎勵要等全員到終點；現在單人＝自己一個人就算全員
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.WI00210;
  if (!MAP) return;
  const B = () => R.Data.get("stations").belt;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const inR = (x, y, r, m = 0) => x > r.x + m && x < r.x + r.w - m && y > r.y + m && y < r.y + r.h - m;
  MAP.normalized = () => true;
  MAP.normalizeText = () => "等倒數結束，順著輸送帶去拉拉桿，再到終點（拉到越多，獎勵越多）";

  R.WorldHooks.WI00210 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), D = B();
    const players = 1;                     // 多人連線之後換成房間的人數（最多 7 人）
    if (!run.wi) {
      const slots = MAP.plats.map((p) => p.i).sort(() => Math.random() - 0.5);
      run.wi = { phase: "wait", levers: slots.slice(0, Math.min(D.slots, players)), pulled: [], t0: 0, paid: false };
      save();
    }
    const S = run.wi;
    if (S.phase === "count") S.phase = "wait";       // 重新整理：重新倒數
    let leaving = false, last = { x: me.x, y: me.y }, greeted = false;
    const open = (s) => s.kind === "gray" || !S.levers.includes(s.plat) || S.pulled.includes(s.plat);
    function inOpen(x, y, h) {
      if (inR(x, y, MAP.start, -h) || inR(x, y, MAP.end, -h)) return true;
      if (MAP.plats.some((p) => inR(x, y, p, -h))) return true;
      return MAP.belts.some((s) => open(s) && inR(x, y, s.r, -h));
    }
    function blocked(x, y, h) {
      if (S.phase === "wait" || S.phase === "count") return !inR(x, y, MAP.start, h * 0.6);       // 閘門還沒開：只能待在起點
      return !inOpen(x, y, h * 0.6);
    }
    function startCount() { S.phase = "count"; S.t0 = performance.now(); toast(D.count3); api.sfx?.("sounds/wi-countdown.mp3"); }      // 使用者 12/28 給的倒數音效
    function update(dt) {
      const now = performance.now();
      if (!greeted) { greeted = true; setTimeout(() => toast(D.arrive), 400); }
      if (S.phase === "wait" && inR(me.x, me.y, MAP.start)) { if (!S.waitT) S.waitT = now; if (now - S.waitT > 900) startCount(); }
      if (S.phase === "count") {
        const k = (now - S.t0) / 1000;
        if (k >= 1 && !S.c2) { S.c2 = true; toast(D.count2); }
        if (k >= 2 && !S.c1) { S.c1 = true; toast(D.count1); }
        if (k >= 3) { S.phase = "run"; S.gateUp = now; api.resetPaths?.(); toast(D.go); api.sfx?.("sounds/robot-move.mp3"); save(); }
      }
      // 輸送帶：把人往前送（分岔的地方：照自己走的方向上那一條）
      if (S.phase === "run" && !leaving) {
        const h = me.half || 14, mv = { x: me.x - last.x, y: me.y - last.y };
        const on = !MAP.plats.some((p) => inR(me.x, me.y, p)) && !inR(me.x, me.y, MAP.end) && !inR(me.x, me.y, MAP.start);
        if (on) {
          let cand = MAP.belts.filter((s) => open(s) && inR(me.x, me.y, s.r));
          const prog = (s) => (me.x - s.a[0]) * s.dx + (me.y - s.a[1]) * s.dy;
          const notEnd = cand.filter((s) => prog(s) < s.len - MAP.BW * 0.3);
          if (notEnd.length) cand = notEnd;
          if (cand.length > 1 && Math.hypot(mv.x, mv.y) > 0.5) cand.sort((s1, s2) => (mv.x * s2.dx + mv.y * s2.dy) - (mv.x * s1.dx + mv.y * s1.dy));
          const s = cand[0];
          if (s) {
            const nx = me.x + s.dx * D.speed * dt, ny = me.y + s.dy * D.speed * dt;
            if (!api.blocked(nx, ny, h)) { me.x = nx; me.y = ny; }
            // 偏離中線太多就輕輕拉回來（大致移動）
            const px = s.a[0] + s.dx * prog(s), py = s.a[1] + s.dy * prog(s);
            me.x += (px - me.x) * Math.min(1, dt * 1.5) * Math.abs(s.dy); me.y += (py - me.y) * Math.min(1, dt * 1.5) * Math.abs(s.dx);
          }
        }
        if (inR(me.x, me.y, MAP.end) && !S.paid) finish();
      }
      last = { x: me.x, y: me.y };
    }
    function finish() {
      S.paid = true; S.phase = "done";
      const n = S.pulled.length, g = n * D.perLever * 1;      // 每個人都拿到一樣的金幣
      if (g) { run.gold += g; api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `+${g} 金幣`, color: "#c89a2a", t: performance.now(), dur: 1200 }); api.renderHud?.(); }
      save();
      const text = g ? D.reward.replace("{n}", n).replace("{g}", g) : D.none;
      api.dlg("終點", { name: "終點", face: "終", color: "#5a5c64" }, `${esc(D.end)}<br>${esc(text)}<br><small>${esc(D.leave)}</small>`, `<button type="button" class="primary" data-act="wiGo">離開</button>`, "", true);
    }
    function go() {
      if (leaving) return;
      let ws = R.Transit.randomPool("WI00210", [trip.world]);
      if (!ws.length && R.Lotto) ws = R.Lotto.pool(trip.world);
      if (!ws.length) { toast("出口卡住了……哪裡都去不了"); return; }
      const w = pick(ws), n = R.WorldNet.build().nodes[w]; leaving = true;
      toast(`從終點離開——通往 ${n?.code || "#" + w} ${n?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 1000);
    }
    function lever(p) {
      if (!S.levers.includes(p.i)) return toast(D.noLever);
      if (S.pulled.includes(p.i)) return toast(D.pulled);
      S.pulled.push(p.i); save(); api.resetPaths?.(); api.sfx?.("sounds/rope-tighten.mp3"); toast(D.lever);
    }
    // ===== 畫法（照草圖：灰色輸送帶、黃色輸送帶、灰色方塊的拉桿平台、紅燈＋橘色閘門的起點、淺灰色橢圓的終點）=====
    function belt(s, now) {
      const r = s.r, on = S.phase === "run" || S.phase === "done", op = open(s);
      const yellow = s.kind === "yellow";
      ctx.fillStyle = yellow ? (op ? "#e8c820" : "#6a6440") : "#7a7c84"; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = yellow ? (op ? "#c8a810" : "#4a4630") : "#5a5c64";
      const horiz = Math.abs(s.dx) > 0.5;
      if (horiz) { ctx.fillRect(r.x, r.y, r.w, 6); ctx.fillRect(r.x, r.y + r.h - 6, r.w, 6); } else { ctx.fillRect(r.x, r.y, 6, r.h); ctx.fillRect(r.x + r.w - 6, r.y, 6, r.h); }
      // 流動的箭頭（啟動之後才動）
      if (!yellow || op) {
        ctx.strokeStyle = yellow ? "rgba(90,70,0,.6)" : "rgba(30,30,36,.45)"; ctx.lineWidth = 4; ctx.lineCap = "round";
        const step = 48, off = on ? ((now / 1000) * D.speed) % step : 0;
        for (let d = off; d < s.len + MAP.BW / 2; d += step) {
          const x = s.a[0] + s.dx * d, y = s.a[1] + s.dy * d, k = 12;
          ctx.beginPath(); ctx.moveTo(x - s.dx * k + s.dy * k, y - s.dy * k - s.dx * k); ctx.lineTo(x, y); ctx.lineTo(x - s.dx * k - s.dy * k, y - s.dy * k + s.dx * k); ctx.stroke();
        }
      }
    }
    function plat(p, now) {
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(p.x + 5, p.y + 6, p.w, p.h);
      ctx.fillStyle = "#808088"; ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.fill(); ctx.strokeStyle = "#c8c8d0"; ctx.lineWidth = 4; ctx.stroke();
      if (!S.levers.includes(p.i)) return;
      const pulled = S.pulled.includes(p.i), cx = p.cx, cy = p.cy + 18;
      ctx.fillStyle = "#c8c8cc"; ctx.beginPath(); ctx.ellipse(cx, cy, 30, 18, 0, 0, Math.PI * 2); ctx.fill();      // 底座
      const a = pulled ? 0.9 : -0.6, L = 46;
      ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); ctx.stroke();
      ctx.fillStyle = pulled ? "#3ac85a" : "#e82a2a"; ctx.beginPath(); ctx.arc(cx + Math.sin(a) * L, cy - Math.cos(a) * L, 11, 0, Math.PI * 2); ctx.fill();
      if (!pulled && Math.hypot(me.x - p.cx, me.y - p.cy) < 120) api.text("點拉桿拉下來", p.cx, p.y - 14, "#f4f4f8", 13, 900);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1e2024"; ctx.fillRect(x0 - 200, y0 - 200, MAP.w + 400, MAP.h + 400);
      ctx.strokeStyle = "rgba(255,255,255,.04)"; ctx.lineWidth = 2;
      for (let x = 0; x < MAP.w; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, MAP.h); ctx.stroke(); }
      for (let y = 0; y < MAP.h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(MAP.w, y); ctx.stroke(); }
      // 終點（淺灰色的橢圓）
      const E = MAP.end; ctx.fillStyle = "#c4c4c8"; ctx.beginPath(); ctx.ellipse(E.x + E.w / 2, E.y + E.h / 2, E.w / 2, E.h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#8a8a90"; ctx.lineWidth = 4; ctx.stroke();
      api.text("終點", E.x + E.w / 2, E.y + E.h / 2 + 2, "#4a4a52", 22, 900);
      for (const s of MAP.belts) if (s.kind === "yellow") belt(s, now);
      for (const s of MAP.belts) if (s.kind === "gray") belt(s, now);
      for (const p of MAP.plats) plat(p, now);
      // 起點：灰色方塊、上面三顆紅燈、下面橘色的閘門
      const St = MAP.start; ctx.fillStyle = "#808088"; ctx.beginPath(); ctx.roundRect(St.x, St.y, St.w, St.h, 16); ctx.fill(); ctx.strokeStyle = "#c8c8d0"; ctx.lineWidth = 4; ctx.stroke();
      const lit = S.phase === "wait" ? 3 : S.phase === "count" ? Math.max(0, 3 - Math.floor((now - S.t0) / 1000)) : 0;
      for (let k = 0; k < 3; k++) { const on = k < lit; ctx.fillStyle = on ? "#e8202a" : "#3a1a1a"; ctx.beginPath(); ctx.arc(St.x + 60 + k * 60, St.y - 30, 26, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 3; ctx.stroke(); if (on) { ctx.fillStyle = "rgba(255,60,60,.25)"; ctx.beginPath(); ctx.arc(St.x + 60 + k * 60, St.y - 30, 40, 0, Math.PI * 2); ctx.fill(); } }
      // 閘門：倒數結束時升起來（0.5 秒），之後就收在上面
      const up = S.phase === "wait" || S.phase === "count" ? 0 : S.gateUp ? Math.min(1, (now - S.gateUp) / 500) : 1;
      if (up < 1) { const gy = St.y + St.h - 10 - up * (St.h - 10); ctx.save(); ctx.globalAlpha = 1 - up * 0.6; ctx.strokeStyle = "#f08a20"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(St.x - 20, gy); ctx.lineTo(St.x + St.w / 2 - 6, gy - 2); ctx.moveTo(St.x + St.w / 2 + 6, gy - 2); ctx.lineTo(St.x + St.w + 20, gy); ctx.stroke(); ctx.restore(); }
      if (S.phase === "count") api.text(String(lit || "GO"), St.x + St.w / 2, St.y + St.h / 2, "#ffffff", 54, 900);
      api.text(`拉下的拉桿：${S.pulled.length} / ${S.levers.length}`, MAP.w / 2, 60, "#f4f4f8", 20, 900);
    }
    return {
      drawFloor, update, blocked,
      click(p) {
        const P = MAP.plats.find((q) => inR(p.x, p.y, q, -10));
        if (P && S.phase !== "wait" && S.phase !== "count") { api.goTo({ x: P.cx, y: P.cy - 20 }, { type: "hook", reach: 70, fn: () => lever(P) }); return true; }
        return false;
      },
      act(a) { if (a === "wiGo") { api.closePanel?.(); go(); return true; } return false; },
    };
  };
})();
