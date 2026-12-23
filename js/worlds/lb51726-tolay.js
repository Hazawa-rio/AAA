/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-tolay.js": "20261224043158" });
// #LB51726 洛比遊戲秀：第二個遊戲「和托萊一起玩」（使用者 11/29）
//   托萊：紅色圓臉的火車（V 字的觸角、瞇眼笑），橘色屋頂、黃色輪子的車廂——其實有七節。
//   玩法：鬼腳圖，一共三段（往下捲）。三個目的地一開始就知道（糖果站→星星站→冠軍站）。拉一根轉轍桿＝托萊從那一條軌道出發，照鬼腳圖（碰到橫的就轉過去）開到這一段最底的車站；到了就在那一站的月台上再選一次（使用者 11/29）。
//   選站的時候只能在那一段的月台上走；逃跑的時候只能走軌道（掉下來的箱子會擋住整條軌道）。
//     選錯：托萊倒車回來，再選一次（每選錯一次，托萊的笑臉就更僵一點）。
//     到了第三段的冠軍站：「到站——……不對喔。這裡是——你們的終點站了。」→ 把大家彈出車廂、臉撕開成一張嘴、車廂伸出長腳、慢慢掉頭。
//     趁牠掉頭的時候，沿著三段鬼腳圖的軌道一路逃回最上面的月台（中間是看不到底的黑暗）。軌道上會掉下道具箱擋路（第二關的後台剪斷越多吊索，掉越少），要臨時換條路；托萊會咬碎擋路的箱子。
//     回到月台，把沉重的道具箱推到軌道上（2 秒）→ 托萊撞上去、出軌，慢慢掉進黑暗裡。
//   一起坐車的參賽者：二號小芸、六號眼鏡（還有救出來的一號阿傑）。他們也會跑，也可能被托萊吃掉。
//   被托萊碰到＝jumpscare＋這輪冒險結束。數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.LbTolay = true;
  R.WorldHooks.LB51726 = function (api) {
    if (!api.MAP.lbTolay) return base(api);
    const { MAP, me, run, text, toast, save, dist } = api;
    const ctx = api.ctx();
    const K = R.LbKit(api), BK = R.BKit(api), Q = K.Q;
    const now0 = () => performance.now();
    const miniEl = document.getElementById("mini"); if (miniEl) miniEl.style.visibility = "hidden";
    window.addEventListener("keydown", (e) => { if (e.code === "Space" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { me.target = null; e.preventDefault(); } });
    const C = MAP.cols, P = MAP.P, BD = MAP.boards, TOP = P[0];
    Q.phase = "tolay"; save();
    const sab = (Q.sab || []).length;
    const S = { ph: "board", k: Q.tolayK || 0, sx: Q.tolaySx || MAP.garage.x, t: 0, s: 0, route: null, end: -1, wrong: Q.tolayWrong || 0, say: "", sayT: 0, legs: 0, rip: 0, obs: [], dropAt: [], boxOn: false, fallT: 0, crashed: false, pushT: 0 };
    if (Q.tolayDone) S.ph = "done";
    const tgtName = (k = S.k) => BD[k].stations[BD[k].target];
    // ===== 鬼腳圖：第 k 段，托萊的頭在 sx，從第 c 條軌道出發的路線 =====
    function route(k, sx, c) {
      const y0 = P[k], pts = [{ x: sx, y: y0 }, { x: C[c], y: y0 }];
      let col = c, y = y0;
      const rs = BD[k].rungs.map(([rc, ry]) => [rc, y0 + ry]).sort((a, b) => a[1] - b[1]);
      for (const [rc, ry] of rs) {
        if (ry <= y) continue;
        if (rc === col) { pts.push({ x: C[col], y: ry }); col = rc + 1; pts.push({ x: C[col], y: ry }); y = ry; }
        else if (rc + 1 === col) { pts.push({ x: C[col], y: ry }); col = rc; pts.push({ x: C[col], y: ry }); y = ry; }
      }
      pts.push({ x: C[col], y: P[k + 1] });
      return { pts, k, end: col, len: pts.reduce((a, p, i) => a + (i ? dist(pts[i - 1].x, pts[i - 1].y, p.x, p.y) : 0), 0) };
    }
    const lever = (i) => (S.k === 0 ? { x: C[i], y: 158 } : { x: C[i] + 46, y: P[S.k] - 6 });
    const stub = () => ({ pts: [{ x: S.sx, y: P[S.k] }], k: S.k, len: 0 });
    function at(R0, s) {   // 路線上第 s 距離的位置（s<0：第一段＝還在車庫裡；之後＝還在上一段的軌道上）
      const Pt = R0.pts;
      if (s <= 0) return R0.k === 0 ? { x: Pt[0].x + s, y: Pt[0].y } : { x: Pt[0].x, y: Pt[0].y + s };
      for (let i = 1; i < Pt.length; i++) { const d = dist(Pt[i - 1].x, Pt[i - 1].y, Pt[i].x, Pt[i].y); if (s <= d && d > 0) { const k = s / d; return { x: Pt[i - 1].x + (Pt[i].x - Pt[i - 1].x) * k, y: Pt[i - 1].y + (Pt[i].y - Pt[i - 1].y) * k }; } s -= d; }
      return { ...Pt[Pt.length - 1] };
    }
    const GAP = 62, CARS = 7;
    // 乘客（一起坐車的參賽者）
    const riders = [...MAP.riders, ...(Q.aje ? [{ n: 1, name: "一號・阿傑", col: "#3a7ac8" }] : [])].map((r, i) => ({ r, x: 380 + i * 110, y: 140, alive: !(Q.tolayDead || []).includes(r.n), safe: false, path: null }));
    // 站在第 k 段的月台上（托萊的頭旁邊）
    function standOn(k, sx) {
      api.resetPaths();   // 能走的範圍變了（只能在這一段的月台上）
      if (k === 0) { me.x = 640; me.y = 160; riders.forEach((u, i) => { u.x = 380 + i * 110; u.y = 140; }); return; }
      const dir = sx < 640 ? 1 : -1;
      me.x = sx + dir * 100; me.y = P[k];
      riders.forEach((u, i) => { u.x = sx + dir * (170 + i * 70); u.y = P[k] + (i % 2 ? 8 : -8); });
    }
    if (S.ph === "board" && S.k > 0) standOn(S.k, S.sx);
    // ===== 格子路徑（逃跑的時候：托萊、乘客）=====
    const CS = 20, GW = Math.ceil(MAP.w / CS), GH = Math.ceil(MAP.h / CS);
    let grid = null;
    const obsBlock = (x, y, h) => S.obs.some((o) => o.st === "down" && Math.abs(x - o.x) < 26 + h && Math.abs(y - o.y) < 26 + h);
    function buildGrid(ignoreObs) { const g = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * CS + CS / 2, y = j * CS + CS / 2; g[j * GW + i] = MAP.walk.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) && (ignoreObs || !obsBlock(x, y, 0)) ? 1 : 0; } return g; }
    let gridT = null;   // 托萊不管箱子（咬碎）
    function path(ax, ay, bx, by, tolay) {
      if (tolay) { if (!gridT) gridT = buildGrid(true); } else if (!grid) grid = buildGrid(false);
      const g = tolay ? gridT : grid;
      const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
      const s = [cl(Math.floor(ax / CS), GW), cl(Math.floor(ay / CS), GH)], t = [cl(Math.floor(bx / CS), GW), cl(Math.floor(by / CS), GH)];
      const id = (i, j) => j * GW + i, prev = new Int32Array(GW * GH).fill(-1), q = [id(...s)]; prev[id(...s)] = id(...s);
      let found = false, best = q[0], bd = 1e9;
      for (let h = 0; h < q.length; h++) {
        const c = q[h], ci = c % GW, cj = (c / GW) | 0, dd = Math.abs(ci - t[0]) + Math.abs(cj - t[1]);
        if (dd < bd) { bd = dd; best = c; } if (!dd) { found = true; break; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue; const n = id(ni, nj); if (!g[n] || prev[n] >= 0) continue; prev[n] = c; q.push(n); }
      }
      const out = []; let c = found ? id(...t) : best;
      while (c !== id(...s)) { out.push({ x: (c % GW) * CS + CS / 2, y: ((c / GW) | 0) * CS + CS / 2 }); c = prev[c]; }
      return out.reverse().filter((_, i, a) => i % 2 === 1 || i === a.length - 1);
    }
    const resetGrid = () => { grid = null; api.resetPaths(); };
    // 選站的時候：只能在這一段的月台上走（不能自己走下軌道）；逃跑的時候：只能走軌道，掉下來的箱子會擋住整條軌道
    const onBoard = () => S.ph === "board" || S.ph === "ride" || S.ph === "wrong" || S.ph === "stop" || (S.ph === "arrive" && !S.ejected);
    function blockedHook(x, y, h) {
      if (onBoard()) { if (S.k === 0) { if (y + h > TOP - 28) return true; } else if (y + h > P[S.k] + 36 || y - h < P[S.k] - 36) return true; }
      if ((S.ph === "chase" || S.ph === "turn") && obsBlock(x, y, h)) return true;
      if (S.boxOn && Math.abs(x - MAP.boxOn.x) < 30 + h && Math.abs(y - MAP.boxOn.y) < 30 + h) return true;
      return false;
    }
    // ===== 托萊（逃跑時）=====
    const T = { x: 0, y: 0, trail: [], path: null, pt: 0, tgt: null, face: 0 };
    function say(t, d = 2.2) { S.say = t; S.sayT = now0() + d * 1000; }
    // ===== 廣播：介紹關主和玩法 =====
    if (!Q.tolayIntro && !Q.tolayDone) setTimeout(() => K.talk([
      ["robbie", "第二個遊戲——「和托萊一起玩」！這一場的關主，是洛比最好的朋友——小火車托萊！"],
      ["tolay", "嗚嗚——！大家好！我是托萊！今天要載大家去很棒、很棒的地方喔！"],
      ["robbie", "規則很簡單：月台上有五根轉轍桿，拉哪一根，托萊就從哪一條軌道出發。"],
      ["robbie", "路上碰到橫的軌道，就一定要轉過去——這就是「鬼腳圖」！開到看板上的目的地就過關！"],
      ["robbie", `目的地一共有三站：${tgtName(0)}、${tgtName(1)}，最後是——${tgtName(2)}！到了一站，就在那一站的月台上再選一次。`],
      ["robbie", "選錯了也沒關係，托萊會倒車回來，讓你再選一次。……不過，托萊不太喜歡倒車喔。"],
      ["tolay", "上車囉——！嗚嗚——！"],
    ], () => { Q.tolayIntro = true; save(); }, "洛比遊戲秀・第二個遊戲"), 300);

    // ===== 拉轉轍桿 =====
    function depart(c) {
      S.route = route(S.k, S.sx, c); S.ph = "ride"; S.s = 0; S.col = c;
      me.target = null;
      api.sfx("sounds/robot-move.mp3");
      say(S.wrong >= 3 ? "……嗚嗚。" : ["出發——！嗚嗚——！", `往${tgtName()}——出發！`, "下一站——最後一站囉！嗚嗚——！"][S.k], 1.8);
    }
    function ride(dt, sp) { me.target = null; S.s += sp * dt; const h = at(S.route, Math.max(S.route.k === 0 ? -9999 : 0, S.s)); me.x = h.x; me.y = h.y - 60; }
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      const t = now0();
      if (S.ph === "ride") {
        ride(dt, 170);
        if (S.s >= S.route.len) {
          const B = BD[S.k];
          if (S.route.end !== B.target) { S.ph = "wrong"; S.wrong++; Q.tolayWrong = S.wrong; save(); api.renderHud?.(); say(`哎呀——這裡是${B.stations[S.route.end]}，不是${tgtName()}！倒車——！`, 2.4); S.t = 0; }
          else if (S.k < 2) { S.ph = "stop"; S.t = 0; say(`到站——${tgtName()}！`, 1.6); api.sfx("sounds/passion-bell.mp3"); }
          else { S.ph = "arrive"; S.t = 0; say(`到站——${tgtName()}！`, 1.6); api.sfx("sounds/passion-bell.mp3"); }
        }
      } else if (S.ph === "wrong") {
        me.target = null; S.t += dt;
        if (S.t > 1.2) { ride(dt, -230); if (S.s <= -40) { S.ph = "board"; standOn(S.k, S.sx); say(S.wrong >= 3 ? "……再選一次。這次，要選對喔。" : `再選一次吧！要去的是——${tgtName()}！`, 2.6); } }
      } else if (S.ph === "stop") {   // 到了中途的站：大家下車，在這一站的月台上再選一次
        me.target = null; S.t += dt;
        if (S.t > 1.6) {
          S.sx = C[S.route.end]; S.k++; Q.tolayK = S.k; Q.tolaySx = S.sx; save();
          S.ph = "board"; standOn(S.k, S.sx); api.hop?.(); api.renderHud?.();
          say(S.k === 2 ? `下一站——最後一站！今天的終點：${tgtName()}！` : `下一個目的地——${tgtName()}！再拉一次轉轍桿吧！`, 2.8);
        }
      } else if (S.ph === "arrive") {
        me.target = null; S.t += dt;
        if (S.t > 1.8 && S.t < 1.9) say("……不對喔。", 1.2);
        if (S.t > 3.1 && !S.ejected) {
          S.ejected = true; say("這裡是——你們的終點站了。", 2.6);
          const h = at(S.route, S.route.len), dir = h.x < 640 ? 1 : -1;
          me.x = h.x + dir * 120; me.y = P[3]; api.hop?.(); api.resetPaths();
          riders.forEach((u, i) => { u.x = h.x + dir * (200 + i * 70); u.y = P[3] + (i % 2 ? 8 : -8); });
          api.sfx("sounds/bastian-impact-1.mp3");
        }
        if (S.t > 4.0) { S.ph = "turn"; S.t = 0; K.chase(true); api.sfx("sounds/youyan-flesh.mp3"); startTurn(); }
      } else if (S.ph === "turn") {
        if (!S.dropAt.length && !S.dropsSet) { S.dropsSet = true; scheduleDrops(); S.dropT = 0; }
        S.dropT += dt; dropTick();
        if (S.t < 1.0) me.target = null;   // 剛被彈出車廂：摔在地上，爬起來要一下
        S.t += dt; S.rip = Math.min(1, S.t / 0.9); S.legs = Math.min(1, S.t / 1.7);
        if (S.t > 3.0) { S.ph = "chase"; S.t = 0; api.renderHud?.(); say("嗚嗚嗚嗚嗚——！！", 1.6); }
      } else if (S.ph === "chase") {
        S.t += dt; chaseUpdate(dt, t);
      } else if (S.ph === "crash") {
        S.t += dt; if (S.t > 3.6 && !S.doneOnce) { S.doneOnce = true; S.ph = "done"; Q.tolayDone = true; Q.tolayDead = riders.filter((u) => !u.alive).map((u) => u.r.n); save(); K.chase(false); BK.adv(K.QID, "第二個遊戲，結束……托萊掉進黑暗裡了。"); toast("月台右邊的門打開了：往休息室。"); }
      }
      if (S.ph === "turn" || S.ph === "chase" || S.ph === "crash") ridersUpdate(dt);
    }
    // ===== 掉頭：車廂伸出長腳，從軌道上爬下來縮到頭的後面；頭撕開成一張嘴 =====
    function startTurn() {
      const h = at(S.route, S.route.len), dir = h.x < 640 ? 1 : -1;
      T.x = h.x; T.y = P[3];
      T.from = Array.from({ length: CARS }, (_, i) => at(S.route, S.route.len - (i + 1) * GAP));
      T.trail = []; for (let i = 0; i < 130; i++) T.trail.push({ x: T.x - i * 4 * dir, y: P[3] });
    }
    function carPos(i) {   // 逃跑時第 i 節車廂的位置
      const tp = T.trail[Math.min(T.trail.length - 1, (i + 1) * 15)];
      if (S.ph === "turn" && T.from) { const k = Math.min(1, S.t / 2.6), e = k * k * (3 - 2 * k), f = T.from[i]; return { x: f.x + (tp.x - f.x) * e, y: f.y + (tp.y - f.y) * e }; }
      return tp;
    }
    // ===== 掉下來的道具箱 =====
    function scheduleDrops() {
      const n = Math.max(0, 6 - sab);
      S.dropAt = Array.from({ length: n }, (_, i) => 1.2 + i * 1.3);   // 從托萊掉頭的時候就開始掉（跑得快也躲不掉）
      if (!n) toast("軌道上方的吊索都被剪斷了——沒有東西會掉下來。");
    }
    function dropOne() {
      // 掉在你前面（往月台的方向）的軌道上：整條軌道擋住，逼你換一條路
      const cands = [];
      for (const r of MAP.walk) {
        const vert = r.w === 70, rung = r.h === 64; if (!vert && !rung) continue;
        for (let k = 0; k < 6; k++) { const x = vert ? r.x + r.w / 2 : r.x + 40 + Math.random() * Math.max(0, r.w - 80), y = vert ? r.y + 40 + Math.random() * Math.max(0, r.h - 80) : r.y + r.h / 2; if (y < me.y - 240 && y > me.y - 560 && Math.abs(x - me.x) < 300) cands.push({ x, y }); }
      }
      if (!cands.length) return;
      const same = cands.filter((c) => Math.abs(c.x - me.x) < 40);   // 大多掉在你正在跑的那條軌道上
      const pool = same.length && Math.random() < 0.7 ? same : cands;
      const p = pool[Math.floor(Math.random() * pool.length)];
      S.obs.push({ x: p.x, y: p.y, st: "shadow", t: now0() });
    }
    // 被砸到：推到箱子外面最近的能走的地方（往下＝離月台遠一點）
    function unstickMe(o) {
      for (const d of [48, 60, 75, 90]) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = o.x + dx * d, y = o.y + dy * d; if (!api.blocked(x, y, me.half || 17)) { me.x = x; me.y = y; api.resetPaths(); return; } }
    }
    function dropTick() {
      const t = now0();
      while (S.dropAt.length && S.dropT >= S.dropAt[0]) { S.dropAt.shift(); dropOne(); }
      for (const o of S.obs) if (o.st === "shadow" && t - o.t > 1100) {
        o.st = "down"; resetGrid(); api.sfx("sounds/bastian-impact-2.mp3");
        if (Math.abs(me.x - o.x) < 34 && Math.abs(me.y - o.y) < 34) { const n = Math.max(1, Math.round(api.maxHp() * 0.15)); run.hp = Math.max(1, run.hp - n); save(); api.renderHud(); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${n}`, color: "#e53935", t, dur: 900 }); unstickMe(o); me.target = null; toast(`道具箱砸下來了！（生命 −${n}）`); }
      }
    }
    function chaseUpdate(dt, t) {
      // 箱子
      S.dropT += dt; dropTick();
      // 托萊：追最近的人（你或乘客）
      const tgts = [{ x: me.x, y: me.y, me: true }, ...riders.filter((u) => u.alive && !u.safe)];
      let tg = tgts[0]; for (const u of tgts) if (dist(u.x, u.y, T.x, T.y) < dist(tg.x, tg.y, T.x, T.y) * 0.85) tg = u;
      if (!T.pt || t - T.pt > 300) { T.pt = t; T.path = path(T.x, T.y, tg.x, tg.y, true); }
      const sp = Math.min((me.speed || 240) * 0.85, 130 + S.t * 6);   // 一開始慢、越追越快，最快是你的 85%（被箱子擋住繞路就會被追上）
      const nx = T.path && T.path[0];
      if (nx) { const dx = nx.x - T.x, dy = nx.y - T.y, d = Math.hypot(dx, dy); if (d < 5) T.path.shift(); else { T.x += (dx / d) * Math.min(d, sp * dt); T.y += (dy / d) * Math.min(d, sp * dt); T.face = dx; } }
      if (dist(T.trail[0].x, T.trail[0].y, T.x, T.y) > 3) { T.trail.unshift({ x: T.x, y: T.y }); T.trail.length = 130; }
      // 咬碎擋路的箱子
      for (const o of S.obs) if (o.st === "down" && dist(o.x, o.y, T.x, T.y) < 46) { o.st = "crushed"; o.t = t; resetGrid(); api.sfx("sounds/wolf-bite.mp3"); }
      // 撞上推到軌道上的道具箱
      if (S.boxOn && dist(T.x, T.y, MAP.boxOn.x, MAP.boxOn.y) < 60) { S.ph = "crash"; S.t = 0; S.fallX = T.x; S.fallY = T.y; api.sfx("sounds/bastian-impact-2.mp3"); api.sfx("sounds/slime-slam.mp3"); say("嗚——？！", 1.4); return; }
      // 吃掉碰到的人
      for (const u of riders) if (u.alive && !u.safe && dist(u.x, u.y, T.x, T.y) < 40) { u.alive = false; u.eatT = t; api.sfx("sounds/wolf-bite.mp3"); toast(`${u.r.name}被托萊咬住了——`); }
      if (dist(me.x, me.y, T.x, T.y) < 42) K.die("tolay", "托萊撕開的嘴，從軌道的另一頭一路張到你面前。「終點站——到了。」");
    }
    function ridersUpdate(dt) {
      for (const u of riders) {
        if (!u.alive || u.safe || S.ph === "turn" && S.t < 0.8) continue;
        const goal = { x: 480 + u.r.n * 30, y: 150 };
        if (!u.path || !u.path.length || Math.random() < dt * 0.5) u.path = path(u.x, u.y, goal.x, goal.y, false);
        const nx = u.path[0];
        if (nx) { const dx = nx.x - u.x, dy = nx.y - u.y, d = Math.hypot(dx, dy); if (d < 4) u.path.shift(); else { const sp = 128 + (u.r.n % 3) * 14; u.x += (dx / d) * Math.min(d, sp * dt); u.y += (dy / d) * Math.min(d, sp * dt); } }
        if (u.y < TOP - 30) u.safe = true;
      }
    }

    // ================= 畫 =================
    function drawTolayHead(x, y, s, now, o = {}) {
      const rip = o.rip || 0;
      ctx.save(); ctx.translate(x, y);
      // 觸角（V 字）
      ctx.strokeStyle = "#111"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-10 * s, -48 * s); ctx.lineTo(-2 * s, -22 * s); ctx.lineTo(18 * s, -42 * s); ctx.stroke();
      ctx.fillStyle = "#8a0018"; ctx.strokeStyle = "#e8202a"; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.arc(0, 0, 28 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (rip < 0.3) {
        const stiff = Math.min(1, S.wrong / 2);
        ctx.strokeStyle = "#111"; ctx.lineWidth = 2.5 * s; for (const ex of [-11, 9]) { ctx.beginPath(); ctx.arc(ex * s, -6 * s, 6 * s, Math.PI * (1.15 + stiff * 0.2), Math.PI * (1.85 - stiff * 0.2)); ctx.stroke(); }
        ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.ellipse(-2 * s, 10 * s, 9 * s * (1 - stiff * 0.4), 8 * s, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        // 撕開的臉：黑眼睛（紅色的瞳孔）、整張臉裂成一張嘴、兩排牙、伸出來的舌頭
        for (const [ex, ey] of [[-14, -14], [12, -16]]) { ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.ellipse(ex * s, ey * s, 7 * s, 5 * s, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ff2a3a"; ctx.beginPath(); ctx.arc(ex * s + 1, ey * s, 2.2 * s, 0, Math.PI * 2); ctx.fill(); }
        const open = 0.6 + 0.4 * Math.sin(now / 120) * rip;
        ctx.fillStyle = "#2a0006"; ctx.beginPath(); ctx.moveTo(-26 * s, -2 * s); ctx.quadraticCurveTo(0, (10 + 34 * open) * s, 26 * s, 2 * s); ctx.quadraticCurveTo(0, -2 * s, -26 * s, -2 * s); ctx.fill();
        ctx.fillStyle = "#f4f0e8"; for (let i = 0; i < 9; i++) { const k = i / 8, tx = (-22 + 44 * k) * s; ctx.beginPath(); ctx.moveTo(tx - 2.5 * s, 0); ctx.lineTo(tx + 2.5 * s, 0); ctx.lineTo(tx, 7 * s); ctx.fill(); const by = (2 + (22 + 30 * open) * Math.sin(k * Math.PI) * 0.5) * s; ctx.beginPath(); ctx.moveTo(tx - 2.5 * s, by); ctx.lineTo(tx + 2.5 * s, by); ctx.lineTo(tx, by - 7 * s); ctx.fill(); }
        ctx.strokeStyle = "#8a0a1a"; ctx.lineWidth = 6 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-6 * s, 14 * s); ctx.quadraticCurveTo(-30 * s, 40 * s + Math.sin(now / 90) * 8 * s, -46 * s, 30 * s); ctx.stroke();
        ctx.strokeStyle = "#e8202a"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-46 * s, 30 * s); ctx.lineTo(-50 * s, 44 * s); ctx.stroke();
      }
      ctx.restore();
    }
    function drawCar(x, y, now, i, legs) {
      if (legs > 0) {   // 車廂底下伸出來的紅色長腳
        ctx.strokeStyle = "#e8202a"; ctx.lineWidth = 3; ctx.lineCap = "round";
        for (const lx of [-18, 16]) { const ph = Math.sin(now / 110 + i + lx) * 10 * legs; ctx.beginPath(); ctx.moveTo(x + lx, y + 14); ctx.quadraticCurveTo(x + lx * 1.6 + ph, y + 40 * legs, x + lx * 1.2 - ph, y + 14 + 70 * legs); ctx.stroke(); }
      }
      ctx.fillStyle = "#e8202a"; ctx.fillRect(x - 26, y - 6, 52, 24); ctx.fillStyle = "#8a0018"; ctx.fillRect(x - 23, y - 3, 46, 18);
      ctx.strokeStyle = "#8a0018"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 20, y - 6); ctx.lineTo(x - 20, y - 30); ctx.moveTo(x + 20, y - 6); ctx.lineTo(x + 20, y - 30); ctx.stroke();
      ctx.fillStyle = "#f8842a"; ctx.strokeStyle = "#8a0018"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 30, y - 30); ctx.lineTo(x, y - 48); ctx.lineTo(x + 30, y - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f8ec20"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; for (const wx of [-17, 17]) { ctx.beginPath(); ctx.arc(x + wx, y + 19, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    function drawFloor(now) {
      ctx.fillStyle = "#050407"; ctx.fillRect(0, 0, MAP.w, MAP.h);
      // 看不到底的黑暗（軌道之間）：一點點霧
      for (let i = 0; i < 110; i++) { ctx.fillStyle = `rgba(80,60,90,${0.03 + 0.02 * Math.sin(now / 900 + i)})`; ctx.beginPath(); ctx.arc((i * 137) % 1280, 240 + ((i * 89) % (MAP.h - 260)), 60, 0, Math.PI * 2); ctx.fill(); }
      // 最上面的月台
      ctx.fillStyle = "#3a3440"; ctx.fillRect(110, 112, 1060, 96); ctx.fillStyle = "#e8c84a"; ctx.fillRect(110, 200, 1060, 6);
      for (let x = 130; x < 1170; x += 60) { ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.fillRect(x, 112, 2, 88); }
      // 大看板：今天的目的地
      ctx.fillStyle = "#1a1420"; ctx.fillRect(420, 34, 440, 66); ctx.strokeStyle = "#e8c84a"; ctx.lineWidth = 3; ctx.strokeRect(420, 34, 440, 66);
      text(`今天的目的地：${BD.map((b, i) => (i === S.k && S.ph !== "done" ? "★" : "") + b.stations[b.target]).join(" → ")}`, 640, 74, "#ffd84a", 18, 900);
      // 車庫
      ctx.fillStyle = "#1a1418"; ctx.fillRect(0, TOP - 60, 110, 110); ctx.fillStyle = "#3a1a24"; ctx.fillRect(0, TOP - 60, 110, 14); text("托萊的車庫", 55, TOP - 70, "#8a7a6a", 11, 900);
      // 軌道（枕木＋兩條鐵軌）
      const rail = (x1, y1, x2, y2) => {
        const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1), L = Math.hypot(x2 - x1, y2 - y1);
        ctx.fillStyle = "#4a3a2a"; for (let k = 0; k < L; k += 18) { const px = x1 + (x2 - x1) * k / L, py = y1 + (y2 - y1) * k / L; if (horiz) ctx.fillRect(px - 3, py - 16, 7, 32); else ctx.fillRect(px - 16, py - 3, 32, 7); }
        ctx.strokeStyle = "#9a9aa2"; ctx.lineWidth = 3; ctx.beginPath(); if (horiz) { ctx.moveTo(x1, y1 - 10); ctx.lineTo(x2, y2 - 10); ctx.moveTo(x1, y1 + 10); ctx.lineTo(x2, y2 + 10); } else { ctx.moveTo(x1 - 10, y1); ctx.lineTo(x2 - 10, y2); ctx.moveTo(x1 + 10, y1); ctx.lineTo(x2 + 10, y2); } ctx.stroke();
      };
      rail(0, TOP, 1060, TOP);
      BD.forEach((b, k) => { for (const x of C) rail(x, P[k], x, P[k + 1]); for (const [c, y] of b.rungs) rail(C[c], P[k] + y, C[c + 1], P[k] + y); });
      // 中間的月台（＝上一段的車站）：畫在軌道上面（使用者 11/29：軌道和路重疊的地方，讓路蓋上去）
      for (let k = 1; k < 4; k++) { ctx.fillStyle = "#2e2a34"; ctx.fillRect(110, P[k] - 36, 1060, 72); ctx.fillStyle = "#e8c84a"; ctx.fillRect(110, P[k] - 36, 1060, 3); ctx.fillRect(110, P[k] + 33, 1060, 3); }
      // 月台上的軌道：嵌在路面裡（只有兩條鐵軌，沒有枕木）
      ctx.strokeStyle = "#7a7a82"; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(C[0] - 20, P[k] - 10); ctx.lineTo(C[4] + 20, P[k] - 10); ctx.moveTo(C[0] - 20, P[k] + 10); ctx.lineTo(C[4] + 20, P[k] + 10); ctx.stroke(); }
      BD.forEach((b, k) => {
        // 這一段的車站（在下一個月台上）
        b.stations.forEach((n, i) => { const x = C[i], tg = i === b.target, y = P[k + 1] - 24; ctx.fillStyle = tg ? "rgba(90,74,26,.9)" : "rgba(42,38,50,.9)"; ctx.fillRect(x - 100, y - 10, 82, 20); text((tg ? "★" : "") + n, x - 59, y + 5, tg ? "#ffd84a" : "#a8a090", 12, 900); });
      });
      // 轉轍桿（登車的時候）
      if (S.ph === "board") C.forEach((x, i) => { const L = lever(i); ctx.fillStyle = "#2a2a30"; ctx.fillRect(L.x - 12, L.y - 4, 24, 24); ctx.strokeStyle = "#c8423a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(L.x, L.y + 8); ctx.lineTo(L.x + 12, L.y - 22); ctx.stroke(); ctx.fillStyle = "#e8423a"; ctx.beginPath(); ctx.arc(L.x + 12, L.y - 24, 6, 0, Math.PI * 2); ctx.fill(); text(`${i + 1}`, L.x - 18, L.y + 14, "#ffd84a", 13, 900); });
      // 沉重的道具箱
      const B = S.boxOn ? MAP.boxOn : MAP.box;
      if (S.ph !== "crash" && S.ph !== "done" || !S.boxOn) { ctx.fillStyle = "#6a4a2a"; ctx.strokeStyle = "#2a1a0a"; ctx.lineWidth = 3; ctx.fillRect(B.x - 30, B.y - 30, 60, 60); ctx.strokeRect(B.x - 30, B.y - 30, 60, 60); ctx.beginPath(); ctx.moveTo(B.x - 30, B.y - 30); ctx.lineTo(B.x + 30, B.y + 30); ctx.moveTo(B.x + 30, B.y - 30); ctx.lineTo(B.x - 30, B.y + 30); ctx.stroke(); if (!S.boxOn) text("沉重的道具箱", B.x, B.y - 38, S.ph === "chase" ? "#ffd84a" : "#8a7a6a", 11, 900); }
      // 往第三關後台的門
      const N = MAP.nextDoor; ctx.fillStyle = S.ph === "done" ? "#3a3020" : "#1a1418"; ctx.fillRect(N.x - 20, N.y - 40, 40, 80); text(S.ph === "done" ? "往休息室" : "（鎖著）", N.x, N.y - 50, S.ph === "done" ? "#ffd84a" : "#6a6a72", 11, 900);
      // 掉下來的道具箱
      for (const o of S.obs) {
        if (o.st === "shadow") { const k = Math.min(1, (now - o.t) / 1100); ctx.fillStyle = `rgba(0,0,0,${0.3 + 0.4 * k})`; ctx.beginPath(); ctx.ellipse(o.x, o.y, 18 + 14 * k, 10 + 8 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(160,150,130,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x, 0); ctx.lineTo(o.x, o.y - 40 * (1 - k) - 20); ctx.stroke(); ctx.fillStyle = "#6a4a2a"; ctx.fillRect(o.x - 24 * k, o.y - 24 * k - (1 - k) * 200, 48 * k, 48 * k); }
        else if (o.st === "down") { ctx.fillStyle = "#6a4a2a"; ctx.strokeStyle = "#2a1a0a"; ctx.lineWidth = 2; ctx.fillRect(o.x - 24, o.y - 24, 48, 48); ctx.strokeRect(o.x - 24, o.y - 24, 48, 48); ctx.beginPath(); ctx.moveTo(o.x - 24, o.y - 24); ctx.lineTo(o.x + 24, o.y + 24); ctx.stroke(); }
        else if (o.st === "crushed" && now - o.t < 1500) { const k = (now - o.t) / 1500; for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(106,74,42,${1 - k})`; ctx.fillRect(o.x + Math.cos(i) * 40 * k - 6, o.y + Math.sin(i * 2) * 30 * k - 6, 12, 10); } }
      }
    }
    function drawTop(now) {
      // 乘客
      if (S.ph === "board") riders.forEach((u) => { if (u.alive) K.rivalBox(u.r, u.x, u.y, now); });
      else if (S.ph !== "ride" && S.ph !== "wrong" && S.ph !== "stop" && !(S.ph === "arrive" && !S.ejected)) for (const u of riders) { if (u.alive) K.rivalBox(u.r, u.x, u.y, now); else if (u.eatT && now - u.eatT < 1200) K.rivalBox(u.r, u.x, u.y, now, { pale: true, alpha: 1 - (now - u.eatT) / 1200 }); }
      // 托萊
      if (S.ph === "board" || S.ph === "ride" || S.ph === "wrong" || S.ph === "stop" || S.ph === "arrive") {
        const R0 = S.ph === "board" ? stub() : S.route, s0 = S.ph === "board" ? 0 : S.s;
        for (let i = CARS - 1; i >= 0; i--) { const p = at(R0, s0 - (i + 1) * GAP); if (p.x > -30) drawCar(p.x, p.y, now, i, 0); }
        const h = at(R0, s0); drawTolayHead(h.x, h.y, 1, now);
      } else if (S.ph === "turn" || S.ph === "chase") {
        for (let i = CARS - 1; i >= 0; i--) { const p = carPos(i); drawCar(p.x, p.y, now, i, S.legs); }
        drawTolayHead(T.x, T.y - (S.ph === "turn" ? Math.sin(Math.min(1, S.t / 2) * Math.PI) * 30 : 0), 1.25, now, { rip: S.rip });
      } else if (S.ph === "crash") {
        // 出軌：整列車慢慢往下沉進黑暗裡
        const k = Math.min(1, S.t / 3.2);
        ctx.save(); ctx.globalAlpha = 1 - k;
        for (let i = CARS - 1; i >= 0; i--) { const p = T.trail[Math.min(T.trail.length - 1, (i + 1) * 15)]; ctx.save(); ctx.translate(p.x, p.y + k * 120); ctx.scale(1 - k * 0.6, 1 - k * 0.6); drawCar(0, 0, now, i, 1 - k); ctx.restore(); }
        ctx.save(); ctx.translate(S.fallX - 60 * k, S.fallY + k * 160); ctx.rotate(-k * 2); drawTolayHead(0, 0, 1.25 * (1 - k * 0.6), now, { rip: 1 }); ctx.restore();
        ctx.restore();
        for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(106,74,42,${1 - k})`; ctx.fillRect(MAP.boxOn.x + Math.cos(i * 0.8) * 90 * k - 8, MAP.boxOn.y + Math.sin(i * 1.3) * 60 * k - 8, 16, 12); }
      }
      // 字幕
      const c = K.camC(), sy = c.y + 306, ty = c.y + 334;
      if (now < S.sayT) { ctx.fillStyle = "rgba(10,8,16,.75)"; ctx.fillRect(c.x - 330, sy, 660, 42); text(S.say, c.x, ty, S.ph === "turn" || S.ph === "chase" || S.rip ? "#ff4a5a" : "#ffd84a", 22, 900); }
      else if (S.ph === "board") { ctx.fillStyle = "rgba(10,8,16,.6)"; ctx.fillRect(c.x - 330, sy, 660, 42); text(`第 ${S.k + 1}／3 次：拉一根轉轍桿出發（照鬼腳圖，開到 ★${tgtName()}）`, c.x, ty, "#f4e6c0", 16, 900); }
      else if (S.ph === "chase") { ctx.fillStyle = "rgba(10,8,16,.6)"; ctx.fillRect(c.x - 330, sy, 660, 42); text(S.boxOn ? "托萊來了——撐住！" : "沿著軌道逃回最上面的月台，把道具箱推到軌道上！", c.x, ty, "#ffd84a", 18, 900); }
      if (S.ph === "chase" || S.ph === "turn") { const d = dist(T.x, T.y, me.x, me.y); if (d < 380) { const a = (1 - d / 380) * 0.4 * Math.pow(Math.max(0, Math.sin(now / 150)), 6); const v = ctx.createRadialGradient(c.x, c.y, 260, c.x, c.y, 760); v.addColorStop(0, "rgba(160,0,20,0)"); v.addColorStop(1, `rgba(160,0,20,${a})`); ctx.fillStyle = v; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); } }
      if (S.pushing) { const k = S.pushing.t / 1.4; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(me.x - 50, me.y - 64, 100, 12); ctx.fillStyle = "#ffd84a"; ctx.fillRect(me.x - 48, me.y - 62, 96 * k, 8); text("推道具箱", me.x, me.y - 74, "#ffd84a", 12, 900); }
    }
    // 推道具箱：2 秒（期間不能動）
    function pushTick(dt) { if (!S.pushing) return; me.target = null; S.pushing.t += dt; if (S.pushing.t >= 1.4) { S.pushing = null; S.boxOn = true; resetGrid(); api.sfx("sounds/bastian-impact-1.mp3"); toast("道具箱推到軌道上了！"); } }
    const upd0 = update;
    function update2(dt) { upd0(dt); if (!K.over && !api.isBusy()) pushTick(dt); }
    function click(p) {
      if (S.ph === "ride" || S.ph === "wrong" || S.ph === "stop" || S.ph === "arrive" || S.pushing) return true;
      if (S.ph === "board") {
        for (let i = 0; i < C.length; i++) { const L = lever(i); if (BK.hit(p, L, 36)) { BK.reach({ x: L.x, y: S.k === 0 ? 170 : P[S.k] }, 40, () => { if (S.ph === "board") depart(i); }); return true; } }
        return false;
      }
      const B = MAP.box;
      if (S.ph === "chase" && !S.boxOn && BK.hit(p, B, 50)) { BK.reach({ x: B.x + 50, y: B.y }, 40, () => { if (S.ph === "chase" && !S.boxOn) S.pushing = { t: 0 }; }); return true; }
      const N = MAP.nextDoor;
      if (S.ph === "done" && BK.hit(p, N, 50)) { BK.reach({ x: N.x - 40, y: N.y }, 40, () => { save(); api.changeScene("lounge2", R.MAPS["LB51726/lounge2"]?.arrive || { x: 180, y: 520 }, "第二間休息室"); }); return true; }
      return false;
    }
    const speedMul = () => 1;
    function stageText(id, st) {
      if (id !== K.QID) return null;
      if (st?.type === "lbTolay") return S.ph === "board" ? `第二個遊戲（${S.k + 1}／3）：拉一根轉轍桿，開到${tgtName()}（選錯 ${S.wrong} 次）` : S.ph === "chase" ? "逃回月台！把道具箱推到軌道上" : null;
      return null;
    }
    const drawMe = () => S.ph === "ride" || S.ph === "wrong" || S.ph === "stop" || (S.ph === "arrive" && !S.ejected);   // 坐在車上：看不到你
    return { update: update2, drawFloor, drawTop, drawMe, click, speedMul, stageText, blocked: blockedHook, act: K.act, _lb: { S, T, riders } };
  };
})();
