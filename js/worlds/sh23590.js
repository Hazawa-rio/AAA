/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sh23590.js": "20270101011917" });
// #SH23590 打烊後的商場（A，但比同級難；使用者 12/30）：探索這一邊
//   無限的賣場：一塊一塊照 seed 產生（展示間、倉儲貨架、美食區、收銀台、中庭）；走過的地方回頭還是一樣
//   店員：只會走直線、原地轉向的機器人，前面有一道視線（被藏起來的人看不到）；碰到＝戰鬥（很難打，能撤退就撤退）
//   假人：你看不到它（不在畫面裡）的時候才會靠近
//   清場：每隔一段時間燈一區一區關掉，店員增援；不能堵門，只能藏——清場結束時賭不會被檢查到
//   清醒度一直掉（清場時更快），歸零＝死；生命在戰鬥外歸零也是死。食物到處都有（物資壓力小）
//   出口：廣播（有的說謊）、指標（只有綠色的緊急出口標示是真的）、字條（有的是錯的）；找到員工通道走出去＝正規化
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "SH23590";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const D = () => R.Data?.get?.("mall") || {};
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  MAP.normalized = (trip) => !!trip?.qdata?.[ID]?.won;
  MAP.normalizeProgress = (trip) => (trip?.qdata?.[ID]?.won ? 1 : 0.05);
  MAP.normalizeText = (trip) => { const T = D().text || {}; return trip?.qdata?.[ID]?.won ? T.goalWon || "" : T.goal || ""; };
  // 逃出獎勵（使用者 1/1：高風險時空要有高報酬）：從員工通道出去就拿，險境值越高越多；死在裡面沒有
  MAP.escapeReward = (trip) => { const q = trip?.qdata?.[ID]; if (!q?.won) return null; const r = R.Stalk.payout(D().escape, q.risk); r.title = (R.Data?.get?.("stalk")?.text?.escapeLine || "").replace("{name}", "打烊後的商場").replace("{n}", q.risk || 0); return r; };

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, ML = R.Mall, CELL = DD.cell || 100, N = DD.chunk || 10, CH = ML.CH;
    const q = (trip.qdata[ID] = trip.qdata[ID] || {});
    if (!q.seed) q.seed = MAP.seed;
    if (!Number.isFinite(q.sanity)) q.sanity = DD.sanity?.max ?? 100;
    q.used = q.used || {};
    const used = new Set(Object.keys(q.used));
    const door = () => { MAP.portal = { x: MAP.exit.x + 160, y: MAP.exit.y }; };      // 逃出去之後才有酒館的門
    if (q.won) door();

    // ===== 一塊一塊的賣場 =====
    //   格子：'.' 地板（走道是 ','）、'W' 牆、'S' 貨架、'F' 沙發、'T' 桌子、'K' 櫃台、'B' 床、'D' 衣櫃、'C' 收銀台、'X' 紙箱堆、'G' 櫥窗、'V' 販賣機、'E' 手扶梯
    const cache = new Map();
    const SOLID = new Set(["W", "S", "F", "T", "K", "B", "D", "C", "X", "G", "V", "E"]);
    function gen(cx, cy) {
      const key = cx + "," + cy; if (cache.has(key)) return cache.get(key);
      const r = ML.rng((q.seed * 31 + cx * 73856093) ^ (cy * 19349663));
      const g = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => (y < 2 || x < 2 ? "," : ".")));
      const props = [], set = (x, y, ch) => { if (x >= 2 && y >= 2 && x < N && y < N) g[y][x] = ch; };
      const isExit = cx === MAP.exit.cx && cy === MAP.exit.cy;
      const roll = r(), type = isExit ? "exit" : roll < 0.4 ? "show" : roll < 0.65 ? "ware" : roll < 0.8 ? "food" : roll < 0.9 ? "check" : "atrium";
      const P = (kind, x, y, extra) => props.push(Object.assign({ kind, x: cx * CH + x * CELL + CELL / 2, y: cy * CH + y * CELL + CELL / 2, id: `${key}:${props.length}` }, extra || {}));
      if (type === "show") {
        for (let i = 2; i < N; i++) { set(i, 2, "W"); set(2, i, "W"); set(i, N - 1, "W"); set(N - 1, i, "W"); }
        set(5, 2, "."); set(6, 2, "."); set(2, 5, "."); set(2, 6, ".");      // 門口（朝走道）
        set(3, 2, "G"); P("hide", 3, 3, { spot: "window" });      // 櫥窗＋櫥窗後面
        const room = Math.floor(r() * 4); props.room = ["客廳", "臥室", "廚房", "兒童房"][room];
        if (room === 0) { set(4, 6, "F"); set(5, 6, "F"); set(6, 6, "F"); set(5, 5, "T"); set(7, 4, "D"); P("hide", 7, 4, { spot: "wardrobe", solid: true }); }
        else if (room === 1) { set(5, 5, "B"); set(6, 5, "B"); P("hide", 5, 5, { spot: "bed", solid: true }); set(7, 7, "D"); P("hide", 7, 7, { spot: "wardrobe", solid: true }); set(4, 7, "T"); }
        else if (room === 2) { for (let x = 4; x <= 7; x++) set(x, 7, "K"); set(5, 4, "T"); set(6, 4, "T"); P("food", 5, 6); P("food", 7, 6); }
        else { set(4, 4, "B"); P("hide", 4, 4, { spot: "bed", solid: true }); set(7, 5, "D"); P("hide", 7, 5, { spot: "wardrobe", solid: true }); set(6, 7, "T"); }
        for (let k = 0, n = 1 + Math.floor(r() * 2); k < n; k++) { const x = 3 + Math.floor(r() * 5), y = 3 + Math.floor(r() * 5); if (g[y][x] === ".") P("mann", x, y); }
        if (r() < 0.5) P("food", 4, 3);
      } else if (type === "ware") {
        const gap = 3 + Math.floor(r() * 5);
        for (const y of [3, 5, 7, 9]) for (let x = 2; x < N; x++) if (x !== gap && x !== gap + 1) set(x, y, "S");
        for (let k = 0; k < 2; k++) { const y = [4, 6, 8][Math.floor(r() * 3)], x = 3 + Math.floor(r() * 6); if (g[y][x] === ".") { set(x, y, "X"); P("hide", x, y, { spot: "boxes", solid: true }); } }
        for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const y = [4, 6, 8][Math.floor(r() * 3)], x = 2 + Math.floor(r() * 8); if (g[y][x] === ".") P("food", x, y); }
      } else if (type === "food") {
        for (let x = 3; x <= 8; x++) set(x, 2, "K");
        for (const [x, y] of [[3, 5], [6, 5], [3, 8], [6, 8]]) { set(x, y, "T"); set(x + 1, y, "T"); }
        set(9, 4, "V"); P("drink", 9, 4, { solid: true });
        for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) P("food", 3 + Math.floor(r() * 6), 3);
      } else if (type === "check") {
        for (const y of [4, 7]) for (let x = 2; x < N - 1; x++) if (x % 3 !== 1) set(x, y, "C");
        for (const y of [4, 7]) { const x = [2, 3, 5, 6, 8][Math.floor(r() * 5)]; if (g[y][x] === "C") P("hide", x, y, { spot: "counter", solid: true }); }
        P("food", 4, 5); if (r() < 0.5) { set(9, 9, "V"); P("drink", 9, 9, { solid: true }); }
      } else if (type === "atrium") {
        for (let y = 4; y <= 6; y++) { set(5, y, "E"); set(6, y, "E"); }
        set(9, 2, "V"); P("drink", 9, 2, { solid: true });
        if (r() < 0.6) P("food", 3, 8);
      } else {      // 出口：員工通道
        for (let i = 2; i < N; i++) { set(i, 2, "W"); set(i, N - 1, "W"); }
        P("exit", 5, 5);
      }
      // 撿得到的錢（使用者 12/30：販賣機要投幣，錢可以撿）
      for (let k = 0, n = r() < 0.55 ? 1 + Math.floor(r() * 2) : 0; k < n; k++) { const x = 2 + Math.floor(r() * 8), y = 2 + Math.floor(r() * 8); if (g[y][x] === "." || g[y][x] === ",") P("coin", x, y, { gold: (DD.coin?.min ?? 4) + Math.floor(r() * ((DD.coin?.max ?? 14) - (DD.coin?.min ?? 4) + 1)) }); }
      // 刻印（只擺現在這個角色拿得到的那一個；使用者 12/30）
      const M0 = DD.marks || {}, put = (id, x, y) => { if (wantMark(id) && g[y][x] !== "W") P("mark", x, y, { mark: id, variant: M0[id]?.variant }); };
      if (type === "food" && r() < (M0.slPizza?.chance ?? 0.18)) put("slPizza", 7, 6);
      if (type === "show" && C0room(props) === "廚房" && r() < (M0.slSpatula?.chance ?? 0.3)) put("slSpatula", 3, 6);
      if ((type === "ware" || type === "check") && r() < (M0.slChips?.chance ?? 0.12)) { const y = type === "ware" ? 4 : 5; put("slChips", 8, y); }
      if (type === "check" && r() < (M0.slCart?.chance ?? 0.25)) put("slCart", 9, 6);
      // 走道交叉口的指標（大部分亂指；少數是綠色的緊急出口標示，指的是真的方向）
      const sx = cx * CH + 100, sy = cy * CH + 100, green = !isExit && r() < (DD.clue?.greenSign ?? 0.06);
      props.sign = { x: sx, y: sy, green, ang: green ? Math.atan2(MAP.exit.y - sy, MAP.exit.x - sx) : Math.floor(r() * 8) * (Math.PI / 4) };
      if (r() < (DD.clue?.note ?? 0.25)) { const nt = DD.notes[Math.floor(r() * DD.notes.length)]; P("note", 1, 4 + Math.floor(r() * 5), { note: nt }); }
      const C = { g, props, type, room: props.room };
      cache.set(key, C);
      if (cache.size > 4000) cache.clear();
      return C;
    }
    const chunkOf = (x, y) => [Math.floor(x / CH), Math.floor(y / CH)];
    function cellAt(x, y) {
      if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return "W";
      const [cx, cy] = chunkOf(x, y), C = gen(cx, cy), lx = Math.floor((x - cx * CH) / CELL), ly = Math.floor((y - cy * CH) / CELL);
      return C.g[ly][lx];
    }
    const solidAt = (x, y) => SOLID.has(cellAt(x, y));
    function C0room(props) { return props.room; }
    // 刻印能不能擺：現在這個角色的、還拿得到的
    const markOk = {};
    function wantMark(id) { if (markOk[id] == null) { const e = R.Engravings?.get(id); markOk[id] = !!(e && e.char === api.CH.id && R.Engravings.can(api.CH, R.Progress.load(api.CH.id), id).ok); } return markOk[id]; }
    const boxHit = (x, y, h) => [[-h, -h], [h, -h], [-h, h], [h, h]].some(([dx, dy]) => solidAt(x + dx, y + dy));
    function nearProps(x, y, rad) {
      const out = [], [cx, cy] = chunkOf(x, y), k = Math.ceil(rad / CH);
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) for (const p of gen(cx + i, cy + j).props) if (dist(p.x, p.y, x, y) <= rad) out.push(p);
      return out;
    }
    const sightClear = (x0, y0, x1, y1) => { const d = dist(x0, y0, x1, y1), n = Math.ceil(d / 40); for (let i = 1; i < n; i++) if (solidAt(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false; return true; };

    // ===== 狀態 =====
    let hidden = null, grace = performance.now() + 3000, sanT = 0, dead = false;
    let sweepAt = performance.now() + (q.sweepLeft ?? DD.sweep?.first ?? 150) * 1000, sweepOn = false, sweepEnd = 0, sweepN = q.sweepN || 0, warned = false;
    // 清場中被抓進戰鬥：回來時接著剩下的清場時間（不要重新倒數；同客房服務的用餐時間，使用者 12/31 回報）
    if (q.sweepOnLeft > 0) { sweepOn = true; warned = true; sweepEnd = performance.now() + q.sweepOnLeft * 1000; q.sweepOnLeft = 0; }
    const recent = [];      // 剛被翻過的藏身處（位置、時間）
    const staffs = [], manns = new Map();
    const ST = DD.staff || {};
    const sweeping = () => sweepOn;
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#5a5a6a" });

    // ===== 戰鬥回來 =====
    const LB = run.lastBattle;
    if (LB && LB.room === "slField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; grace = performance.now() + 5000; if (LB.result === "fled") api.toast("你甩掉了店員，躲進了貨架之間。");
      // 險境值（使用者 1/1）：打贏照那一場的難度加、撤退成功也算撐過一次
      { const RK = DD.risk || {}, n = LB.result === "win" ? RK.win?.[LB.variant] || 0 : LB.result === "fled" ? RK.fled || 0 : 0, TS = R.Data?.get?.("stalk")?.text || {};
        if (n) { q.risk = (q.risk || 0) + n; setTimeout(() => api.toast((TS.risk || "").replace("{n}", n).replace("{why}", LB.result === "win" ? "打贏了" : "逃掉了")), 1400); } }
    }
    save();
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("打烊後的商場", who("……", "　", "#3a3a4a"), esc(T.intro || "") + (R.Net?.inRoom?.() ? "<br><br>" + esc(T.introNet || "") : ""), "", "", true), 900); }

    // ===== 死 =====
    function die(text) {
      if (dead) return; dead = true;
      const CM = R.Commissions, W = CM.WORLDS[trip.world];
      try {
        const s = CM.settle(trip, true);
        R.Profile.addCoins(s.coins); if (s.xp && R.Progress) R.Progress.addXp(trip.char, s.xp);
        const adv = R.Adventure.end(); R.Profile.clearTrip();
        sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, coins: s.coins, xp: s.xp, lines: s.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 }));
      } catch (e) { console.error(e); }
      api.setBusy?.(true);
      api.dlg("……", who("……", "　", "#1a1a1a"), esc(text || T.dead || ""), `<button type="button" class="primary" onclick="location.href='tavern.html'">……</button>`, "", true);
      setTimeout(() => { if (R.Trans) R.Trans.washBack?.(); else location.href = "tavern.html"; }, 7000);
    }

    // ===== 店員（機器人）=====
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function spawnStaff() {
      const want = sweeping() ? ST.sweepN ?? 10 : ST.n ?? 6;
      for (let i = staffs.length - 1; i >= 0; i--) if (dist(staffs[i].x, staffs[i].y, me.x, me.y) > (ST.far ?? 2600)) staffs.splice(i, 1);
      let tries = 0;
      while (staffs.length < want && tries++ < 30) {
        const a = Math.random() * TAU, d = 900 + Math.random() * 1400;
        let x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d;
        // 對齊到走道（每一塊的左上角那兩格寬的走道）
        if (Math.random() < 0.5) y = Math.floor(y / CH) * CH + 100; else x = Math.floor(x / CH) * CH + 100;
        if (boxHit(x, y, 24) || (Math.abs(x - me.x) < 760 && Math.abs(y - me.y) < 460)) continue;      // 不要在畫面裡冒出來
        staffs.push({ x, y, dir: Math.floor(Math.random() * 4), ang: 0, st: "walk", t: 0, alert: 0, lost: 0 });
        staffs[staffs.length - 1].ang = staffs[staffs.length - 1].dir * (Math.PI / 2);
      }
    }
    function sees(s) {
      if (hidden || performance.now() < grace) return false;
      const dx = me.x - s.x, dy = me.y - s.y, d = Math.hypot(dx, dy), L = sweeping() ? ST.sweepSight ?? 540 : ST.sight ?? 380;
      if (d > L) return false;
      let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) < (ST.fov ?? 0.36) && sightClear(s.x, s.y, me.x, me.y);
    }
    // ===== 共用追逐系統（js/stalk.js；使用者 12/31：深入逃脫玩法）=====
    //   店員：聽得到你一般走路的腳步聲、空罐落地的聲音 → 走過去看（橫直走，原地轉向）；看到你要一下子才反應（越近越快）
    //   跟丟 → 走到最後看到你的地方、原地轉一圈找；躲進去的時候被看到 → 走過來把你拉出來
    const St = R.Stalk.create(api, {
      param: DD.stalk, agents: () => staffs,
      risk: { q, R: DD.risk }, onShake: () => St.addRisk(DD.risk?.shake ?? 1, "甩開了店員"), sees: (s) => sees(s), los: (x0, y0, x1, y1) => sightClear(x0, y0, x1, y1),
      pick(c, rr) { for (let k = 0; k < 10; k++) { const x = c.x + (Math.random() * 2 - 1) * rr, y = c.y + (Math.random() * 2 - 1) * rr; if (!boxHit(x, y, 26)) return { x, y }; } return null; },
      land(from, to) { const d = dist(from.x, from.y, to.x, to.y), n = Math.ceil(d / 20); let last = { ...from }; for (let k = 1; k <= n; k++) { const x = from.x + ((to.x - from.x) * k) / n, y = from.y + ((to.y - from.y) * k) / n; if (solidAt(x, y)) break; last = { x, y }; } return last; },
    });
    function turnTo(s, nd) { if (nd === s.dir) return; s.st = "turn"; s.t = 0; s.from = s.ang; s.dir = nd; let to = nd * (Math.PI / 2), df = to - s.from; df = Math.atan2(Math.sin(df), Math.cos(df)); s.to = s.from + df; }
    function tickStaff(s, dt) {
      const sp = (sweeping() ? ST.sweepSpeed ?? 115 : ST.speed ?? 70) * (s.alert > 0 ? 1.35 : 1);
      if (s.st === "turn") { s.t += dt; const k = Math.min(1, s.t / (ST.turn ?? 0.7)); s.ang = s.from + (s.to - s.from) * k; if (k >= 1) { s.st = "walk"; s.ang = s.dir * (Math.PI / 2); } return; }
      const was = s.st, T0 = St.think(s, dt, { aware: DD.stalk?.think?.aware, range: sweeping() ? ST.sweepSight ?? 540 : ST.sight ?? 380 });
      if ((s.st === "chase" || s.drag) && was !== "chase") api.sfx?.("sounds/guan-chime.mp3");
      s.alert = s.st === "chase" || s.drag ? 1 : 0;
      // 被看到躲進去：走到藏身處把你拉出來
      if (St.dragged(s, 80)) { const K = DD.hide?.kinds?.[hidden?.spot] || {}; hidden = null; St.leaveHide(); St.clearDrag(staffs); api.toast((St.P.text?.dragged || "").replace("{spot}", K.name || "")); return caught(s, sweeping() ? "slSweep" : "slStaff"); }
      if (T0.look) {      // 東張西望：原地轉向
        s.lookT = (s.lookT || 0) - dt; if (s.lookT <= 0) { s.lookT = 0.9; return turnTo(s, (s.dir + (Math.random() < 0.5 ? 1 : 3)) % 4); }
        return;
      }
      if (T0.goal) {      // 起疑、追、搜索：轉成朝目標的那個方向（橫或直，差比較多的那一軸），然後直直走過去
        const g = T0.goal, dx = g.x - s.x, dy = g.y - s.y, nd = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
        if (nd !== s.dir && (Math.abs(dx) > 30 && Math.abs(dy) > 30 ? Math.random() < dt * 2 : true)) return turnTo(s, nd);
      }
      const [vx, vy] = DIRS[s.dir], nx = s.x + vx * sp * dt, ny = s.y + vy * sp * dt;
      // 走道交叉口偶爾轉彎；撞到東西就原地轉向
      const atCross = Math.abs(((s.x - 100) % CH + CH) % CH) < 4 && Math.abs(((s.y - 100) % CH + CH) % CH) < 4;
      if (boxHit(nx, ny, 22)) { St.progress(s, 0.4, false); const opts = [0, 1, 2, 3].filter((d) => d !== s.dir && !boxHit(s.x + DIRS[d][0] * 30, s.y + DIRS[d][1] * 30, 22)); return turnTo(s, opts.length ? opts[Math.floor(Math.random() * opts.length)] : (s.dir + 2) % 4); }
      if (!T0.goal && atCross && !s.crossed && Math.random() < 0.45) { s.crossed = true; return turnTo(s, (s.dir + (Math.random() < 0.5 ? 1 : 3)) % 4); }
      if (!atCross) s.crossed = false;
      s.x = nx; s.y = ny; St.progress(s, dt, true);
      if (!hidden && performance.now() > grace && dist(s.x, s.y, me.x, me.y) < 44) caught(s, sweeping() ? "slSweep" : "slStaff");
    }
    function caught(s, variant) {
      if (api.isBusy() || dead) return;
      St.forget(staffs);
      const i = staffs.indexOf(s); if (i >= 0) staffs.splice(i, 1);
      const now0 = performance.now();
      if (sweepOn) { q.sweepOnLeft = Math.max(0, (sweepEnd - now0) / 1000); q.sweepLeft = q.sweepOnLeft + 60; }
      else q.sweepLeft = Math.max(5, (sweepAt - now0) / 1000);
      q.sweepN = sweepN; save();
      api.toast(T.seen || "");
      setTimeout(() => api.ambushBattle(variant), 300);
    }

    // ===== 假人：看不到它的時候才會動 =====
    function tickManns(dt) {
      const MN = DD.mannequin || {};
      for (const p of nearProps(me.x, me.y, MN.range ?? 1500)) {
        if (p.kind !== "mann" || used.has(p.id)) continue;
        let m = manns.get(p.id); if (!m) { m = { x: p.x, y: p.y }; manns.set(p.id, m); }
        const onScreen = Math.abs(m.x - me.x) < 700 && Math.abs(m.y - me.y) < 420;
        if (onScreen || hidden) continue;
        const dx = me.x - m.x, dy = me.y - m.y, d = Math.hypot(dx, dy) || 1, st = (MN.speed ?? 95) * dt;
        const tx = m.x + (dx / d) * st, ty = m.y + (dy / d) * st;
        if (!boxHit(tx, ty, 16)) { m.x = tx; m.y = ty; } else if (!boxHit(tx, m.y, 16)) m.x = tx; else if (!boxHit(m.x, ty, 16)) m.y = ty;
      }
      for (const [id, m] of manns) {
        if (used.has(id)) continue;
        if (!hidden && dist(m.x, m.y, me.x, me.y) < 40) {
          used.add(id); q.used[id] = 1;
          const hp = Math.max(1, Math.round(api.maxHp() * (MN.hurt ?? 0.12)));
          run.hp = Math.max(0, run.hp - hp); q.sanity = Math.max(0, q.sanity - (MN.sanity ?? 15)); save(); api.renderHud?.();
          api.sfx?.("sounds/slime-slam.mp3"); api.toast((T.mannequin || "").replace("{hp}", hp).replace("{s}", MN.sanity ?? 15));
        }
      }
    }

    // ===== 清場 =====
    function tickSweep(now) {
      const SW = DD.sweep || {};
      if (!sweepOn) {
        if (!warned && now > sweepAt - (SW.warn ?? 8) * 1000) { warned = true; api.toast(T.sweepWarn || ""); api.sfx?.("sounds/passion-bell.mp3"); }
        if (now >= sweepAt) { sweepOn = true; sweepEnd = now + (SW.dur ?? 40) * 1000; api.toast(T.sweepOn || ""); }
      } else if (now >= sweepEnd) {
        sweepOn = false; warned = false; sweepN++;
        sweepAt = now + Math.max(SW.min ?? 90, (SW.every ?? 180) - sweepN * (SW.step ?? 15)) * 1000;
        q.sweepN = sweepN; q.sweepLeft = (sweepAt - now) / 1000; save();
        // 檢查藏身處：躲著的人賭一把
        if (hidden) {
          const K = DD.hide?.kinds?.[hidden.spot] || {}, near = recent.some((r0) => dist(r0.x, r0.y, hidden.x, hidden.y) < (DD.hide?.near ?? 700));
          const p = (K.check ?? 0.3) * (near ? DD.hide?.recent ?? 0.4 : 1);
          if (Math.random() < p) { const sp = K.name || ""; api.toast((T.found || "").replace("{spot}", sp)); const h = hidden; hidden = null; St.leaveHide(); recent.push({ x: h.x, y: h.y, t: now }); setTimeout(() => api.ambushBattle("slSweep"), 600); return; }
          api.toast((T.safe || "").replace("{spot}", K.name || ""));
          St.addRisk(DD.risk?.sweep ?? 4, "撐過了清場");
        } else { api.toast(T.sweepOff || ""); St.addRisk((DD.risk?.sweep ?? 4) + (DD.risk?.sweepOpen ?? 3), "沒躲，撐過了清場"); }
        // 這次被翻開的藏身處（附近隨機幾個；門會開著）
        for (const p0 of nearProps(me.x, me.y, 1600)) if (p0.kind === "hide" && Math.random() < 0.3) recent.push({ x: p0.x, y: p0.y, t: now, id: p0.id });
        while (recent.length > 30) recent.shift();
      }
    }

    // ===== 互動 =====
    function hide(p) {
      if (hidden) return;
      const K = DD.hide?.kinds?.[p.spot] || {}, near = recent.some((r0) => dist(r0.x, r0.y, p.x, p.y) < (DD.hide?.near ?? 700));
      St.enterHide({ id: p.id, x: p.x, y: p.y });      // 那一刻被看到的店員會走過來拉開（要在 hidden 設好之前判斷看不看得到）
      hidden = { spot: p.spot, x: p.x, y: p.y, from: { x: me.x, y: me.y } };
      me.target = null; me.then = null;
      api.toast((T.hideIn || "").replace("{spot}", K.name || "").replace("{p}", Math.round((K.check ?? 0.3) * (near ? DD.hide?.recent ?? 0.4 : 1) * 100)));
    }
    function unhide() { if (!hidden) return; const K = DD.hide?.kinds?.[hidden.spot] || {}; me.x = hidden.from.x; me.y = hidden.from.y; hidden = null; St.leaveHide(); St.clearDrag(staffs); api.toast((T.hideOut || "").replace("{spot}", K.name || "")); }
    // ===== 販賣機（使用者 12/30：要投幣）=====
    const V = DD.vend || {};
    function stock(p) {
      const h = [...p.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, q.seed >>> 0), rr = ML.rng(h), out = [];
      for (const it of V.items || []) if (rr() < (it.chance ?? 1)) out.push(it);
      return out;
    }
    function vend(p, msg) {
      const bought = ((q.vend = q.vend || {})[p.id] = q.vend[p.id] || {});
      const L = stock(p), esc2 = api.esc;
      const card = (it) => {
        const left = (it.n ?? 1) - (bought[it.id] || 0), info = api.BAG.get(it.id) || R.Items?.get?.(it.id) || {}, nm = it.name || info.name || it.id;
        return `<div class="vd-slot ${left <= 0 ? "sold" : ""}"><div class="vd-can" style="background:${esc2(it.color || "#888")}"><span>${esc2(it.label || nm[0])}</span></div><b>${esc2(nm)}</b><small>${esc2(it.desc || "")}</small>
          <button type="button" class="vd-buy" data-act="slVend:${esc2(p.id)}:${esc2(it.id)}" ${left <= 0 || run.gold < it.price ? "disabled" : ""}>${left <= 0 ? "售完" : `投 ${it.price} 金幣`}</button></div>`;
      };
      R.BoardUI.open(api, { title: "販賣機", theme: "vend", who: { name: "販賣機", face: "販", color: "#c84a3a" }, text: esc2(msg || V.hello || ""),
        body: `<div class="vd-grid">${L.map(card).join("") || `<p>${esc2(V.empty || "")}</p>`}</div>`, foot: `<span class="vd-coin">你身上有 <b>${run.gold}</b> 金幣</span><button type="button" class="ghost" data-close>離開</button>` });
    }
    function buy(pid, iid) {
      const p = nearProps(me.x, me.y, 400).find((o) => o.id === pid); if (!p) return;
      const it = (V.items || []).find((x) => x.id === iid), bought = ((q.vend = q.vend || {})[pid] = q.vend[pid] || {});
      if (!it || (bought[iid] || 0) >= (it.n ?? 1)) return vend(p, V.sold);
      if (run.gold < it.price) return vend(p, V.poor);
      run.gold -= it.price; bought[iid] = (bought[iid] || 0) + 1;
      let msg;
      if (it.treasure) { const g = R.Items?.give?.(api.CH.id, iid); msg = g?.ok ? (V.gotTreasure || "").replace("{name}", it.name) + (g.stashed ? "（寶物欄滿了，放進了行囊）" : "") : g?.text || V.fail; }
      else if (api.BAG.add(run.items, iid, 1)) msg = (V.got || "").replace("{name}", it.name);
      else { run.gold += it.price; bought[iid]--; msg = V.full; }
      api.sfx?.("sounds/slime-move.mp3"); save(); api.renderHud?.(); vend(p, msg);
    }
    function take(p) {
      if (p.kind === "drink") return vend(p);
      if (p.kind === "mark") {
        if (used.has(p.id)) return;
        used.add(p.id); q.used[p.id] = 1; save();
        const mk = R.Engravings?.trigger?.(api.CH.id, "slFind", { world: ID, variant: p.variant });
        markOk[p.mark] = null;
        const nm = R.Engravings?.get(p.mark)?.name || "";
        return api.dlg(nm, who(nm, "印", "#c8a040"), esc(mk ? (T.markGot || "").replace("{name}", mk.name) : (T.markMiss || "").replace("{name}", nm)), "", "", true);
      }
      if (used.has(p.id)) return api.toast(T.empty || "");
      used.add(p.id); q.used[p.id] = 1;
      const pick = (a) => a[Math.abs([...p.id].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 7)) % a.length];
      if (p.kind === "food") { const hp = Math.round(api.maxHp() * (DD.food?.heal ?? 0.3)); run.hp = Math.min(api.maxHp(), run.hp + hp); api.toast((T.food || "").replace("{name}", pick(DD.foods)).replace("{hp}", hp)); }
      else if (p.kind === "coin") { run.gold += p.gold; api.sfx?.("sounds/guan-chime.mp3"); api.toast((T.coin || "").replace("{n}", p.gold)); }
      save(); api.renderHud?.();
    }
    function exitDoor() {
      if (q.won) return api.toast(T.goalWon || "");
      api.dlg("員工通道", who("員工專用", "門", "#4a6a4a"), esc(T.exit || ""), `<button type="button" class="primary" data-act="slExit">出去</button><button type="button" class="ghost" data-close>等一下</button>`, "", true);
    }

    // ===== 廣播 =====
    let bcAt = performance.now() + 20000;
    const dirOf = (x, y) => { const a = Math.atan2(MAP.exit.y - y, MAP.exit.x - x); return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; };
    function broadcast() {
      const B = DD.broadcasts || {}, c = DD.clue || {};
      if (Math.random() < 0.3) return api.toast(B.other[Math.floor(Math.random() * B.other.length)]);
      const truth = Math.random() < (c.broadcastTrue ?? 0.6), di = dirOf(me.x, me.y), d = truth ? di : (di + 2 + Math.floor(Math.random() * 5)) % 8;
      const L = truth ? B.true : B.false;
      api.toast("叮咚——" + L[Math.floor(Math.random() * L.length)].replace("{dir}", DD.dirs[d]));
    }

    // ===== 畫面上的提示 =====
    let el = document.getElementById("lsHud");
    if (!el) { el = document.createElement("div"); el.id = "lsHud"; el.className = "ls-hud"; document.body.appendChild(el); }
    function hud() {
      if (api.isBusy() || q.won || dead) { el.style.display = "none"; return; }
      el.style.display = "";
      const mx = DD.sanity?.max ?? 100, pct = Math.round((q.sanity / mx) * 100), col = pct > 50 ? "#a8c8e8" : pct > 25 ? "#e8c050" : "#e8402a";
      const now = performance.now(), sw = sweepOn ? `<b style="color:#ff8a7a">清場中 ${Math.ceil((sweepEnd - now) / 1000)}s</b>` : `<span class="ls-bell">下一次清場 ${Math.max(0, Math.ceil((sweepAt - now) / 1000))}s</span>`;
      el.innerHTML = `<div class="ls-row"><b>清醒度</b><span class="ls-bar"><i style="width:${pct}%;background:${col}"></i></span><b style="color:${col}">${Math.ceil(q.sanity)}</b>${sw}<b style="color:#f4d070">${esc(St.riskHud(DD.escape))}</b>${St.aim ? `<span class="ls-doc">瞄準中：點地上丟出去（點自己取消）</span>` : ""}${hidden ? `<span class="ls-doc">躲在${esc(DD.hide?.kinds?.[hidden.spot]?.name || "")}（點一下出來）</span>` : ""}</div>`;
    }
    setInterval(hud, 400); hud();

    // ===== 每一格 =====
    let spawnT = 0, lastNow = performance.now();
    function update(dt, now) {
      now = now ?? performance.now(); dt = Math.min(0.1, dt || (now - lastNow) / 1000); lastNow = now;
      if (dead || q.won) return;
      if (api.isBusy()) { sweepAt += dt * 1000; sweepEnd += sweepOn ? dt * 1000 : 0; bcAt += dt * 1000; return; }      // 對話中時間不走
      if (hidden) { me.x = hidden.x; me.y = hidden.y + 1; me.target = null; }
      // 清醒度
      sanT += dt; const per = sweeping() ? DD.sanity?.sweepDrain ?? 2 : DD.sanity?.drain ?? 5;
      while (sanT >= per) { sanT -= per; q.sanity = Math.max(0, q.sanity - 1); }
      if (q.sanity <= 0) return die(T.deadSanity);
      if (run.hp <= 0) return die(T.dead);
      tickSweep(now);
      if ((spawnT -= dt) <= 0) { spawnT = 1; spawnStaff(); }
      St.tick(dt); St.riskTick(dt);
      for (const s of staffs.slice()) tickStaff(s, dt);
      tickManns(dt);
      if (now > bcAt && !sweepOn) { bcAt = now + ((DD.clue?.broadcastEvery || [45, 70])[0] + Math.random() * 25) * 1000; broadcast(); }
    }

    // ===== 畫 =====
    const STY = { W: "#d8d4c8", S: "#4a6a8a", F: "#8a6a5a", T: "#c8a878", K: "#b8b0a0", B: "#a8b8c8", D: "#8a7a62", C: "#d8d0b8", X: "#b89a6a", G: "rgba(180,210,230,.55)", V: "#c84a3a", E: "#8a8a92" };
    function drawFloor(now) {
      const c = ctx, x0 = me.x - 1500, y0 = me.y - 1000, x1 = me.x + 1500, y1 = me.y + 1000;
      c.fillStyle = "#1a1a1e"; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (let cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
        if (cx < 0 || cy < 0 || cx * CH >= MAP.w || cy * CH >= MAP.h) continue;
        const C = gen(cx, cy), ox = cx * CH, oy = cy * CH;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const ch = C.g[y][x], px = ox + x * CELL, py = oy + y * CELL;
          if (ch === ",") { c.fillStyle = (x + y) % 2 ? "#c8c4b8" : "#c0bcb0"; c.fillRect(px, py, CELL, CELL); continue; }      // 走道（亮一點的磁磚）
          c.fillStyle = C.type === "show" ? "#b8a890" : C.type === "food" ? "#c8b8a0" : C.type === "ware" ? "#9a9a98" : "#b0aca0"; c.fillRect(px, py, CELL, CELL);
          if (ch === ".") continue;
          c.fillStyle = STY[ch] || "#888";
          if (ch === "S") { c.fillRect(px + 4, py + 18, CELL - 8, CELL - 36); c.fillStyle = ["#e8c050", "#c84a3a", "#4a8a5a", "#e8e0d0"][(x + y + cx) % 4]; for (let k = 0; k < 4; k++) c.fillRect(px + 10 + k * 22, py + 24, 16, 20); }
          else if (ch === "W") { c.fillRect(px, py, CELL, CELL); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(px, py + CELL - 10, CELL, 10); }
          else if (ch === "G") { c.fillRect(px, py, CELL, CELL); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 20, py + 80); c.lineTo(px + 60, py + 20); c.stroke(); }
          else if (ch === "D") { const open = recent.some((r0) => dist(r0.x, r0.y, px + CELL / 2, py + CELL / 2) < 30); c.fillRect(px + 10, py + 6, CELL - 20, CELL - 12); c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.strokeRect(px + 10, py + 6, CELL - 20, CELL - 12); if (open) { c.fillStyle = "#2a1a10"; c.fillRect(px + 10, py + 6, (CELL - 20) / 2, CELL - 12); } else { c.beginPath(); c.moveTo(px + CELL / 2, py + 6); c.lineTo(px + CELL / 2, py + CELL - 6); c.stroke(); } }
          else if (ch === "V") { c.fillRect(px + 14, py + 8, CELL - 28, CELL - 16); c.fillStyle = "#f4e8a0"; c.fillRect(px + 22, py + 16, CELL - 44, 30); }
          else if (ch === "E") { c.fillRect(px, py, CELL, CELL); c.strokeStyle = "#5a5a62"; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const yy = py + ((k * 18 + now / 30) % CELL); c.beginPath(); c.moveTo(px + 8, yy); c.lineTo(px + CELL - 8, yy); c.stroke(); } }
          else { c.fillRect(px + 8, py + 8, CELL - 16, CELL - 16); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 2; c.strokeRect(px + 8, py + 8, CELL - 16, CELL - 16); }
        }
        // 指標（走道交叉口的柱子上）
        const sg = C.props.sign;
        if (sg) { c.fillStyle = "#6a6a70"; c.fillRect(sg.x - 8, sg.y - 8, 16, 16); c.save(); c.translate(sg.x, sg.y - 40); c.fillStyle = sg.green ? "#1a8a3a" : "#2a3a6a"; c.fillRect(-36, -14, 72, 28); c.fillStyle = "#fff"; c.font = "900 11px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sg.green ? "緊急出口" : "出口", 0, -4); c.rotate(sg.ang); c.fillRect(0, 6, 18, 3); c.beginPath(); c.moveTo(22, 7.5); c.lineTo(15, 3); c.lineTo(15, 12); c.closePath(); c.fill(); c.restore(); }
        if (C.room && dist(me.x, me.y, ox + 550, oy + 550) < 900) api.text(`展示間・${C.room}`, ox + 600, oy + 260, "rgba(60,50,40,.7)", 13, 900);
      }
    }
    function draw(now) {
      const c = ctx;
      // 道具：食物、飲料（販賣機）、字條、出口
      for (const p of nearProps(me.x, me.y, 1400)) {
        if (p.kind === "food" && !used.has(p.id)) { c.fillStyle = "#f4e0b0"; c.beginPath(); c.ellipse(p.x, p.y, 18, 12, 0, 0, TAU); c.fill(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#c84a3a"; c.beginPath(); c.arc(p.x - 4, p.y - 2, 5, 0, TAU); c.fill(); if (dist(me.x, me.y, p.x, p.y) < 240) api.text("食物", p.x, p.y - 20, "#f4e8c0", 11, 800); }
        if (p.kind === "drink" && dist(me.x, me.y, p.x, p.y) < 260) api.text("販賣機（要投幣）", p.x, p.y - 56, "#f4e8c0", 11, 800);
        if (p.kind === "coin" && !used.has(p.id)) { const bob = Math.sin(now / 300 + p.x) * 2; c.fillStyle = "#e8c040"; c.strokeStyle = "#8a6a10"; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y + bob, 9, 7, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#8a6a10"; c.fillRect(p.x - 1, p.y - 4 + bob, 2, 8); }
        if (p.kind === "mark" && !used.has(p.id)) { markArt(c, p, now); if (dist(me.x, me.y, p.x, p.y) < 260) api.text(R.Engravings?.get(p.mark)?.name || "", p.x, p.y - 34, "#f4d890", 12, 900); }
        if (p.kind === "note" && !used.has(p.id + "r")) { c.fillStyle = "#fbfbf0"; c.save(); c.translate(p.x, p.y); c.rotate(0.3); c.fillRect(-12, -9, 24, 18); c.restore(); if (dist(me.x, me.y, p.x, p.y) < 240) api.text(p.note.kind, p.x, p.y - 18, "#f4e8c0", 11, 800); }
        if (p.kind === "hide" && dist(me.x, me.y, p.x, p.y) < 200 && !hidden) api.text(`躲進${DD.hide?.kinds?.[p.spot]?.name || ""}`, p.x, p.y - 44, "#c8e8ff", 11, 800);
        if (p.kind === "exit") { c.fillStyle = "#3a4a3a"; c.fillRect(p.x - 70, p.y - 90, 140, 120); c.fillStyle = "#1a8a3a"; c.fillRect(p.x - 50, p.y - 120, 100, 26); c.fillStyle = "#fff"; c.font = "900 13px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("員工專用", p.x, p.y - 107); c.fillStyle = "#c8d8c8"; c.fillRect(p.x - 6, p.y - 30, 12, 12); }
      }
      // 假人
      for (const p of nearProps(me.x, me.y, 1600)) if (p.kind === "mann" && !used.has(p.id)) { const m = manns.get(p.id) || p; mannArt(c, m.x, m.y); }
      // 聲音的圈、店員
      St.drawUnder(c);
      for (const s of staffs) staffArt(c, s, now);
    }
    // 刻印的東西：披薩盒、鍋鏟、洋芋片、購物車（地上閃一下）
    function markArt(c, p, now) {
      const x = p.x, y = p.y, glow = 0.4 + 0.4 * Math.sin(now / 250);
      c.strokeStyle = `rgba(255,220,120,${glow})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke();
      if (p.mark === "slPizza") { c.fillStyle = "#f4f0e0"; c.fillRect(x - 22, y - 16, 44, 32); c.strokeStyle = "#8a6a3a"; c.lineWidth = 2; c.strokeRect(x - 22, y - 16, 44, 32); c.fillStyle = "#c8302a"; c.font = "900 10px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("PIZZA", x, y); }
      else if (p.mark === "slSpatula") { c.fillStyle = "#3a2a1a"; c.fillRect(x - 3, y - 2, 6, 24); c.fillStyle = "#c8ccd4"; c.strokeStyle = "#6a707a"; c.lineWidth = 2; c.fillRect(x - 12, y - 22, 24, 20); c.strokeRect(x - 12, y - 22, 24, 20); }
      else if (p.mark === "slChips") { c.fillStyle = "#e8402a"; c.strokeStyle = "#7a1a10"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 14, y - 18); c.lineTo(x + 14, y - 18); c.lineTo(x + 11, y + 18); c.lineTo(x - 11, y + 18); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#f4d060"; c.beginPath(); c.ellipse(x, y - 2, 7, 5, 0, 0, TAU); c.fill(); }
      else if (p.mark === "slCart" && R.Engravings?.cartArt) R.Engravings.cartArt(c, x, y - 6, 0, 0.8);
      else if (p.mark === "slCart") { c.strokeStyle = "#c8ccd4"; c.lineWidth = 3; c.strokeRect(x - 24, y - 14, 48, 26); }
    }
    function mannArt(c, x, y) {
      c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + 22, 18, 6, 0, 0, TAU); c.fill();
      c.fillStyle = "#e8dcc8"; c.strokeStyle = "#8a7a62"; c.lineWidth = 2;
      c.beginPath(); c.roundRect ? c.roundRect(x - 18, y - 18, 36, 36, 8) : c.rect(x - 18, y - 18, 36, 36); c.fill(); c.stroke();      // 方塊人（沒有臉）
      c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x, y + 26); c.stroke();      // 支架
      c.fillStyle = "rgba(138,122,98,.35)"; c.fillRect(x - 10, y - 6, 20, 2);
    }
    function staffArt(c, s, now) {
      // 視線
      const L = sweeping() ? ST.sweepSight ?? 540 : ST.sight ?? 380, F = ST.fov ?? 0.36;
      c.fillStyle = s.alert > 0 ? "rgba(255,80,60,.18)" : s.st === "sus" || s.st === "search" || (s.aware || 0) > 0.05 ? "rgba(255,200,80,.18)" : "rgba(255,240,160,.12)"; c.beginPath(); c.moveTo(s.x, s.y); c.arc(s.x, s.y, L, s.ang - F, s.ang + F); c.closePath(); c.fill();
      c.save(); c.translate(s.x, s.y);
      c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0, 24, 22, 7, 0, 0, TAU); c.fill();
      c.rotate(s.ang);
      c.fillStyle = "#e8e8ee"; c.strokeStyle = "#4a4a5a"; c.lineWidth = 2.5; c.fillRect(-20, -20, 40, 40); c.strokeRect(-20, -20, 40, 40);      // 方塊的身體
      c.fillStyle = s.alert > 0 ? "#ff4a3a" : "#4ad8ff"; c.fillRect(12, -14, 6, 28);      // 前面的感應燈條（朝它面對的方向）
      c.fillStyle = "#2a5a9a"; c.fillRect(-20, -20, 12, 40);      // 制服的背帶
      c.restore();
      c.fillStyle = "#f4f0e0"; c.fillRect(s.x - 16, s.y - 34, 32, 12); c.fillStyle = "#1a1a2a"; c.font = "900 9px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("店員", s.x, s.y - 28);      // 名牌
    }
    function drawTop(now) {
      const c = ctx;
      if (hidden) {      // 躲著：藏身處蓋在你身上
        const K = DD.hide?.kinds?.[hidden.spot]; c.fillStyle = hidden.spot === "window" ? "rgba(180,210,230,.75)" : "#7a6a52"; c.fillRect(hidden.x - 46, hidden.y - 46, 92, 92); c.strokeStyle = "#2a2a2a"; c.lineWidth = 2; c.strokeRect(hidden.x - 46, hidden.y - 46, 92, 92);
        api.text(`（躲在${K?.name || ""}）`, hidden.x, hidden.y - 56, "#c8e8ff", 12, 900);
      }
      // 燈：平常只亮一半（四周暗暗的）；清場時只剩你身邊一小圈
      const R0 = sweepOn ? 260 : 900, g = c.createRadialGradient(me.x, me.y, R0 * 0.35, me.x, me.y, R0);
      g.addColorStop(0, "rgba(0,0,8,0)"); g.addColorStop(1, sweepOn ? "rgba(0,0,8,.93)" : "rgba(0,0,8,.45)");
      c.fillStyle = g; c.fillRect(me.x - 1600, me.y - 1100, 3200, 2200);
      for (const s of staffs) s.markY = 50;
      St.drawTop(c, staffs);
    }

    return {
      drawFloor, draw, drawTop, update,
      blocked(x, y, h) { if (hidden) return true; return boxHit(x, y, h); },
      useItem(id, it) {
        const th = St.useItem(id, it); if (th) return th;
        if (id !== "slCoffee") return false;
        const s0 = it.use?.sanity ?? 30; q.sanity = Math.min(DD.sanity?.max ?? 100, q.sanity + s0); api.BAG.remove(run.items, id, 1); save(); hud();
        const can = api.BAG.add(run.items, "stCan", 1);
        api.toast((T.drink || "").replace("{name}", it.name).replace("{s}", s0) + (can ? T.canLeft || "" : "")); return true;
      },
      miniOverride(m) { m.fillStyle = "#1a1a1e"; m.fillRect(0, 0, m.canvas.width, m.canvas.height); m.fillStyle = "#8a8a92"; m.font = "900 12px 'Noto Sans TC', sans-serif"; m.textAlign = "center"; m.textBaseline = "middle"; m.fillText(T.mini || "", m.canvas.width / 2, m.canvas.height / 2); return true; },
      click(p) {
        if (St.aim) { if (dist(p.x, p.y, me.x, me.y) < 40) St.cancelAim(); else St.click(p); return true; }
        if (hidden) { if (dist(p.x, p.y, hidden.x, hidden.y) < 80) unhide(); return true; }
        for (const o of nearProps(p.x, p.y, 80)) {
          if (dist(p.x, p.y, o.x, o.y) > 60) continue;
          const reach = (fn) => { const st = [[0, 70], [0, -70], [70, 0], [-70, 0], [0, 0]].map(([dx, dy]) => ({ x: o.x + dx, y: o.y + dy })).find((s0) => !boxHit(s0.x, s0.y, me.half || 16)) || { x: o.x, y: o.y }; api.goTo(st, { type: "hook", reach: 40, fn }); return true; };
          if (o.kind === "hide") return reach(() => hide(o));
          if (o.kind === "food" || o.kind === "drink" || o.kind === "coin" || (o.kind === "mark" && !used.has(o.id))) return reach(() => take(o));
          if (o.kind === "note") return reach(() => api.dlg(o.note.kind, who(o.note.kind, "紙", "#8a8478"), esc(o.note.t), "", "", true));
          if (o.kind === "exit") return reach(exitDoor);
        }
        return false;
      },
      act(a) {
        if (typeof a === "string" && a.startsWith("slVend:")) { const rest = a.slice(7), k = rest.lastIndexOf(":"); buy(rest.slice(0, k), rest.slice(k + 1)); return true; }
        if (a === "slExit") { q.won = true; door(); save(); api.renderHud?.(); hud(); api.closePanel?.(); setTimeout(() => api.dlg("打烊後的商場", who("……", "　", "#3a3a4a"), esc(T.exitDone || ""), "", "", true), 200); return true; }
        return false;
      },
      _q: () => q, _staffs: staffs, _sweep: () => { sweepAt = performance.now() + 100; }, _hidden: () => hidden, _gen: gen, _St: St, _hide: hide, _unhide: unhide,
    };
  };
})();
