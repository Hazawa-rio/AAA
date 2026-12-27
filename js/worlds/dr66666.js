/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/dr66666.js": "20261227154440" });
// #DR66666 龍的巢穴（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   兩條路都算正規化：
//     ① 偷走龍蛋：古龍睡在寶山正中間，龍蛋在牠背後的巢裡。走在金幣上會發出聲音（畫面下方的「聲音」量表），
//        聲音滿了古龍就會醒。金幣山裡有一條石板小路（踩石板不會出聲；使用者 12/26：不要額外的按鍵，原本的潛行拿掉）。抱著龍蛋走得比較慢、聲音更大。
//        把龍蛋放到洞口的祭壇上＝正規化
//     ② 打倒古龍：碰到牠就開戰（Boss）
//   古龍醒著的時候會在地圖上慢慢追你、每隔幾秒朝你噴一道龍息（扇形，先亮紅色再噴；被噴到扣最大生命的一部分，不會死在地圖上）；
//   離牠夠遠一陣子，牠會回去睡
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};

  R.WorldHooks.DR66666 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), IS = R.Isekai, LZ = IS.D.lair, DG = MAP.dragon, HO = MAP.hoard;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.dr = trip.qdata.dr || { egg: null, dragon: null, lastAt: Date.now() });
    const PK = LZ.peek, rndIn = (a) => a[0] + Math.random() * (a[1] - a[0]);
    const CH = LZ.chase;
    const drg = { x: DG.x, y: DG.y, awake: 0, noise: 0, breath: null, bt: LZ.breath.every, far: 0, peek: rndIn(PK.every), eye: 0, rise: 0, chase: false };
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.variant === "dragon" && LB.result === "win" && q.dragon !== "down") { q.dragon = "down"; setTimeout(() => toast("古龍倒在金幣堆裡，發出一聲長長的嘆息……巢穴安靜了下來"), 900); }
      else if (LB.variant === "dragon") { drg.noise = 60; }          // 打輸、撤退：回來時古龍又睡著了，但還很警覺
      save();
    }
    const alive = () => q.dragon !== "down";
    // 打完仗回來還抱著龍蛋：古龍又要爬起來（比較快）
    if (q.egg === "carry" && q.dragon !== "down") drg.rise = drg.riseMax = CH.riseAgain;
    const inHoard = (x, y) => x > HO.x && x < HO.x + HO.w && y > HO.y && y < HO.y + HO.h;

    // 古龍擋路
    const blocked = (x, y, h) => alive() && dist(x, y, drg.x, drg.y) < DG.r + h * 0.6;
    const sneak = () => api.shortStep();          // 使用者 12/26：潛行＝點比較近的距離（小步走：慢、聲音小很多）
    const speedMul = () => (sneak() ? LZ.sneakSpeed : 1) * (q.egg === "carry" ? LZ.eggSpeed : 1);
    const onSlab = (x, y) => MAP.slabs.some((s) => dist(x, y, s.x, s.y) < s.r);

    // ===== 畫面上的量表 =====
    let bar = null;
    function renderBar() {
      if (!bar) {
        bar = document.createElement("div"); bar.className = "et-bar dr-bar"; document.body.appendChild(bar);
        const pnl = document.getElementById("wxPanel"), sync = () => bar.classList.toggle("hide", !!pnl && !pnl.classList.contains("hidden"));
        if (pnl) new MutationObserver(sync).observe(pnl, { attributes: true, attributeFilter: ["class"] }); sync();
      }
      const st = !alive() ? "古龍倒下了" : drg.rise > 0 ? `古龍正在爬起來……（${Math.ceil(drg.rise)}）` : drg.chase ? "古龍在追你！" : drg.awake > 0 ? "古龍醒著！" : "古龍睡著";
      bar.innerHTML = `<div class="et-meter"><b>聲音</b><span><i style="width:${Math.round(Math.min(1, drg.noise / LZ.wake) * 100)}%;background:${drg.awake > 0 ? "#e8202a" : "linear-gradient(90deg,#f2d048,#e8702a)"}"></i></span><small>${esc(st)}${q.egg === "carry" ? "・抱著龍蛋" : ""}</small></div>`;
    }

    // ===== 每一幀 =====
    let lx = me.x, ly = me.y, barT = 0;
    function update(dt, now) {
      const moved = dist(me.x, me.y, lx, ly) > 0.5; lx = me.x; ly = me.y;
      // 龍蛋、祭壇
      if (!q.egg && dist(me.x, me.y, MAP.nest.x, MAP.nest.y) < 55) {
        q.egg = "carry"; save();
        // 使用者 12/26：偷完蛋還是得被龍追，但龍要花時間起來
        if (alive()) { if (drg.awake > 0) startChase(); else { drg.rise = drg.riseMax = CH.rise; drg.eye = 0; toast("抱起了龍蛋——背後傳來一聲低吼。古龍醒了，正撐起身子……快跑！"); api.sfx?.("sounds/rex-roar.mp3"); } }
        else toast("抱起了龍蛋——好重、好燙");
      }
      if (q.egg === "carry" && dist(me.x, me.y, MAP.altar.x, MAP.altar.y) < 80) {
        q.egg = "done"; save(); toast("龍蛋放上了洞口的祭壇。祭壇亮了一下，龍蛋安靜地發著光");
        if (alive() && (drg.chase || drg.rise > 0)) { drg.chase = false; drg.rise = 0; drg.awake = 0; drg.breath = null; drg.noise = 0; drg.x = DG.x; drg.y = DG.y; setTimeout(() => toast("古龍看見祭壇上的光，停了下來。牠低頭看了很久，然後慢慢飛回了寶山"), 1200); }
      }
      if (alive() && drg.rise > 0) {
        // 古龍正在爬起來：抖、吼，還不會動
        const was = drg.rise; drg.rise -= dt;
        if (was > CH.rise / 2 && drg.rise <= CH.rise / 2) toast("金幣嘩啦嘩啦地從古龍背上滑下來——牠快站起來了");
        if (drg.rise <= 0) startChase();
      } else if (alive()) {
        // 聲音
        const mult = (sneak() ? LZ.sneak : 1) * (q.egg === "carry" ? LZ.egg : 1);
        if (moved) drg.noise += (inHoard(me.x, me.y) && !onSlab(me.x, me.y) ? LZ.coin : dist(me.x, me.y, drg.x, drg.y) < 900 ? LZ.walk : 0) * mult * dt;
        // 抱著龍蛋：連石板上也會有一點聲音（蛋殼喀喀響）
        if (moved && q.egg === "carry" && dist(me.x, me.y, drg.x, drg.y) < 900) drg.noise += LZ.eggBase * dt;
        // 淺眠（使用者 12/26：偷蛋太簡單）：每隔一陣子偷睜一隻眼——睜開的時候在附近移動，聲音一下子就上去；站著不動就沒事
        if (drg.awake <= 0) {
          if (drg.eye <= 0 && (drg.peek -= dt) <= 0) { drg.eye = PK.warn + PK.dur; drg.peek = rndIn(PK.every); }
          if (drg.eye > 0) {
            const was = drg.eye; drg.eye -= dt;
            if (was > PK.dur && drg.eye <= PK.dur && dist(me.x, me.y, drg.x, drg.y) < PK.near + 300) toast("古龍睜開了一隻眼睛……別動！");
            if (drg.eye <= PK.dur && moved && dist(me.x, me.y, drg.x, drg.y) < PK.near) drg.noise += PK.noise * dt;
          }
        }
        drg.noise = Math.max(0, drg.noise - LZ.decay * dt * (drg.awake > 0 ? 0 : 1));
        if (drg.awake <= 0 && drg.noise >= LZ.wake) { drg.awake = LZ.awake; drg.bt = 2; api.sfx?.("sounds/rex-roar.mp3"); toast("古龍睜開了眼睛——！"); }
        if (drg.awake > 0) awakeTick(dt, now);
      }
      // 熔岩泉
      const GY = LZ.geyser;
      for (const g of MAP.geysers) {
        const t = ((now / 1000 + g.ph * GY.cycle) % GY.cycle), bursting = t > GY.cycle - GY.burst;
        if (bursting && !g.hit && dist(me.x, me.y, g.x, g.y) < GY.r) { g.hit = true; const n = Math.max(1, Math.round(api.maxHp() * GY.dmg)); run.hp = Math.max(1, run.hp - n); save(); api.renderHud(); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${n}`, color: "#e53935", t: performance.now(), dur: 900 }); toast("腳下的熔岩噴了上來！"); }
        if (!bursting) g.hit = false;
      }
      if ((barT -= dt) <= 0) { barT = 0.2; renderBar(); }
    }
    function startChase() { drg.rise = 0; drg.chase = true; drg.awake = 1; drg.bt = 2; api.sfx?.("sounds/rex-roar.mp3"); api.sfx?.("sounds/dragon-wings.mp3"); flapT = 5; toast("古龍展開翅膀飛了起來——牠在追你！把龍蛋送到洞口的祭壇！"); }
    function awakeTick(dt, now) {
      const d = dist(me.x, me.y, drg.x, drg.y);
      if (drg.chase) drg.awake = 1;                 // 追蛋的時候不會回去睡
      else if (d > 900) { drg.awake -= dt * 2; } else drg.awake = Math.max(drg.awake, 6);
      if (drg.awake <= 0) { drg.awake = 0; drg.noise = 40; drg.breath = null; toast("古龍噴了一口煙，又慢慢閉上了眼睛"); return; }
      // 慢慢追（不離開寶山太遠）
      if (drg.chase && (flapT -= dt) <= 0) { flapT = 1.25; if (d < 1100) api.sfx?.("sounds/dragon-flap.mp3"); }          // 追的時候一下一下拍翅膀
      if (drg.chase) { if (d > 100 && !drg.breath) { const sp = CH.speed * dt; drg.x += ((me.x - drg.x) / d) * sp; drg.y += ((me.y - drg.y) / d) * sp; } }
      else if (d > 120 && !drg.breath) { const sp = 70 * dt, nx = drg.x + ((me.x - drg.x) / d) * sp, ny = drg.y + ((me.y - drg.y) / d) * sp; if (nx > HO.x - 200 && nx < HO.x + HO.w + 200 && ny > HO.y - 100 && ny < HO.y + HO.h + 260) { drg.x = nx; drg.y = ny; } }
      if (d < DG.r + 50 && !api.isBusy()) { api.ambushBattle("dragon"); return; }
      // 龍息
      const B = LZ.breath;
      if (!drg.breath && (drg.bt -= dt) <= 0 && d < B.range + 200) { drg.breath = { a: Math.atan2(me.y - drg.y, me.x - drg.x), t: B.warn }; }
      if (drg.breath && (drg.breath.t -= dt) <= 0) {
        const a = drg.breath.a, half = (B.half * Math.PI) / 180; drg.breath = null; drg.bt = drg.chase ? CH.breathEvery : B.every;
        let da = Math.abs(Math.atan2(me.y - drg.y, me.x - drg.x) - a); if (da > Math.PI) da = Math.PI * 2 - da;
        api.sfx?.("sounds/boss-laser.mp3"); flames = { a, t: 0.5 };
        if (d < B.range && da < half) { const n = Math.max(1, Math.round(api.maxHp() * B.dmg)); run.hp = Math.max(1, run.hp - n); save(); api.renderHud(); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${n}`, color: "#e53935", t: performance.now(), dur: 900 }); toast("被龍息燒到了！"); }
      }
      if (flames) flames.t -= dt;
    }
    let flames = null, flapT = 0;
    function click(p) {
      if (alive() && dist(p.x, p.y, drg.x, drg.y) < DG.r + 20) {
        api.dlg("古龍", { name: "古龍", face: "龍", color: "#b8282a" }, drg.awake > 0 ? "古龍盯著你，喉嚨裡的火光一閃一閃。" : "古龍睡得很熟。每呼一口氣，金幣就被吹得嘩啦嘩啦響。<br>……要叫醒牠嗎？", `<button type="button" class="primary" data-act="drFight">正面挑戰古龍</button>`, "", true);
        return true;
      }
      return false;
    }
    function act(a) { if (a === "drFight") { api.closePanel(); setTimeout(() => api.ambushBattle("dragon"), 200); return true; } return false; }

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "cave", x0, y0, 1280, 720, now);
      IS.ground(ctx, "coin", HO.x, HO.y, HO.w, HO.h, now);
      for (const S of MAP.slabs) { ctx.fillStyle = "#7a7468"; ctx.beginPath(); ctx.ellipse(S.x, S.y, S.r, S.r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a463e"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.ellipse(S.x - 8, S.y - 8, S.r * 0.4, S.r * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
      for (const Lv of MAP.lava) IS.ground(ctx, "lava", Lv.x, Lv.y, Lv.w, Lv.h, now);
      for (const Lv of MAP.lava) { ctx.fillStyle = `rgba(255,120,30,${0.1 + 0.05 * Math.sin(now / 400)})`; ctx.fillRect(Lv.x, Lv.y - 20, Lv.w, Lv.h + 40); }
      for (const B of MAP.bridges) { ctx.fillStyle = "#6a6058"; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.strokeStyle = "#3a342e"; ctx.lineWidth = 4; ctx.strokeRect(B.x, B.y, B.w, B.h); for (let y = B.y + 16; y < B.y + B.h; y += 22) { ctx.beginPath(); ctx.moveTo(B.x + 6, y); ctx.lineTo(B.x + B.w - 6, y); ctx.stroke(); } }
      for (const r of MAP.rocks) IS.rock(ctx, r.x, r.y, 1, "#6a6058");
      for (const Wl of MAP.walls) { ctx.fillStyle = "#4a423a"; ctx.fillRect(Wl.x, Wl.y, Wl.w, Wl.h); ctx.fillStyle = "#5e554b"; ctx.fillRect(Wl.x, Wl.y, Wl.w, Math.min(18, Wl.h)); ctx.strokeStyle = "#2a241e"; ctx.lineWidth = 3; ctx.strokeRect(Wl.x, Wl.y, Wl.w, Wl.h); }
      // 熔岩泉：平常是一圈暗紅的裂縫；快噴的時候發紅；噴的時候一道火柱
      const GY = LZ.geyser;
      for (const g of MAP.geysers) {
        const t = ((now / 1000 + g.ph * GY.cycle) % GY.cycle), warn = t > GY.cycle - GY.burst - GY.warn && t <= GY.cycle - GY.burst, burst = t > GY.cycle - GY.burst;
        ctx.fillStyle = "#2a1410"; ctx.beginPath(); ctx.ellipse(g.x, g.y, 30, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#a83a1a"; ctx.lineWidth = 3; ctx.stroke();
        if (warn) { ctx.fillStyle = `rgba(229,57,53,${0.15 + 0.2 * Math.sin(now / 50)})`; ctx.beginPath(); ctx.arc(g.x, g.y, GY.r, 0, Math.PI * 2); ctx.fill(); }
      }
      // 巢
      const N = MAP.nest; ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.ellipse(N.x, N.y + 10, 70, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a3018"; ctx.lineWidth = 6; ctx.stroke();
      if (!q.egg) egg(N.x, N.y - 6, now);
      // 祭壇
      const A = MAP.altar; ctx.fillStyle = "#8a8478"; ctx.fillRect(A.x - 60, A.y - 30, 120, 50); ctx.fillStyle = "#a8a296"; ctx.fillRect(A.x - 70, A.y - 40, 140, 16);
      IS.circle(ctx, A.x, A.y - 4, 50, q.egg === "done" ? "#f2d048" : "rgba(242,208,72,.4)", now);
      if (q.egg === "done") egg(A.x, A.y - 50, now); else text("祭壇（把龍蛋放在這裡）", A.x, A.y - 64, "#f2e2a0", 12, 900);
    }
    function egg(x, y, now) {
      ctx.fillStyle = "rgba(255,200,80,.25)"; ctx.beginPath(); ctx.arc(x, y, 34 + Math.sin(now / 300) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e8d8b8"; ctx.beginPath(); ctx.ellipse(x, y, 18, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c8402a"; for (const [dx, dy] of [[-6, -8], [5, 2], [-3, 10], [8, -12]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.5, 0, Math.PI * 2); ctx.fill(); }
    }
    function draw(now) {
      if (!alive()) { IS.dragon(ctx, drg.x, drg.y, 52, now, { sleep: true, color: "#7a3a2a", dark: "#4a1a1a" }); return; }
      // 龍息的預告（紅色扇形）、噴出來的火
      const B = LZ.breath, half = (B.half * Math.PI) / 180;
      if (drg.breath) { ctx.fillStyle = `rgba(229,57,53,${0.18 + 0.12 * Math.sin(now / 60)})`; ctx.beginPath(); ctx.moveTo(drg.x, drg.y); ctx.arc(drg.x, drg.y, B.range, drg.breath.a - half, drg.breath.a + half); ctx.closePath(); ctx.fill(); }
      if (flames && flames.t > 0) { const g = ctx.createRadialGradient(drg.x, drg.y, 20, drg.x, drg.y, B.range); g.addColorStop(0, "rgba(255,240,120,.9)"); g.addColorStop(0.5, "rgba(255,140,30,.7)"); g.addColorStop(1, "rgba(200,40,20,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(drg.x, drg.y); ctx.arc(drg.x, drg.y, B.range, flames.a - half, flames.a + half); ctx.closePath(); ctx.fill(); }
      const wink = drg.awake <= 0 && drg.rise <= 0 && drg.eye > 0 ? (drg.eye > PK.dur ? 0.35 : 1) : 0;
      if (drg.rise > 0) {          // 爬起來：一邊抖一邊慢慢抬高，金幣往下掉
        const k = 1 - drg.rise / (drg.riseMax || CH.rise), sh = Math.sin(now / 30) * 4;
        IS.dragon(ctx, drg.x + sh, drg.y - 20 - k * 40, 56 + k * 6, now, { sleep: false });
        for (let i = 0; i < 6; i++) { const t = ((now / 600 + i / 6) % 1); ctx.fillStyle = "#f2c84a"; ctx.beginPath(); ctx.ellipse(drg.x - 60 + i * 24, drg.y - 40 + t * 70, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill(); }
      } else IS.dragon(ctx, drg.x, drg.y - 20, 56, now, { sleep: drg.awake <= 0, wink });
      if (wink === 1) { ctx.strokeStyle = "rgba(255,224,72,.35)"; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(drg.x, drg.y, PK.near, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); text("（睜著一隻眼）", drg.x, drg.y - 150, "#ffe048", 13, 900); }
      if (drg.awake <= 0 && drg.rise <= 0 && !wink) { for (let k = 0; k < 3; k++) { const t = ((now / 1600 + k / 3) % 1); ctx.globalAlpha = 1 - t; text("Z", drg.x + 50 + t * 40, drg.y - 90 - t * 60, "#f2e2c0", 14 + k * 4, 900); } ctx.globalAlpha = 1; }
      text(drg.rise > 0 ? "古龍（正在爬起來）" : drg.chase ? "古龍（追著龍蛋！）" : drg.awake > 0 ? "古龍（醒著！）" : "沉睡的古龍", drg.x, drg.y - 130, drg.awake > 0 ? "#ff6a4a" : "#f2e2c0", 14, 900);
      // 抱著龍蛋
      if (q.egg === "carry") egg(me.x + 22, me.y - 30, now);
    }
    function drawTop(now) {
      const GY = LZ.geyser;
      for (const g of MAP.geysers) {
        const t = ((now / 1000 + g.ph * GY.cycle) % GY.cycle); if (t <= GY.cycle - GY.burst) continue;
        const k = (t - (GY.cycle - GY.burst)) / GY.burst, h = 160 * Math.sin(k * Math.PI);
        const gr = ctx.createLinearGradient(g.x, g.y, g.x, g.y - h); gr.addColorStop(0, "rgba(255,90,20,.95)"); gr.addColorStop(1, "rgba(255,230,120,0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(g.x - 26, g.y); ctx.quadraticCurveTo(g.x, g.y - h * 1.1, g.x + 26, g.y); ctx.fill();
      } for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]); }
    function drawEnemy(e, now, red) {
      const k = e.kind === "salamanders" ? "isSalamander" : "isWyrm";
      R.EnemyArt[k](ctx, { r: 24, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now);
      if (e.kind === "lairMix") R.EnemyArt.isSalamander(ctx, { r: 16, x: e.x + 30, alive: true, def: {} }, { x: e.x + 34, y: e.y + 14 }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    function mini(dot, now, M) {
      M?.rect(HO.x, HO.y, HO.w, HO.h, "rgba(216,168,42,.5)");
      for (const Lv of MAP.lava) M?.rect(Lv.x, Lv.y, Lv.w, Lv.h, "rgba(232,90,30,.8)");
      for (const Wl of MAP.walls) M?.rect(Wl.x, Wl.y, Wl.w, Wl.h, "#3a342e");
      if (alive()) dot(drg.x, drg.y, 6, drg.awake > 0 ? `rgba(255,40,40,${0.6 + 0.4 * Math.sin(now / 150)})` : "#b8282a");
      if (!q.egg) dot(MAP.nest.x, MAP.nest.y, 3.5, "#f2e2c0");
      dot(MAP.altar.x, MAP.altar.y, 4, "#f2d048");
    }
    renderBar();
    return { update, click, act, draw, drawFloor, drawTop, drawEnemy, mini, blocked, speedMul, _api: api, dbg: { q, drg } };
  };
})();
