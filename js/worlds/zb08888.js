/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/zb08888.js": "20261231094558" });
// #ZB08888 珍寶回收（過渡時空；使用者 12/29）
//   隨時可以離開（西南角掛滿鑰匙的門＝隨機離開）
//   三個區塊：收購櫃台（賣寶物）、三選一的福袋架（低價買隨機寶物，隨機三個）、寶物拍賣台（和電腦 NPC 競價，一個隨機的高價值寶物）
//   寶物價值＝強度：高等級時空 > 低等級時空；高稀有度 > 低稀有度；時空等級 > 稀有度（js/items.js 的 worth）
//   每次進來都重新進貨（貨架、拍賣品存在這次的 trip.qdata）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.ZB08888;
  if (!MAP) return;
  const D = () => R.Data.get("stations").recycle;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const RCOL = { C: "#8a8478", B: "#3a8a5a", A: "#3d7fe0", S: "#8a4fd1", SS: "#e08a00", SSS: "#d8302a" };
  MAP.normalized = () => true;
  MAP.normalizeText = () => "賣寶物、買福袋、參加拍賣；掛滿鑰匙的門隨時可以隨機離開";

  R.WorldHooks.ZB08888 = function (api) {
    const { me, run, trip, toast, save, esc, BAG } = api;
    const ctx = api.ctx(), I = R.Items;
    const who = (o = D().owner) => ({ name: o.name, face: o.face, color: o.color });
    const q = (trip.qdata = trip.qdata || {}).ZB08888 = trip.qdata.ZB08888 || {};
    let leaving = false;
    // 能買賣的寶物：不是測試用、不是專武、不是自訂的
    const tradable = (id) => { const t = I.get(id); return t && !t.test && !t.sig && t.rarity !== "signature" && !t.custom && !String(id).startsWith("cx_") && I.worth(id) > 0; };
    const owned = () => new Set([...(R.Progress.load(trip.char).items || []), ...run.items.filter((s) => BAG.isTreasure(s.id)).map((s) => s.id.slice(1))]);
    // ---- 進貨：福袋三件（隨機）、拍賣一件（價值前 25% 隨機）----
    function restock() {
      const own = owned(), all = Object.keys(I.LIST).filter((id) => tradable(id) && !own.has(id));
      const shelf = []; const pool = all.slice();
      while (shelf.length < 3 && pool.length) shelf.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      const top = all.filter((id) => !shelf.includes(id)).sort((a, b) => I.worth(b) - I.worth(a)), hi = top.slice(0, Math.max(3, Math.ceil(top.length * 0.25)));
      const lot = hi.length ? pick(hi) : null, V = lot ? I.worth(lot) : 0;
      q.shelf = shelf.map((id) => ({ id, sold: false }));
      q.auction = lot ? { id: lot, price: Math.round((V * D().auctionStart) / 10) * 10, leader: null, done: false, bidders: D().bidders.map((b0, i) => ({ i, max: Math.round(V * (D().bidMin + Math.random() * (D().bidMax - D().bidMin))), out: false })) } : null;
      save();
    }
    if (!q.shelf) restock();
    const rankTag = (id) => { const rk = I.rankOf(id); return `<span class="rc-rank" style="--rc:${RCOL[rk]}">${rk} 級時空</span>`; };
    const card = (id, right) => { const t = I.get(id); return `<div class="shop-row treasure">${I.slotHtml(id)}<span><b>${esc(t.name)}</b><small>【${I.RARITY[t.rarity].name}】${rankTag(id)} ${esc(t.desc)}</small></span>${right}</div>`; };
    function panel(text, body, foot, o) { R.BoardUI.open(api, { title: "珍寶回收", theme: "pawn", who: who(o), text, body, foot }); }
    const gold = () => `<span class="rc-gold">你有 <b>${run.gold}</b> 金幣</span>`;

    // ---- 收購櫃台：賣寶物（寶物欄、行囊裡的）----
    function sellPanel(msg) {
      const build = R.Progress.load(trip.char);
      const eq = (build.items || []).filter(tradable), bag = run.items.filter((s) => BAG.isTreasure(s.id) && tradable(s.id.slice(1))).map((s) => s.id.slice(1));
      const price = (id) => Math.round(I.worth(id) * D().sellRate);
      const rows = [...eq.map((id) => card(id, `<em>${price(id)} 金幣</em><button type="button" class="primary" data-act="rcSell" data-id="${id}" data-from="eq">賣</button>`)),
        ...bag.map((id) => card(id, `<em>${price(id)} 金幣</em><button type="button" class="primary" data-act="rcSell" data-id="${id}" data-from="bag">賣（行囊）</button>`))].join("");
      panel(esc(msg || D().counters.sell.text), `<p class="tv-note">收購價＝寶物價值的 ${Math.round(D().sellRate * 100)}%。價值看寶物從哪個等級的時空來（最重要），再看稀有度。</p><div class="shop">${rows || `<p class="tv-note">身上沒有能賣的寶物（專武、自訂的寶物不收）。</p>`}</div>`, gold());
    }
    function sell(id, from) {
      const build = R.Progress.load(trip.char), p = Math.round(I.worth(id) * D().sellRate);
      if (from === "eq") { const i = (build.items || []).indexOf(id); if (i < 0) return sellPanel(); build.items.splice(i, 1); R.Progress.save(trip.char, build); }
      else if (!BAG.remove(run.items, "@" + id, 1)) return sellPanel();
      run.gold += p; save(); api.renderHud?.(); api.sfx?.("sounds/coin-toss.mp3");
      sellPanel(`「${I.get(id).name}」……${I.rankOf(id)} 級時空的貨，${p} 金幣，成交。`);
    }
    // ---- 福袋架：隨機三件，低價 ----
    function buyPanel(msg) {
      const price = (id) => Math.round(I.worth(id) * D().buyRate);
      const own = owned();
      const rows = q.shelf.map((s) => card(s.id, s.sold ? `<span class="lock">賣掉了</span>` : own.has(s.id) ? `<span class="lock">已擁有</span>` : `<em>${price(s.id)} 金幣</em><button type="button" class="primary" data-act="rcBuy" data-id="${s.id}" ${run.gold < price(s.id) ? "disabled" : ""}>買</button>`)).join("");
      panel(esc(msg || D().counters.buy.text), `<p class="tv-note">每次來都會換貨。售價＝寶物價值的 ${Math.round(D().buyRate * 100)}%。</p><div class="shop">${rows || `<p class="tv-note">${esc(D().soldOut)}</p>`}</div>`, gold());
    }
    function buy(id) {
      const s = q.shelf.find((x) => x.id === id), p = Math.round(I.worth(id) * D().buyRate);
      if (!s || s.sold || run.gold < p) return buyPanel();
      run.gold -= p; s.sold = true;
      const g = I.give(trip.char, id);
      save(); api.renderHud?.(); api.sfx?.("sounds/coin-toss.mp3");
      buyPanel(`拿去吧，「${I.get(id).name}」。${g.text || ""}`);
    }
    // ---- 拍賣台：和電腦 NPC 競價 ----
    const step = (A) => Math.max(10, Math.round((I.worth(A.id) * D().auctionStep) / 10) * 10);
    function aucPanel(msg) {
      const A = q.auction;
      if (!A) return panel("今天沒有拍賣品。", "", gold());
      const t = I.get(A.id), B = D().bidders;
      const lead = A.leader === "me" ? "你" : A.leader != null ? B[A.leader].name : "還沒有人出價";
      const bidders = B.map((b0, i) => `<div class="rc-bidder${A.bidders[i].out ? " out" : ""}${A.leader === i ? " lead" : ""}"><span class="face" style="border-color:${b0.color};color:${b0.color}">${esc(b0.face)}</span>${esc(b0.name)}${A.bidders[i].out ? "（放棄了）" : ""}</div>`).join("");
      const body = `<div class="rc-lot">${I.slotHtml(A.id)}<div><b>${esc(t.name)}</b> ${rankTag(A.id)}<small>【${I.RARITY[t.rarity].name}】${esc(t.desc)}</small></div></div>
        <div class="rc-price">目前出價：<b>${A.price}</b> 金幣・領先：<b>${esc(lead)}</b></div><div class="rc-bidders">${bidders}</div>
        ${A.done ? `<p class="tv-note"><b>${esc(msg || "")}</b></p>` : `<p class="tv-note">每次加價 ${step(A)} 金幣。你出價之後，還想要的人會再加價；沒有人再加＝成交。放棄＝東西給目前領先的人。</p>`}`;
      const next = A.leader === "me" ? A.price : A.price + step(A);
      const foot = A.done ? `${gold()}<button type="button" class="ghost" data-close>離開拍賣台</button>`
        : `${gold()}<span><button type="button" class="ghost" data-act="rcPass">不跟了</button> <button type="button" class="primary" data-act="rcBid" ${run.gold < next || A.leader === "me" ? "disabled" : ""}>出價 ${next} 金幣</button></span>`;
      panel(esc(A.done ? D().counters.auction.text : msg || D().counters.auction.text), body, foot);
    }
    function bid() {
      const A = q.auction; if (!A || A.done) return aucPanel();
      const next = A.leader == null ? A.price : A.price + step(A);
      if (run.gold < next) return aucPanel("金幣不夠");
      A.price = next; A.leader = "me";
      // 電腦 NPC：還沒超過心裡上限的人，隨機一個加價
      const can = A.bidders.filter((x) => !x.out && x.max >= A.price + step(A));
      for (const x of A.bidders) if (!x.out && x.max < A.price + step(A)) x.out = true;
      if (can.length) {
        const x = pick(can); A.price += step(A); A.leader = x.i; save();
        api.sfx?.("sounds/guan-chime.mp3");
        return aucPanel(`${D().bidders[x.i].name}舉牌：「${A.price}。」`);
      }
      // 沒人跟：成交
      A.done = true; run.gold -= A.price;
      const g = I.give(trip.char, A.id); save(); api.renderHud?.(); api.sfx?.("sounds/coin-toss.mp3");
      aucPanel(`${D().win}你用 ${A.price} 金幣標下了「${I.get(A.id).name}」。${g.text || ""}`);
    }
    function pass() {
      const A = q.auction; if (!A || A.done) return aucPanel();
      A.done = true;
      const w = A.leader != null && A.leader !== "me" ? D().bidders[A.leader].name : D().bidders[0].name;
      save(); aucPanel(D().lose.replace("{who}", w));
    }
    function door() {
      if (leaving) return;
      const ws = R.Lotto?.pool(trip.world) || []; if (!ws.length) { toast("門打不開——好像哪裡都去不了"); return; }
      const w = pick(ws); leaving = true;
      toast(`推開掛滿鑰匙的門——通往 ${R.Commissions.WORLDS[w]?.code || w} ${R.Commissions.WORLDS[w]?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 900);
    }

    // ---- 畫面 ----
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1a120c"; ctx.fillRect(x0 - 200, y0 - 200, MAP.w + 400, MAP.h + 400);
      for (let j = 0, y = 240; y < MAP.h; j++, y += 50) for (let i = 0, x = 0; x < MAP.w; i++, x += 100) { ctx.fillStyle = (i + j) % 2 ? "#6a4a2a" : "#5e4024"; ctx.fillRect(x + (j % 2) * 50, y, 100, 50); }      // 木地板
      ctx.fillStyle = "#3a2618"; ctx.fillRect(0, 0, MAP.w, 240); for (let x = 0; x < MAP.w; x += 160) { ctx.fillStyle = "#2a1a10"; ctx.fillRect(x, 0, 6, 240); }
      api.text("珍寶回收", MAP.w / 2, 60, "#f4d48a", 40, 900);
      api.text("什麼時空的東西都收・什麼時空的東西都賣", MAP.w / 2, 104, "#c8a878", 16, 700);
      // 牆上掛滿各個時空的雜物（剪影）
      for (let i = 0; i < 14; i++) { const x = 60 + i * 110, y = 150 + (i % 3) * 18; ctx.fillStyle = ["#8a6a3a", "#5a7a8a", "#8a3a3a", "#6a8a4a"][i % 4]; ctx.beginPath(); if (i % 3 === 0) ctx.arc(x, y, 16, 0, Math.PI * 2); else if (i % 3 === 1) ctx.rect(x - 14, y - 18, 28, 36); else { ctx.moveTo(x, y - 20); ctx.lineTo(x + 16, y + 14); ctx.lineTo(x - 16, y + 14); } ctx.fill(); }
      // 收購櫃台（西）
      const S = MAP.sellDesk; ctx.fillStyle = "#8a5a2a"; ctx.fillRect(S.x, S.y, S.w, S.h); ctx.fillStyle = "#c8a040"; ctx.fillRect(S.x + S.w - 10, S.y, 10, S.h);
      ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.arc(S.x + 60, S.y + 60, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#5a3a1a"; ctx.fillRect(S.x + 56, S.y + 30, 8, 60);      // 天秤
      api.text(D().counters.sell.name, S.x + S.w / 2, S.y - 22, "#f4d48a", 18, 900);
      // 福袋架（北）
      const F = MAP.shelf; ctx.fillStyle = "#5a3a1e"; ctx.fillRect(F.x, F.y, F.w, F.h); ctx.fillStyle = "#3a2410"; ctx.fillRect(F.x, F.y + F.h - 14, F.w, 14);
      (q.shelf || []).forEach((s, i) => { const x = F.x + 80 + i * 160, y = F.y + 40; if (s.sold) return; ctx.fillStyle = ["#c8302a", "#2a6ab8", "#c8a030"][i]; ctx.beginPath(); ctx.moveTo(x - 30, y + 30); ctx.quadraticCurveTo(x - 36, y - 20, x, y - 26); ctx.quadraticCurveTo(x + 36, y - 20, x + 30, y + 30); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#f4ecd8"; ctx.fillRect(x - 18, y - 30, 36, 8); api.text("福", x, y + 6, "#f4ecd8", 20, 900); });
      api.text(D().counters.buy.name, F.x + F.w / 2, F.y + F.h + 26, "#f4d48a", 18, 900);
      // 拍賣台（東）
      const A = MAP.stage; ctx.fillStyle = "#6a1a1a"; ctx.fillRect(A.x, A.y, A.w, A.h); ctx.fillStyle = "#c8a040"; ctx.fillRect(A.x, A.y, A.w, 12); ctx.fillRect(A.x, A.y + A.h - 12, A.w, 12);
      if (q.auction && !q.auction.done) { const t = I.get(q.auction.id); ctx.fillStyle = "rgba(255,240,180," + (0.25 + 0.15 * Math.sin(now / 300)) + ")"; ctx.beginPath(); ctx.arc(A.x + A.w / 2, A.y + 90, 60, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ecd8"; ctx.fillRect(A.x + A.w / 2 - 34, A.y + 60, 68, 60); api.text("？", A.x + A.w / 2, A.y + 92, "#6a1a1a", 34, 900); api.text(t?.name || "", A.x + A.w / 2, A.y + A.h + 26, "#fff4d0", 15, 900); }
      ctx.fillStyle = "#3a2410"; ctx.fillRect(A.x - 50, A.y + 60, 30, 70); ctx.fillStyle = "#c8a040"; ctx.fillRect(A.x - 56, A.y + 52, 42, 10);      // 講台
      api.text(D().counters.auction.name, A.x + A.w / 2, A.y - 22, "#f4d48a", 18, 900);
      // 掛滿鑰匙的門（西南）
      const Dd = MAP.door; ctx.fillStyle = "#3a2a1a"; ctx.fillRect(Dd.x - 40, Dd.y - 100, 80, 140); ctx.fillStyle = "#5a3a1e"; ctx.fillRect(Dd.x - 32, Dd.y - 92, 64, 124);
      for (let k = 0; k < 9; k++) { const kx = Dd.x - 24 + (k % 3) * 24, ky = Dd.y - 76 + Math.floor(k / 3) * 30 + Math.sin(now / 300 + k) * 2; ctx.strokeStyle = ["#c8a040", "#b8b8c8", "#c87a3a"][k % 3]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(kx, ky, 5, 0, Math.PI * 2); ctx.moveTo(kx, ky + 5); ctx.lineTo(kx, ky + 18); ctx.lineTo(kx + 5, ky + 18); ctx.stroke(); }
      if (dist(me.x, me.y, Dd.x, Dd.y) < 220) api.text("隨機離開 ◀", Dd.x + 10, Dd.y - 118, "#f4d48a", 14, 900);
      ctx.fillStyle = "#3a2618"; ctx.fillRect(730, MAP.h - 40, 140, 40);
    }
    return {
      drawFloor,
      talk(n) {
        if (n.id === "owner") { sellPanel(Math.random() < 0.5 ? pick(D().owner.lines) : D().owner.greet); return true; }
        if (n.id.startsWith("bid")) { const b0 = D().bidders[+n.id.slice(3)]; api.dlg(b0.name, who(b0), "……（看著拍賣台，沒有理你）"); return true; }
        return false;
      },
      click(p) {
        const S = MAP.sellDesk, F = MAP.shelf, A = MAP.stage, Dd = MAP.door;
        if (p.x > S.x - 20 && p.x < S.x + S.w + 20 && p.y > S.y - 20 && p.y < S.y + S.h + 20) { api.goTo({ x: S.x + S.w + 60, y: S.y + S.h / 2 }, { type: "hook", reach: 60, fn: () => sellPanel() }); return true; }
        if (p.x > F.x - 20 && p.x < F.x + F.w + 20 && p.y > F.y - 30 && p.y < F.y + F.h + 30) { api.goTo({ x: F.x + F.w / 2, y: F.y + F.h + 60 }, { type: "hook", reach: 60, fn: () => buyPanel() }); return true; }
        if (p.x > A.x - 60 && p.x < A.x + A.w + 20 && p.y > A.y - 20 && p.y < A.y + A.h + 20) { api.goTo({ x: A.x - 90, y: A.y + A.h / 2 + 40 }, { type: "hook", reach: 70, fn: () => aucPanel() }); return true; }
        if (Math.abs(p.x - Dd.x) < 50 && Math.abs(p.y - Dd.y + 30) < 90) { api.goTo({ x: Dd.x + 80, y: Dd.y }, { type: "hook", reach: 60, fn: () => api.dlg("掛滿鑰匙的門", who(), esc(D().door), `<button type="button" class="primary" data-act="rcDoor">推門離開</button><button type="button" class="ghost" data-close>再逛逛</button>`) }); return true; }
        return false;
      },
      act(a, b) {
        if (a === "rcSell") { sell(b.dataset.id, b.dataset.from); return true; }
        if (a === "rcBuy") { buy(b.dataset.id); return true; }
        if (a === "rcBid") { bid(); return true; }
        if (a === "rcPass") { pass(); return true; }
        if (a === "rcDoor") { api.closePanel?.(); door(); return true; }
        return false;
      },
      mini(dot) { dot(MAP.sellDesk.x + 60, MAP.sellDesk.y + 150, 5, "#f4d48a"); dot(MAP.shelf.x + 240, MAP.shelf.y + 45, 5, "#f4d48a"); dot(MAP.stage.x + 120, MAP.stage.y + 100, 5, "#f4d48a"); dot(MAP.door.x, MAP.door.y, 5, "#c8a040"); },
    };
  };
})();
