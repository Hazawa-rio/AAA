/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/hm00321.js": "20261227024348" });
// #HM00321 勇者大人的鄉下老家（C 級；「劍與魔法的異世界」風格；使用者 12/26）
//   跟退休的勇者說話 → 開始守田：三波史萊姆從樹林冒出來，跳向田裡的作物、慢慢吃掉
//   小史萊姆：走過去碰到就「啵」地彈走；每波還有一群大史萊姆（碰到＝戰鬥）
//   三波結束一起收成＝正規化（剩下的作物越多，勇者給的金幣越多）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.HM00321 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), IS = R.Isekai, FD = IS.D.farm, F = MAP.field, NC = F.cols * F.rows;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.hm = trip.qdata.hm || { wave: 0, crops: Array(NC).fill(1), done: false, nid: 1 });
    const cx = (k) => F.x + (k % F.cols) * F.T + F.T / 2, cy = (k) => F.y + Math.floor(k / F.cols) * F.T + F.T / 2;
    const left = () => q.crops.filter((c) => c > 0).length;
    let st = { phase: "idle", t: 0, spawnT: 0 }, slimes = [], pops = [];
    if (q.wave > 0 && !q.done) st = { phase: "rest", t: 3, redo: true };          // 打完仗回來、重新載入：短暫休息後繼續這一波
    const spawnPts = () => { const e = Math.floor(Math.random() * 4); return e === 0 ? { x: 120 + Math.random() * 2160, y: 100 } : e === 1 ? { x: 2300, y: 200 + Math.random() * 1300 } : e === 2 ? { x: 100, y: 200 + Math.random() * 1300 } : { x: Math.random() < 0.5 ? 300 + Math.random() * 600 : 1500 + Math.random() * 600, y: 1700 }; };
    function startWave() {
      q.wave++; save(); st = { phase: "wave", t: FD.dur, spawnT: 1 };
      toast(`第 ${q.wave} 波！史萊姆從樹林裡跳出來了——別讓牠們吃掉作物`);
      const kind = FD.big[q.wave - 1] || "farmSlimes", p = spawnPts();
      api.enemies.push({ id: `hm${q.nid++}`, kind, x: p.x, y: p.y, hx: cx(25), hy: cy(25), r: 30, tx: cx(25), ty: cy(25), wait: 2, chasing: false, face: 0 });
    }
    function finish() {
      q.done = true; slimes = []; const g = left() * FD.goldPerCrop; run.gold += g; save(); api.renderHud();
      const n = MAP.npcs.find((x) => x.id === "hero");
      api.dlg(n.name, n, `${(n.harvest || []).map((l) => esc(l)).join("<br>")}<br><br><small>剩下的作物 ${left()} / ${NC}・金幣 +${g}</small>`, "", "", true);
    }
    function click(p) {
      const n = MAP.npcs.find((m) => m.id === "hero");
      if (dist(p.x, p.y, n.x, n.y) < 30 && q.wave === 0) {
        const open = () => api.dlg(n.name, n, (n.ask || []).map((l) => esc(l)).join("<br>"), `<button type="button" class="primary" data-act="hmStart">幫忙守田</button>`, "", true);
        if (dist(me.x, me.y, n.x, n.y) < 100) open(); else api.goTo(n, { type: "hook", reach: 70, fn: open });
        return true;
      }
      return false;
    }
    function act(a) { if (a === "hmStart") { api.closePanel(); setTimeout(startWave, 300); return true; } return false; }
    function update(dt) {
      for (let k = pops.length - 1; k >= 0; k--) if ((pops[k].t -= dt) <= 0) pops.splice(k, 1);
      if (q.done || st.phase === "idle") return;
      st.t -= dt;
      if (st.phase === "rest") { if (st.t <= 0) { if (!st.redo && q.wave >= FD.waves) return finish(); if (st.redo) q.wave--; startWave(); } renderBar(); return; }
      // 冒出小史萊姆
      if ((st.spawnT -= dt) <= 0) { st.spawnT = Math.max(0.5, FD.every - FD.everyDec * (q.wave - 1)); const p = spawnPts(); slimes.push({ x: p.x, y: p.y, k: -1, eat: 0, hop: Math.random() * 6, hue: Math.random() }); }
      const sp = FD.speed + FD.speedInc * (q.wave - 1);
      for (let n = slimes.length - 1; n >= 0; n--) {
        const S = slimes[n];
        if (dist(me.x, me.y, S.x, S.y) < 36) { slimes.splice(n, 1); pops.push({ x: S.x, y: S.y, t: 0.4 }); api.sfx?.("sounds/slime-move.mp3"); continue; }
        if (S.k < 0 || q.crops[S.k] <= 0) { let best = -1, bd = 1e9; for (let k = 0; k < NC; k++) if (q.crops[k] > 0) { const d = dist(S.x, S.y, cx(k), cy(k)); if (d < bd) { bd = d; best = k; } } S.k = best; S.eat = 0; if (best < 0) continue; }
        const tx = cx(S.k), ty = cy(S.k), d = dist(S.x, S.y, tx, ty);
        if (d > 14) { S.hop += dt * 8; const m = sp * dt * (0.6 + 0.4 * Math.abs(Math.sin(S.hop))); S.x += ((tx - S.x) / d) * m; S.y += ((ty - S.y) / d) * m; }
        else if ((S.eat += dt) >= FD.eat) { q.crops[S.k] = 0; S.k = -1; S.eat = 0; save(); }
      }
      if (st.t <= 0) { slimes = []; st = { phase: "rest", t: FD.rest }; toast(q.wave >= FD.waves ? "史萊姆都退回樹林了！" : `第 ${q.wave} 波結束。喘口氣——${FD.rest} 秒後下一波`); }
      if (left() === 0) { slimes = []; st = { phase: "rest", t: 2 }; q.wave = FD.waves; }
      renderBar();
    }
    // 畫面上的量表
    let bar = null;
    function renderBar() {
      if (!bar) { bar = document.createElement("div"); bar.className = "et-bar"; document.body.appendChild(bar); const pnl = document.getElementById("wxPanel"), sync = () => bar.classList.toggle("hide", !!pnl && !pnl.classList.contains("hidden")); if (pnl) new MutationObserver(sync).observe(pnl, { attributes: true, attributeFilter: ["class"] }); sync(); }
      bar.innerHTML = `<div class="et-meter"><b>作物</b><span><i style="width:${Math.round((left() / NC) * 100)}%;background:linear-gradient(90deg,#4aa84a,#a8d848)"></i></span><small>${left()} / ${NC}・${st.phase === "wave" ? `第 ${q.wave} 波・還有 ${Math.ceil(st.t)} 秒` : st.phase === "rest" ? `休息 ${Math.ceil(st.t)} 秒` : ""}</small></div>`;
    }
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "grass", x0, y0, 1280, 720, now);
      IS.ground(ctx, "dirt", 1150, 1260, 100, 540, now); IS.ground(ctx, "dirt", F.x - 20, F.y - 20, F.cols * F.T + 40, F.rows * F.T + 40, now);
      for (let k = 0; k < NC; k++) {
        const x = cx(k), y = cy(k), ok = q.crops[k] > 0, row = Math.floor(k / F.cols);
        ctx.fillStyle = "#8a6440"; ctx.beginPath(); ctx.ellipse(x, y + 10, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
        if (!ok) continue;
        if (row % 2) { ctx.fillStyle = "#e8822a"; ctx.beginPath(); ctx.moveTo(x - 6, y + 4); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x, y + 22); ctx.fill(); ctx.fillStyle = "#4aa84a"; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(x + Math.sin(a) * 10, y - 6, 4, 12, a, 0, Math.PI * 2); ctx.fill(); } }
        else { ctx.fillStyle = "#5ab84a"; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#8ad86a"; ctx.beginPath(); ctx.arc(x - 4, y - 4, 10, 0, Math.PI * 2); ctx.fill(); }
      }
      for (const Fn of MAP.fence) { ctx.fillStyle = "#a8784a"; ctx.fillRect(Fn.x, Fn.y, Fn.w, Fn.h); }
      IS.house(ctx, MAP.house.x, MAP.house.y, MAP.house.w, MAP.house.h, "#c8402a", "勇者的家");
      IS.house(ctx, MAP.barn.x, MAP.barn.y, MAP.barn.w, MAP.barn.h, "#a8282a", "穀倉");
      ctx.strokeStyle = "#8a8a96"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(MAP.house.x + MAP.house.w + 30, MAP.house.y + 200); ctx.lineTo(MAP.house.x + MAP.house.w + 30, MAP.house.y + 120); ctx.stroke(); text("傳說之劍（曬衣架）", MAP.house.x + MAP.house.w + 30, MAP.house.y + 100, "#5a4a3a", 11, 900);
    }
    function slimeArt(x, y, r, now, hue, big) {
      const sq = 1 + Math.sin(now / 160 + x) * 0.08;
      ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.7, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = big ? "#3a8ae8" : `hsl(${190 + hue * 60},70%,60%)`; ctx.beginPath(); ctx.ellipse(x, y, r / sq, r * 0.8 * sq, 0, Math.PI, 0); ctx.lineTo(x + r / sq, y + r * 0.6); ctx.lineTo(x - r / sq, y + r * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.1, r * 0.18, 0, Math.PI * 2); ctx.arc(x + r * 0.3, y - r * 0.1, r * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.08, r * 0.08, 0, Math.PI * 2); ctx.arc(x + r * 0.32, y - r * 0.08, r * 0.08, 0, Math.PI * 2); ctx.fill();
      if (big) { ctx.fillStyle = "#f2d048"; ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - r * 0.7); for (let k = 0; k < 5; k++) ctx.lineTo(x - r * 0.4 + k * r * 0.2, y - r * (k % 2 ? 0.8 : 1.1)); ctx.lineTo(x + r * 0.4, y - r * 0.7); ctx.fill(); }
    }
    function draw(now) {
      for (const S of slimes) { slimeArt(S.x, S.y - Math.abs(Math.sin(S.hop)) * 10, 16, now, S.hue, false); if (S.eat > 0) text("啃啃", S.x, S.y - 30, "#5a4a2a", 11, 900); }
      for (const P of pops) { ctx.strokeStyle = `rgba(90,180,255,${P.t / 0.4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x, P.y, 20 + (0.4 - P.t) * 80, 0, Math.PI * 2); ctx.stroke(); }
      for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
      if (q.wave === 0) { const n = MAP.npcs.find((m) => m.id === "hero"); text("！", n.x, n.y - 46 + Math.sin(now / 200) * 3, "#e8a020", 22, 900); }
    }
    function drawTop(now) { for (const t of MAP.trees) if (t.y > me.y - 400 && t.y < me.y + 500) IS.tree(ctx, t.x, t.y, t.s, t.k, now); }
    function drawEnemy(e, now, red) { slimeArt(e.x, e.y, 26, now, 0, true); text(e.kind === "farmSlimes3" ? "×3" : "×2", e.x + 30, e.y - 30, "#2a4a8a", 11, 900); if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); } return true; }
    function mini(dot) { for (const S of slimes) dot(S.x, S.y, 2.5, "#5ab8e8"); }
    renderBar();
    return { update, click, act, draw, drawFloor, drawTop, drawEnemy, mini, _api: api, dbg: { q, st: () => st, slimes: () => slimes, startWave, finish } };
  };
})();
