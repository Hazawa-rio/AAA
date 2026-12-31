/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sc00999.js": "20261231094032" });
// #SC00999 被詛咒的沉沒王城（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   潮汐（畫面下方的量表）：退潮 → 漲潮 → 滿潮 → 退潮，一輪 40 秒
//   退潮：四個角落的廣場、王塔外的護城河露出來，可以走進去撿王家的印璽
//   漲潮：低處全淹掉（不能走）；還在裡面的人會被沖到最近的高處、扣血；海蛇在水裡游（碰到＝戰鬥）
//   四枚印璽 → 王塔頂上的祭壇（要在退潮時穿過護城河）→ 沉沒的國王（Boss）→ 打贏＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.SC00999 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, TD = IS.D.tide, T = MAP.tower;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.sc = trip.qdata.sc || { seals: [0, 0, 0, 0], boss: false, t0: Date.now() });
    const got = () => q.seals.filter(Boolean).length;
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; if (LB.variant === "drownedKing" && LB.result === "win") { q.boss = true; toast("沉沒的國王化成了泡沫……整座城的海水，一口氣退了下去"); } save(); }
    // 潮汐：0＝乾、1＝滿
    const tPhase = () => (((Date.now() - q.t0) / 1000) % TD.cycle) / TD.cycle;
    const level = () => { if (q.boss) return 0; const p = tPhase(), a = TD.low, b = a + TD.rise, c = b + TD.high; return p < a ? 0 : p < b ? (p - a) / TD.rise : p < c ? 1 : 1 - (p - c) / (1 - c); };
    const tideName = () => { if (q.boss) return ["潮水退了", 0]; const p = tPhase(), a = TD.low, b = a + TD.rise, c = b + TD.high, left = (x) => Math.ceil((x - p) * TD.cycle); return p < a ? ["退潮", left(a)] : p < b ? ["漲潮中", left(b)] : p < c ? ["滿潮", left(c)] : ["退潮中", left(1)]; };
    const inBasin = (x, y, m = 0) => MAP.basins.find((B) => x > B.x - m && x < B.x + B.w + m && y > B.y - m && y < B.y + B.h + m);
    const inMoat = (x, y, m = 0) => { const d = dist(x, y, T.x, T.y); return d > T.r - m && d < T.moat + m; };
    const low = (x, y, m = 0) => !!inBasin(x, y, m) || inMoat(x, y, m);
    let flooded = level() >= TD.flood, serpN = 0, bar = null;
    const blocked = (x, y, h) => flooded && low(x, y, h * 0.5);
    function sweep() { // 沖到最近的高處
      const B = inBasin(me.x, me.y);
      if (B) { const c = [[B.x - 40, me.y], [B.x + B.w + 40, me.y], [me.x, B.y - 40], [me.x, B.y + B.h + 40]].sort((a, b) => dist(me.x, me.y, a[0], a[1]) - dist(me.x, me.y, b[0], b[1]))[0]; me.x = c[0]; me.y = c[1]; }
      else { const d = dist(me.x, me.y, T.x, T.y), a = Math.atan2(me.y - T.y, me.x - T.x), rr = d - T.r < T.moat - d ? T.r - 40 : T.moat + 40; me.x = T.x + Math.cos(a) * rr; me.y = T.y + Math.sin(a) * rr; }
      me.target = null; me.path = null;
      const dmg = Math.max(1, Math.round(api.maxHp() * TD.sweepDmg)); run.hp = Math.max(1, run.hp - dmg); save(); api.renderHud();
      api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${dmg}`, color: "#e53935", t: performance.now(), dur: 900 }); toast("潮水湧了進來——你被沖上了岸邊");
    }
    function spawnSerpents() {
      serpN++;
      const spots = MAP.basins.map((B) => ({ x: B.x + B.w / 2, y: B.y + B.h / 2, B })).concat([{ x: T.x + T.moat - 70, y: T.y, M: true }, { x: T.x - T.moat + 70, y: T.y, M: true }]);
      spots.forEach((s, k) => { const id = `sc-s${k}-${serpN}`; if (run.defeated.includes(id)) return; api.enemies.push({ id, kind: "serpents", x: s.x, y: s.y, hx: s.x, hy: s.y, r: 30, tx: s.x, ty: s.y, wait: 1, chasing: false, face: 0, serp: s }); });
    }
    const clearSerpents = () => { for (let k = api.enemies.length - 1; k >= 0; k--) if (api.enemies[k].serp) api.enemies.splice(k, 1); };
    if (flooded) { if (low(me.x, me.y)) sweep(); spawnSerpents(); }
    function click(p) {
      for (const B of MAP.basins) { const sx = B.x + B.w / 2, sy = B.y + B.h / 2; if (!q.seals[B.seal] && dist(p.x, p.y, sx, sy) < 50) {
        if (flooded) { toast("印璽沉在水底——等退潮吧"); return true; }
        api.goTo({ x: sx, y: sy + 30 }, { type: "hook", reach: 40, fn: () => { if (flooded) return; q.seals[B.seal] = 1; save(); api.sfx?.("sounds/coin-toss.mp3"); toast(`撿到了王家的印璽（${got()} / 4）——${B.name}`); } });
        return true; } }
      const A = MAP.altar; if (dist(p.x, p.y, A.x, A.y) < 60) {
        if (q.boss) { toast("祭壇上的四枚印璽靜靜地發著光"); return true; }
        api.goTo({ x: A.x, y: A.y + 60 }, { type: "hook", reach: 40, fn: () => {
          if (got() < 4) { toast(`祭壇上有四個凹槽（${got()} / 4）`); return; }
          api.dlg("王塔的祭壇", { name: "沉沒的國王", face: "王", color: "#2a6a8a" }, "你把四枚印璽放進祭壇的凹槽。<br>海水從塔底「咕嘟咕嘟」地冒了上來——一個戴著王冠、全身滴著水的人影，從水裡慢慢站起。<br><br>「……是誰，把我的印璽撿回來了？」", "", "", true);
          api.afterClose(() => setTimeout(() => api.ambushBattle("drownedKing"), 200));      // 對話一段一段看完、關掉才開戰
        } });
        return true;
      }
      return false;
    }
    function update(dt) {
      const L = level(), f = L >= TD.flood;
      if (f !== flooded) { flooded = f; api.resetPaths(); if (f) { toast("潮水漲上來了！"); if (low(me.x, me.y)) sweep(); spawnSerpents(); } else { clearSerpents(); toast("潮水退了"); } }
      for (const e of api.enemies) if (e.serp) { const s = e.serp; if (s.B) { e.x = Math.max(s.B.x + 30, Math.min(s.B.x + s.B.w - 30, e.x)); e.y = Math.max(s.B.y + 30, Math.min(s.B.y + s.B.h - 30, e.y)); } else { const d = dist(e.x, e.y, T.x, T.y), a = Math.atan2(e.y - T.y, e.x - T.x), c = Math.max(T.r + 30, Math.min(T.moat - 30, d)); e.x = T.x + Math.cos(a) * c; e.y = T.y + Math.sin(a) * c; } }
      renderBar();
    }
    function renderBar() {
      if (!bar) { bar = document.createElement("div"); bar.className = "et-bar"; document.body.appendChild(bar); const pnl = document.getElementById("wxPanel"), sync = () => bar.classList.toggle("hide", !!pnl && !pnl.classList.contains("hidden")); if (pnl) new MutationObserver(sync).observe(pnl, { attributes: true, attributeFilter: ["class"] }); sync(); }
      const [nm, s] = tideName();
      bar.innerHTML = `<div class="et-meter"><b>潮汐</b><span><i style="width:${Math.round(level() * 100)}%;background:linear-gradient(90deg,#5ac8e8,#1a5a9a)"></i></span><small>${nm}${s ? `・${s} 秒` : ""}・印璽 ${got()} / 4</small></div>`;
    }
    function water(path, L, now) {
      ctx.save(); path(); ctx.clip();
      ctx.fillStyle = `rgba(20,80,110,${0.15 + L * 0.7})`; ctx.fillRect(0, 0, MAP.w, MAP.h);
      if (L > 0.05) { ctx.strokeStyle = `rgba(180,240,250,${0.25 + L * 0.3})`; ctx.lineWidth = 2; for (let y = 0; y < MAP.h; y += 46) { ctx.beginPath(); for (let x = 0; x <= MAP.w; x += 30) { const yy = y + Math.sin(x / 60 + now / 500 + y) * 5; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } }
      ctx.restore();
    }
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "brick", x0, y0, 1280, 720, now);
      ctx.fillStyle = "rgba(40,90,100,.18)"; ctx.fillRect(x0, y0, 1280, 720);
      const L = level();
      for (const B of MAP.basins) {
        IS.ground(ctx, "cave", B.x, B.y, B.w, B.h, now);
        ctx.fillStyle = "#3a8a4a"; for (let k = 0; k < 10; k++) { const h = IS.hash(B.x + k, B.y), x = B.x + 30 + (h % (B.w - 60)), y = B.y + 30 + ((h >>> 9) % (B.h - 60)); ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.quadraticCurveTo(x + Math.sin(now / 500 + k) * 8, y - 26, x + 3, y - 40); ctx.lineTo(x + 5, y); ctx.fill(); }
        water(() => { ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); }, L, now);
        ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 6; ctx.strokeRect(B.x, B.y, B.w, B.h);
        text(B.name, B.x + B.w / 2, B.y - 12, "#e8f0f0", 12, 900);
        const sx = B.x + B.w / 2, sy = B.y + B.h / 2;
        if (!q.seals[B.seal]) { ctx.globalAlpha = L > 0.5 ? 0.3 : 1; ctx.fillStyle = "#d8b048"; ctx.beginPath(); ctx.arc(sx, sy, 16, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#8a6a1a"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("璽", sx, sy + 1); ctx.globalAlpha = 1; if (L < 0.5) { ctx.fillStyle = `rgba(255,240,160,${0.3 + 0.3 * Math.sin(now / 300)})`; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill(); } }
      }
      // 護城河＋王塔
      ctx.fillStyle = "#3a3a42"; ctx.beginPath(); ctx.arc(T.x, T.y, T.moat, 0, Math.PI * 2); ctx.arc(T.x, T.y, T.r, 0, Math.PI * 2, true); ctx.fill("evenodd");
      water(() => { ctx.beginPath(); ctx.arc(T.x, T.y, T.moat, 0, Math.PI * 2); ctx.arc(T.x, T.y, T.r, 0, Math.PI * 2, true); }, L, now);
      ctx.save(); ctx.beginPath(); ctx.arc(T.x, T.y, T.r, 0, Math.PI * 2); ctx.clip(); IS.ground(ctx, "path", T.x - T.r, T.y - T.r, T.r * 2, T.r * 2, now); ctx.restore();
      ctx.strokeStyle = "#6a6a72"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(T.x, T.y, T.r, 0, Math.PI * 2); ctx.stroke();
      for (const Rn of MAP.ruins) { ctx.fillStyle = "#6a6a72"; ctx.fillRect(Rn.x, Rn.y + 20, Rn.w, Rn.h - 20); ctx.fillStyle = "#4a4a52"; ctx.beginPath(); ctx.moveTo(Rn.x - 6, Rn.y + 24); ctx.lineTo(Rn.x + Rn.w * 0.3, Rn.y - 10); ctx.lineTo(Rn.x + Rn.w * 0.55, Rn.y + 10); ctx.lineTo(Rn.x + Rn.w + 6, Rn.y + 24); ctx.fill(); ctx.fillStyle = "#2a2a32"; ctx.fillRect(Rn.x + Rn.w / 2 - 14, Rn.y + Rn.h - 40, 28, 40); ctx.fillStyle = "#3a8a4a"; ctx.fillRect(Rn.x + 10, Rn.y + 30, 6, 30); }
    }
    function draw(now) {
      const A = MAP.altar; ctx.fillStyle = "#8a8a96"; ctx.fillRect(A.x - 50, A.y - 20, 100, 40); ctx.fillStyle = "#5a5a66"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(A.x - 33 + k * 22, A.y, 7, 0, Math.PI * 2); ctx.fill(); if (k < got() || q.boss) { ctx.fillStyle = "#f2d048"; ctx.beginPath(); ctx.arc(A.x - 33 + k * 22, A.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#5a5a66"; } }
      text(q.boss ? "王塔的祭壇" : `王塔的祭壇（${got()} / 4）`, A.x, A.y + 36, "#f2f0e0", 12, 900);
      for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
    }
    function drawEnemy(e, now, red) { R.EnemyArt[e.kind === "serpents" ? "isSerpent" : "isDrowned"](ctx, { r: e.kind === "serpents" ? 26 : 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now); if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); } return true; }
    function mini(dot) { MAP.basins.forEach((B) => { if (!q.seals[B.seal]) dot(B.x + B.w / 2, B.y + B.h / 2, 4, "#f2d048"); }); dot(MAP.altar.x, MAP.altar.y, 4, "#8af0e8"); }
    renderBar();
    return { update, click, draw, drawFloor, drawEnemy, blocked, mini, _api: api, dbg: { q, level, low, flooded: () => flooded, setPhase: (p) => { q.t0 = Date.now() - p * TD.cycle * 1000; } } };
  };
})();
