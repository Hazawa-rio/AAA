/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/el07070.js": "20261231213442" });
// #EL07070 精靈的迷霧森林（B 級；「劍與魔法的異世界」風格；使用者 12/26）
//   空地的四個出口：走出去就換下一塊空地（霧的轉場）。對的方向＝發光的藍色蝴蝶飛去的那條路
//   第 3 步起多了一團假的紫色鬼火（飛向錯的路）；第 5 步起蝴蝶不見了，只剩對的那條路傳來的鈴聲（畫面邊緣的「♪」）
//   走錯：霧變濃，退回兩步。走對六次：精靈之村（精靈的長老、小孩；世界樹）＝正規化
//   NPC（精靈）只在精靈之村出現
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.EL07070 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, MS = IS.D.mist, C = MAP.center, DIRS = ["N", "E", "S", "W"], OPP = { N: "S", S: "N", E: "W", W: "E" };
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.el = trip.qdata.el || { seed: 1 + Math.floor(Math.random() * 99999), step: 0, visit: 0, done: false, from: "S", nid: 1 });
    const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
    let L = null;                // 這塊空地：{ trees, right, decoy, mons }
    function build() {
      const rnd = rng(q.seed + q.visit * 977 + 13), trees = [];
      const village = q.done;
      for (let k = 0; k < 400 && trees.length < (village ? 30 : 46); k++) {
        const x = 80 + rnd() * (MAP.w - 160), y = 80 + rnd() * (MAP.h - 160);
        const ring = Math.hypot((x - C.x) / (MAP.w * 0.42), (y - C.y) / (MAP.h * 0.4));
        if (ring < (village ? 0.9 : 0.55)) continue;
        if (Object.values(MAP.mistExits).some((e) => Math.abs(e.x - x) < 130 && Math.abs(e.y - y) < 260 || Math.abs(e.y - y) < 130 && Math.abs(e.x - x) < 260)) continue;
        if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 95)) continue;
        trees.push({ x, y, s: 0.9 + rnd() * 0.5, k: rnd() < 0.5 ? "pine" : "round" });
      }
      for (let k = 0; k < 12; k++) { const x = 300 + rnd() * (MAP.w - 600), y = 260 + rnd() * (MAP.h - 520); if (Math.hypot(x - C.x, y - C.y) > 160 && !trees.some((t) => Math.hypot(t.x - x, t.y - y) < 120)) trees.push({ x, y, s: 0.8 + rnd() * 0.3, k: "round" }); }
      const choices = DIRS.filter((d) => d !== q.from), right = choices[Math.floor(rnd() * choices.length)], wrong = choices.filter((d) => d !== right);
      L = { trees, right, decoy: wrong[Math.floor(rnd() * wrong.length)], mons: [] };
      if (!village && q.visit > 0 && rnd() < MS.fight) { const id = `el${q.visit}`; if (!run.defeated.includes(id)) { const a = rnd() * Math.PI * 2; const e = { id, kind: rnd() < 0.5 ? "goblins" : "goblins3", x: C.x + Math.cos(a) * 300, y: C.y + Math.sin(a) * 200 }; api.enemies.push({ ...e, hx: e.x, hy: e.y, r: 26, tx: e.x, ty: e.y, wait: 1.5, chasing: false, face: 0 }); } }
      // 精靈只在精靈之村：其他空地把他們移到地圖外
      for (const n of MAP.npcs) { n.home = n.home || { x: n.x, y: n.y }; n.x = village ? n.home.x : -9999; n.y = village ? n.home.y : -9999; }
      api.resetPaths?.();
    }
    build();
    const blocked = (x, y, h) => L.trees.some((t) => Math.hypot(t.x - x, (t.y - 4) - y) < 22 * t.s + h * 0.6);
    let fade = 0, moving = false;
    function leave(d) {
      moving = true; fade = 1;
      setTimeout(() => {
        api.enemies.length = 0;
        if (q.done) { /* 精靈之村：四面都只是繞一圈回來 */ }
        else if (d === L.right) { q.step++; if (q.step >= MS.steps) { q.done = true; setTimeout(() => toast("霧散開了——巨大的世界樹底下，是精靈之村"), 300); } else toast(q.step >= MS.bellFrom ? "霧更濃了。遠遠地，好像有鈴聲……" : "穿過了霧——下一塊空地"); }
        else { q.step = Math.max(0, q.step - MS.wrongBack); toast("霧變濃了……好像繞回了來過的地方"); }
        q.visit++; q.from = OPP[d]; save();
        const E0 = MAP.mistExits[q.from]; me.x = E0.x + (q.from === "W" ? 130 : q.from === "E" ? -130 : 0); me.y = E0.y + (q.from === "N" ? 130 : q.from === "S" ? -130 : 0); me.target = null;
        build(); moving = false;
      }, 450);
    }
    function update(dt) {
      fade = Math.max(0, fade - dt * 1.6);
      if (moving) return;
      for (const d of DIRS) { const E0 = MAP.mistExits[d]; if (d !== q.from || q.visit === 0) if (dist(me.x, me.y, E0.x, E0.y) < 60) return leave(d); }
      // 從來的方向回頭：也算走一條路（不能回頭）
      const E1 = MAP.mistExits[q.from]; if (q.visit > 0 && dist(me.x, me.y, E1.x, E1.y) < 40) return leave(q.from);
    }
    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "grass", x0, y0, 1280, 720, now);
      ctx.fillStyle = q.done ? "rgba(255,250,220,.08)" : "rgba(200,220,240,.12)"; ctx.fillRect(x0, y0, 1280, 720);
      for (const d of DIRS) { const E0 = MAP.mistExits[d]; const v = d === "N" || d === "S"; IS.ground(ctx, "dirt", v ? E0.x - 50 : (d === "W" ? 40 : C.x), v ? (d === "N" ? 40 : C.y) : E0.y - 50, v ? 100 : C.x - 40, v ? C.y - 40 : 100, now); }
      if (q.done) {
        // 世界樹、樹上的小屋
        ctx.fillStyle = "#6a4a2a"; ctx.fillRect(C.x - 60, C.y - 260, 120, 260); ctx.fillStyle = "#3a8a3a"; ctx.beginPath(); ctx.arc(C.x, C.y - 320, 240, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#4aa44a"; ctx.beginPath(); ctx.arc(C.x - 80, C.y - 380, 140, 0, Math.PI * 2); ctx.arc(C.x + 110, C.y - 300, 130, 0, Math.PI * 2); ctx.fill();
        for (const [dx, dy] of [[-170, -260], [150, -380], [40, -460]]) { ctx.fillStyle = "#c8a06a"; ctx.fillRect(C.x + dx - 34, C.y + dy - 26, 68, 46); ctx.fillStyle = "#8a5a2a"; ctx.beginPath(); ctx.moveTo(C.x + dx - 42, C.y + dy - 26); ctx.lineTo(C.x + dx, C.y + dy - 60); ctx.lineTo(C.x + dx + 42, C.y + dy - 26); ctx.fill(); ctx.fillStyle = `rgba(255,240,160,${0.6 + 0.3 * Math.sin(now / 400 + dx)})`; ctx.fillRect(C.x + dx - 10, C.y + dy - 14, 20, 16); }
        for (let k = 0; k < 20; k++) { const a = now / 3000 + k, r = 200 + (k % 5) * 60; ctx.fillStyle = `rgba(255,255,200,${0.5 + 0.5 * Math.sin(now / 300 + k)})`; ctx.beginPath(); ctx.arc(C.x + Math.cos(a) * r, C.y - 200 + Math.sin(a * 1.3) * r * 0.5, 3, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    function butterfly(x, y, now, col, glow) {
      const f = Math.abs(Math.sin(now / 80));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + k * 8 * f, y - 4, 9 * f + 2, 11, k * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + k * 6 * f, y + 7, 6 * f + 1, 7, k * 0.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#1a1a30"; ctx.fillRect(x - 1.5, y - 8, 3, 18);
    }
    function guide(dir, now, ph) {
      const E0 = MAP.mistExits[dir], t = ((now / 4200 + ph) % 1), x = C.x + (E0.x - C.x) * t + Math.sin(now / 300 + ph * 9) * 30, y = C.y + (E0.y - C.y) * t + Math.cos(now / 260 + ph * 7) * 24;
      return [x, y, t];
    }
    function draw(now) {
      if (!q.done) {
        if (q.step < MS.bellFrom) { const [x, y, t] = guide(L.right, now, 0); ctx.globalAlpha = Math.min(1, (1 - t) * 3); butterfly(x, y, now, "#5ac8ff", "rgba(90,200,255,.25)"); ctx.globalAlpha = 1; }
        if (q.step >= MS.decoyFrom) { const [x, y, t] = guide(L.decoy, now, 0.5); ctx.globalAlpha = Math.min(1, (1 - t) * 3); ctx.fillStyle = "rgba(170,90,255,.3)"; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#c8a0ff"; ctx.beginPath(); ctx.arc(x, y, 9 + Math.sin(now / 100) * 2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        if (q.step >= MS.bellFrom) { const E0 = MAP.mistExits[L.right], k = (now / 2600) % 1; ctx.globalAlpha = 1 - k; text("♪", E0.x + (C.x - E0.x) * 0.15 * k, E0.y + (C.y - E0.y) * 0.15 * k - 20, "#f2e8a0", 26 + k * 10, 900); ctx.globalAlpha = 1; }
      } else for (const n of MAP.npcs) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
    }
    function drawTop(now) {
      for (const t of L.trees) IS.tree(ctx, t.x, t.y, t.s, t.k, now);
      // 霧
      if (!q.done) { const g = ctx.createRadialGradient(me.x, me.y, 160, me.x, me.y, 620); g.addColorStop(0, "rgba(230,236,244,0)"); g.addColorStop(1, `rgba(230,236,244,${0.55 + Math.min(0.25, q.step * 0.04)})`); ctx.fillStyle = g; ctx.fillRect(me.x - 1400, me.y - 1000, 2800, 2000); }
      if (fade > 0) { ctx.fillStyle = `rgba(240,244,250,${Math.min(1, fade * 1.2)})`; ctx.fillRect(me.x - 1400, me.y - 1000, 2800, 2000); }
    }
    function drawEnemy(e, now, red) { R.EnemyArt[e.kind === "goblins3" ? "isGoblinArcher" : "isGoblin"](ctx, { r: 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now); if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); } return true; }
    function miniOverride(c) {
      const w = c.canvas.width, h = c.canvas.height; c.fillStyle = "#c8d8c8"; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#3a4a3a"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(q.done ? "精靈之村" : "霧太濃了，看不清楚", w / 2, h / 2);
      return true;
    }
    return { update, draw, drawFloor, drawTop, drawEnemy, blocked, miniOverride, _api: api, dbg: { q, L: () => L, leave } };
  };
})();
