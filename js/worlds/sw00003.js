/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sw00003.js": "20261226161620" });
// #SW00003 索德綜合學院（S 級）的玩法：五個場景（學院都市、崙山、紅蓮流、埃里托德、中央競技場）
//   門（走進去換場景）、劍鬼／英靈的場所（之後的委託才開，現在點了只看說明）、
//   參訪證（SW00003-03：三校的蓋章處各蓋一個章）、崙山的竹林（離開石台太遠會迷路，被帶回最後踩過的石台）
//   特色技巧課（04 輕功：木樁陣＋山泉的石頭／05 居合：坐禪＋拔刀／06 決鬥禮：練習＋和見習騎士決鬥），上完就學會（js/sw-tech.js）
//   出生點由推薦信決定（js/recommend.js；酒館出發時就放到那間分校）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.SW00003 = function (api) {
    const { MAP, trip, run, me, toast, text, save, dist, esc, openPanel } = api;
    const K = R.BKit(api), ctx = api.ctx();
    // 劍鬼、英靈的場所：接了對應的委託（或做完了）就不再是「未開放」（委託的 Boss 點會出現在同一個地方）
    const locksNow = () => (MAP.locks || []).filter((l) => !l.quest || !(api.trip.accepted.includes(l.quest) || api.trip.done.includes(l.quest)));
    const SC = MAP.swScene || "city";
    const sw = (trip.qdata.sw = trip.qdata.sw || {});
    sw.stamps = sw.stamps || {};
    const CITY = R.MAPS.SW00003;
    const SCHOOL_N = { lunshan: "崙山", guren: "紅蓮流", erit: "埃里托德" };

    // ===== 門 =====
    let doorCd = 0.6;
    const doorArmed = {}, doorD0 = {};          // doorD0：進場景時離門多遠（要走得比這更遠，門才會上膛；直接點門則隨時可以走）
    function goDoor(d) {
      if (d.to) api.changeScene(d.to, R.MAPS["SW00003/" + d.to].arrive, `前往……${d.n}`);
      else api.changeScene(null, CITY.exitTo[SC], "回到學院都市");
    }

    // ===== 崙山的竹林：離開石台太遠會迷路 =====
    const inZone = (x, y) => (MAP.zones || []).some((z) => x > z.x - 30 && x < z.x + z.w + 30 && y > z.y - 30 && y < z.y + z.h + 30);
    function segDist(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / L)); return Math.hypot(px - a.x - dx * t, py - a.y - dy * t); }
    function pathDist(x, y) { let m = 1e9; const P = MAP.path; for (let i = 0; i + 1 < P.length; i++) m = Math.min(m, segDist(x, y, P[i], P[i + 1])); return m; }
    const springDist = (x, y) => { let m = 1e9; const P = MAP.spring || []; for (let i = 0; i + 1 < P.length; i++) m = Math.min(m, segDist(x, y, { x: P[i][0], y: P[i][1] }, { x: P[i + 1][0], y: P[i + 1][1] })); return m; };
    let lostT = 0, lastStone = MAP.path?.[0] || null, lost = 0;
    const LOST_R = 120, LOST_T = 4;

    function update(dt) {
      lessonUpdate(dt);
      // 門：要先離開門口一段距離（上膛），再走進去才會換場景——剛從門出來、在門口附近走動不會被彈回去；點一下門＝直接走過去
      for (const d of MAP.doors || []) { const dd = dist(me.x, me.y, d.x, d.y); if (doorD0[d.id] == null) doorD0[d.id] = dd; if (dd > Math.max(120, doorD0[d.id] + 60)) doorArmed[d.id] = true; }
      if ((doorCd -= dt) <= 0 && !api.isBusy()) for (const d of MAP.doors || []) if (doorArmed[d.id] && dist(me.x, me.y, d.x, d.y) < 46) { doorCd = 9; goDoor(d); return; }
      if (SC === "lunshan" && MAP.path) {
        for (const s of MAP.path) if (dist(me.x, me.y, s.x, s.y) < 70) lastStone = s;
        const off = pathDist(me.x, me.y) > LOST_R && !inZone(me.x, me.y) && !(MAP.pool && dist(me.x, me.y, MAP.pool.x, MAP.pool.y) < MAP.pool.r + 120) && !(MAP.spring && springDist(me.x, me.y) < 260);
        lostT = off ? lostT + dt : Math.max(0, lostT - dt * 2);
        lost = Math.min(1, lostT / LOST_T);
        if (lostT >= LOST_T && lastStone) {
          lostT = 0; me.x = lastStone.x; me.y = lastStone.y + 30; me.target = null; run.pos = { x: me.x, y: me.y }; save();
          toast("竹子把路藏起來了……回過神來，你又站在剛才的石台上");
        }
      }
    }

    // ===== 蓋章、場所 =====
    function stampPanel() {
      const need = K.is("SW00003-03", "swStamp"), done = !!sw.stamps[SC];
      if (!need) return openPanel(MAP.stamp.n, `<p class="wx-p">桌上放著${SCHOOL_N[SC]}分校的印章和印泥。${done ? "你的參訪證上已經有這裡的章了。" : "要先到中央競技場的接待處辦參訪證，才能蓋章。"}</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`);
      if (done) return toast("這裡的章已經蓋過了");
      sw.stamps[SC] = true; save(); api.renderHud();
      const n = Object.keys(SCHOOL_N).filter((k) => sw.stamps[k]).length;
      if (n >= 3) K.adv("SW00003-03", "三個章都蓋齊了！回中央競技場找艾莉");
      else toast(`蓋上了${SCHOOL_N[SC]}的章（${n} / 3）`);
    }
    function lockPanel(l) {
      openPanel(l.n, `<p class="wx-p">${esc(l.note)}</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`);
    }
    function click(p) {
      if (lessonClick(p)) return true;
      if (MAP.stamp && K.hit(p, MAP.stamp, 50)) { K.reach(MAP.stamp, 80, stampPanel); return true; }
      for (const l of locksNow()) if (K.hit(p, l, l.r || 60)) { K.reach(l.at || l, 110, () => lockPanel(l)); return true; }
      for (const d of MAP.doors || []) if (K.hit(p, d, 50)) { doorArmed[d.id] = true; api.goTo({ x: d.x, y: d.y }); return true; }
      return false;
    }
    function stageText(id, st) {
      if (st?.type === "swStamp") { const n = Object.keys(SCHOOL_N).filter((k) => sw.stamps[k]).length; return `${st.text}（${n} / 3：${Object.entries(SCHOOL_N).map(([k, v]) => (sw.stamps[k] ? "✓" : "・") + v).join("　")}）`; }
      return null;
    }

    // ===== 特色技巧課（SW00003-04 輕功／05 居合／06 決鬥禮）：上完課就學會（js/sw-tech.js），在學院的戰鬥裡移動有特殊效果 =====
    const T = R.SwTech, tech = (sw.tech = sw.tech || {});
    const TECH_OF = { "SW00003-04": "qinggong", "SW00003-05": "iai", "SW00003-06": "duel" };
    function learnCheck() {
      for (const [id, k] of Object.entries(TECH_OF)) if ((trip.done || []).includes(id) && !tech[k]) {
        tech[k] = true; save();
        toast(`學會了${T?.LIST[k].school || ""}的「${T?.LIST[k].name || k}」：${T?.LIST[k].desc || ""}`);
      }
    }
    learnCheck();
    const now = () => performance.now();
    const say = (x, y, t, col = "#3a2a1a") => floats.push({ x, y, t, col, t0: now() });
    const floats = [];

    // --- 輕功①：木樁陣（照順序踩、不准離開木樁陣、8 秒內） ---
    const STAKE_T = 8, STAKE_R = 24;
    const stakeZone = () => (MAP.zones || []).find((z) => z.name === "木樁陣");
    const ST = { next: 0, t: 0 };
    function stakesUpdate(dt) {
      const S = MAP.stakes, z = stakeZone();
      if (ST.next > 0) {
        ST.t += dt;
        const out = z && !(me.x > z.x - 20 && me.x < z.x + z.w + 20 && me.y > z.y - 20 && me.y < z.y + z.h + 20);
        if (out || ST.t > STAKE_T) { ST.next = 0; ST.t = 0; say(me.x, me.y - 40, out ? "掉下來了！" : "太慢了！", "#c8142a"); toast(out ? "走出了木樁陣——從第一根重來" : "超過 8 秒了——從第一根重來"); return; }
      }
      const [x, y] = S[ST.next];
      if (dist(me.x, me.y, x, y) < STAKE_R) {
        ST.next++;
        if (ST.next === 1) { ST.t = 0; say(x, y - 30, "開始！"); }
        else say(x, y - 30, `${ST.next}`);
        if (ST.next >= S.length) { ST.next = 0; K.adv("SW00003-04", "八根木樁都踩過了！接著到木樁陣西邊的山泉"); }
      }
    }

    // --- 輕功②：山泉的石頭（沉下去的石頭＝水；在水裡超過 0.3 秒就被沖回下游） ---
    const SP = { on: false, best: 0, wet: 0 };
    const stoneUp = (i, t = now()) => i === 0 || Math.sin(t / 800 + i * 2.4) > -0.6;     // 相鄰的石頭不會同時沉下去（相位差 2.4 > 沉下去的區間 1.85）
    function springUpdate(dt) {
      const S = MAP.springStones;
      const onIdx = S.findIndex((s, i) => dist(me.x, me.y, s.x, s.y) < 30 && stoneUp(i));
      if (!SP.on) { if (onIdx === 0) { SP.on = true; SP.best = 0; say(S[0].x, S[0].y - 40, "逆流而上！"); } return; }
      const inWater = springDist(me.x, me.y) < 40;
      if (onIdx >= 0) { SP.wet = 0; if (onIdx > SP.best) SP.best = onIdx; }
      else if (inWater) SP.wet += dt;
      else { SP.wet = 0; if (dist(me.x, me.y, S[0].x, S[0].y) > 260) SP.on = false; }       // 上岸走遠了＝不玩了
      if (SP.wet > 0.3) {
        SP.on = false; SP.wet = 0;
        me.x = S[0].x + 70; me.y = S[0].y + 40; me.target = null;
        say(me.x, me.y - 40, "噗通——", "#2a6aa8"); toast("被泉水沖回了下游……從最下面那顆石頭重來");
        return;
      }
      if (onIdx === S.length - 1) { SP.on = false; me.target = null; K.adv("SW00003-04", "踩著石頭走到了上游！回木樁陣找雲崖"); }
    }

    // --- 居合①：坐禪（20 秒不准動） ---
    const ZAZEN_T = 20;
    const NOISE = ["（劍道社的學生在走廊上跑過去）", "（有人在你耳邊打了個噴嚏）", "（一隻蟬停在你的肩膀上）", "（門生小聲地說：「他睡著了嗎？」）", "（木刀掉在地上，喀啦一聲）", "（櫻花瓣落在你的鼻尖上）", "（遠處傳來竹刀互擊的聲音）"];
    const ZZ = { on: false, t: 0, x: 0, y: 0, noise: 0 };
    function sit() { ZZ.on = true; ZZ.t = 0; ZZ.noise = 2.5; ZZ.x = me.x; ZZ.y = me.y; me.target = null; toast("坐下了。一炷香的時間，不准動"); }
    function zazenFail(why) { ZZ.on = false; say(me.x, me.y - 40, "動了。", "#c8142a"); toast(`${why}——千鶴遠遠地搖了搖頭。重新坐好再來一次`); }
    function zazenUpdate(dt) {
      if (!ZZ.on) return;
      if (me.target || dist(me.x, me.y, ZZ.x, ZZ.y) > 3) return zazenFail("你站起來了");
      ZZ.t += dt;
      if ((ZZ.noise -= dt) <= 0) { ZZ.noise = 2.6 + Math.random() * 1.2; say(ZZ.x + (Math.random() - 0.5) * 160, ZZ.y - 60 - Math.random() * 50, NOISE[Math.floor(Math.random() * NOISE.length)], "#6a4a3a"); }
      if (ZZ.t >= ZAZEN_T) { ZZ.on = false; K.adv("SW00003-05", "一炷香燒完了。千鶴走過來，在你面前放下一把刀——點蒲團開始拔刀"); }
    }

    // --- 居合②：拔刀（花瓣落到刀前的時候點一下；五片中三片） ---
    const DR = { on: false, i: 0, hit: 0, p: null, x: 0, y: 0, cool: 0 };
    const BLADE_DY = -10, BAND = 16;
    function drawStart() { DR.on = true; DR.i = 0; DR.hit = 0; DR.x = me.x; DR.y = me.y; DR.cool = 0.8; DR.p = null; me.target = null; toast("看著花瓣。落到刀前的那一瞬間——點一下"); }
    function newPetal() { DR.p = { y: DR.y - 230, v: 150 + Math.random() * 90, sway: Math.random() * 6, cut: false }; }
    function drawUpdate(dt) {
      if (!DR.on) return;
      if (me.target) { DR.on = false; toast("你站起來了。拔刀要坐著——點蒲團再來一次"); return; }
      if (!DR.p) { if ((DR.cool -= dt) <= 0) newPetal(); return; }
      DR.p.y += DR.p.v * dt;
      if (DR.p.y > DR.y + BLADE_DY + BAND + 4) { say(DR.x, DR.y - 70, "……落地了", "#8a6a5a"); nextPetal(); }
    }
    function nextPetal() {
      DR.i++; DR.p = null; DR.cool = 0.6 + Math.random() * 0.9;
      if (DR.i < 5) return;
      DR.on = false;
      if (DR.hit >= 3) K.adv("SW00003-05", `斬中了 ${DR.hit} 片！回大道場找千鶴`);
      else toast(`只斬中了 ${DR.hit} 片……點蒲團再來一次`);
    }
    function slash() {
      if (!DR.p) { say(DR.x, DR.y - 70, "（刀出得太早了）", "#8a6a5a"); return; }
      const ok = Math.abs(DR.p.y - (DR.y + BLADE_DY)) <= BAND;
      DR.fx = now();
      if (ok) { DR.hit++; say(DR.x, DR.y - 70, `斬！（${DR.hit}）`, "#c8142a"); }
      else say(DR.x, DR.y - 70, DR.p.y < DR.y + BLADE_DY ? "太早了" : "太晚了", "#8a6a5a");
      nextPetal();
    }
    function cushionClick() {
      if (K.is("SW00003-05", "swZazen")) { if (!ZZ.on) sit(); return; }
      if (K.is("SW00003-05", "swDraw")) { if (!DR.on) drawStart(); return; }
      openPanel(MAP.cushion.n, `<p class="wx-p">坐禪堂正中間的蒲團，坐起來有一點硬。${tech.iai ? "你在這裡學會了居合。" : "要先找千鶴上課，才知道該怎麼坐。"}</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`);
    }

    // --- 決鬥禮：在艾德蒙面前照順序練一次 ---
    const RITE = [["hat", "脫帽"], ["name", "報上名號"], ["glove", "丟下手套"]];
    const RITE_NG = ["……先丟手套？你這是在挑釁我。重來。", "名號還沒報，帽子還戴著？重來。", "（艾德蒙咳了一聲。）順序。重來。"];
    let riteDone = [];
    function ritePanel(msg) {
      const left = RITE.filter(([k]) => !riteDone.includes(k));
      const order = [...left].sort(() => Math.random() - 0.5);
      openPanel("決鬥禮的練習", `${msg ? `<p class="wx-p">${esc(msg)}</p>` : `<p class="wx-p">艾德蒙站到你對面，向你點了點頭。「開始。」</p>`}
        <p class="tv-note">已經做了：${riteDone.length ? riteDone.map((k) => RITE.find((r) => r[0] === k)[1]).join(" → ") : "（還沒有）"}</p>
        <div class="tv-row">${order.map(([k, n]) => `<button type="button" class="primary" data-act="swRite" data-k="${k}">${n}</button>`).join("")}</div>`);
    }
    function riteStep(k) {
      if (RITE[riteDone.length][0] !== k) { riteDone = []; return ritePanel(RITE_NG[Math.floor(Math.random() * RITE_NG.length)]); }
      riteDone.push(k);
      if (riteDone.length < RITE.length) return ritePanel(["「很好。帽子底下沒有藏東西。」", "「名號收到了。」"][riteDone.length - 1]);
      riteDone = []; api.closePanel();
      K.adv("SW00003-06", "「……合格。」見習騎士已經在訓練場上等你了");
    }
    function npcExtra(n) {
      if (n.id === "edmund" && K.is("SW00003-06", "swRite")) return `<button type="button" class="ghost dlg-ask" data-act="swRiteGo"><b>委託</b>：練習決鬥禮</button>`;
      return "";
    }
    function act(a, b) {
      if (a === "swRiteGo") { riteDone = []; ritePanel(); return true; }
      if (a === "swRite") { riteStep(b.dataset.k); return true; }
      return false;
    }

    function lessonUpdate(dt) {
      if (SC === "lunshan" && K.is("SW00003-04", "swStakes")) stakesUpdate(dt);
      if (SC === "lunshan" && K.is("SW00003-04", "swSpring")) springUpdate(dt);
      if (SC === "guren") { zazenUpdate(dt); drawUpdate(dt); }
      learnCheck();
    }
    const speedMul = () => (tech.qinggong ? T?.V.qinggong.walk || 1 : 1);
    // 坐著的時候：點哪裡都算「動了」（拔刀的時候，點一下＝出刀）
    function lessonClick(p) {
      if (ZZ.on) { zazenFail("你伸手去碰了別的東西"); return true; }
      if (DR.on) { slash(); return true; }
      if (MAP.cushion && K.hit(p, MAP.cushion, 46)) { K.reach(MAP.cushion, 40, cushionClick); return true; }
      return false;
    }
    function lessonDraw(t) {
      if (SC === "lunshan" && K.is("SW00003-04", "swStakes")) MAP.stakes.forEach(([x, y], i) => text(`${i + 1}`, x, y + 5, i < ST.next ? "#3a8a5a" : i === ST.next ? "#c8142a" : "#fff", 14, 900));
      if (SC === "lunshan" && ST.next > 0) K.bar(me.x, me.y - 52, 60, 1 - ST.t / STAKE_T, "#e8a83a");
      if (SC === "lunshan" && MAP.springStones) MAP.springStones.forEach((s, i) => {
        const up = stoneUp(i, t);
        ctx.fillStyle = up ? "#a8a8a0" : "rgba(90,130,160,.55)"; ctx.beginPath(); ctx.ellipse(s.x, s.y, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
        if (up) { ctx.strokeStyle = "#6a6a62"; ctx.lineWidth = 2; ctx.stroke(); }
        if (up && i > 0 && Math.sin(t / 800 + i * 2.4) < -0.25) { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, 30 + (t / 40) % 8, 21 + (t / 40) % 6, 0, 0, Math.PI * 2); ctx.stroke(); }   // 快沉下去了：周圍起水花
        if (SP.on && i <= SP.best) { ctx.fillStyle = "#3a8a5a"; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill(); }
      });
      if (MAP.cushion) { const c = MAP.cushion; ctx.fillStyle = "#6a2a3a"; ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, 26, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#3a1a20"; ctx.lineWidth = 2; ctx.stroke(); text(c.n, c.x, c.y - 26, "#5a2a2a", 12, 900); }
      if (ZZ.on) { K.bar(ZZ.x, ZZ.y - 52, 70, ZZ.t / ZAZEN_T, "#c8a04a"); text("（坐禪中：不要動、不要點任何地方）", ZZ.x, ZZ.y + 50, "#5a3a2a", 12, 900); }
      if (DR.on) {
        ctx.strokeStyle = "rgba(200,20,40,.5)"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(DR.x - 60, DR.y + BLADE_DY); ctx.lineTo(DR.x + 60, DR.y + BLADE_DY); ctx.stroke(); ctx.setLineDash([]);
        if (DR.p) { const p = DR.p, x = DR.x + Math.sin(p.y / 30 + p.sway) * 14; ctx.fillStyle = "rgba(240,150,180,.95)"; ctx.beginPath(); ctx.ellipse(x, p.y, 9, 5, p.y / 40, 0, Math.PI * 2); ctx.fill(); }
        if (DR.fx && t - DR.fx < 250) { ctx.strokeStyle = `rgba(255,255,255,${1 - (t - DR.fx) / 250})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(DR.x - 70, DR.y + BLADE_DY + 8); ctx.lineTo(DR.x + 70, DR.y + BLADE_DY - 8); ctx.stroke(); }
        text(`拔刀：${DR.hit} / 3（第 ${Math.min(5, DR.i + 1)} 片）`, DR.x, DR.y + 50, "#5a2a2a", 12, 900);
      }
      for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], k = (t - f.t0) / 1600; if (k >= 1) { floats.splice(i, 1); continue; } ctx.globalAlpha = 1 - k; text(f.t, f.x, f.y - k * 30, f.col, 13, 900); ctx.globalAlpha = 1; }
    }

    // ===== 畫面 =====
    const vis = (x, y, x0, y0, m = 120) => x > x0 - m && x < x0 + 1280 + m && y > y0 - m && y < y0 + 720 + m;
    const BG = { city: "#d8d0bc", lunshan: "#6a8a5a", guren: "#f0dce2", erit: "#8a8a9a", arena: "#c8b894" };
    function drawFloor(now, x0, y0) {
      if (R.SwArt) return R.SwArt.floor(SC, ctx, MAP, now, x0, y0, text);     // 場景細節（js/worlds/sw00003-art.js）
      ctx.fillStyle = BG[SC]; ctx.fillRect(x0, y0, 1280, 720);
      if (SC === "lunshan") {
        // 竹林（只畫看得到的）
        for (let i = 0; i < 900; i++) { const x = (i * 739) % MAP.w, y = (i * 433) % MAP.h; if (!vis(x, y, x0, y0)) continue; ctx.fillStyle = i % 3 ? "#4a7a3a" : "#3a6a2e"; ctx.fillRect(x, y - 30, 7, 60); ctx.fillStyle = "#2e5a26"; ctx.fillRect(x, y - 10, 7, 3); ctx.fillRect(x, y + 12, 7, 3); }
        // 山泉
        ctx.strokeStyle = "#7ac0f0"; ctx.lineWidth = 46; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); MAP.spring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.setLineDash([16, 22]); ctx.lineDashOffset = -now / 30; ctx.stroke(); ctx.setLineDash([]);
        // 劍池
        const P = MAP.pool; ctx.fillStyle = "#8ac0e0"; ctx.beginPath(); ctx.arc(P.x, P.y, P.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a7a9a"; ctx.lineWidth = 4; ctx.stroke(); text("劍池", P.x, P.y, "#2a4a6a", 16, 900);
      }
      if (SC === "guren") {
        ctx.strokeStyle = "#a87850"; ctx.lineWidth = 60; ctx.lineJoin = "round"; ctx.beginPath(); MAP.corridor.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        for (let i = 0; i < 160; i++) { const x = (i * 557) % MAP.w, y = (i * 389 + now / 40) % MAP.h; if (vis(x, y, x0, y0)) { ctx.fillStyle = "rgba(240,160,190,.6)"; ctx.beginPath(); ctx.ellipse(x, y, 5, 3, i, 0, Math.PI * 2); ctx.fill(); } }
      }
      if (SC === "erit") { ctx.fillStyle = "#6a6a7a"; ctx.fillRect(240, 200, 2320, 2280); ctx.fillStyle = "#b8b8c4"; ctx.fillRect(280, 240, 2240, 2200); ctx.strokeStyle = "#5a5a6a"; ctx.lineWidth = 2; for (let y = 240; y < 2440; y += 60) for (let x = 280 + ((y / 60) % 2) * 30; x < 2520; x += 60) if (vis(x, y, x0, y0)) ctx.strokeRect(x, y, 60, 60); }
      if (SC === "arena") {
        const B = MAP.bowl, F = MAP.field;
        ctx.fillStyle = "#e6d3b3"; ctx.beginPath(); ctx.ellipse(B.x, B.y, B.rx, B.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(120,90,50,.35)"; ctx.lineWidth = 3; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.ellipse(B.x, B.y, F.rx + (B.rx - F.rx) * (k / 7), F.ry + (B.ry - F.ry) * (k / 7), 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = "#d8c098"; ctx.beginPath(); ctx.ellipse(F.x, F.y, F.rx, F.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 5; ctx.stroke();
        text("比賽場地", F.x, F.y - F.ry + 30, "#6a4a2a", 16, 900);
      }
      if (SC === "city") {
        for (const r of MAP.walk) { ctx.fillStyle = "#e8dcc4"; ctx.fillRect(r.x, r.y, r.w, r.h); }
        const A = MAP.arenaAt; ctx.fillStyle = "#c8a878"; ctx.beginPath(); ctx.ellipse(A.x, A.y, A.rx, A.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 6; ctx.stroke();
        for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; ctx.fillStyle = "#8a6a4a"; ctx.fillRect(A.x + Math.cos(a) * (A.rx - 20) - 8, A.y + Math.sin(a) * (A.ry - 20) - 14, 16, 28); }
        text("中央競技場", A.x, A.y, "#3a2a1a", 22, 900);
        // 櫻花林（北）、竹林（西）
        for (let i = 0; i < 70; i++) { const x = 1150 + (i * 137) % 900, y = 300 + (i * 71) % 280; if (vis(x, y, x0, y0)) { ctx.fillStyle = "rgba(240,160,190,.55)"; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); } }
        for (let i = 0; i < 60; i++) { const x = 100 + (i * 53) % 260, y = 1100 + (i * 97) % 650; if (vis(x, y, x0, y0)) { ctx.fillStyle = "#4a7a3a"; ctx.fillRect(x, y - 24, 6, 48); } }
      }
      for (const z of MAP.zones || []) { ctx.fillStyle = z.c; ctx.fillRect(z.x, z.y, z.w, z.h); ctx.strokeStyle = SC === "guren" ? "#7a4a2a" : "rgba(60,40,30,.5)"; ctx.lineWidth = SC === "erit" ? 6 : 3; ctx.strokeRect(z.x, z.y, z.w, z.h); text(z.name, z.x + z.w / 2, z.y + 22, "#3a2a1a", 15, 900); }
      if (SC === "lunshan") {
        // 木樁陣
        for (const [x, y] of MAP.stakes) { ctx.fillStyle = "#7a5a3a"; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a3a2a"; ctx.lineWidth = 2; ctx.stroke(); }
        // 石台路
        for (const s of MAP.path) { ctx.fillStyle = "#b8b8b0"; ctx.beginPath(); ctx.ellipse(s.x, s.y, 46, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#7a7a72"; ctx.lineWidth = 3; ctx.stroke(); }
      }
      if (SC === "erit") { const L = MAP.lake; ctx.fillStyle = "#8ab8e0"; ctx.beginPath(); ctx.arc(L.x, L.y, L.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a6a8a"; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "#a8a8a0"; ctx.beginPath(); ctx.arc(L.x, L.y, 34, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#d8d8e8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L.x, L.y - 4); ctx.lineTo(L.x, L.y - 60); ctx.stroke(); }
      if (SC === "guren") for (const t of MAP.roundSolids) { ctx.fillStyle = "#6a4a3a"; ctx.fillRect(t.x - 6, t.y - 6, 12, 30); ctx.fillStyle = "rgba(240,160,190,.85)"; ctx.beginPath(); ctx.arc(t.x, t.y - 20, t.r, 0, Math.PI * 2); ctx.fill(); }
    }
    function draw(now) {
      lessonDraw(now);
      for (const d of MAP.doors || []) { ctx.strokeStyle = "#2e7a46"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(d.x, d.y, 34 + Math.sin(now / 250) * 3, 0, Math.PI * 2); ctx.stroke(); text(d.n, d.x, d.y - 50, "#1e5a32", 13, 900); }
      for (const l of locksNow()) { ctx.fillStyle = "rgba(200,20,40,.85)"; ctx.beginPath(); ctx.arc(l.x, l.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); text(`${l.n}（未開放）`, l.x, l.y - 24, "#8a1424", 12, 900); }
      if (MAP.stamp) { const s = MAP.stamp; ctx.fillStyle = "#7a5a3a"; ctx.fillRect(s.x - 30, s.y - 14, 60, 28); ctx.fillStyle = sw.stamps[SC] ? "#c8142a" : "#e8d0a0"; ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, Math.PI * 2); ctx.fill(); text(s.n, s.x, s.y - 28, "#3a2a1a", 12, 900); }
    }
    function drawTop(now) {
      R.SwArt?.top(SC, ctx, MAP, now || performance.now(), me.x - 640, me.y - 360, text);
      if (SC !== "lunshan" || lost <= 0) return;
      // 迷路：竹林的霧把四周蓋起來
      const g = ctx.createRadialGradient(me.x, me.y, 60, me.x, me.y, 520);
      g.addColorStop(0, "rgba(220,235,215,0)"); g.addColorStop(1, `rgba(200,220,195,${0.9 * lost})`);
      ctx.fillStyle = g; ctx.fillRect(me.x - 700, me.y - 420, 1400, 840);
      if (lost > 0.3) text("……路在哪裡？", me.x, me.y - 70, "#2a4a2a", 14, 900);
    }
    function mini(dot) {
      for (const d of MAP.doors || []) dot(d.x, d.y, 4, "#2e7a46");
      for (const l of locksNow()) dot(l.x, l.y, 3, "#c8142a");
      if (MAP.stamp) dot(MAP.stamp.x, MAP.stamp.y, 4, sw.stamps[SC] ? "#c8142a" : "#e8c84a");
      if (MAP.path) for (const s of MAP.path) dot(s.x, s.y, 2, "#9a9a92");
    }
    return { update, click, act, npcExtra, stageText, drawFloor, draw, drawTop, mini, speedMul, _lesson: () => ({ ST, SP, ZZ, DR, tech }) };
  };
})();
