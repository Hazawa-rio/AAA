/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lq98741.js": "20261228211230" });
// #LQ98741 碎水（過渡時空・liminal space；使用者 12/28）＋裏時空「一攤死水」（場景 dead）
//   碎水：
//     ・泡進中間的水池＝慢慢回血　・某些浴缸裡有一點錢（每次來隨機幾缸，點浴缸撿）
//     ・大水珠：到處遊蕩、沿路留下水漬，不會打人；一碰到就變成水花（撞散的數量記在 run.lq.popped）
//     ・黑色浴缸＝隨機出口；撞散了 sinkAt（20）顆以上，伸手進去會被拖進「一攤死水」
//   一攤死水（結構一模一樣）：地磚、燈光更詭異；浴缸和水池的水是黑的、不能進去；地上的黑水踩到會受傷
//     ・撞散了幾顆大水珠，就要打倒幾個溺亡者（一場戰鬥最多五隻；經驗少、掉落物不值錢）
//     ・打完之後黑色浴缸才會動：通往更好的時空（A 級以上）
//   畫法、溺亡者在 js/lq98741.js，數值和文字在 js/data/lq98741.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const D = () => R.Data.get("lq98741");
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  for (const id of ["LQ98741", "LQ98741/dead"]) { const M = R.MAPS?.[id]; if (M) { M.normalized = () => true; M.normalizeText = () => (M.dead ? "打倒在這裡遊蕩的溺亡者，黑色的浴缸才會動" : "浴缸、浴缸、浴缸。黑色的浴缸可以離開"); } }

  R.WorldHooks.LQ98741 = function (api) {
    const { me, run, trip, toast, save, esc, MAP } = api;
    const ctx = api.ctx(), L = R.LQ, T = D().text, dead = !!MAP.dead;
    if (!L) return {};
    // 這一趟的狀態
    if (!run.lq) {
      const idx = MAP.tubs.map((t) => t.i), sh = idx.sort(() => Math.random() - 0.5);
      run.lq = { popped: 0, black: sh[0], coins: sh.slice(1, 1 + D().coins.tubs), took: [], seed: Math.floor(Math.random() * 1e9), need: 0, killed: 0, lastAt: 0 };
      save();
    }
    const S = run.lq;
    // 一攤死水：剛打完一場溺亡者 → 記下打倒幾個
    const LB = run.lastBattle;
    if (dead && LB && LB.room === "lqField" && /^lqDrown\d$/.test(LB.variant || "") && LB.at > (S.lastAt || 0)) {
      S.lastAt = LB.at;
      if (LB.result === "win") { S.killed = Math.min(S.need, S.killed + Number(LB.variant.slice(-1))); save(); if (S.killed >= S.need) setTimeout(() => toast(T.deadOpen), 600); }
    }
    const blackTub = MAP.tubs.find((t) => t.i === S.black) || MAP.tubs[MAP.tubs.length - 1];
    const inRect = (p, r, m = 0) => p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m;
    const tubAt = (p) => MAP.tubs.find((t) => inRect(p, t, 10));
    const free = (x, y, rr) => !api.blocked(x, y, rr) && !MAP.tubs.some((t) => inRect({ x, y }, t, rr + 6)) && !(dead && inRect({ x, y }, MAP.pool, rr));
    function spot(rr, far = 260) {
      for (let k = 0; k < 60; k++) { const x = 80 + Math.random() * (MAP.w - 160), y = 260 + Math.random() * (MAP.h - 320); if (free(x, y, rr) && dist(x, y, me.x, me.y) > far) return { x, y }; }
      return { x: 200, y: 1600 };
    }
    // ===== 碎水：大水珠、水漬 =====
    const drops = [], stains = [], splashes = [];
    const DR = D().drops;
    const newDrop = () => { const p = spot(DR.r + 8); const a = Math.random() * Math.PI * 2; return { ...p, a, turn: 1 + Math.random() * 2, stainT: 0, ph: Math.random() * 9 }; };
    if (!dead) for (let i = 0; i < DR.n; i++) drops.push(newDrop());
    // ===== 一攤死水：黑水、溺亡者 =====
    const puddles = [];
    if (dead) {
      const rnd = seeded(S.seed);
      for (let k = 0, tries = 0; k < D().dead.puddles && tries < 400; tries++) {
        const x = 100 + rnd() * (MAP.w - 200), y = 280 + rnd() * (MAP.h - 360), r = 34 + rnd() * 40;
        if (!free(x, y, 10) || dist(x, y, MAP.arrive.x, MAP.arrive.y) < 160) continue;
        puddles.push({ x, y, r, k: rnd() * 9 }); k++;
      }
    }
    const left = () => Math.max(0, S.need - S.killed);
    const ghosts = [];
    if (dead) for (let i = 0; i < Math.ceil(left() / D().dead.group); i++) { const p = spot(32, 420); ghosts.push({ ...p, a: Math.random() * Math.PI * 2, turn: 2, ph: Math.random() * 9 }); }
    let healT = 0, hurtT = 0, inPool = false, gurgled = S.popped >= D().sinkAt, leaving = false;

    function wander(o, dt, sp, rr) {
      o.turn -= dt; if (o.turn <= 0) { o.a += (Math.random() - 0.5) * 2.4; o.turn = 1.2 + Math.random() * 2.2; }
      const nx = o.x + Math.cos(o.a) * sp * dt, ny = o.y + Math.sin(o.a) * sp * dt;
      if (free(nx, ny, rr)) { o.x = nx; o.y = ny; } else { o.a += Math.PI * (0.6 + Math.random() * 0.8); o.turn = 0.8; }
    }
    function hurt(frac, why) {
      const d = Math.max(1, Math.round(api.maxHp() * frac)); run.hp = Math.max(1, run.hp - d);
      api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${d}`, color: "#c62828", t: performance.now(), dur: 900 });
      if (why) toast(why); api.renderHud?.(); save();
    }
    let greeted = false;
    function update(dt) {
      if (!greeted) { greeted = true; setTimeout(() => toast(dead ? T.deadArrive : T.arrive), 500); }
      if (leaving) return;
      const now = performance.now();
      if (!dead) {
        // 大水珠：遊蕩、留下水漬、一碰就變成水花
        for (let i = drops.length - 1; i >= 0; i--) {
          const o = drops[i];
          wander(o, dt, DR.speed, DR.r);
          if ((o.stainT -= dt) <= 0) { o.stainT = 0.35; stains.push({ x: o.x + (Math.random() - 0.5) * 10, y: o.y + DR.r * 0.9, t: now, r: 6 + Math.random() * 8 }); }
          if (dist(o.x, o.y, me.x, me.y) < DR.r + 20) {
            drops.splice(i, 1); S.popped++; save();
            splashes.push({ x: o.x, y: o.y, t: now });
            for (let k = 0; k < 5; k++) stains.push({ x: o.x + (Math.random() - 0.5) * 50, y: o.y + (Math.random() - 0.5) * 40, t: now, r: 10 + Math.random() * 14 });
            api.sfx?.("sounds/slime-move.mp3");
            setTimeout(() => drops.push(newDrop()), DR.respawn * 1000);
            if (!gurgled && S.popped >= D().sinkAt) { gurgled = true; setTimeout(() => toast(T.gurgle), 500); }
          }
        }
        while (stains.length && now - stains[0].t > DR.stain * 1000) stains.shift();
        // 泡在水池裡回血
        const inside = inRect(me, MAP.pool, -10);
        if (inside && !inPool) toast(T.pool);
        inPool = inside;
        if (inside && run.hp < api.maxHp() && (healT += dt) >= D().pool.every) { healT = 0; const g = Math.min(api.maxHp() - run.hp, Math.max(1, Math.round(api.maxHp() * D().pool.heal))); run.hp += g; api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `+${g}`, color: "#2a9a5a", t: performance.now(), dur: 700 }); api.renderHud?.(); save(); }
      } else {
        // 黑水：踩到會受傷
        if (puddles.some((p) => dist(me.x, me.y, p.x, p.y) < p.r)) { if ((hurtT += dt) >= D().dead.every) { hurtT = 0; hurt(D().dead.hurt, T.deadHurt); } } else hurtT = D().dead.every * 0.6;
        // 溺亡者：遊蕩；碰到就開戰（一場最多五隻）
        for (const g of ghosts) {
          wander(g, dt, 38, 32);
          if (dist(g.x, g.y, me.x, me.y) < 52 && !api.isBusy() && left() > 0) { leaving = true; api.ambushBattle("lqDrown" + Math.min(D().dead.group, left())); return; }
        }
      }
    }
    function goBetter() {
      const W = R.Commissions?.WORLDS || {}, better = D().dead.better;
      let ws = R.Lotto ? R.Lotto.pool(trip.world).filter((w) => better.includes(W[w]?.rank)) : [];
      if (!ws.length) ws = R.Lotto ? R.Lotto.pool(trip.world) : [];
      if (!ws.length) { toast("黑色的浴缸沒有底……哪裡都去不了"); return; }
      const w = pick(ws); leaving = true;
      toast(`${T.deadGo}通往 ${W[w]?.code || w} ${W[w]?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 1000);
    }
    function goRandom() {
      let ws = R.Transit.randomPool("LQ98741", [trip.world]);
      if (!ws.length && R.Lotto) ws = R.Lotto.pool(trip.world);
      if (!ws.length) { toast("黑色的浴缸沒有底……哪裡都去不了"); return; }
      const w = pick(ws), n = R.WorldNet.build().nodes[w]; leaving = true;
      toast(`${T.blackGo}通往 ${n?.code || "#" + w} ${n?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 1000);
    }
    function black() {
      if (dead) {
        if (left() > 0) { api.dlg("黑色的浴缸", { name: "黑色的浴缸", face: "缸", color: "#1a1a1a" }, esc(T.deadNeed.replace("{n}", left()))); return; }
        api.dlg("黑色的浴缸", { name: "黑色的浴缸", face: "缸", color: "#1a1a1a" }, esc(T.black), `<button type="button" class="primary" data-act="lqGo">沉進去</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
        return;
      }
      api.dlg("黑色的浴缸", { name: "黑色的浴缸", face: "缸", color: "#1a1a1a" }, esc(T.black), `<button type="button" class="primary" data-act="lqGo">把手伸進去</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = dead ? "#101410" : "#c8d4d8"; ctx.fillRect(x0 - 200, y0 - 200, 1800, 1400);
      if (dead) L.deadTiles(ctx, 0, 0, MAP.w, MAP.h, now); else L.tiles(ctx, 0, 0, MAP.w, MAP.h);
      // 北邊的牆＋一排日光燈
      ctx.fillStyle = dead ? "#2a302a" : "#dfe6e8"; ctx.fillRect(0, 0, MAP.w, 220);
      for (let x = 100; x < MAP.w; x += 300) { const off = dead && Math.sin(now / 70 + x) > 0.8; ctx.fillStyle = off ? "#3a3a32" : dead ? "#c8d8a0" : "#ffffff"; ctx.fillRect(x, 60, 160, 14); if (!off) { ctx.fillStyle = dead ? "rgba(200,230,140,.12)" : "rgba(255,255,255,.35)"; ctx.fillRect(x - 40, 74, 240, 140); } }
      // 水漬
      for (const s of stains) { const k = 1 - (now - s.t) / (DR.stain * 1000); ctx.fillStyle = `rgba(120,180,210,${0.35 * k})`; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
      // 黑水
      for (const p of puddles) { ctx.fillStyle = "rgba(6,6,8,.88)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.62, Math.sin(p.k) * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "rgba(150,20,20,.18)"; ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.2, p.y - p.r * 0.1, p.r * 0.3, p.r * 0.12, 0, 0, Math.PI * 2); ctx.fill(); }
      // 水池
      const P = MAP.pool;
      ctx.fillStyle = dead ? "#6a6e60" : "#d8e2e6"; ctx.fillRect(P.x - 16, P.y - 16, P.w + 32, P.h + 32);
      ctx.fillStyle = dead ? "#050506" : "#7ac8e0"; ctx.fillRect(P.x, P.y, P.w, P.h);
      for (let k = 0; k < 6; k++) { ctx.strokeStyle = dead ? "rgba(140,20,20,.18)" : "rgba(255,255,255,.4)"; ctx.lineWidth = 2; ctx.beginPath(); const yy = P.y + 40 + k * 64 + Math.sin(now / 700 + k) * 6; ctx.moveTo(P.x + 30, yy); ctx.bezierCurveTo(P.x + 200, yy - 8, P.x + 400, yy + 8, P.x + P.w - 30, yy); ctx.stroke(); }
      // 浴缸
      for (const t of MAP.tubs) {
        const isBlack = t === blackTub, open = dead && isBlack && left() <= 0;
        const water = dead ? "#08080a" : isBlack ? (S.popped >= D().sinkAt ? `rgb(${8 + 6 * Math.sin(now / 200)},8,12)` : "#0a0a0e") : "#8ad0e8";
        if (isBlack) { ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.fillRect(t.x + 4, t.y + t.h - 4, t.w, 10); ctx.fillStyle = "#18181c"; ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, t.h / 2); ctx.fill(); ctx.fillStyle = water; ctx.beginPath(); ctx.roundRect(t.x + 10, t.y + 10, t.w - 20, t.h - 20, (t.h - 20) / 2); ctx.fill(); if (open || (!dead && S.popped >= D().sinkAt)) { ctx.strokeStyle = `rgba(200,40,40,${0.4 + 0.3 * Math.sin(now / 250)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(t.x + t.w / 2, t.y + t.h / 2, 20 + (now / 30) % 30, 8 + ((now / 30) % 30) * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); } }
        else L.tub(ctx, t.x, t.y, t.w, t.h, water, now, dead);
        if (!dead && S.coins.includes(t.i) && !S.took.includes(t.i)) { ctx.fillStyle = "#d8b040"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(t.x + 50 + k * 18, t.y + 44 + (k % 2) * 6, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); } }
      }
      // 大水珠、溺亡者、水花
      for (const o of drops) L.bigDrop(ctx, o.x, o.y, DR.r, now + o.ph * 100);
      for (const g of ghosts) L.drowned(ctx, g.x, g.y, 28, now + g.ph * 100);
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i], k = (now - s.t) / 600; if (k > 1) { splashes.splice(i, 1); continue; }
        for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2; ctx.fillStyle = `rgba(150,215,240,${1 - k})`; ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * 40 * k, s.y + Math.sin(a) * 26 * k - 20 * Math.sin(k * Math.PI), 6 * (1 - k) + 2, 0, Math.PI * 2); ctx.fill(); }
      }
      if (dead && left() > 0) api.text(`溺亡者：還有 ${left()} 個`, MAP.w / 2, 130, "#e8f0d8", 22, 900);
    }
    return {
      drawFloor, update, _lq: () => ({ ghosts, drops, puddles }),
      click(p) {
        const t = tubAt(p);
        if (!t) return false;
        api.goTo({ x: t.x + t.w / 2, y: t.y + t.h + 40 }, { type: "hook", reach: 60, fn: () => {
          if (t === blackTub) return black();
          if (dead) return toast(T.deadTub);
          if (S.coins.includes(t.i) && !S.took.includes(t.i)) {
            S.took.push(t.i); const [a, b] = D().coins.gold, g = a + Math.floor(Math.random() * (b - a + 1)); run.gold += g;
            api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `+${g} 金幣`, color: "#c89a2a", t: performance.now(), dur: 1000 }); toast(`${T.coin}（+${g} 金幣）`); api.renderHud?.(); save();
          } else toast(T.empty);
        } });
        return true;
      },
      act(a) {
        if (a !== "lqGo") return false;
        api.closePanel?.();
        if (dead) { goBetter(); return true; }
        if (S.popped >= D().sinkAt) { S.need = S.popped; S.killed = 0; save(); leaving = true; toast(T.sink); setTimeout(() => api.changeScene("dead", MAP.arrive, "一攤死水"), 700); return true; }
        goRandom(); return true;
      },
    };
  };
})();
