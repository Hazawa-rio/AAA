/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/rt40217-mj.js": "20261231213442" });
// 妙見物語（S；使用者 12/31）：包住逸世奇旅（#RT40217）的掛鉤——MAP.mj 的時候才有作用（js/maps/rt40217-mj.js 擲的 5%）
//   發現沒油之前：和逸世奇旅一模一樣（名字、便利商店、店員、休息點都在）
//   坐上休旅車、轉鑰匙＝發現沒油：名字變成「妙見物語」、便利商店熄燈、店員不見、天色開始變暗；公路往東、路肩、大空地打開
//   空地上 6 間小屋，其中幾間藏著汽油桶（搜要站著不動幾秒）；一次搬一桶回來倒進油箱，倒滿 3 桶就能坐車走
//   A 型肉塊：看得到你就追（速度快）；B 型肉塊：平常是一個「人」，循著聲音過來（站著不動最安靜）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.RT40217;
  const base = R.WorldHooks.RT40217;
  if (!MAP || !base) return;
  const D = () => R.Data?.get?.("miaojian") || {};
  const TAU = Math.PI * 2, dist = (a, b, c, d) => Math.hypot(a - c, b - d);

  R.WorldHooks.RT40217 = function (api) {
    const B0 = base(api);
    if (!MAP.mj) return B0;
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, AR = DD.area || {}, F = DD.fuel || {};
    const q = (trip.qdata.RT40217 = trip.qdata.RT40217 || {});
    MAP.battleRoom = "mjField";
    const cabins = (AR.cabins || []).map(([x, y], i) => ({ i, x, y, w: AR.cabin[0], h: AR.cabin[1], door: { x: x + AR.cabin[0] / 2, y: y + AR.cabin[1] } }));
    if (!q.cans) { const idx = cabins.map((c) => c.i).sort(() => Math.random() - 0.5).slice(0, F.cans ?? 4); q.cans = idx; q.searched = []; q.fuel = 0; save(); }
    const dark = () => (q.revealAt ? Math.min(1, (Date.now() - q.revealAt) / ((DD.dark ?? 420) * 1000)) : 0);
    MAP.worldTitle = () => (q.revealed ? `${DD.code || ""} ${DD.name || "妙見物語"}` : null);
    MAP.normalizeText = () => (!q.revealed ? "加油站：便利商店買零食、露天桌椅休息；坐上休旅車就會出發" : (q.fuel || 0) >= (F.need ?? 3) ? T.goalDone || "" : (T.goal || "").replace(/\{need\}/g, F.need ?? 3).replace("{n}", q.fuel || 0));
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#3a5a8a" });

    // ===== 揭曉：沒油 =====
    function openWorld() {
      MAP.w = 7000; MAP.h = AR.h || 2200;
      for (const k of ["road", "shoulder", "field"]) { const [x, y, w, h] = AR[k]; if (!MAP.walk.some((r) => r.mj === k)) MAP.walk.push({ x, y, w, h, mj: k }); }
      const si = MAP.shops.findIndex((s) => s.id === "rtShop"); if (si >= 0) MAP.shops.splice(si, 1);
      const ni = MAP.npcs.findIndex((n) => n.id === "clerk"); if (ni >= 0) MAP.npcs.splice(ni, 1);
      api.resetPaths?.();
    }
    if (q.revealed) openWorld();
    function reveal() {
      q.revealed = true; q.revealAt = Date.now(); save(); openWorld(); api.renderHud?.();
      api.sfx?.("sounds/slime-slam.mp3");
      api.dlg("休旅車", who("休旅車", "車"), esc(T.noFuel || "").replace(/\n/g, "<br>"), "", "", true);
      api.afterClose?.(() => api.toast(T.reveal || ""));
    }

    // ===== 敵人 =====
    const As = [], Bs = [];
    let aT = 0, bT = 0, duskSaid = q.duskSaid || 0, grace = performance.now() + 3000, busyAct = null, lastPos = { x: me.x, y: me.y }, moving = false;
    const LB = run.lastBattle;
    if (LB && LB.room === "mjField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; grace = performance.now() + 5000; save(); }
    const inField = () => { const [x, y, w, h] = AR.field; return { x: x + 80 + Math.random() * (w - 160), y: y + 80 + Math.random() * (h - 160) }; };
    const cabinHit = (x, y, h = 0) => cabins.some((c) => x > c.x - h && x < c.x + c.w + h && y > c.y - h && y < c.y + c.h + h);
    const los = (x0, y0, x1, y1) => { const n = Math.ceil(dist(x0, y0, x1, y1) / 30); for (let i = 1; i < n; i++) if (cabinHit(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false; return true; };
    const offscreen = (p) => Math.abs(p.x - me.x) > 720 || Math.abs(p.y - me.y) > 440;
    function spawnA() { for (let k = 0; k < 20; k++) { const p = inField(); if (!cabinHit(p.x, p.y, 30) && offscreen(p)) { As.push({ x: p.x, y: p.y, seed: Math.floor(Math.random() * 1e6), wp: inField(), seen: 0 }); return; } } }
    function spawnB() { for (let k = 0; k < 20; k++) { const p = inField(); if (!cabinHit(p.x, p.y, 30) && offscreen(p)) { Bs.push({ x: p.x, y: p.y, seed: Math.floor(Math.random() * 1e6), wp: inField(), show: false, letter: "人旅客" [Math.floor(Math.random() * 3)], color: ["#5a6a8a", "#8a5a6a", "#5a8a6a"][Math.floor(Math.random() * 3)] }); return; } } }
    const step = (e, tx, ty, sp, dt) => {
      const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy) || 1, s = Math.min(L, sp * dt), nx = e.x + (dx / L) * s, ny = e.y + (dy / L) * s;
      const ok = (x, y) => !cabinHit(x, y, 22) && MAP.walk.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      if (ok(nx, ny)) { e.x = nx; e.y = ny; } else if (ok(nx, e.y)) e.x = nx; else if (ok(e.x, ny)) e.y = ny; else e.wp = inField();
      return L < 12;
    };
    function noise() {
      const N = DD.noise || {};
      if (busyAct?.kind === "search") return N.search ?? 700;
      if (busyAct?.kind === "pour") return N.pour ?? 600;
      if (!moving) return 0;
      return q.carry ? N.carry ?? 480 : N.move ?? 300;
    }
    function caught(v) {
      if (api.isBusy()) return;
      sessionStorage.setItem("rpg.mjDark", String(dark()));
      busyAct = null; setTimeout(() => api.ambushBattle(v), 200);
    }
    function tickEnemies(dt, now) {
      const DA = DD.a || {}, DB = DD.b || {}, dk = dark();
      if ((aT -= dt) <= 0) { aT = DA.every ?? 80; if (As.length < Math.min(DA.max ?? 7, (DA.n0 ?? 3) + Math.floor((Date.now() - q.revealAt) / 1000 / (DA.every ?? 80)))) spawnA(); }
      while (As.length < Math.min(DA.n0 ?? 3, DA.max ?? 7)) spawnA();
      if (dk >= (DB.from ?? 0.3) && (bT -= dt) <= 0) { bT = DB.every ?? 90; if (Bs.length < Math.min(DB.max ?? 4, 1 + Math.floor((dk - (DB.from ?? 0.3)) / 0.2))) spawnB(); }
      const pl = me.speed, hid = now < grace;
      // A 型：看得到就追（很多眼睛，四面八方都看得到；被小屋擋住看不到）
      const sight = (DA.sight ?? 460) * (1 - dk * 0.35);
      for (const a of As) {
        const sees = !hid && dist(a.x, a.y, me.x, me.y) < sight && los(a.x, a.y, me.x, me.y);
        if (sees) { if (a.seen <= 0) { api.toast(T.aSeen || ""); } a.seen = DA.lose ?? 5; a.last = { x: me.x, y: me.y }; }
        else a.seen -= dt;
        if (a.seen > 0 && a.last) { if (step(a, a.last.x, a.last.y, pl * (DA.speed ?? 1.12), dt)) a.last = null; }
        else if (step(a, a.wp.x, a.wp.y, pl * 0.35, dt)) a.wp = inField();
        if (!hid && dist(a.x, a.y, me.x, me.y) < 40) { As.splice(As.indexOf(a), 1); return caught("mjA"); }
      }
      // B 型：循著聲音過來；靠近才露出原形
      const nz = hid ? 0 : noise();
      for (const b of Bs) {
        if (nz && dist(b.x, b.y, me.x, me.y) < nz) b.heard = { x: me.x, y: me.y };
        if (b.heard) { if (step(b, b.heard.x, b.heard.y, pl * (DB.speed ?? 0.78), dt)) b.heard = null; }
        else if (step(b, b.wp.x, b.wp.y, pl * (DB.idle ?? 0.25), dt)) b.wp = inField();
        const d = dist(b.x, b.y, me.x, me.y);
        if (!b.show && d < (DB.show ?? 180) && (b.heard || d < 90)) { b.show = true; api.toast(T.bShow || ""); api.sfx?.("sounds/youyan-flesh.mp3"); }
        if (!hid && d < 44) { Bs.splice(Bs.indexOf(b), 1); return caught(dk >= 0.8 ? "mjBA" : "mjB"); }
      }
    }

    // ===== 搜小屋、搬汽油、倒汽油 =====
    function startSearch(c) {
      if (q.searched.includes(c.i)) return api.toast(T.searched || "");
      if (q.carry) return api.toast(T.carry || "");
      busyAct = { kind: "search", c, end: performance.now() + (F.search ?? 3) * 1000, at: { x: me.x, y: me.y } };
      api.toast(T.searching || ""); api.sfx?.("sounds/wolf-move.mp3");
    }
    function endSearch(c) {
      q.searched.push(c.i);
      if (q.cans.includes(c.i)) { q.carry = true; api.toast(T.foundCan || ""); }
      else if (Math.random() < (F.snack ?? 0.35)) { const hp = Math.round(api.maxHp() * (F.snackHeal ?? 0.2)); run.hp = Math.min(api.maxHp(), run.hp + hp); api.toast((T.foundSnack || "").replace("{hp}", hp)); api.renderHud?.(); }
      else api.toast(T.foundNone || "");
      save();
    }
    function carMenu() {
      const need = F.need ?? 3, n = q.fuel || 0;
      if (n >= need) return B0.click?.({ x: MAP.car.x + 5, y: MAP.car.y + 5 }) || api.toast(T.full || "");
      api.dlg("休旅車", who("休旅車", "車"), esc((T.carFuel || "").replace("{n}", n).replace("{need}", need)),
        q.carry ? `<button type="button" class="primary" data-act="mjPour">${esc(T.carPour || "")}</button><button type="button" class="ghost" data-close>等一下</button>` : "", (T.carEmpty || "").replace("{left}", need - n), true);
    }
    function startPour() { busyAct = { kind: "pour", end: performance.now() + (F.pour ?? 2) * 1000, at: { x: me.x, y: me.y } }; api.toast(T.pouring || ""); }
    function endPour() {
      q.carry = false; q.fuel = (q.fuel || 0) + 1; save(); api.renderHud?.();
      const need = F.need ?? 3;
      api.toast(q.fuel >= need ? T.full || "" : (T.poured || "").replace("{n}", q.fuel).replace("{need}", need));
    }

    // ===== 提示 =====
    let el = document.getElementById("lsHud");
    if (!el) { el = document.createElement("div"); el.id = "lsHud"; el.className = "ls-hud"; document.body.appendChild(el); }
    function hud() {
      if (!q.revealed || api.isBusy()) { el.style.display = "none"; return; }
      el.style.display = "";
      const need = F.need ?? 3, parts = [`<b>油表</b><span class="ls-bar"><i style="width:${Math.round(((q.fuel || 0) / need) * 100)}%;background:#e8c050"></i></span><b>${q.fuel || 0} / ${need}</b>`];
      if (q.carry) parts.push(`<span class="ls-doc">${esc(T.carry || "")}</span>`);
      if (busyAct) parts.push(`<b style="color:#f4e050">${busyAct.kind === "search" ? "搜索中" : "倒汽油中"} ${Math.max(0, (busyAct.end - performance.now()) / 1000).toFixed(1)}s</b>`);
      el.innerHTML = `<div class="ls-row">${parts.join("")}</div>`;
    }
    setInterval(hud, 300);

    // ===== 每一格 =====
    let lastNow = performance.now();
    function update(dt, now) {
      B0.update?.(dt, now);
      now = now ?? performance.now(); dt = Math.min(0.1, dt || (now - lastNow) / 1000); lastNow = now;
      moving = dist(me.x, me.y, lastPos.x, lastPos.y) > 0.5; lastPos = { x: me.x, y: me.y };
      if (!q.revealed || api.isBusy()) return;
      // 天色
      const dk = dark(), stage = Math.min(4, Math.floor(dk * 4 + 0.001));
      if (stage > duskSaid) { duskSaid = stage; q.duskSaid = stage; save(); const L = T.dusk || []; if (L[stage - 1]) api.toast(L[stage - 1]); }
      sessionStorage.setItem("rpg.mjDark", String(dk));
      // 搜索／倒油：要站著不動
      if (busyAct) {
        if (dist(me.x, me.y, busyAct.at.x, busyAct.at.y) > 20) { if (busyAct.kind === "search") api.toast(T.searchStop || ""); busyAct = null; }
        else if (now >= busyAct.end) { const b = busyAct; busyAct = null; if (b.kind === "search") endSearch(b.c); else endPour(); }
      }
      tickEnemies(dt, now);
    }

    // ===== 畫 =====
    function drawFloor(now, x0, y0) {
      B0.drawFloor?.(now, x0, y0);
      if (!q.revealed) return;
      const dk = dark(), c = ctx;
      // 天空變暗（蓋在原本的夕陽上）
      c.fillStyle = `rgba(14,8,40,${dk * 0.85})`; c.fillRect(x0 - 200, -400, MAP.w + 400, 820);
      // 路肩、大空地（草地）
      const [sx, sy, sw, sh] = AR.shoulder, [fx, fy, fw, fh] = AR.field;
      c.fillStyle = "#3e4a30"; c.fillRect(1960, 420, MAP.w - 1960, MAP.h - 420);
      c.fillStyle = "#5a6a42"; c.fillRect(sx, 420, sw, sh - 70); c.fillRect(fx, fy, fw, fh);
      c.fillStyle = "rgba(30,40,20,.35)"; for (let x = Math.max(sx, Math.floor((me.x - 900) / 37) * 37); x < Math.min(fx + fw, me.x + 900); x += 37) for (let y = 440 + ((x * 7) % 50); y < fy + fh; y += 61) c.fillRect(x, y, 3, 9);
      // 小屋
      for (const cb of cabins) {
        c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(cb.x + 8, cb.y + 10, cb.w, cb.h);
        c.fillStyle = "#6a4a32"; c.fillRect(cb.x, cb.y, cb.w, cb.h);
        c.fillStyle = "#4a3222"; c.beginPath(); c.moveTo(cb.x - 16, cb.y + 20); c.lineTo(cb.x + cb.w / 2, cb.y - 50); c.lineTo(cb.x + cb.w + 16, cb.y + 20); c.closePath(); c.fill();
        c.fillStyle = "rgba(0,0,0,.25)"; for (let k = 1; k < 5; k++) c.fillRect(cb.x, cb.y + k * 32, cb.w, 2);
        const done = q.searched.includes(cb.i);
        c.fillStyle = done ? "#1a1210" : "#3a2414"; c.fillRect(cb.door.x - 22, cb.y + cb.h - 56, 44, 56);
        c.fillStyle = "#2a2a30"; c.fillRect(cb.x + 24, cb.y + 50, 40, 30); c.fillRect(cb.x + cb.w - 64, cb.y + 50, 40, 30);
        if (dist(me.x, me.y, cb.door.x, cb.door.y) < 260) api.text(done ? "（找過了）" : "搜這間小屋", cb.door.x, cb.door.y + 24, done ? "#a89888" : "#f4e0b0", 12, 900);
      }
      // 油表貼在車上
      api.text(`油 ${q.fuel || 0}/${F.need ?? 3}`, MAP.car.x + MAP.car.w / 2, MAP.car.y - 18, "#f4e050", 13, 900);
    }
    function draw(now) {
      B0.draw?.(now);
      if (!q.revealed) return;
      const c = ctx;
      for (const b of Bs) { if (Math.abs(b.x - me.x) > 900 || Math.abs(b.y - me.y) > 600) continue; if (b.show) R.Miaojian.drawB(c, b.x, b.y, 26, now, b.seed, 0.85 + 0.15 * Math.sin(now / 200)); else R.Miaojian.drawFake(c, b.x, b.y, now, b.seed, b.letter, b.color); }
      for (const a of As) { if (Math.abs(a.x - me.x) > 900 || Math.abs(a.y - me.y) > 600) continue; R.Miaojian.drawA(c, a.x, a.y, 20, now, a.seed, a.seen > 0 ? me : null); }
      if (q.carry) { c.fillStyle = "#c8302a"; c.fillRect(me.x + 14, me.y - 4, 16, 20); c.fillStyle = "#1a1a1a"; c.fillRect(me.x + 18, me.y - 9, 8, 5); }      // 手上的汽油桶
      if (busyAct) { const k = 1 - (busyAct.end - performance.now()) / (((busyAct.kind === "search" ? F.search : F.pour) ?? 3) * 1000); c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(me.x - 30, me.y - 48, 60, 8); c.fillStyle = "#f4e050"; c.fillRect(me.x - 30, me.y - 48, 60 * Math.max(0, Math.min(1, k)), 8); }
    }
    function drawTop(now) {
      B0.drawTop?.(now);
      if (!q.revealed) return;
      const dk = dark(); if (dk <= 0.02) return;
      const R0 = 1300 - dk * 950, g = ctx.createRadialGradient(me.x, me.y, R0 * 0.3, me.x, me.y, R0);
      g.addColorStop(0, "rgba(6,2,20,0)"); g.addColorStop(1, `rgba(6,2,20,${0.25 + dk * 0.7})`);
      ctx.fillStyle = g; ctx.fillRect(me.x - 1600, me.y - 1100, 3200, 2200);
    }

    return Object.assign({}, B0, {
      drawFloor, draw, drawTop, update,
      speedMul: () => (q.carry ? F.carry ?? 0.7 : 1),
      blocked(x, y, h) { if (B0.blocked?.(x, y, h)) return true; if (!q.revealed) return x + h > 1960; return cabinHit(x, y, h); },
      miniOverride(m) {
        if (!q.revealed) return false;
        const W = m.canvas.width, H = m.canvas.height, S = Math.min(W / MAP.w, H / MAP.h);
        m.fillStyle = "#1a1626"; m.fillRect(0, 0, W, H); m.fillStyle = "#6a6680"; for (const r of MAP.walk) m.fillRect(r.x * S, r.y * S, r.w * S, r.h * S);
        m.fillStyle = "#3a2a22"; for (const cb of cabins) m.fillRect(cb.x * S, cb.y * S, cb.w * S, cb.h * S);
        m.fillStyle = "#4a8ae8"; m.fillRect(MAP.car.x * S, MAP.car.y * S, Math.max(3, MAP.car.w * S), Math.max(2, MAP.car.h * S));
        m.fillStyle = "#fff"; m.beginPath(); m.arc(me.x * S, me.y * S, 3, 0, TAU); m.fill();
        return true;
      },
      click(p) {
        if (!q.revealed) {
          if (p.x > MAP.car.x - 20 && p.x < MAP.car.x + MAP.car.w + 20 && p.y > MAP.car.y - 20 && p.y < MAP.car.y + MAP.car.h + 20) return B0.click(p);
          return B0.click?.(p) || false;
        }
        if (p.x > MAP.car.x - 20 && p.x < MAP.car.x + MAP.car.w + 20 && p.y > MAP.car.y - 20 && p.y < MAP.car.y + MAP.car.h + 20) { api.goTo({ x: MAP.car.x + MAP.car.w / 2, y: MAP.car.y - 50 }, { type: "hook", reach: 60, fn: carMenu }); return true; }
        for (const cb of cabins) if (p.x > cb.x - 20 && p.x < cb.x + cb.w + 20 && p.y > cb.y - 60 && p.y < cb.y + cb.h + 30) { api.goTo({ x: cb.door.x, y: cb.door.y + 40 }, { type: "hook", reach: 40, fn: () => startSearch(cb) }); return true; }
        return B0.click?.(p) || false;
      },
      act(a, b) {
        if (a === "rtGo" && (q.fuel || 0) < (F.need ?? 3)) { api.closePanel?.(); if (!q.revealed) reveal(); else carMenu(); return true; }
        if (a === "mjPour") { api.closePanel?.(); startPour(); return true; }
        return B0.act?.(a, b) || false;
      },
      _q: () => q, _As: As, _Bs: Bs, _reveal: reveal, _dark: (v) => { q.revealAt = Date.now() - v * (DD.dark ?? 420) * 1000; }, _calm: () => { grace = performance.now() + 1e9; },
    });
  };
})();
