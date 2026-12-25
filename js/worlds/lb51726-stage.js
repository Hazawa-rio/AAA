/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-stage.js": "20261225174704" });
// #LB51726 洛比遊戲秀：攝影棚的第一個遊戲「一二三，洛比不看你」（使用者 11/28）
//   洛比背對大家數「一、二、三，洛比不看你」（節奏會變：普通／很快／很慢／數到一半停住的假動作），數完轉頭（先轉頭、身體慢半拍）。
//   洛比看著的時候位置變動超過 3 就被抓到：聚光燈從上面打下來，被抓到的人站在光裡不能動（在發抖）。
//   使用者 11/29：有人結束遊戲 → 洛比宣布這場的獎品 →「……洛比的晚餐！」→ 玩偶撐破、洛比（羽化失敗的蝴蝶）現身、攝影棚的門關上 →
//   **優先吃掉被抓到的人**（站在聚光燈裡的）→ 接著追剩下的人。要保命只能躲進牆上的通風口（→ 第一關舞台的後台，lb51726-back1.js）。
//   你自己被抓到 → 不能動 → 洛比第一個吃你（jumpscare）。60 秒內沒過線也一樣（算被抓到）。數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.LbStage = true;
  R.WorldHooks.LB51726 = function (api) {
    if (!api.MAP.lbStage) return base(api);
    const { MAP, me, trip, text, toast, save, dist } = api;
    const ctx = api.ctx();
    const K = R.LbKit(api), BK = R.BKit(api), { Q } = K;
    const now0 = () => performance.now();
    const SONG = "一、二、三，洛比不看你";
    const TIME = 60;
    const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
    const S = { phase: "ready", t: 3.2, left: TIME, sing: null, look: 0, grace: 0, lastX: 0, lastY: 0, turnT: 0, creepUntil: 0, caught: [], meCaught: 0, endT: 0, flash: 0, confetti: [], rv: 0, slam: 0 };
    // 洛比現身之後（蝴蝶）：位置、方向、要吃的順序
    const RB = { x: MAP.robbieAt.x, y: MAP.robbieAt.y - 80, dir: -1, tgt: null, eat: 0, neck: 0, queue: [] };
    const SHARDS = Array.from({ length: 18 }, (_, i) => ({ seg: i % 4, a0: rng(i) * 6, a1: 0.7 + rng(i + 2) * 0.9, vx: (rng(i + 5) - 0.6) * 620, vy: -200 - rng(i + 7) * 420, spin: (rng(i + 9) - 0.5) * 14, ring: i % 4 < 2 && rng(i + 3) < 0.5, blue: i % 4 === 2 && rng(i + 4) < 0.6 }));
    // 起跑：大家站在起跑線後面
    me.x = MAP.start - 40; me.y = MAP.lanes[6]; me.target = null;
    const miniEl = document.getElementById("mini"); if (miniEl) miniEl.style.visibility = "hidden";   // 一個畫面的攝影棚，不用小地圖
    const runners = MAP.rivals.map((r, i) => ({ r, x: MAP.start - 40, y: MAP.lanes[r.lane], sp: 46 + rng(i + 3) * 34, care: rng(i + 11), out: false, done: false, outT: 0 }));
    // 會被抓到的兩個人（不小心的人、心急的人）
    [...runners].sort((a, b) => b.care - a.care).slice(0, 2).forEach((u, i) => { u.doom = true; u.sp = 34 + i * 4; u.doomAt = 12 + i * 12 + rng(i + 40) * 5; });
    Q.phase = "game"; save();
    // 遊戲開始前：用對話框廣播介紹關主和玩法（使用者 11/29）
    if (!Q.intro1) { Q.intro1 = true; save(); setTimeout(() => K.talk([
      ["robbie", "各位參賽者——歡迎來到洛比遊戲秀！我是你們的好朋友，主持人洛比！（觀眾的掌聲）"],
      ["robbie", "第一個遊戲的關主，就是洛比我！遊戲的名字叫做——「一二三，洛比不看你」！"],
      ["robbie", "洛比轉過去數數的時候，大家可以往前走。洛比轉過來的時候——誰都不准動喔！（空白鍵可以馬上停下來）"],
      ["robbie", "動了的小朋友，就要站在聚光燈下面，乖乖等到遊戲結束。"],
      ["robbie", "最先走到終點的人，就能知道這一場的獎品是什麼！那麼——準備好了嗎？"],
    ], null, "洛比遊戲秀・第一個遊戲"), 300); }
    // 空白鍵＝立刻停下
    window.addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { me.target = null; e.preventDefault(); } });

    // ===== 一首「一二三」：普通／快／慢／假動作 =====
    function newSong() {
      const r = Math.random(), kind = S.left > 65 ? "normal" : r < 0.22 ? "fast" : r < 0.4 ? "slow" : r < 0.58 ? "fake" : "normal";
      const dur = { normal: 2.6 + Math.random() * 0.8, fast: 1.25, slow: 4.6, fake: 3.4 }[kind];
      S.sing = { kind, dur, t: 0, pauseAt: kind === "fake" ? 0.38 + Math.random() * 0.2 : -1, pause: kind === "fake" ? 0.9 : 0 };
    }
    // 字幕要顯示到第幾個字（假動作：唱到一半停住，再接下去）
    function songK() {
      const s = S.sing; if (!s) return 0;
      if (s.pauseAt < 0) return s.t / s.dur;
      const a = s.pauseAt * (s.dur - s.pause);
      if (s.t < a) return s.t / (s.dur - s.pause);
      if (s.t < a + s.pause) return s.pauseAt;
      return (s.t - s.pause) / (s.dur - s.pause);
    }
    function catchRival(u) {
      u.out = true; u.outT = now0(); S.creepUntil = now0() + 1400; S.flash = now0();
      if (!Q.out.includes(u.r.n)) Q.out.push(u.r.n);
      api.sfx("sounds/boss-electric.mp3");
      toast(`${u.r.name}被抓到了。聚光燈打了下來。`);
    }
    function catchMe() {
      if (S.meCaught) return;
      S.meCaught = now0(); S.creepUntil = now0() + 99999; S.flash = now0(); me.target = null;
      api.sfx("sounds/boss-electric.mp3");
      save();
    }
    function finish() {
      S.phase = "end"; S.endT = 0; me.target = null;
      for (const u of runners) if (!u.out && !u.done) { if (u.doom) catchRival(u); else u.done = true; }   // 心急的人在洛比宣布結果前又動了一下
      api.sfx("sounds/passion-bell.mp3");
      for (let i = 0; i < 90; i++) S.confetti.push({ x: 640 + (Math.random() - 0.5) * 1100, y: -40 - Math.random() * 300, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 120, c: ["#e8c84a", "#3a68c8", "#e8423a", "#fff"][i % 4], r: Math.random() * 6 });
      Q.round1 = { out: runners.filter((u) => u.out).map((u) => u.r.n) };
      save();
    }
    // ===== 洛比現身 =====
    //   rv：0～1.3「今天的獎品是——」→ 1.3～2.3「……洛比的晚餐！」（燈變紅）→ 2.3 玩偶撐破、門關上、追逐音樂 → 2.3～2.9 脖子抬起來 → 開始吃
    function reveal() {
      if (S.phase === "reveal" || S.phase === "hunt") return;
      S.phase = "reveal"; S.rv = 0; S.creepUntil = 0;
      const outs = Q.out.map((n) => runners.find((u) => u.r.n === n)).filter(Boolean);
      RB.queue = [...(S.meCaught ? ["me"] : []), ...outs];   // 吃的順序：你（如果被抓到）→ 被抓到的人
    }
    const GRATES = MAP.vents;
    let burstDone = false;
    function burst() {
      burstDone = true; S.flash = now0(); S.slam = now0(); S.burstT = now0();
      api.sfx("sounds/bastian-impact-2.mp3"); api.sfx("sounds/slime-slam.mp3"); setTimeout(() => api.sfx("sounds/bastian-impact-1.mp3"), 260);
      K.chase(true);
      Q.phase = "hunt1"; save();
      // 沒被抓到的人：一號往通風口衝，其他人往門口跑（門已經關了）
      for (const u of runners) if (!u.out) { u.panic = true; u.ptx = u.r.n === 1 ? GRATES[0].x : 150 + rng(u.r.n) * 40; u.pty = u.r.n === 1 ? GRATES[0].y - 30 : MAP.door.y - 60 + rng(u.r.n + 3) * 120; }
    }
    function huntUpdate(dt) {
      const t = now0();
      if (S.phase === "reveal") {
        S.rv += dt;
        if (S.rv > 2.3 && !burstDone) burst();
        if (S.rv > 2.3) RB.neck = Math.min(1, (S.rv - 2.3) / 0.6);
        if (S.rv > 2.9) S.phase = "hunt";
      }
      for (const u of runners) if (u.panic && !u.eaten && !u.gone) {   // 慌張的參賽者
        const dx = u.ptx - u.x, dy = u.pty - u.y, d = Math.hypot(dx, dy);
        if (d > 6) { u.x += (dx / d) * 150 * dt; u.y += (dy / d) * 150 * dt; }
        else if (u.r.n === 1) { u.gone = true; toast("一號鑽進了通風口！"); }
        else u.bang = true;
      }
      if (S.phase !== "hunt") return;
      const head = K.MOTH_HEAD;
      if (!RB.tgt) {
        RB.tgt = RB.queue.shift() || null;
        if (!RB.tgt) {   // 吃完被抓到的人：追最近的活人（你、還在門口拍門的人）
          const live = runners.filter((u) => u.panic && !u.eaten && !u.gone);
          let best = "me", bd = dist(RB.x, RB.y, me.x, me.y);
          for (const u of live) { const d = dist(RB.x, RB.y, u.x, u.y); if (d < bd * 0.8) { best = u; bd = d; } }
          RB.tgt = best;
        }
        RB.eat = 0;
      }
      const T = RB.tgt === "me" ? me : RB.tgt;
      if (RB.tgt !== "me" && (T.eaten || T.gone)) { RB.tgt = null; return; }
      RB.dir = T.x < RB.x ? -1 : 1;
      // 身體停在目標旁邊，讓頭（往前伸的脖子）剛好垂到目標上
      const tx = T.x - head.x * RS2 * RB.dir * 0.8, ty = T.y + 40, d = dist(RB.x, RB.y, tx, ty);
      const sp = RB.tgt === "me" ? 175 : 210;
      if (d > 10 && RB.eat === 0) { RB.x += ((tx - RB.x) / d) * Math.min(d, sp * dt); RB.y += ((ty - RB.y) / d) * Math.min(d, sp * dt); }
      if (RB.tgt === "me") {
        if (d < 46 || dist(RB.x + head.x * RS2 * RB.dir * 0.8, RB.y - 40, me.x, me.y) < 50) {
          K.chase(false); S.dead = true;
          K.die("robbie", S.meCaught ? "你動不了。聚光燈還打在你身上。洛比的頭從上面慢慢垂下來，三根口器在你眼前張開。" : "洛比追上你了。");
        }
        return;
      }
      if (d <= 10 || RB.eat > 0) {
        if (RB.eat === 0) { api.sfx("sounds/youyan-flesh.mp3"); T.eatT = t; }
        RB.eat += dt;
        if (RB.eat > 1.3) { T.eaten = true; if (!Q.eaten.includes(T.r.n)) Q.eaten.push(T.r.n); save(); RB.tgt = null; }
      }
    }
    const RS2 = 0.9;   // 蝴蝶在攝影棚裡的大小

    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy()) return;
      if (K.over || S.dead) return;
      const t = now0();
      for (const c of S.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 4; }
      if (S.phase === "reveal" || S.phase === "hunt") { if (S.meCaught) me.target = null; huntUpdate(dt); return; }
      if (S.meCaught) {   // 被抓到：不能動，聚光燈打在身上 → 洛比宣布結果、現身，第一個吃你
        me.target = null;
        if (t - S.meCaught > 2400) reveal();
        return;
      }
      if (S.phase === "ready") { me.target = null; if ((S.t -= dt) <= 0) { S.phase = "sing"; newSong(); } return; }
      if (S.phase === "end") { endUpdate(dt); return; }
      S.left -= dt;
      if (S.left <= 0) { S.left = 0; catchMe(); toast("時間到了。"); return; }
      if (S.phase === "sing") {
        S.sing.t += dt;
        if (S.sing.t >= S.sing.dur) { S.phase = "turn"; S.turnT = 0; api.sfx("sounds/robot-move.mp3"); }
      } else if (S.phase === "turn") {
        S.turnT += dt;
        if (S.turnT >= 0.45) { S.phase = "look"; S.look = 1.7 + Math.random() * 1.6; S.grace = 0.22; S.lastX = me.x; S.lastY = me.y; }
      } else if (S.phase === "look") {
        S.grace -= dt;
        if (S.grace > 0) { S.lastX = me.x; S.lastY = me.y; }
        else if (dist(me.x, me.y, S.lastX, S.lastY) > 3) { catchMe(); return; }
        if ((S.look -= dt) <= 0) { S.phase = "sing"; newSong(); }
      }
      // 其他參賽者
      const el = TIME - S.left;
      for (const u of runners) {
        if (u.out || u.done) continue;
        const paused = S.phase === "sing" && S.sing.pauseAt >= 0 && songK() === S.sing.pauseAt;
        let moving = S.phase === "sing" && !(paused && u.care < 0.7);
        if (S.phase === "turn" && u.care > 0.6 && S.turnT < 0.2) moving = true;                 // 心急的人慢半拍才停
        if (u.doom && el > u.doomAt && (S.phase === "look" || paused)) moving = true;             // 撐不住了
        if (moving) u.x += u.sp * dt * (S.sing?.kind === "slow" ? 0.7 : 1);
        if (S.phase === "look" && moving && u.doom) catchRival(u);
        if (u.x >= MAP.finish + 30) { u.done = true; u.x = Math.min(u.x, MAP.finish + 60); }
      }
      if (me.x >= MAP.finish) finish();
    }
    function endUpdate(dt) {
      me.target = null;
      S.endT += dt;
      for (const u of runners) if (!u.out && u.x < MAP.finish + 30) u.x += 110 * dt;   // 還沒過線的人走完剩下的路
      if (S.endT > 2.6) reveal();
    }

    // ================= 畫 =================
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#120e18"; ctx.fillRect(0, 0, 1280, 720);
      // 觀眾席：一排排一樣的方塊，拍手的節奏一模一樣（洛比在看的時候，所有人都停下來，一起看著你）
      const B = MAP.bleachers, clap = Math.floor(now / 420) % 2, watching = S.phase === "look" || S.meCaught;
      for (let row = 0; row < 3; row++) { ctx.fillStyle = ["#1e1a28", "#221e2c", "#272232"][row]; ctx.fillRect(0, row * 57, 1280, 57); }
      for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) {
        const x = 30 + i * 72 + (row % 2) * 36, y = 30 + row * 57;
        const up = !watching && (S.phase === "end" || S.phase === "ready" || S.phase === "sing") && clap ? -4 : 0;
        ctx.fillStyle = "#4a4458"; ctx.strokeStyle = "#5e586c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 14, y - 14 + up, 28, 28, 6); ctx.fill(); ctx.stroke();
        const lx = watching ? Math.max(-2, Math.min(2, (me.x - x) / 200)) : 0, ly = watching ? 2 : 0;
        ctx.fillStyle = "#14101c"; ctx.fillRect(x - 7 + lx, y - 5 + up + ly, 4, 4); ctx.fillRect(x + 4 + lx, y - 5 + up + ly, 4, 4);
        ctx.strokeStyle = "#14101c"; ctx.lineWidth = 2; ctx.beginPath(); if (watching) { ctx.moveTo(x - 5, y + 6); ctx.lineTo(x + 5, y + 6); } else ctx.arc(x, y + 3 + up, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      // APPLAUSE 燈箱
      const ap = clap && !watching && S.phase !== "look";
      ctx.fillStyle = ap ? "#e8423a" : "#3a1010"; ctx.fillRect(560, 2, 160, 26); text("APPLAUSE", 640, 16, ap ? "#fff" : "#6a3030", 14, 900);
      // 燈架（上面）
      ctx.fillStyle = "#2a2a30"; ctx.fillRect(0, 172, 1280, 14);
      for (let x = 40; x < 1280; x += 80) { ctx.fillStyle = "#3a3a42"; ctx.fillRect(x - 9, 176, 18, 14); ctx.fillStyle = "rgba(255,240,200,.4)"; ctx.beginPath(); ctx.arc(x, 192, 4, 0, Math.PI * 2); ctx.fill(); }
      // 左邊：攝影機、工作人員
      ctx.fillStyle = "#18141e"; ctx.fillRect(0, 186, 110, 534);
      for (const cy of [300, 520]) {
        ctx.fillStyle = "#2a2a32"; ctx.fillRect(36, cy - 22, 52, 40); ctx.fillStyle = "#0a0a10"; ctx.beginPath(); ctx.arc(92, cy - 2, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = Math.floor(now / 600) % 2 ? "#e8142a" : "#3a0a10"; ctx.beginPath(); ctx.arc(44, cy - 14, 4, 0, Math.PI * 2); ctx.fill();
        staffBox(40, cy + 50, now);
      }
      // 跑道（八道）
      ctx.fillStyle = "#2a2434"; ctx.fillRect(110, 186, 940, 494);
      MAP.lanes.forEach((ly, i) => {
        ctx.fillStyle = i === 6 ? "#3e3450" : i % 2 ? "#342c44" : "#2e283e"; ctx.fillRect(110, ly - 28, 940, 56);
        ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(110, ly + 27, 940, 2);
        text(String(i + 1), 132, ly + 5, i === 6 ? "#ffd84a" : "rgba(244,230,192,.4)", 18, 900);
      });
      for (let x = 300; x < 960; x += 130) { ctx.fillStyle = "rgba(255,255,255,.04)"; ctx.fillRect(x, 188, 2, 490); }
      ctx.fillStyle = "#fff"; ctx.fillRect(MAP.start - 3, 188, 6, 490);
      for (let y = 188; y < 678; y += 16) { const k = Math.floor((y - 188) / 16) % 2; ctx.fillStyle = k ? "#fff" : "#1a1a1a"; ctx.fillRect(MAP.finish - 8, y, 8, 16); ctx.fillStyle = k ? "#1a1a1a" : "#fff"; ctx.fillRect(MAP.finish, y, 8, 16); }
      // 右邊：手繪的假天空（太陽也有一張臉）＋洛比的台子
      const P = MAP.pedestal;
      ctx.fillStyle = "#5a8ad8"; ctx.fillRect(1050, 186, 230, 534);
      ctx.fillStyle = "#f8e060"; ctx.beginPath(); ctx.arc(1230, 240, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111"; ctx.fillRect(1218, 232, 5, 5); ctx.fillRect(1238, 232, 5, 5); ctx.strokeStyle = "#111"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(1230, 244, 11, 0.2, Math.PI - 0.2); ctx.stroke();
      for (const [cx, cy] of [[1090, 230], [1120, 470], [1250, 380]]) { ctx.fillStyle = "#f4f4f8"; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.arc(cx + 18, cy + 4, 14, 0, Math.PI * 2); ctx.arc(cx - 17, cy + 5, 12, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#3a2a5a"; ctx.fillRect(P.x, P.y + 260, P.w, P.h - 260); ctx.fillStyle = "#e8c84a"; ctx.fillRect(P.x, P.y + 260, P.w, 8);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = Math.floor(now / 200 + i) % 3 ? "#ffd84a" : "#fff"; ctx.beginPath(); ctx.arc(P.x + 16 + i * 28, P.y + 290, 4, 0, Math.PI * 2); ctx.fill(); }
      // 員工通道（右下角）
      const SD = MAP.staffDoor;
      ctx.fillStyle = "#0a080e"; ctx.fillRect(SD.x - 6, SD.y - 20, 90, 30); text("STAFF ONLY", SD.x + 40, SD.y - 2, "#6a6a72", 10, 900);
      // 進來的門（下牆）：洛比現身時「碰」一聲關上
      const Dr = MAP.door, sl = S.slam ? Math.min(1, (now - S.slam) / 160) : 0;
      ctx.fillStyle = "#0a080e"; ctx.fillRect(Dr.x - 64, Dr.y - 16, 128, 30);
      ctx.fillStyle = "#5a1a24"; ctx.fillRect(Dr.x - 62, Dr.y - 14, 60 * sl + 2, 26); ctx.fillRect(Dr.x + 60 - 60 * sl, Dr.y - 14, 60 * sl + 2, 26);
      if (sl >= 1) { ctx.fillStyle = "#c8a83a"; ctx.fillRect(Dr.x - 6, Dr.y - 8, 12, 14); }
      text(sl >= 1 ? "出入口（鎖上了）" : "出入口", Dr.x, Dr.y + 2, sl >= 1 ? "#e8423a" : "#8a7a6a", 11, 900);
      // 牆上的通風口
      for (const g of MAP.vents) {
        const hot = (S.phase === "reveal" && S.rv > 1.3) || S.phase === "hunt";
        ctx.fillStyle = "#14141a"; ctx.fillRect(g.x - 26, g.y - 22, 52, 44); ctx.strokeStyle = hot ? `rgba(255,216,74,${0.5 + 0.5 * Math.sin(now / 120)})` : "#5a5a62"; ctx.lineWidth = 3; ctx.strokeRect(g.x - 26, g.y - 22, 52, 44);
        ctx.strokeStyle = "#6a6a72"; ctx.lineWidth = 2; for (let i = -16; i <= 16; i += 8) { ctx.beginPath(); ctx.moveTo(g.x - 22, g.y + i); ctx.lineTo(g.x + 22, g.y + i); ctx.stroke(); }
      }
      // 洛比：撐破之前是巨大的玩偶（數數時背對；轉頭的時候頭先轉、身體慢半拍）
      const ro = MAP.robbieAt, RS = 1.75;
      if (!burstDone) {
        const faceOn = S.phase === "look" || S.phase === "end" || S.phase === "reveal" || S.meCaught || (S.phase === "turn" && S.turnT > 0.2);
        const face = S.phase === "reveal" ? (S.rv > 1.3 ? "grin" : "happy") : now < S.creepUntil ? "grin" : S.phase === "end" ? "happy" : "surprise";
        const shake = S.phase === "reveal" && S.rv > 1.3 ? Math.sin(now / 25) * (S.rv - 1.3) * 6 : S.phase === "sing" && S.sing?.pauseAt >= 0 && songK() === S.sing.pauseAt ? Math.sin(now / 30) * 3 : 0;
        ctx.save(); ctx.translate(shake, 0);
        if (S.phase === "turn") {   // 頭先轉：左右壓扁再展開
          const k = Math.min(1, S.turnT / 0.45), sx = Math.abs(Math.cos(k * Math.PI));
          K.robbie(ro.x, ro.y, RS, now, { back: true });
          const s = RS, hx = ro.x + 8 * s + Math.sin(now / 320 + 3) * 3 * s, hy = ro.y - 200 * s, hr = 30 * s;
          ctx.save(); ctx.translate(hx, hy); ctx.scale(Math.max(0.06, sx), 1); ctx.translate(-hx, -hy);
          ctx.fillStyle = K.ROB.y; ctx.strokeStyle = "#111"; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (k > 0.5) K.robFace(hx, hy, hr, s, "surprise", now);
          ctx.restore();
        } else K.robbie(ro.x, ro.y, RS, now, { back: !faceOn, face });
        if (S.phase === "reveal" && S.rv > 1.6) {   // 裂開：縫裡透出紅光
          ctx.strokeStyle = `rgba(255,40,60,${Math.min(1, (S.rv - 1.6) * 1.6)})`; ctx.lineWidth = 3;
          for (let i = 0; i < 8; i++) { const sy = ro.y - (30 + (i % 4) * 57) * RS, a = i * 2.4; ctx.beginPath(); ctx.moveTo(ro.x + Math.cos(a) * 8, sy + Math.sin(a) * 8); ctx.lineTo(ro.x + Math.cos(a + 0.4) * 48, sy + Math.sin(a + 0.4) * 48); ctx.stroke(); }
        }
        ctx.restore();
      } else {
        // 撐破的玩偶：碎片飛散、落在台子上和跑道上
        const te = Math.max(0, (now - S.burstT) / 1000);
        for (const f of SHARDS) {
          const sy = ro.y - (30 + f.seg * 57) * RS, floor = 640 + (f.seg - 1.5) * 10, A = 600, Bq = f.vy, C = sy - floor;
          const tl = (-Bq + Math.sqrt(Bq * Bq - 4 * A * C)) / (2 * A), tt = Math.min(te, tl);
          const fx = ro.x + f.vx * tt, fy = sy + Bq * tt + A * tt * tt;
          ctx.save(); ctx.translate(fx, fy); ctx.rotate(f.a0 + f.spin * Math.min(tt, 0.8));
          ctx.fillStyle = f.blue ? K.ROB.b : K.ROB.y; ctx.strokeStyle = "#111"; ctx.lineWidth = 2;
          const r = 30 * RS * 0.8; ctx.beginPath(); ctx.arc(0, 0, r, 0, f.a1); ctx.lineTo(Math.cos(f.a1 / 2) * r * 0.45, Math.sin(f.a1 / 2) * r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (f.ring) { ctx.strokeStyle = K.ROB.b; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0.1, f.a1 - 0.1); ctx.stroke(); }
          ctx.restore();
        }
        ctx.fillStyle = "rgba(40,0,8,.75)"; ctx.beginPath(); ctx.ellipse(ro.x, 600, 90 * Math.min(1, te * 2), 20 * Math.min(1, te * 2), 0, 0, Math.PI * 2); ctx.fill();
      }
      // 被吃掉的人：地上一灘
      for (const u of runners) if (u.eaten) { ctx.fillStyle = "rgba(60,0,10,.8)"; ctx.beginPath(); ctx.ellipse(u.x, u.y + 14, 30, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(u.x - 8, u.y + 8, 16, 10); text(String(u.r.n), u.x, u.y + 16, "#c8423a", 9, 900); }
    }
    function staffBox(x, y, now, o = {}) {   // 工作人員：黑色方塊、戴耳機
      ctx.fillStyle = "#1a1a20"; ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 15, y - 15, 30, 30, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#8a8a92"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 6, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      text("務", x, y + 5, "#8a8a92", 13, 900);
    }
    function spotlight(x, y, now, k = 1) {   // 從上方的燈架打下來的聚光燈
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const top = 190, g = ctx.createLinearGradient(0, top, 0, y + 30);
      g.addColorStop(0, `rgba(255,250,220,${0.05 * k})`); g.addColorStop(1, `rgba(255,250,220,${0.32 * k})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 14, top); ctx.lineTo(x + 14, top); ctx.lineTo(x + 46, y + 22); ctx.lineTo(x - 46, y + 22); ctx.closePath(); ctx.fill();
      const r = ctx.createRadialGradient(x, y + 18, 4, x, y + 18, 56); r.addColorStop(0, `rgba(255,250,220,${0.45 * k})`); r.addColorStop(1, "rgba(255,250,220,0)");
      ctx.fillStyle = r; ctx.beginPath(); ctx.ellipse(x, y + 18, 56, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    function drawTop(now) {
      // 其他參賽者（被抓到的：站在光裡發抖、變白）
      for (const u of runners) {
        if (u.eaten || u.gone) continue;
        const eating = RB.tgt === u && RB.eat > 0;
        if (u.out && !eating && !burstDone) spotlight(u.x, u.y, now);
        if (u.out && burstDone && !eating && Math.floor(now / 90 + u.r.n) % 5) spotlight(u.x, u.y, now, 0.7);   // 燈開始閃
        const tr = eating ? Math.sin(now / 20) * 4 : u.out ? Math.sin(now / 40 + u.r.n) * 1.5 : u.bang ? Math.sin(now / 50 + u.r.n) * 3 : 0;
        ctx.save();
        if (eating) { const k = Math.min(1, RB.eat / 1.3); ctx.translate(u.x, u.y); ctx.scale(1 - k * 0.6, 1 - k * 0.75); ctx.translate(-u.x, -u.y); ctx.globalAlpha = 1 - k * 0.5; }
        K.rivalBox(u.r, u.x + tr, u.y, now, u.out ? { pale: true } : {});
        ctx.restore();
        if (u.bang && Math.floor(now / 300 + u.r.n) % 2) text("開門！開門！", u.x, u.y - 30, "#ff8a8a", 12, 900);
      }
      if (S.meCaught) spotlight(me.x, me.y, now, 1.2);
      // 洛比（羽化失敗的蝴蝶）
      if (burstDone) {
        const k = Math.max(0, Math.min(1, (now - S.burstT) / 350));
        K.moth(RB.x, RB.y, RS2 * (0.6 + 0.4 * k), now, { dir: RB.dir, neck: RB.neck, wing: Math.min(1, 0.2 + k), spit: RB.eat > 0 ? 1 : 0.5, look: RB.eat > 0 ? 0.9 : 0.3 });
      }
      // 洛比現身：燈變紅
      if (S.phase === "reveal" && S.rv > 1.3 || burstDone) { ctx.fillStyle = `rgba(120,0,16,${burstDone ? 0.22 + 0.06 * Math.sin(now / 200) : (S.rv - 1.3) * 0.3})`; ctx.fillRect(0, 0, 1280, 720); }
      // 洛比看著的時候：畫面邊緣一圈紅
      const c = K.camC();
      if (S.phase === "look" && !S.meCaught) { const g = ctx.createRadialGradient(c.x, c.y, 300, c.x, c.y, 760); g.addColorStop(0, "rgba(200,20,40,0)"); g.addColorStop(1, "rgba(200,20,40,.28)"); ctx.fillStyle = g; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); }
      // 被抓到：四周慢慢暗下來，只剩聚光燈
      if (S.meCaught) {
        const k = Math.min(1, (now - S.meCaught) / 2600);
        ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.85 * k})`; ctx.beginPath(); ctx.rect(c.x - 660, c.y - 380, 1320, 760); ctx.ellipse(me.x, me.y, 90, 120, 0, 0, Math.PI * 2, true); ctx.fill("evenodd"); ctx.restore();
        if (S.phase !== "reveal" && S.phase !== "hunt") text("七號——動了喔。", c.x, c.y - 270, "#ff6a6a", 30, 900);
      }
      if (now - S.flash < 160) { ctx.fillStyle = `rgba(255,255,240,${0.35 * (1 - (now - S.flash) / 160)})`; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); }
      // 彩帶
      for (const p of S.confetti) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-5, -2, 10, 4); ctx.restore(); }
      // 字幕（洛比的聲音）＋剩下的時間
      if (S.meCaught && S.phase !== "reveal") return;
      let say = "", col = "#fff";
      if (S.phase === "ready") say = `準備好了嗎？——${Math.ceil(S.t)}`;
      else if (S.phase === "sing") { say = SONG.slice(0, Math.max(1, Math.ceil(songK() * SONG.length))); col = "#b8f0a8"; if (S.sing.pauseAt >= 0 && songK() === S.sing.pauseAt) say += "……"; }
      else if (S.phase === "turn") { say = "看你！"; col = "#ffb84a"; }
      else if (S.phase === "look") { say = "（洛比在看。不准動。）"; col = "#ff6a6a"; }
      else if (S.phase === "end") { say = "第一個遊戲，結束！恭喜過關的小朋友！"; col = "#ffd84a"; }
      else if (S.phase === "reveal") { say = S.rv < 1.3 ? "那麼，這一場的獎品是——" : "……洛比的晚餐！"; col = S.rv < 1.3 ? "#ffd84a" : "#ff4a5a"; }
      else if (S.phase === "hunt") { if (now - S.burstT < 4500) { say = "（門關上了。牆上的通風口——！）"; col = "#ffd84a"; } else return; }
      ctx.fillStyle = "rgba(10,8,16,.72)"; ctx.fillRect(c.x - 330, c.y - 300, 660, S.phase !== "end" && S.phase !== "reveal" && S.phase !== "hunt" ? 78 : 52);
      text(say, c.x, c.y - 272, col, 28, 900);
      if (S.phase !== "end" && S.phase !== "reveal" && S.phase !== "hunt") text(`剩下 ${Math.ceil(S.left)} 秒　｜　空白鍵＝立刻停下`, c.x, c.y - 238, "#f4e6c0", 14, 900);
    }
    function click(p) {
      const live = (S.phase === "reveal" && S.rv > 1.3) || S.phase === "hunt";
      for (const g of MAP.vents) if (BK.hit(p, g, 50)) {
        if (!live || S.meCaught) { toast("牆上的通風口。"); return true; }
        BK.reach({ x: Math.max(150, Math.min(1030, g.x)), y: Math.min(650, Math.max(210, g.y)) }, 46, () => {
          if (S.dead || K.over) return;
          S.inVent = true; Q.phase = "vent1"; Q.ventFrom = g.id; save();
          api.changeScene("vent1", R.MAPS["LB51726/vent1"]?.arrive || { x: 200, y: 200 }, "通風管");
        });
        return true;
      }
      if (S.meCaught || S.phase === "end" || S.phase === "ready" || (S.phase === "reveal" && S.rv < 1.3)) return true;
      return false;
    }
    const speedMul = () => (S.phase === "reveal" || S.phase === "hunt" ? 1 : 0.34);   // 一二三：大家都一步一步慢慢走（節奏才出得來）；洛比現身之後用跑的
    function stageText(id, st) { if (id === K.QID && st?.type === "lbGame") return `第一個遊戲：一二三，洛比不看你（剩下 ${Math.ceil(S.left)} 秒）`; return null; }
    return { update, drawFloor, drawTop, click, speedMul, stageText, act: K.act, _lb: { S, runners, RB } };
  };
})();
