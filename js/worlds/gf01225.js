/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/gf01225.js": "20261226161903" });
// #GF01225 危害禮品店（使用者 12/25，B 級）
//   1. 跟櫃台的「壞脾氣店員」說話 → 打工開始（限時）：照單子把指定顏色、圖案的禮物盒拿到櫃台（一次拿一個）
//      拿起架上的箱子：可能掉出小道具／金幣，也可能爆炸（扣血、箱子沒了）
//   2. 時間到 → 自動集合到櫃台 → 電話響、彈簧小丑跳出來接電話 → 財團永・永逸登場（字幕特效）：「那麼我交代的，處理掉他們呢？」
//   3. Boss 戰：壞脾氣店員（交的貨越多，每回合開越多箱子；js/gift-clerk.js）
//   4. 打贏＝正規化完成；剩下的箱子可以開（金幣、寶物），從門口離開（隨機到附近的時空）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.GF01225;
  if (!MAP) return;
  const D = () => R.Data.get("gift");
  const won = (run) => (run?.defeated || []).includes("gfBoss");
  MAP.normalized = (trip) => won(trip.run);
  MAP.normalizeProgress = (trip) => { const g = trip.run?.gf || {}; return won(trip.run) ? 1 : g.over ? 0.75 : g.t0 ? Math.min(0.6, 0.1 + (g.collected || 0) * 0.08) : 0; };
  MAP.normalizeText = (trip) => {
    const g = trip.run?.gf || {}, Dg = D();
    if (won(trip.run)) return "";
    if (!g.t0) return "櫃台的禮物盒好像有話要說";
    if (g.over) return "……櫃台那邊不太對勁";
    const left = Math.max(0, Math.ceil(Dg.job.time - (Date.now() - g.t0) / 1000));
    return `單子：${(g.orders || []).map((o) => Dg.colors[o.color][0] + "色・" + Dg.patterns[o.pattern]).join("、")}｜剩 ${left} 秒｜交了 ${g.collected || 0} 個`;
  };
  const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  R.WorldHooks.GF01225 = function (api) {
    const { me, run, trip, toast, save, dist, esc } = api;
    const ctx = api.ctx(), Dg = D(), G = R.GiftArt, J = Dg.job, LN = Dg.lines;
    const g = (run.gf = run.gf || { seed: (Math.random() * 1e9) | 0, opened: {}, collected: 0, orders: [] });
    // 每個格子上的箱子（顏色、圖案照 seed）
    const rnd = seeded(g.seed), cols = Object.keys(Dg.colors), pats = Object.keys(Dg.patterns);
    const boxes = MAP.slots.map((s) => ({ ...s, color: cols[Math.floor(rnd() * cols.length)], pattern: pats[Math.floor(rnd() * pats.length)] }));
    const live = () => boxes.filter((b) => !g.opened[b.id]);
    const sameAs = (a, b) => a && b && a.color === b.color && a.pattern === b.pattern;
    function newOrder() { const L = live().filter((b) => !g.orders.some((o) => sameAs(o, b)) && !sameAs(g.carry, b)); const b = L[Math.floor(Math.random() * L.length)]; return b ? { color: b.color, pattern: b.pattern } : null; }
    const CLERK = { name: "壞脾氣店員", color: "#2aa84a", face: "盒" };
    let talkUntil = 0, popUntil = 0, seq = null;
    const say = (t, raw) => { talkUntil = performance.now() + 1800; popUntil = performance.now() + 2600; api.dlg("壞脾氣店員", CLERK, t, "", "", raw); };
    function hurt(frac, why) { const d = Math.max(1, Math.round(api.maxHp() * frac)); run.hp = Math.max(1, run.hp - d); toast(why); api.renderHud(); save(); }
    const timeLeft = () => (g.t0 ? J.time - (Date.now() - g.t0) / 1000 : Infinity);

    // ===== 打工 =====
    function startJob() {
      g.t0 = Date.now(); g.orders = []; for (let i = 0; i < J.orders; i++) { const o = newOrder(); if (o) g.orders.push(o); }
      save(); api.renderHud(); toast(`打工開始：${J.time} 秒內把單子上的禮物盒拿到櫃台`);
    }
    function pick(b) {
      if (g.opened[b.id]) return;
      if (won(run)) return loot(b);
      if (!g.t0 || g.over) return toast(g.over ? "現在不是整理貨物的時候" : "先跟櫃台的店員打聲招呼吧");
      if (g.carry) return toast("手上已經拿著一個箱子了（拿到櫃台，或拿錯了就先交給店員退回）");
      g.opened[b.id] = 1;
      const r = Math.random();
      if (r < J.explode) { api.sfx("sounds/slime-slam.mp3"); hurt(J.hurt, "碰！箱子在手上爆炸了！"); save(); refill(); return; }
      g.carry = { color: b.color, pattern: b.pattern };
      if (r < J.explode + J.surprise) {
        if (Math.random() < 0.5) { const n = J.gold[0] + Math.floor(Math.random() * (J.gold[1] - J.gold[0] + 1)); run.gold += n; toast(`整理的時候，箱子縫裡掉出了 ${n} 金幣`); }
        else if (R.Bag) { const id = J.items[Math.floor(Math.random() * J.items.length)]; R.Bag.add(run.items, id, 1); toast(`整理的時候，箱子裡掉出了「${R.Bag.get(id).name}」`); }
      } else toast(`拿起了${Dg.colors[b.color][0]}色・${Dg.patterns[b.pattern]}的禮物盒`);
      api.sfx("sounds/firsler-load.mp3"); save(); api.renderHud();
    }
    function refill() { g.orders = g.orders.filter((o) => live().some((b) => sameAs(o, b)) || sameAs(o, g.carry)); while (g.orders.length < J.orders) { const o = newOrder(); if (!o) break; g.orders.push(o); } save(); api.renderHud(); }
    function deliver() {
      if (!g.carry) return say(LN.empty);
      const i = g.orders.findIndex((o) => sameAs(o, g.carry));
      if (i < 0) { g.carry = null; save(); api.renderHud(); return say(LN.wrong + "（箱子被店員收走了）"); }
      g.orders.splice(i, 1); g.carry = null; g.collected++;
      refill(); say(LN.right[Math.floor(Math.random() * LN.right.length)]);
    }
    // ===== 時間到：集合 → 電話 → 永逸 → Boss 戰 =====
    // 過場（集合 → 電話 → 永逸）進行中：不能點別的東西、不能直接開戰（使用者 12/25：Boss 戰前的對話會被跳過）
    let cut = false, cur = null, inCaption = false;
    // 過場中對話框被關掉（點背景、Esc）：再點一下就重新顯示目前這句，不會跳過
    const reshow = () => { if (inCaption) return; if (cur) api.dlg("壞脾氣店員", CLERK, cur, `<button type="button" class="primary" data-act="gfNext">繼續</button>`); };
    function gather() {
      if (g.over) return; g.over = 1; g.carry = null; save();
      cutscene();
    }
    function cutscene() {
      cut = true;
      me.x = MAP.deliver.x; me.y = MAP.deliver.y + 40; me.target = null; me.then = null; me.path = null;
      api.closePanel?.();
      seq = [LN.late, ...LN.phone];
      nextLine();
    }
    function nextLine() {
      if (!seq) return;
      if (!seq.length) { seq = null; cur = null; return yongyi(); }
      const t = seq.shift(); cur = t;
      popUntil = performance.now() + 99999; talkUntil = performance.now() + 1500;
      api.dlg("壞脾氣店員", CLERK, t, `<button type="button" class="primary" data-act="gfNext">繼續</button>`);
    }
    function yongyi() {
      api.closePanel?.(); inCaption = true;
      (R.EiCaption ? R.EiCaption.show({ name: "永逸", fx: "hat" }, LN.yongyi) : Promise.resolve()).then(() => {
        talkUntil = performance.now() + 1800; g.ready = 1; save(); cut = false; inCaption = false;
        api.dlg("壞脾氣店員", CLERK, LN.after, `<button type="button" class="primary" data-act="gfFight">開戰</button>`);
      });
    }
    function fight() { api.closePanel?.(); api.battle({ id: "gfBoss", kind: "clerk", x: MAP.clerk.x, y: MAP.clerk.y + 120 }, 1); }
    // ===== 打贏之後：剩下的箱子 =====
    function loot(b) {
      g.opened[b.id] = 1;
      const L = Dg.loot; let gold = L.gold[0] + Math.floor(Math.random() * (L.gold[1] - L.gold[0] + 1)), extra = "";
      // 打工時交的貨越多，越容易開到寶物（使用者 12/25）
      const chance = Math.min(L.max, L.treasure + (g.collected || 0) * L.perBox);
      if (R.Items && Math.random() < chance) {
        const have = R.Progress?.load(api.CH.id).items || [];
        let pool = (L.pool || []).filter((id) => R.Items.LIST[id] && !have.includes(id));
        if (!pool.length) pool = Object.keys(R.Items.LIST).filter((id) => !have.includes(id) && !R.Items.LIST[id].shop && !R.Items.LIST[id].sig);
        const id = pool[Math.floor(Math.random() * pool.length)];
        if (id) { const r = R.Items.give(api.CH.id, id); extra = `，還有寶物「${R.Items.get(id).name}」${r.ok ? "" : "（" + r.text + "）"}`; }
      }
      run.gold += gold; save(); api.renderHud(); api.sfx("sounds/firsler-load.mp3");
      toast(`打開剩下的箱子：${gold} 金幣${extra}`);
    }
    let leaving = false, armed = false;
    function leave() {
      if (leaving) return; leaving = true;
      const pool = R.Transit?.randomPool("GF01225", ["GF01225"]) || [], to = pool[Math.floor(Math.random() * pool.length)];
      if (!to) { leaving = false; return toast("門外一片空白。"); }
      toast("推開禮品店的門——門鈴叮咚一聲。"); setTimeout(() => R.Transit.go(trip, run, to), 900);
    }
    if (won(run) && !g.wonSaid) { g.wonSaid = 1; save(); setTimeout(() => api.dlg("壞脾氣店員", CLERK, LN.won.join("<br>"), "", "", true), 900); }

    return {
      update() {
        if (g.t0 && !g.over && !won(run) && timeLeft() <= 0 && !api.isBusy()) gather();
        // 門口：打贏以後才能走（打工中、Boss 前門是鎖著的）
        const d = dist(me.x, me.y, MAP.door.x, MAP.door.y);
        if (d > 140) armed = true;
        if (armed && d < 60 && !api.isBusy()) { if (won(run)) leave(); else if (!g.doorSaid || Date.now() - g.doorSaid > 4000) { g.doorSaid = Date.now(); toast("門鎖著。門上掛著牌子：「工讀生下班前不得離開」"); } }
      },
      click(p) {
        if (cut) { if (!api.isBusy()) reshow(); return true; }   // 過場中：點地圖不會走動，只會把對話叫回來
        // 店員：點櫃台上的禮物盒（或櫃台前面）一大塊都算（使用者 12/25：互動的地方太小）
        if (Math.abs(p.x - MAP.clerk.x) < 110 && p.y > MAP.clerk.y - 190 && p.y < MAP.deliver.y + 40) { const n = MAP.npcs[0]; api.goTo({ x: MAP.deliver.x, y: MAP.deliver.y }, { type: "hook", reach: 60, fn: () => R.explore.talk(n) }); return true; }
        const b = boxes.find((q) => !g.opened[q.id] && dist(q.x, q.y, p.x, p.y) < 30);
        if (b) { api.goTo({ x: b.x, y: b.y + 135 }, { type: "hook", reach: 40, fn: () => pick(b) }); return true; }
        return false;
      },
      talk(n) {
        if (n.id !== "clerk") return false;
        if (won(run)) { api.dlg("壞脾氣店員", CLERK, LN.lost); return true; }
        if (cut) { reshow(); return true; }
        if (g.over && !g.ready) { cutscene(); return true; }       // 過場被中斷了（例如重新整理）：從頭再播
        if (g.over) { fight(); return true; }
        if (!g.t0) { seq = null; api.dlg("壞脾氣店員", CLERK, LN.greet.map(esc).join("<br>"), `<button type="button" class="primary" data-act="gfStart">開始打工</button>`, "", true); talkUntil = performance.now() + 3000; popUntil = performance.now() + 5000; return true; }
        if (g.carry) { deliver(); return true; }
        say(LN.again); return true;
      },
      act(a) {
        if (a === "gfStart") { api.closePanel?.(); startJob(); return true; }
        if (a === "gfFight" && !g.ready) return true;
        if (a === "gfNext") { nextLine(); return true; }
        if (a === "gfFight") { fight(); return true; }
        return false;
      },
      drawFloor(now, x0, y0) {
        ctx.fillStyle = "#2a1a14"; ctx.fillRect(x0 - 2000, y0 - 2000, 8000, 8000);
        for (let x = 0; x < MAP.w; x += 100) { ctx.fillStyle = (x / 100) % 2 ? "#c89a6a" : "#bf8f5f"; ctx.fillRect(x, 0, 100, MAP.h); }
        ctx.fillStyle = "rgba(160,30,40,.35)"; ctx.fillRect(MAP.door.x - 90, 340, 180, MAP.h - 340);     // 地毯
        // 牆上的彩帶
        for (let i = 0; i < 22; i++) { const x = 60 + i * 100; ctx.strokeStyle = ["#e04a3a", "#3aa05a", "#e8c030"][i % 3]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 50); ctx.quadraticCurveTo(x + 50, 90, x + 100, 50); ctx.stroke(); }
        // 櫃台
        const C0 = MAP.counter; ctx.fillStyle = "#6a3a22"; ctx.fillRect(C0.x, C0.y, C0.w, C0.h); ctx.fillStyle = "#8a5232"; ctx.fillRect(C0.x, C0.y, C0.w, 18);
        ctx.fillStyle = "#1a1a1a"; ctx.fillRect(C0.x + 520, C0.y - 10, 50, 26); ctx.fillStyle = "#c83a2a"; ctx.fillRect(C0.x + 526, C0.y - 22, 38, 12);   // 電話
        // 貨架＋上面的禮物盒
        for (const s of MAP.shelves) { ctx.fillStyle = "#7a4a2a"; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = "#5a3418"; ctx.fillRect(s.x, s.y + s.h - 12, s.w, 12); }
        for (const b of boxes) if (!g.opened[b.id]) G.box(ctx, b.x, b.y, 22, b.color, b.pattern);
        // 門口（使用者 12/26：門口要有標示）：雙開的玻璃門＋上面的招牌；打贏之前掛著鎖、牌子寫「工讀生下班前不准走」
        { const D0 = MAP.door, open = won(run), x = D0.x, y = D0.y;
          ctx.fillStyle = "#4a2a18"; ctx.fillRect(x - 96, y - 46, 192, 60);                              // 門框
          for (const k of [-1, 1]) { ctx.fillStyle = open ? "#bfe0e8" : "#8aa8b0"; ctx.fillRect(x + (k < 0 ? -88 : 4), y - 38, 84, 50); ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 3; ctx.strokeRect(x + (k < 0 ? -88 : 4), y - 38, 84, 50); ctx.fillStyle = "#e8c040"; ctx.fillRect(x + k * 12 - 2, y - 18, 4, 14); }
          // 招牌
          ctx.fillStyle = open ? "#2a8a4a" : "#a01818"; api.rr(x - 70, y - 92, 140, 36, 6); ctx.fill(); ctx.strokeStyle = "#f4e8c8"; ctx.lineWidth = 2; ctx.stroke();
          api.text(open ? "出口" : "出口（上鎖）", x, y - 74, "#fff8e0", 18, 900);
          if (!open) { ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.arc(x, y - 14, 10, Math.PI, 0); ctx.lineWidth = 4; ctx.strokeStyle = "#c8a040"; ctx.stroke(); ctx.fillRect(x - 12, y - 14, 24, 20); api.text("工讀生下班前不准走", x, y + 24, "#f4e8c8", 13, 700); }
          else { api.text("推門離開 ▼", x, y + 24 + Math.sin(now / 300) * 3, "#bff0c8", 14, 900); }
        }
        // 計時
        if (g.t0 && !g.over && !won(run)) { const L = Math.max(0, Math.ceil(timeLeft())); api.text(`剩 ${L} 秒`, MAP.clerk.x, MAP.counter.y - 120, L <= 15 ? "#e53935" : "#f4e8c8", 22, 900); }
      },
      drawNpc(n, now) {
        if (n.id !== "clerk") return false;
        const peek = Math.sin(now / 900) > 0.92 ? 0.25 : 0.06;
        const pop = won(run) ? 0.12 : now < popUntil ? 1 : peek;
        G.clerk(ctx, MAP.clerk.x, MAP.clerk.y + 10, 44, { pop, talk: now < talkUntil, now });
        return true;
      },
      mini(dot) { dot(MAP.door.x, MAP.door.y, 5, won(run) ? "#2a8a4a" : "#a01818"); },
      drawTop(now) {
        if (g.carry) G.box(ctx, me.x, me.y - 46, 15, g.carry.color, g.carry.pattern);
      },
    };
  };
})();
