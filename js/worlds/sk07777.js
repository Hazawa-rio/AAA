/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sk07777.js": "20261229095609" });
// #SK07777 浮空島的天空神殿（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   風之橋：一陣一陣地吹，亮著＝可以走，快停之前會閃；走到沒有島也沒有風的地方＝掉下去 → 落在下面的雲之島（扣血），點上升氣流回起點
//   三座島上的風之水晶（點一下）→ 中央的島到神殿的風之橋出現 → 點天空之鐘＝正規化
//   鷹身女妖在島之間飛來飛去，神殿前有守護石像（碰到＝戰鬥）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.SK07777 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, SK = IS.D.sky, I = MAP.isl, BW = MAP.bridgeW;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.sk = trip.qdata.sk || { lit: [0, 0, 0], rung: false, falls: 0 });
    // 使用者 12/27：敲鐘會喚醒不死鳥 → 打贏才正規化（js/phoenix.js）
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.variant === "phoenix" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && !q.won) { q.won = true; const g = R.Items?.LIST?.bossPhoenix ? R.Items.give(api.CH.id, "bossPhoenix") : null; save(); setTimeout(() => api.dlg("天空神殿", { name: "天空神殿的不死鳥", face: "鳥", color: "#ff7a2a" }, api.esc(IS.D.phoenix.lines.win) + (g ? "<br><br>" + api.esc(g.ok ? `戰利品：${g.text}` : `戰利品「不死鳥的尾羽」：${g.text}`) : ""), "", "", true), 700); }      // 使用者 12/28：Boss 的戰利品＝特殊寶物
    }
    const lit = () => q.lit.filter(Boolean).length;
    const t0 = performance.now();
    let falling = null, graceUntil = t0 + SK.grace * 1000, ride = null, lastPos = { x: me.x, y: me.y };
    const phase = (b, now) => (b.always ? 0 : ((now / 1000) / SK.cycle + b.ph) % 1);
    const active = (b, now) => (b.gate && lit() < 3 ? false : b.always || phase(b, now) < SK.on);
    const warn = (b, now) => !b.always && active(b, now) && phase(b, now) > SK.on - SK.warn / SK.cycle;
    const segD = (b, x, y) => { const A = I[b.a], B = I[b.b], dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy))); return dist(x, y, A.x + dx * t, A.y + dy * t); };
    const onIsle = (x, y) => Object.values(I).find((s) => dist(x, y, s.x, s.y) < s.r - 4);
    const onGround = (x, y, now) => !!onIsle(x, y) || MAP.bridges.some((b) => active(b, now) && segD(b, x, y) < BW / 2);
    // 打完仗回來、或存檔的位置剛好在風停了的橋上 → 放回最近的島
    if (!onIsle(me.x, me.y)) { const s = Object.values(I).filter((s) => !s.low).sort((a, b) => dist(me.x, me.y, a.x, a.y) - dist(me.x, me.y, b.x, b.y))[0]; me.x = s.x; me.y = s.y + 40; }
    function hurt(frac, msg) { const d = Math.max(1, Math.round(api.maxHp() * frac)); run.hp = Math.max(1, run.hp - d); save(); api.renderHud(); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${d}`, color: "#e53935", t: performance.now(), dur: 900 }); if (msg) toast(msg); }
    function click(p) {
      if (falling) return true;
      for (const s of Object.values(I)) if (s.crystal != null && dist(p.x, p.y, s.x, s.y - 20) < 50) {
        const k = s.crystal; if (q.lit[k]) { toast("這顆水晶已經亮了"); return true; }
        api.goTo({ x: s.x, y: s.y + 50 }, { type: "hook", reach: 50, fn: () => { q.lit[k] = 1; save(); api.sfx?.("sounds/bird-wings.mp3"); toast(lit() >= 3 ? "三顆風之水晶都亮了——中央的島吹起一陣通往神殿的風！" : `風之水晶亮了起來（${lit()} / 3）`); } });
        return true;
      }
      const U = MAP.updraft; if (dist(p.x, p.y, U.x, U.y) < 60) { api.goTo({ x: U.x, y: U.y + 20 }, { type: "hook", reach: 40, fn: () => { me.x = I.A.x; me.y = I.A.y + 40; me.target = null; me.path = null; graceUntil = performance.now() + 1500; api.sfx?.("sounds/dragon-wings.mp3"); toast("上升氣流把你吹回了起點的島"); } }); return true; }
      const Bl = MAP.bell; if (dist(p.x, p.y, Bl.x, Bl.y) < 60) {
        if (q.won) { toast("鐘聲還在雲海上迴盪"); return true; }
        api.goTo({ x: Bl.x, y: Bl.y + 70 }, { type: "hook", reach: 40, fn: () => {
          q.rung = true; q.ringAt = Date.now(); save(); api.sfx?.("sounds/passion-bell.mp3");      // 使用者 12/27：改成鐘聲
          api.dlg("天空之鐘", { name: "天空之鐘", face: "鐘", color: "#d8a838" }, api.esc("「噹——」天空之鐘的聲音傳遍了整片雲海。") + "<br>" + api.esc(IS.D.phoenix.lines.start), "", "", true);
          api.afterClose(() => setTimeout(() => api.ambushBattle("phoenix"), 200));
        } });
        return true;
      }
      return false;
    }
    function update(dt, now) {
      if (falling) { if (now - falling.at > 700) { const L0 = I.L; me.x = L0.x + (Math.random() - 0.5) * 120; me.y = L0.y - 40; me.target = null; me.path = null; falling = null; q.falls++; graceUntil = now + 800; hurt(SK.fallDmg, "掉下去了——落在下面的雲之島上（點上升氣流回到起點）"); } return; }
      if (api.isBusy() || now < graceUntil) { lastPos = { x: me.x, y: me.y }; return; }
      // 使用者 12/27：風之橋直接把人吹到另一頭——踏上去就照你走的方向自動送過去（途中風停了一樣會掉下去）
      if (ride) {
        const b0 = ride.b, A = I[b0.a], B = I[b0.b], to = ride.dir > 0 ? B : A, from = ride.dir > 0 ? A : B;
        const L = dist(from.x, from.y, to.x, to.y), ux = (to.x - from.x) / L, uy = (to.y - from.y) / L;
        const along = (me.x - from.x) * ux + (me.y - from.y) * uy + SK.ride * dt;
        me.x = from.x + ux * along; me.y = from.y + uy * along; me.target = null; me.path = null;
        if (dist(me.x, me.y, to.x, to.y) < to.r - 50) ride = null;      // 到了
        if (ride && !active(b0, now)) ride = null;                        // 風停了：交給下面的「掉下去」
      } else if (!onIsle(me.x, me.y)) {
        const b0 = MAP.bridges.find((b) => active(b, now) && segD(b, me.x, me.y) < BW / 2);
        if (b0) { const A = I[b0.a], B = I[b0.b], mv = { x: me.x - lastPos.x, y: me.y - lastPos.y }, dot = mv.x * (B.x - A.x) + mv.y * (B.y - A.y); ride = { b: b0, dir: dot >= 0 ? 1 : -1 }; api.sfx?.("sounds/bird-wings.mp3"); }
      }
      lastPos = { x: me.x, y: me.y };
      if (!onGround(me.x, me.y, now)) { ride = null; falling = { at: now, x: me.x, y: me.y }; me.target = null; me.path = null; api.sfx?.("sounds/bird-wings.mp3"); }
    }
    function drawFloor(now, x0, y0) {
      const gr = ctx.createLinearGradient(0, y0, 0, y0 + 720); gr.addColorStop(0, "#6ab0e8"); gr.addColorStop(1, "#bfe4fa"); ctx.fillStyle = gr; ctx.fillRect(x0, y0, 1280, 720);
      for (let k = 0; k < 40; k++) { const h = IS.hash(k, 7), cx = ((h % MAP.w) + now / 60 * (1 + (h % 3))) % (MAP.w + 300) - 150, cy = (h >>> 8) % MAP.h; if (cx < x0 - 200 || cx > x0 + 1480 || cy < y0 - 100 || cy > y0 + 820) continue; ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(cx, cy, 120, 26, 0, 0, Math.PI * 2); ctx.ellipse(cx + 50, cy - 14, 70, 22, 0, 0, Math.PI * 2); ctx.fill(); }
      // 島的底部（先畫，橋和島面才不會被蓋住）
      for (const s of Object.values(I)) { ctx.fillStyle = "#7a5a3a"; ctx.beginPath(); ctx.moveTo(s.x - s.r, s.y); ctx.quadraticCurveTo(s.x - s.r * 0.4, s.y + s.r * 1.3, s.x, s.y + s.r * 1.5); ctx.quadraticCurveTo(s.x + s.r * 0.4, s.y + s.r * 1.3, s.x + s.r, s.y); ctx.fill(); }
      // 風之橋
      for (const b of MAP.bridges) {
        if (b.gate && lit() < 3) continue;
        const A = I[b.a], B = I[b.b], on = active(b, now), wn = warn(b, now), ang = Math.atan2(B.y - A.y, B.x - A.x), len = dist(A.x, A.y, B.x, B.y);
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(ang);
        if (on && !(wn && Math.floor(now / 120) % 2)) {
          ctx.fillStyle = b.gate ? "rgba(255,240,170,.55)" : "rgba(220,250,255,.5)"; ctx.fillRect(0, -BW / 2, len, BW);
          ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; for (let k = 0; k < len; k += 60) { const s = (k + now / 4) % len; ctx.beginPath(); ctx.moveTo(s, -BW / 4 + ((k / 60) % 3) * 12); ctx.lineTo(s + 30, -BW / 4 + ((k / 60) % 3) * 12); ctx.stroke(); }
        } else { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([10, 14]); ctx.lineWidth = 2; ctx.strokeRect(0, -BW / 2, len, BW); ctx.setLineDash([]); }
        ctx.restore();
      }
      // 島
      for (const s of Object.values(I)) {
        ctx.save(); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.clip(); IS.ground(ctx, s.low ? "grass" : s.temple ? "path" : "grass", s.x - s.r, s.y - s.r, s.r * 2, s.r * 2, now); if (s.low) { ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); } ctx.restore();
        ctx.strokeStyle = "rgba(60,40,20,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
        if (s.name) text(s.name, s.x, s.y - s.r + 22, "#3a2a1a", 13, 900);
        if (s.crystal != null) { const on = q.lit[s.crystal]; IS.crystal(ctx, s.x, s.y, on ? "#7af0f8" : "#5a6a7a", on ? now : 0, 1.1); text(on ? "風之水晶（亮了）" : "風之水晶", s.x, s.y + 24, on ? "#1a6a7a" : "#3a3a44", 12, 900); }
        if (!s.low && !s.temple && s.crystal == null && s !== I.A) IS.rock(ctx, s.x + s.r * 0.4, s.y + s.r * 0.3, 0.8);
      }
      // 神殿
      const T = I.T; ctx.fillStyle = "#e8e0c8"; ctx.fillRect(T.x - 150, T.y - 30, 300, 24); for (let k = -2; k <= 2; k++) { ctx.fillStyle = "#f2ece0"; ctx.fillRect(T.x + k * 62 - 10, T.y - 150, 20, 120); }
      ctx.fillStyle = "#d8d0b8"; ctx.beginPath(); ctx.moveTo(T.x - 170, T.y - 150); ctx.lineTo(T.x, T.y - 210); ctx.lineTo(T.x + 170, T.y - 150); ctx.closePath(); ctx.fill();
      const Bl = MAP.bell, sw = q.rung && Date.now() - q.ringAt < 4000 ? Math.sin(now / 90) * 0.4 : 0; ctx.save(); ctx.translate(Bl.x, Bl.y - 60); ctx.rotate(sw); ctx.fillStyle = "#d8a838"; ctx.beginPath(); ctx.moveTo(-22, 40); ctx.quadraticCurveTo(-22, 0, 0, 0); ctx.quadraticCurveTo(22, 0, 22, 40); ctx.closePath(); ctx.fill(); ctx.restore(); text(q.rung ? "天空之鐘（響了）" : "天空之鐘", Bl.x, Bl.y + 6, "#6a4a1a", 12, 900);
      const U = MAP.updraft; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { const y = U.y - ((now / 6 + k * 30) % 120); ctx.beginPath(); ctx.moveTo(U.x - 20 + k * 12, y + 20); ctx.lineTo(U.x - 20 + k * 12, y); ctx.stroke(); } text("上升氣流（回到起點）", U.x, U.y + 34, "#3a5a7a", 12, 900);
    }
    function draw(now) {
      for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
      if (ride) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const o = ((now / 3 + k * 40) % 160) - 80; ctx.beginPath(); ctx.moveTo(me.x - 30 + o * 0.2, me.y - 30 + k * 18); ctx.lineTo(me.x - 60 + o * 0.2, me.y - 30 + k * 18); ctx.stroke(); } }
      if (falling) { const k = Math.min(1, (now - falling.at) / 700); ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(falling.x, falling.y + k * 60, 30 * (1 - k * 0.6), 0, Math.PI * 2); ctx.fill(); }
    }
    function drawEnemy(e, now, red) { R.EnemyArt[e.kind === "skyGuard" ? "isSkyGuard" : "isHarpy"](ctx, { r: 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now); if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); } return true; }
    function mini(dot, now) { for (const s of Object.values(I)) dot(s.x, s.y, s.crystal != null ? 5 : 4, s.crystal != null ? (q.lit[s.crystal] ? "#7af0f8" : "#5a6a7a") : s.temple ? "#f2d048" : "#8ac06a"); }
    return { update, click, draw, drawFloor, drawEnemy, mini, _api: api, dbg: { q, active, onGround, falling: () => falling } };
  };
})();
