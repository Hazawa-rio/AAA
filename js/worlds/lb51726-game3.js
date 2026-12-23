/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-game3.js": "20261224024536" });
// #LB51726 洛比遊戲秀：第三關的後台（back3）＋第三個遊戲「躲貓貓」（storage）（使用者 11/29）
//   back3：往東的走廊，沿路可以調查（營養部的養分紀錄、化妝間的冠軍的東西、監控室的收容協議）；蓋德從圓蓋子出來巡邏。
//     盡頭是正在休息的小叮：趁牠休息的時候**摘掉牠的眼睛**（可以不摘）→ 小叮痛苦地掙扎、不斷搖鈴呼喚蓋德——
//     之後蓋德會變快、但是失去方向（聽到的位置會偏掉）；小叮也看不見了，而且痛得幾乎走不動。
//   storage（第三個遊戲）：在道具倉庫躲 3 分鐘，不要被蓋德和小叮抓到。
//     道具服的衣架可以躲進去（小叮看不到你；但沒被摘掉眼睛的小叮會一個一個翻衣架）；道具鈴鐺撿起來可以扔出去（響 3 秒）引開蓋德。
//     3 分鐘一到：洛比從北邊的大門進來，先吃掉抓捕失敗的小叮，再追你——東南角的出口打開，逃到下一間休息室。
//   被蓋德、洛比碰到＝jumpscare＋這輪冒險結束。數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  R.WorldHooks.LB51726 = function (api) {
    if (api.MAP.lbBack3) return back3(api);
    if (api.MAP.lbStorage) return storage(api);
    return base(api);
  };
  function setup(api) {
    const K = R.LbKit(api), BK = R.BKit(api);
    return { K, BK, Q: K.Q, ctx: api.ctx(), E: R.LbStealth(api, K, BK) };
  }
  const CLUES = {
    feed: { title: "養分紀錄", body: [
      "第 39 集：養分 3 份（淘汰者）。觀眾席補充 40 名。收容對象情緒穩定。",
      "第 40 集：養分 2 份。觀眾席補充 40 名。收容對象詢問收視率。已回答：全國第一。",
      "第 41 集：養分 2 份＋冠軍 1 份（特別節目）。收容對象說：「我好像快要可以飛了。」",
      "備註：觀眾席的觀眾＝飼料。錄影期間持續播放掌聲，讓收容對象以為大家是為牠鼓掌。觀眾不可離席。",
      "（最後一行的字跡很亂：「牠開始問觀眾為什麼都不笑了。」）" ] },
    dress: { title: "冠軍的東西", body: [
      "一個紙箱，裡面是八張大支票、八張號碼牌，和八套被摺得很整齊的衣服。",
      "每一張大支票上都夾著一張收據。收款人：冠軍家屬。名目：獎金。",
      "收據的背面蓋著另一個章：「封口費。附保密切結書。」",
      "最上面那件外套的口袋裡有一張照片：一位阿姨和一個年輕人，笑得很開心。" ] },
    ctrl: { title: "收容協議（機密）", body: [
      "收容對象：洛比（毛毛蟲型）。特性：渴望被看見、渴望長大。攝取足夠的「養分」後將會羽化；羽化後的型態無法收容。",
      "收容方式：本設施偽裝成電視台攝影棚，讓收容對象相信自己是全國最受歡迎的節目主持人、相信自己總有一天會羽化成美麗的蝴蝶——以假的夢想灌溉牠，讓牠留在這裡。",
      "節目從未播出。觀眾席上的觀眾是真人，作為飼料使用（每集補充）。參賽者的獎金一律以封口費支付給家屬。",
      "輔助收容單位：蓋德（看守，無視覺）、小叮（警報，視覺良好，無攻擊能力）。",
      "警告：若收容對象察覺夢想是假的——",
      "（後面的字被一大片乾掉的、黑紅色的東西蓋住了。）" ] },
  };

  // ================= 第三關的後台 =================
  function back3(api) {
    const { MAP, me, text, toast, save, dist, openPanel, esc } = api;
    const { K, BK, Q, ctx, E } = setup(api);
    Q.phase = "back3"; Q.clues3 = Q.clues3 || []; save();
    const G = E.gaard({ key: "g3", x: MAP.hatches[1].x, y: MAP.hatches[1].y, patrol: MAP.gPatrol, hidden: true, mul: Q.dingBlind ? 1.35 : 1, lost: !!Q.dingBlind });
    let emergeT = Q.g3?.out ? 0 : 14;
    const DA = MAP.dingAt;
    const D = { x: DA.x, y: DA.y, trail: Array.from({ length: 60 }, (_, i) => ({ x: DA.x + i * 1.6, y: DA.y + Math.sin(i / 8) * 20 })), ring: 0, react: 0, blind: !!Q.dingBlind, fx: -1, fy: 0, writhe: Q.dingBlind ? 1 : 0 };
    let painT = 0;
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      E.tickAct(dt); E.steps(dt);
      if (!G.out && (emergeT -= dt) <= 0) { const h = MAP.hatches[0]; if (dist(h.x, h.y, me.x, me.y) > 420) { G.emerge(h.x, h.y); api.sfx("sounds/slime-move.mp3"); toast("走廊地上的圓蓋子被頂開了。"); } else emergeT = 4; }
      // 小叮被摘掉眼睛之後：痛得一直掙扎、一直搖鈴
      if (Q.dingBlind) { if ((painT -= dt) <= 0) { painT = 1.4 + Math.random(); D.ring = performance.now() + 900; E.noise(D.x, D.y, 2600); api.sfx("sounds/passion-bell.mp3"); if (!G.out) G.emerge(MAP.hatches[1].x, MAP.hatches[1].y); } }
      G.update(dt);
    }
    function room(r, floor, wall) { ctx.fillStyle = wall; ctx.fillRect(r.x - 14, r.y - 50, r.w + 28, 50); ctx.fillStyle = floor; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 14; ctx.strokeRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14); text(r.name, r.x + 70, r.y - 24, "#c8c0b0", 13, 900); }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0a090c"; ctx.fillRect(x0, y0, 1280, 720);
      ctx.fillStyle = "#2c2a30"; ctx.fillRect(120, 440, 2260, 140);
      for (let x = 120; x < 2380; x += 100) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, 440, 2, 140); }
      for (const ex of [400, 1100, 1800]) { const on = Math.floor(now / 700 + ex) % 2; ctx.fillStyle = on ? "#c8142a" : "#4a0a10"; ctx.fillRect(ex - 14, 432, 28, 8); }
      const RM = MAP.rooms;
      room(RM.feed, "#2e3430", "#1e2420");
      for (let i = 0; i < 6; i++) { const bx = 540 + (i % 3) * 100, by = 200 + Math.floor(i / 3) * 120; ctx.fillStyle = "#3a5a3a"; ctx.beginPath(); ctx.ellipse(bx, by, 34, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#2a3a2a"; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "#e8e0b0"; ctx.fillRect(bx - 22, by - 7, 44, 14); text("養分", bx, by + 4, "#3a3a2a", 10, 900); }
      ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(900, 420); ctx.lineTo(900, 140); ctx.stroke(); text("→ 觀眾席", 900, 132, "#8a8a92", 11, 900);
      room(RM.dress, "#3a3236", "#2a2226");
      for (let i = 0; i < 3; i++) { const mx = 980 + i * 120; ctx.fillStyle = "#c8d0d8"; ctx.fillRect(mx, 600, 90, 60); for (let b = 0; b < 4; b++) { ctx.fillStyle = Math.sin(now / 200 + b + i) > -0.8 ? "#ffe8a8" : "#5a4a2a"; ctx.beginPath(); ctx.arc(mx + 12 + b * 22, 594, 4, 0, Math.PI * 2); ctx.fill(); } }
      ctx.fillStyle = "#8a6a4a"; ctx.fillRect(930, 810, 90, 60);
      room(RM.ctrl, "#24262e", "#16181e");
      for (let i = 0; i < 8; i++) { const sx = 1450 + (i % 4) * 100, sy = 150 + Math.floor(i / 4) * 80; ctx.fillStyle = "#0a0a10"; ctx.fillRect(sx, sy, 88, 62); ctx.fillStyle = `rgba(120,160,200,${0.25 + 0.15 * Math.sin(now / 300 + i)})`; ctx.fillRect(sx + 4, sy + 4, 80, 54); ctx.fillStyle = "rgba(40,30,50,.8)"; for (let k = 0; k < 6; k++) { ctx.fillRect(sx + 10 + k * 12, sy + 26, 8, 8); ctx.fillRect(sx + 10 + k * 12, sy + 40, 8, 8); } }
      text("觀眾席・即時影像", 1650, 330, "#8a8a92", 11, 900);
      room(RM.nest, "#3a2a30", "#2a1a20");
      // 小叮的窩：一堆洛比的道具服
      for (let i = 0; i < 7; i++) { const px = 2040 + rng(i) * 300, py = 620 + rng(i + 9) * 240; ctx.fillStyle = ["#f8e060", "#3a78e0", "#f8e060"][i % 3]; ctx.beginPath(); ctx.ellipse(px, py, 40, 26, rng(i + 3) * 3, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.stroke(); }
      // 線索
      for (const c of MAP.clues) if (!Q.clues3.includes(c.id)) { const k = 0.5 + 0.5 * Math.sin(now / 300 + c.x); ctx.fillStyle = `rgba(255,230,140,${0.15 + 0.2 * k})`; ctx.beginPath(); ctx.arc(c.x, c.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ead0"; ctx.fillRect(c.x - 12, c.y - 15, 24, 30); }
      for (const h of MAP.hatches) { ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(h.x, h.y, 30, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 4; ctx.stroke(); }
      const SD = MAP.storeDoor; ctx.fillStyle = "#3a1a24"; ctx.fillRect(SD.x - 10, SD.y - 60, 24, 120); text("道具倉庫", SD.x - 30, SD.y - 70, "#ffd84a", 12, 900);
    }
    function drawTop(now) {
      // 休息中的小叮（睡著）／被摘掉眼睛的小叮（掙扎）
      if (Q.dingBlind) { D.x = DA.x + Math.sin(now / 90) * 6; D.trail.forEach((t, i) => { t.x = DA.x + i * 1.6 + Math.sin(now / 80 + i / 5) * 10; t.y = DA.y + Math.sin(i / 8 + now / 120) * 26; }); }
      E.drawDing(Object.assign(D, { blind: !!Q.dingBlind }), now);
      if (!Q.dingBlind) { const k = (now / 1500) % 1; text("z", DA.x + 30 + k * 20, DA.y - 60 - k * 30, `rgba(200,200,220,${1 - k})`, 16 + k * 8, 900); }
      else text("叮——叮叮——！", DA.x, DA.y - 80, "#ff8a8a", 14, 900);
      G.draw(now);
      E.drawOver(now, G.out ? dist(G.x, G.y, me.x, me.y) : 9999);
    }
    function showClue(c) { const d = CLUES[c]; K.talk(d.body.map((l) => ["doc", l]), null, d.title); }
    function click(p) {
      if (E.act) return true;
      for (const c of MAP.clues) if (!Q.clues3.includes(c.id) && BK.hit(p, c, 40)) { BK.reach(c, 46, () => E.doAct("調查", 1.0, 90, () => { Q.clues3.push(c.id); save(); showClue(c.id); })); return true; }
      if (!Q.dingBlind && BK.hit(p, DA, 60)) {
        BK.reach({ x: DA.x - 70, y: DA.y }, 40, () => {
          if (!Q.dingWarned) { Q.dingWarned = true; save(); toast("小叮睡得很熟，鈴鐺頭隨著呼吸輕輕晃。一綠一藍的眼睛半閉著。……再點一次：摘掉牠的眼睛。"); return; }
          E.doAct("摘掉小叮的眼睛", 2.4, 60, () => { Q.dingBlind = true; save(); api.sfx("sounds/youyan-flesh.mp3"); toast("小叮的鈴鐺頭劇烈地甩動——叮叮叮叮叮！牠看不見了，痛得在地上打滾，不停地搖鈴。"); G.mul = 1.35; G.lost = true; painT = 0; });
        });
        return true;
      }
      const SD = MAP.storeDoor;
      if (BK.hit(p, SD, 60)) { BK.reach({ x: SD.x - 50, y: SD.y }, 40, () => E.doAct("開門", 0.6, 60, () => { save(); api.changeScene("storage", R.MAPS["LB51726/storage"].arrive, "第三個遊戲：躲貓貓！"); })); return true; }
      return false;
    }
    const speedMul = () => E.speed();
    function stageText(id, st) { if (id === K.QID && st?.type === "lbHide") return `第三關的後台：調查（${Q.clues3.length} / 3）——盡頭是休息中的小叮${Q.dingBlind ? "（眼睛已經摘掉了）" : ""}`; return null; }
    function mini(dot) { dot(MAP.storeDoor.x, MAP.storeDoor.y, 6, "#ffd84a"); for (const c of MAP.clues) if (!Q.clues3.includes(c.id)) dot(c.x, c.y, 4, "#f4ead0"); if (G.out && dist(G.x, G.y, me.x, me.y) < 500) dot(G.x, G.y, 5, "#1a9ae0"); }
    return { update, drawFloor, drawTop, click, speedMul, stageText, mini, act: K.act, _lb: { G, Q, E } };
  }

  // ================= 第三個遊戲：躲貓貓 =================
  function storage(api) {
    const { MAP, me, text, toast, save, dist } = api;
    const { K, BK, Q, ctx, E } = setup(api);
    const now0 = () => performance.now();
    const blind = !!Q.dingBlind;
    const H0 = () => Q.hide && Q.hide.start;
    Q.phase = "storage";
    Q.hide = Q.hide || { start: 0, bells: [], held: 0 };   // 真實時間：重新整理也照算（廣播介紹完才開始計時）
    save();
    if (!H0()) setTimeout(() => K.talk([
      ["robbie", "第三個遊戲——「躲貓貓」！這一場的關主，是洛比的兩個好幫手！"],
      ["robbie", "一個是看守的蓋德！牠看不見，可是耳朵超——好的。走路小聲一點喔！"],
      ["robbie", "另一個是小叮！牠眼睛很好，看到你就會搖鈴鐺叫蓋德過來。小叮很膽小，不會咬人的。"],
      ["robbie", "規則很簡單：在道具倉庫裡躲 3 分鐘，不要被抓到！道具服可以躲，地上的鈴鐺可以扔出去。"],
      ["robbie", "3 分鐘一到，洛比就會親自來——看看大家躲得好不好！那麼，開始囉！"],
    ], () => { Q.hide.start = Date.now(); save(); }, "洛比遊戲秀・第三個遊戲"), 300);
    const H = Q.hide, LEN = 180;
    const left = () => (H.start ? Math.max(0, LEN - (Date.now() - H.start) / 1000) : LEN);
    const G = E.gaard({ key: "g4", x: MAP.hatches[0].x, y: MAP.hatches[0].y, patrol: MAP.gPatrol, mul: blind ? 1.35 : 1, lost: blind });
    const D = E.ding({ key: "d4", x: MAP.dPatrol[0][0], y: MAP.dPatrol[0][1], patrol: MAP.dPatrol, blind, slow: blind ? 0.35 : 1 });
    const S = { hidden: null, aim: false, flying: [], rob: null, robT: 0, gaardGone: false, inspect: null, inspectT: 6 + Math.random() * 4 };
    // ---- 扔鈴鐺的按鈕 ----
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "lb-sneak lb-throw";
    const relabel = () => { btn.textContent = S.aim ? "點地上：扔到那裡（再按一次取消）" : `扔道具鈴鐺（${H.held}）`; btn.style.display = H.held || S.aim ? "" : "none"; btn.classList.toggle("on", S.aim); };
    btn.addEventListener("click", () => { if (!H.held) return; S.aim = !S.aim; relabel(); });
    document.body.appendChild(btn); relabel();
    // 被摘掉眼睛的小叮：痛得一直搖鈴（蓋德被叫過去，但失去方向）
    let painT = 2;
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      if (!H.start) return;
      const t = now0();
      E.tickAct(dt);
      if (!S.hidden) E.steps(dt);
      // 鈴鐺：飛出去、落地響 3 秒
      for (const b of S.flying) { if (!b.landed) { b.k += dt / 0.6; if (b.k >= 1) { b.landed = t; b.k = 1; } } else if (t - b.landed < 3000 && (!b.nt || t > b.nt)) { b.nt = t + 600; E.noise(b.x, b.y, 1600); api.sfx("sounds/passion-bell.mp3"); } }
      if (blind && (painT -= dt) <= 0) { painT = 3 + Math.random() * 2.5; D.ring = t + 900; E.noise(D.x + (Math.random() - 0.5) * 300, D.y + (Math.random() - 0.5) * 300, 2200); api.sfx("sounds/passion-bell.mp3"); }
      // 洛比還沒進來
      if (!S.rob) {
        // 沒被摘掉眼睛的小叮會翻衣架：你躲在那裡就被找到
        if (!blind && now0() > D.ring) {
          if (!S.inspect && (S.inspectT -= dt) <= 0) { let b = MAP.racks[0]; for (const r of MAP.racks) if (dist(r.x, r.y, D.x, D.y) < dist(b.x, b.y, D.x, D.y) && Math.random() < 0.7) b = r; S.inspect = b; D.path = E.path(D.x, D.y, b.x, b.y + 40); D.pause = 0; }
          if (S.inspect && dist(D.x, D.y, S.inspect.x, S.inspect.y + 40) < 30) { if (S.hidden === S.inspect) { D.ring = t + 3000; toast("小叮翻開了衣架——叮叮叮叮！"); S.hidden = null; } S.inspect = null; S.inspectT = 7 + Math.random() * 5; }
        }
        // 躲在道具服裡：小叮看不到你、蓋德只有在你躲的地方附近找人（聽到聲音）的時候才會鑽進來
        if (S.hidden) {
          const keep = { x: me.x, y: me.y }; me.x = -9999; me.y = -9999;
          D.update(dt); if (!S.gaardGone) G.update(dt);
          me.x = keep.x; me.y = keep.y;
          if (!S.gaardGone && G.st === "hunt" && G.segs().some((s) => dist(s.x, s.y, S.hidden.x, S.hidden.y) < 36)) { S.hidden = null; K.die("gaard", "蓋德的頭鑽進了衣架。三張臉，貼著你的臉，一起笑了。"); return; }
        } else { D.update(dt); if (!S.gaardGone) G.update(dt); }
        if (left() <= 0) robbieEnters();
      } else robUpdate(dt, t);
    }
    // ===== 3 分鐘到：洛比進來 =====
    function robbieEnters() {
      if (S.rob) return;
      const B = MAP.bigDoor;
      S.rob = { x: B.x, y: B.y + 60, dir: 1, eat: 0, tgt: "ding", path: null, pt: 0 };
      S.robT = now0(); S.gaardGone = true; api.sfx("sounds/bastian-impact-1.mp3"); K.chase(true);
      toast("時間到——北邊的大門打開了。蓋德鑽回了圓蓋子裡。");
      if (BK.is(K.QID, "lbHide")) BK.adv(K.QID, "躲貓貓結束……洛比進來了！");
      Q.phase = "storageRob"; save();
    }
    function robUpdate(dt, t) {
      const Rb = S.rob, head = K.MOTH_HEAD, RS = 0.7;
      if (Rb.tgt === "ding") {
        const tx = D.x - head.x * RS * Rb.dir * 0.8, ty = D.y + 30, d = dist(Rb.x, Rb.y, tx, ty);
        Rb.dir = D.x < Rb.x ? -1 : 1;
        if (d > 12 && !Rb.eat) { if (!Rb.pt || t - Rb.pt > 300) { Rb.pt = t; Rb.path = E.path(Rb.x, Rb.y, tx, ty); } const n = Rb.path[0] || { x: tx, y: ty }; const dx = n.x - Rb.x, dy = n.y - Rb.y, dd = Math.hypot(dx, dy); if (dd < 6) Rb.path.shift(); else { Rb.x += (dx / dd) * 220 * dt; Rb.y += (dy / dd) * 220 * dt; } }
        else { if (!Rb.eat) { api.sfx("sounds/youyan-flesh.mp3"); D.ring = t + 2000; } Rb.eat += dt; if (Rb.eat > 1.8) { Rb.tgt = "me"; D.eaten = true; Rb.eat = 0; toast("洛比吃掉了小叮。接下來——"); } }
      } else {
        // 追你（看不到的時候往你的位置走：牠知道你在哪裡）
        if (!Rb.pt || t - Rb.pt > 300) { Rb.pt = t; Rb.path = E.path(Rb.x, Rb.y, me.x, me.y); }
        const n = Rb.path[0]; if (n) { const dx = n.x - Rb.x, dy = n.y - Rb.y, dd = Math.hypot(dx, dy); if (dd < 6) Rb.path.shift(); else { Rb.x += (dx / dd) * 168 * dt; Rb.y += (dy / dd) * 168 * dt; Rb.dir = dx < 0 ? -1 : 1; } }
        if (S.hidden) { S.hidden = null; toast("躲著沒用了——快逃！"); }
        if (dist(Rb.x, Rb.y, me.x, me.y) < 50) K.die("robbie", "道具倉庫裡掛滿了洛比的衣服。真正的洛比，從牠們中間把頭伸了過來。");
      }
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0c0a10"; ctx.fillRect(x0, y0, 1280, 720);
      ctx.fillStyle = "#2a2630"; ctx.fillRect(120, 160, 1560, 860);
      for (let x = 120; x < 1680; x += 80) for (let y = 160; y < 1020; y += 80) { ctx.fillStyle = ((x + y) / 80) % 2 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.02)"; ctx.fillRect(x, y, 80, 80); }
      // 貨架：堆滿道具
      MAP.shelves.forEach((s, i) => {
        ctx.fillStyle = "#4a3a2a"; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.strokeStyle = "#2a1a0a"; ctx.lineWidth = 3; ctx.strokeRect(s.x, s.y, s.w, s.h);
        for (let k = 0; k < 5; k++) { ctx.fillStyle = ["#e8423a", "#f8e060", "#3a78e0", "#5ab848", "#c8a83a"][(i + k) % 5]; ctx.fillRect(s.x + 10 + k * 42, s.y + 10 + (k % 2) * 6, 30, 30); }
      });
      // 道具服的衣架（掛著洛比的衣服）
      for (const r of MAP.racks) {
        const hid = S.hidden === r, sh = hid ? Math.sin(now / 200) * 1.5 : 0;
        ctx.strokeStyle = "#8a8a92"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r.x - 40, r.y - 40); ctx.lineTo(r.x + 40, r.y - 40); ctx.stroke();
        for (let k = 0; k < 3; k++) { const cx = r.x - 26 + k * 26 + sh; ctx.fillStyle = k === 1 ? "#3a78e0" : "#f8e060"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, r.y - 18, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, r.y + 6, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        // 空洞的頭套
        ctx.fillStyle = "#f8e060"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(r.x + sh, r.y - 50, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(r.x - 5 + sh, r.y - 53, 3, 0, Math.PI * 2); ctx.arc(r.x + 5 + sh, r.y - 53, 3, 0, Math.PI * 2); ctx.fill();
        if (S.inspect === r) text("？", r.x, r.y - 76, "#ffd84a", 18, 900);
      }
      // 道具鈴鐺（地上的）
      MAP.bells.forEach((b, i) => { if (H.bells.includes(i)) return; const k = 0.5 + 0.5 * Math.sin(now / 300 + i); ctx.fillStyle = `rgba(255,216,74,${0.15 + 0.2 * k})`; ctx.beginPath(); ctx.arc(b.x, b.y, 20, 0, Math.PI * 2); ctx.fill(); bell(b.x, b.y, 1, now, 0); });
      for (const b of S.flying) { const h = Math.sin(b.k * Math.PI) * 120, x = b.fx + (b.x - b.fx) * b.k, y = b.fy + (b.y - b.fy) * b.k - h; bell(x, y, 1, now, b.landed && now - b.landed < 3000 ? 1 : 0); if (b.landed && now - b.landed < 3000) { const k = ((now - b.landed) / 600) % 1; ctx.strokeStyle = `rgba(255,216,74,${0.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, 20 + k * 70, 0, Math.PI * 2); ctx.stroke(); } }
      for (const h of MAP.hatches) { ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(h.x, h.y, 28, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 4; ctx.stroke(); }
      const B = MAP.bigDoor; ctx.fillStyle = S.rob ? "#0a0a10" : "#3a1a24"; ctx.fillRect(B.x - 90, 130, 180, 36); text(S.rob ? "（大門打開了）" : "大門", B.x, 124, "#c8a8a8", 12, 900);
      const X = MAP.exitDoor; ctx.fillStyle = S.rob ? "#2a4a2a" : "#2a2a30"; ctx.fillRect(X.x - 10, X.y - 50, 24, 100); text(S.rob ? "出口！" : "出口（鎖著）", X.x - 30, X.y - 60, S.rob ? "#8af08a" : "#6a6a72", 12, 900);
      if (!blind && !S.rob && !D.eaten) D.drawCone();
    }
    function bell(x, y, s, now, ring) { const sw = ring ? Math.sin(now / 50) * 0.5 : 0; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.fillStyle = "#e8c83a"; ctx.strokeStyle = "#8a6a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(5, -12); ctx.lineTo(11, 6); ctx.lineTo(-11, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 9, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    function drawTop(now) {
      if (!D.eaten) { if (S.rob?.tgt === "ding" && S.rob.eat) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - S.rob.eat / 1.8); D.draw(now); ctx.restore(); } else D.draw(now); }
      if (!S.gaardGone) G.draw(now);
      if (S.rob) K.moth(S.rob.x - S.rob.dir * 60, S.rob.y - 10, 0.7, now, { dir: S.rob.dir, neck: Math.min(1, (now - S.robT) / 600), spit: S.rob.eat ? 1 : 0.6, look: 0.4 });
      E.drawOver(now, Math.min(S.gaardGone ? 9999 : dist(G.x, G.y, me.x, me.y), S.rob ? dist(S.rob.x, S.rob.y, me.x, me.y) : 9999), S.hidden ? 300 : 560);
      if (S.hidden) text("（躲在道具服裡）", me.x, me.y - 44, "#8ad4f0", 12, 900);
      // 計時
      const c = K.camC(), L = left();
      ctx.fillStyle = "rgba(10,8,16,.75)"; ctx.fillRect(c.x - 120, c.y - 350, 240, 50);
      text(S.rob ? "洛比進來了——逃！" : `躲貓貓　${Math.floor(L / 60)}:${String(Math.floor(L % 60)).padStart(2, "0")}`, c.x, c.y - 318, S.rob ? "#ff4a5a" : L < 20 ? "#ff8a8a" : "#ffd84a", 22, 900);
      if (S.aim) text("點地上：把鈴鐺扔過去", me.x, me.y - 60, "#ffd84a", 12, 900);
    }
    const drawMe = () => !!S.hidden;
    function click(p) {
      if (E.act) return true;
      if (S.aim) {   // 扔鈴鐺
        const d = dist(p.x, p.y, me.x, me.y); if (d > 520) { toast("太遠了，扔不到。"); return true; }
        S.aim = false; H.held--; save(); relabel();
        S.flying.push({ fx: me.x, fy: me.y, x: p.x, y: p.y, k: 0 }); E.noise(me.x, me.y, 50);
        return true;
      }
      if (S.hidden) { const r = S.hidden; S.hidden = null; me.x = r.x; me.y = r.y + 50; E.noise(me.x, me.y, 80); toast("你從道具服裡鑽了出來。"); return true; }
      for (const r of MAP.racks) if (BK.hit(p, r, 46)) { if (S.rob) { toast("躲著沒用了——快逃！"); return true; } BK.reach({ x: r.x, y: r.y + 50 }, 40, () => E.doAct("鑽進道具服", 0.7, 50, () => { S.hidden = r; me.target = null; toast("你鑽進了一套洛比的道具服裡。……裡面是濕的。（點任何地方出來）"); })); return true; }
      for (const [i, b] of MAP.bells.entries()) if (!H.bells.includes(i) && BK.hit(p, b, 34)) { BK.reach(b, 34, () => E.doAct("撿起鈴鐺", 0.5, 40, () => { H.bells.push(i); H.held++; save(); relabel(); toast("撿到一個道具鈴鐺。按畫面下方的按鈕，再點地上，就能扔出去引開蓋德。"); })); return true; }
      const X = MAP.exitDoor;
      if (BK.hit(p, X, 60)) {
        if (!S.rob) { toast("出口鎖著。上面貼著：「躲貓貓結束前，禁止離開。」"); return true; }
        BK.reach({ x: X.x - 40, y: X.y }, 40, () => { save(); K.chase(false); api.changeScene("lounge3", R.MAPS["LB51726/lounge3"].arrive, "第三間休息室"); });
        return true;
      }
      return false;
    }
    const speedMul = () => (S.rob ? 1 : E.speed());
    function stageText(id, st) { if (id === K.QID && st?.type === "lbHide") return `躲貓貓：剩 ${Math.ceil(left())} 秒（道具服可以躲、鈴鐺可以扔）`; return null; }
    function mini(dot) { for (const [i, b] of MAP.bells.entries()) if (!H.bells.includes(i)) dot(b.x, b.y, 4, "#ffd84a"); if (S.rob) dot(MAP.exitDoor.x, MAP.exitDoor.y, 6, "#8af08a"); }
    const blockedHook = () => false;
    return { update, drawFloor, drawTop, drawMe, click, speedMul, stageText, mini, act: K.act, blocked: blockedHook, _lb: { G, D, S, Q, H, left } };
  }
})();
