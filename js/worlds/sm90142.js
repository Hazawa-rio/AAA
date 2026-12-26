/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/sm90142.js": "20261226191702" });
// #SM90142 大採購的地方（A 級；使用者 12/26）
//   使用者的設定（原文）：大型超市 從結帳的櫃檯窗口進入 櫃檯窗口有三滾閘 進去後拿一個購物車 這裡賣非常多東西 很多貨價
//     能找到食物 道具 寶物 角色增幅寶物 甚至通往高等時空的鑰匙  但價格又是一回事 在這裡必須填滿購物車並買下來
//     為了把控價格 玩家需要去找沒用的低價物品購買 才能把想買的東西帶出去
//     如果錢不夠買東西車裡的東西出去只能從後門隨機離開 本來就不夠買就進不去三滾閘 前門離開
//   規則：
//     三滾閘：錢包至少要付得起「用這一次店裡最便宜的東西塞滿一台購物車」的錢，才轉得動（只進不出）
//     購物車要剛好裝滿（data cart.cap 格）才能結帳；付得起才放行，東西才是你的（沒付錢的東西一直放在車上，不會進行囊）
//     雜物、日用品的便宜貨：結帳之後丟進回收箱（只是用來塞滿購物車的）
//     出去：結帳之後從前門（自動門外面挑一個地方）；付不起＝只能從倉庫的後門隨機離開（車上的東西留下）
//     每次來：貨架上擺什麼、價格（特價、漲價、沒有標價）、雜物散在哪裡都不一樣
//   沒有魔物、沒有委託
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.SM90142;
  if (!MAP) return;
  const D = () => R.Data.get("market");
  MAP.normalized = () => true;
  MAP.normalizeText = (trip) => {
    const sm = trip.run?.sm;
    if (!sm?.in && !sm?.paid) return "從櫃台的三滾閘進去，推一台購物車";
    if (sm.paid) return "結帳完成。從前門離開";
    return `把購物車裝滿、付得起錢再結帳（${sm.items.reduce((a, u) => a + (u.s || 1), 0)} / ${D().cart.cap} 格）`;
  };
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  R.WorldHooks.SM90142 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), DD = D(), L = DD.lines, CAP = DD.cart.cap;
    const BAG = R.Bag, IT = R.Items;
    const enterable = (w) => !!R.Commissions?.WORLDS[w] && R.Commissions.WORLDS[w].ready !== false && !!R.MAPS?.[w];

    // ===== 商品：sku＝「種類:代號」 =====
    //   i:道具（行囊）、t:寶物、j:雜物、f:便宜貨（日用品）
    const JUNK = Object.fromEntries(DD.junk.map((j) => [j.id, j])), FILL = Object.fromEntries(DD.fillers.map((j) => [j.id, j]));
    const GOODS = {}; for (const g of [...DD.goods, ...DD.keys]) GOODS[g.item] = g;
    function info(sku) {
      const [k, id] = sku.split(":");
      if (k === "j" || k === "f") { const j = (k === "j" ? JUNK : FILL)[id]; return { kind: k, name: j.name, desc: j.desc, slots: j.slots, icon: R.ItemIcons?.svg(j.glyph, j.color) || "" }; }
      if (k === "t") { const t = IT.LIST[id]; return { kind: k, name: t?.name || id, desc: t?.desc || "", slots: 1, icon: `<i class="sm-ticon">${t?.icon || ""}</i>`, rarity: t?.rarity }; }
      const it = BAG.get(id); return { kind: "i", name: it?.name || id, desc: it?.desc || "", slots: GOODS[id]?.slots || 1, icon: BAG.icon(id), key: DD.keys.some((b) => b.item === id) };
    }

    // ===== 這一次來的狀態 =====
    let sm = run.sm;
    if (!sm) {
      const P = DD.price, prices = {}, tag = {}, mark = {}, stock = {};
      const roll = (sku, base, noTag) => {
        let f = P.min + Math.random() * (P.max - P.min), m = "";
        const r = Math.random(); if (r < P.sale) { f = 0.5; m = "sale"; } else if (r < P.sale + P.hike) { f = 1.7; m = "hike"; }
        prices[sku] = Math.max(1, Math.round(base * f)); mark[sku] = m; tag[sku] = noTag ? true : Math.random() >= P.untag;
        const it = sku.startsWith("i:") ? BAG.get(sku.slice(2)) : null; if (it?.sell && prices[sku] <= it.sell) prices[sku] = it.sell + 1 + Math.round(Math.random() * 5);   // 不能低於賣價（不能轉手賺錢）
      };
      for (const g of DD.goods) roll(`i:${g.item}`, g.price);
      const keys = DD.keys.filter((k) => { const it = BAG.get(k.item); return it && (!it.entry || enterable(it.entry)); });
      for (const g of keys) roll(`i:${g.item}`, g.price);
      for (const f of DD.fillers) roll(`f:${f.id}`, f.price, true);
      for (const j of DD.junk) { prices[`j:${j.id}`] = Math.max(1, j.price + rint(-1, 1)); tag[`j:${j.id}`] = true; mark[`j:${j.id}`] = ""; }
      // 貨架：照種類挑幾樣
      const byCat = (c) => [...DD.goods.filter((g) => g.cat === c).map((g) => `i:${g.item}`), ...DD.fillers.filter((f) => f.cat === c).map((f) => `f:${f.id}`)];
      for (const g of [...MAP.gondolas, MAP.fridge]) { const L2 = shuffle(byCat(g.cat)).slice(0, 4); stock[g.id] = Object.fromEntries(L2.map((s) => [s, s.startsWith("f:") ? rint(2, 3) : rint(1, 3)])); }
      stock.keys = Object.fromEntries(keys.map((k) => [`i:${k.item}`, rint(1, 2)]));
      // 今日特價專櫃：挑幾樣一般商品打 5 折
      const deals = shuffle(DD.goods).slice(0, DD.deals.count);
      for (const g of deals) { const k = `i:${g.item}`; prices[k] = Math.max(1, Math.round(g.price * 0.5)); mark[k] = "sale"; tag[k] = true; const it = BAG.get(g.item); if (it?.sell && prices[k] <= it.sell) prices[k] = it.sell + 1; }
      stock.boost = Object.fromEntries(deals.map((g) => [`i:${g.item}`, rint(1, 2)]));
      // 精品玻璃櫃：還沒有的寶物
      const have = R.Progress?.load(api.CH.id).items || [];
      const pool = Object.keys(IT.LIST).filter((id) => { const t = IT.LIST[id]; return t && !have.includes(id) && !(DD.treasures.exclude || []).includes(id) && !t.sig && !t.shop && !t.plush && !t.handCannon && !id.startsWith("cx_") && DD.treasures.price[t.rarity]; });
      const ts = shuffle(pool).slice(0, DD.treasures.count);
      stock.cases = Object.fromEntries(ts.map((id) => [`t:${id}`, 1]));
      for (const id of ts) roll(`t:${id}`, DD.treasures.price[IT.LIST[id].rarity]);
      // 雜物：隨機散在幾個地方
      const spots = shuffle(MAP.junkSpots).slice(0, DD.junkPerVisit), js = shuffle(DD.junk.map((j) => j.id));
      spots.forEach(([id], i) => { stock[id] = { [`j:${js[i % js.length]}`]: Math.random() < 0.2 ? 2 : 1 }; });
      sm = run.sm = { in: false, cart: false, paid: false, items: [], prices, tag, mark, stock, seen: {} };
      save();
      setTimeout(() => toast(L.arrive), 1400);
    }
    const used = () => sm.items.reduce((a, u) => a + u.s, 0);
    const known = (sku) => sm.tag[sku] || sm.seen[sku];
    const total = (all) => sm.items.reduce((a, u) => a + (all || known(u.sku) ? sm.prices[u.sku] : 0), 0);
    // 三滾閘的門檻：用店裡現在還有的東西，剛好塞滿一台購物車最少要多少錢（知道價格的東西才算）
    function minFill() {
      const units = [];
      for (const st of Object.values(sm.stock)) for (const [sku, n] of Object.entries(st)) if (known(sku)) for (let i = 0; i < n; i++) units.push([info(sku).slots, sm.prices[sku]]);
      const best = Array(CAP + 1).fill(Infinity); best[0] = 0;
      for (const [s, p] of units) for (let c = CAP; c >= s; c--) if (best[c - s] + p < best[c]) best[c] = best[c - s] + p;
      return best[CAP];
    }

    // ===== 畫面上的購物車面板 =====
    let el = document.getElementById("smHud");
    if (!el) {
      el = document.createElement("div"); el.id = "smHud"; el.className = "sm-hud";
      el.innerHTML = `<div class="sm-row"><b>購物車</b><span class="sm-slots"></span></div><div class="sm-bar"></div><div class="sm-sum"></div><button type="button" data-sm="cart">看購物車</button>`;
      document.body.appendChild(el);
      el.addEventListener("click", (e) => { if (e.target.closest("[data-sm=cart]")) openCart(); });
    }
    function hud() {
      el.style.display = sm.in && sm.cart ? "" : "none";
      const u = used(), unk = sm.items.filter((x) => !known(x.sku)).length;
      el.querySelector(".sm-slots").textContent = `${u} / ${CAP} 格`;
      el.querySelector(".sm-bar").innerHTML = Array.from({ length: CAP }, (_, i) => `<i class="${i < u ? "on" : ""}"></i>`).join("");
      const t = total(false), over = t > run.gold;
      el.querySelector(".sm-sum").innerHTML = `標價合計 <b class="${over ? "over" : ""}">${t}</b>${unk ? `＋未標價 ${unk} 件` : ""}<br>錢包 <b>${run.gold}</b> 金幣`;
    }

    // ===== 貨架的面板 =====
    function priceTag(sku) {
      if (!known(sku)) return `<em class="sm-p unk">未標價</em>`;
      const m = sm.mark[sku];
      return `<em class="sm-p ${m}">${sm.prices[sku]} 金幣${m === "sale" ? "（特價）" : m === "hike" ? "（漲價）" : ""}</em>`;
    }
    let shelfOpen = null;
    function openShelf(loc, title) {
      shelfOpen = { loc, title };
      const st = sm.stock[loc] || {}, list = Object.entries(st).filter(([, n]) => n > 0);
      const rows = list.length ? list.map(([sku, n]) => { const I = info(sku);
        return `<div class="shop-row sm-item">${I.icon}<span><b>${esc(I.name)} <small>×${n}</small></b><small>${esc(I.desc)}</small><small class="sm-meta">佔 ${I.slots} 格${I.key ? "・通往高等時空" : ""}${I.kind === "j" || I.kind === "f" ? "・結帳後回收" : ""}</small></span>${priceTag(sku)}
          <button type="button" class="primary" data-act="smTake" data-loc="${loc}" data-sku="${sku}" ${!sm.cart || used() + I.slots > CAP ? "disabled" : ""}>放進車裡</button></div>`; }).join("")
        : `<p class="wx-p">這裡已經空了。</p>`;
      api.openPanel(title, `${!sm.cart ? `<p class="tv-note">${esc(L.noCart)}</p>` : `<p class="tv-note">購物車 ${used()} / ${CAP} 格・錢包 ${run.gold} 金幣</p>`}<div class="shop">${rows}</div>`);
    }
    function openCart() {
      shelfOpen = null;
      const g = {}; sm.items.forEach((u, i) => { (g[u.sku] = g[u.sku] || []).push(i); });
      const rows = Object.entries(g).map(([sku, ix]) => { const I = info(sku);
        return `<div class="shop-row sm-item">${I.icon}<span><b>${esc(I.name)} <small>×${ix.length}</small></b><small class="sm-meta">佔 ${I.slots * ix.length} 格</small></span>${priceTag(sku)}<button type="button" class="ghost" data-act="smPut" data-i="${ix[ix.length - 1]}">放回去</button></div>`; }).join("") || `<p class="wx-p">車裡是空的。</p>`;
      const unk = sm.items.filter((x) => !known(x.sku)).length;
      api.openPanel("購物車", `<p class="tv-note">${used()} / ${CAP} 格・標價合計 ${total(false)} 金幣${unk ? `（另有 ${unk} 件沒有標價）` : ""}・錢包 ${run.gold} 金幣</p><div class="shop">${rows}</div><p class="tv-note">放回去的東西會自己回到原本的貨架。</p>`);
    }
    function take(loc, sku) {
      const st = sm.stock[loc]; if (!sm.cart || !st?.[sku]) return;
      const I = info(sku); if (used() + I.slots > CAP) return toast(L.full);
      if (I.kind === "t" && sm.items.some((u) => u.sku === sku)) return;
      st[sku]--; sm.items.push({ sku, loc, s: I.slots }); save(); hud();
    }
    function put(i) { const u = sm.items[i]; if (!u) return; sm.items.splice(i, 1); const st = (sm.stock[u.loc] = sm.stock[u.loc] || {}); st[u.sku] = (st[u.sku] || 0) + 1; save(); hud(); }

    // ===== 三滾閘、推車、收銀台、門 =====
    function gate() {
      if (sm.in) return toast("三滾閘只進不出。");
      if (sm.paid) return toast("你已經結過帳了。");
      const need = minFill();
      if (!isFinite(need) || run.gold < need) return api.dlg("三滾閘", { name: "三滾閘", face: "閘", color: "#5a6a7a" }, `${esc(L.gateNo)}<br><small>最少要 ${isFinite(need) ? need : "？"} 金幣；你有 ${run.gold} 金幣。進不去的話，只能從前門離開。</small>`, "", "", true);
      sm.in = true; me.x = MAP.inside.x; me.y = MAP.inside.y; me.target = null; api.resetPaths?.(); save(); hud(); api.renderHud();
      api.sfx?.("sounds/rope-tighten.mp3"); toast(L.gateOk);
    }
    function takeCart() {
      if (sm.cart) return toast("你已經有一台購物車了。");
      sm.cart = true; save(); hud(); api.renderHud(); toast(L.takeCart);
    }
    function checkout(till) {
      if (!sm.in) return toast(sm.paid ? "謝謝光臨。" : "收銀台在櫃台裡面。要進去，請走中間的三滾閘。");
      if (!sm.cart) return toast(L.noCart);
      if (used() < CAP) return api.dlg("收銀台", { name: "收銀機", face: "收", color: "#3a7a5a" }, `${esc(L.notFull)}<br><small>現在 ${used()} / ${CAP} 格。</small>`, "", "", true);
      // 刷條碼：沒有標價的東西現在才知道多少錢
      const fresh = [...new Set(sm.items.map((u) => u.sku).filter((s) => !known(s)))];
      for (const s of fresh) sm.seen[s] = 1;
      const sum = total(true);
      const lines = fresh.map((s) => `${esc(info(s).name)}：${sm.prices[s]} 金幣`).join("<br>");
      if (sum > run.gold) { save(); hud(); return api.dlg("收銀台", { name: "收銀機", face: "收", color: "#3a7a5a" }, `${fresh.length ? `刷到沒有標價的東西：<br>${lines}<br><br>` : ""}合計 <b>${sum}</b> 金幣。${esc(L.poor)}<br><small>你有 ${run.gold} 金幣。付不起的話，只能從倉庫的後門離開（東西留下）。</small>`, "", "", true); }
      // 放得下嗎（行囊、寶物欄）——全部放得下才收錢
      const bag = JSON.parse(JSON.stringify(run.items)), cnt = {}, ts = [];
      for (const u of sm.items) { const [k, id] = u.sku.split(":"); if (k === "i") cnt[id] = (cnt[id] || 0) + 1; if (k === "t") ts.push(id); }
      for (const [id, n] of Object.entries(cnt)) if (BAG.add(bag, id, n) < n) return api.dlg("收銀台", { name: "收銀機", face: "收", color: "#3a7a5a" }, `你的行囊放不下「${esc(BAG.get(id).name)}」。<br><small>先整理行囊（或把它放回去）再來結帳。</small>`, "", "", true);
      if (ts.length) {
        const b = R.Progress.load(api.CH.id), own = b.items || [];
        if (own.length + ts.length > IT.SLOTS) return api.dlg("收銀台", { name: "收銀機", face: "收", color: "#3a7a5a" }, `你的寶物欄放不下 ${ts.length} 件寶物（還剩 ${IT.SLOTS - own.length} 格）。`, "", "", true);
      }
      // 付錢
      run.gold -= sum;
      run.items = bag;
      const got = ts.map((id) => IT.give(api.CH.id, id).text).filter(Boolean);
      const junk = sm.items.filter((u) => /^[jf]:/.test(u.sku)).length;
      sm.paid = true; sm.in = false; sm.items = []; sm.cart = false;
      me.x = till.x; me.y = MAP.outside.y; me.target = null; api.resetPaths?.();
      save(); hud(); api.renderHud();
      api.sfx?.("sounds/coin-toss.mp3");
      api.dlg("收銀台", { name: "收銀機", face: "收", color: "#3a7a5a" }, `${fresh.length ? `刷到沒有標價的東西：<br>${lines}<br><br>` : ""}合計 <b>${sum}</b> 金幣。${esc(L.paid)}<br><small>${[...Object.entries(cnt).map(([id, n]) => `${BAG.get(id).name} ×${n}`), ...got].map(esc).join("、")}${junk ? `<br>（${junk} 件雜物丟進了回收箱）` : ""}</small>`, "", "", true);
    }
    let leaving = false, armed = { front: false, back: false };
    function frontDoor() {
      if (sm.in) return;
      const pool = shuffle(R.Transit?.randomPool("SM90142", ["SM90142"]) || []).slice(0, 3);
      if (!pool.length) return toast("自動門外面什麼都沒有。");
      api.openPanel("前門（自動門）", `<p class="wx-p">${esc(L.front)}三個方向，選一個。</p><div class="tv-row" style="flex-wrap:wrap">${pool.map((to) => `<button type="button" class="primary" data-act="smGo" data-to="${to}">${esc(R.Transit.code?.(to) || to)} ${esc(R.Transit.name?.(to) || "")}</button>`).join("")}</div>`);
    }
    function backDoor() {
      if (leaving) return;
      api.dlg("後門・員工通道", { name: "後門", face: "門", color: "#8a6a4a" }, `${esc(L.back)}${sm.items.length ? `<br><small>車上有 ${sm.items.length} 件東西會留下。</small>` : ""}`, `<button type="button" class="primary" data-act="smBack">從後門出去</button><button type="button" class="ghost" data-close>算了</button>`, "", true);
    }
    function go(to) {
      if (leaving || !to) return; leaving = true;
      setTimeout(() => R.Transit.go(trip, run, to), 600);
    }

    // ===== 點東西 =====
    const inR = (p, r, m = 16) => p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m;
    function stand(r) {          // 長條的貨架：站在離你比較近的那一側
      if (r.h > r.w) { const x = me.x < r.x + r.w / 2 ? r.x - 40 : r.x + r.w + 40; return { x, y: Math.max(r.y + 30, Math.min(r.y + r.h - 30, me.y)) }; }
      const y = me.y < r.y + r.h / 2 ? r.y - 40 : r.y + r.h + 40; return { x: Math.max(r.x + 30, Math.min(r.x + r.w - 30, me.x)), y };
    }
    const reach = (pt, fn) => api.goTo(pt, { type: "hook", reach: 60, fn });
    function click(p) {
      const outside = me.y > MAP.CY;
      for (const g of MAP.gates) if (dist(p.x, p.y, g.x, g.y) < 60) { reach({ x: g.x, y: outside ? MAP.outside.y : MAP.inside.y }, gate); return true; }
      for (const t of MAP.tills) if (Math.abs(p.x - t.x) < 90 && Math.abs(p.y - MAP.CY) < 70) { reach({ x: t.x, y: outside ? MAP.outside.y : MAP.inside.y }, () => checkout(t)); return true; }
      if (outside) { if (dist(p.x, p.y, MAP.front.x, MAP.front.y) < 120) { reach(MAP.front, frontDoor); return true; } return false; }
      if (inR(p, MAP.corral)) { reach({ x: Math.max(MAP.corral.x, Math.min(MAP.corral.x + MAP.corral.w, p.x)), y: MAP.corral.y - 40 }, takeCart); return true; }
      if (dist(p.x, p.y, MAP.back.x, MAP.back.y) < 90) { reach(MAP.back, backDoor); return true; }
      // 雜物的地點（比貨架優先：貨架底層）
      for (const [id, name, x, y] of MAP.junkSpots) if (sm.stock[id] && Object.values(sm.stock[id]).some((n) => n > 0) && dist(p.x, p.y, x, y) < 50) { reach({ x, y }, () => openShelf(id, name)); return true; }
      for (const g of MAP.gondolas) if (inR(p, g)) { reach(stand(g), () => openShelf(g.id, `${g.label} 號貨架・${DD.cats[g.cat]}`)); return true; }
      if (inR(p, MAP.fridge)) { reach(stand(MAP.fridge), () => openShelf("fridge", "冷藏櫃・生鮮")); return true; }
      if (inR(p, MAP.cases)) { reach(stand(MAP.cases), () => openShelf("cases", "精品玻璃櫃")); return true; }
      if (inR(p, MAP.keyDesk)) { reach(stand(MAP.keyDesk), () => openShelf("keys", "鑰匙櫃台・通往高等時空")); return true; }
      if (inR(p, MAP.boost)) { reach(stand(MAP.boost), () => openShelf("boost", "今日特價專櫃")); return true; }
      return false;
    }
    function act(a, b) {
      if (a === "smTake") { take(b.dataset.loc, b.dataset.sku); if (shelfOpen) openShelf(shelfOpen.loc, shelfOpen.title); return true; }
      if (a === "smPut") { put(Number(b.dataset.i)); openCart(); return true; }
      if (a === "smGo") { api.closePanel(); go(b.dataset.to); return true; }
      if (a === "smBack") {
        api.closePanel();
        const pool = R.Transit?.randomPool("SM90142", ["SM90142"]) || [];
        if (!pool.length) return toast("後門外面什麼都沒有。"), true;
        sm.items = []; sm.cart = false; sm.in = false; save();
        toast("推開員工通道的門——外面不是卸貨區。"); go(pick(pool)); return true;
      }
      return false;
    }

    // ===== 每一幀 =====
    let paT = 20 + Math.random() * 20;
    function update(dt) {
      if (api.isBusy()) return;
      if ((paT -= dt) <= 0) { paT = 45 + Math.random() * 30; toast(`（廣播）${pick(L.pa)}`); }
      // 門：走到門口就問
      for (const [k, p, fn] of [["front", MAP.front, frontDoor], ["back", MAP.back, backDoor]]) {
        const d = dist(me.x, me.y, p.x, p.y);
        if (d > 160) armed[k] = true;
        if (armed[k] && d < 70) { armed[k] = false; fn(); }
      }
    }

    // ===== 畫圖 =====
    const inView = (r) => r.x + r.w > me.x - 800 && r.x < me.x + 800 && r.y + r.h > me.y - 500 && r.y < me.y + 500;
    const COLS = ["#d84a3a", "#3a7ad8", "#e8b83a", "#4aa85a", "#a85ad8", "#e87a3a", "#3ab8b8"];
    function sign(x, y, t, bg = "#c8202a", fg = "#fff", w = 150) { ctx.fillStyle = bg; api.rr(x - w / 2, y - 15, w, 30, 6); ctx.fill(); api.text(t, x, y, fg, 14, 900); }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1a1c20"; ctx.fillRect(x0 - 2000, y0 - 2000, 9000, 9000);
      // 賣場的地板（白色磁磚）
      ctx.fillStyle = "#f2f0ea"; ctx.fillRect(0, 0, MAP.w, MAP.h);
      ctx.strokeStyle = "rgba(170,165,150,.25)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = Math.floor(x0 / 80) * 80; x < x0 + 1400; x += 80) { ctx.moveTo(x, Math.max(0, y0 - 100)); ctx.lineTo(x, Math.min(MAP.h, y0 + 900)); }
      for (let y = Math.floor(y0 / 80) * 80; y < y0 + 900; y += 80) { ctx.moveTo(Math.max(0, x0 - 100), y); ctx.lineTo(Math.min(MAP.w, x0 + 1400), y); }
      ctx.stroke();
      // 門口大廳（灰色地墊）
      ctx.fillStyle = "#d8d4ca"; ctx.fillRect(40, MAP.CY + 30, MAP.w - 80, MAP.h - MAP.CY - 70);
      ctx.fillStyle = "#6a6a72"; ctx.fillRect(MAP.front.x - 120, MAP.h - 70, 240, 40); ctx.fillStyle = "#9ad0e8"; ctx.fillRect(MAP.front.x - 110, MAP.h - 64, 105, 28); ctx.fillRect(MAP.front.x + 5, MAP.h - 64, 105, 28);
      sign(MAP.front.x, MAP.h - 100, sm.in ? "前門（櫃台外面）" : "前門・自動門", "#2a5aa8");
      // 倉庫
      const S = MAP.store; ctx.fillStyle = "#cfc8b8"; ctx.fillRect(S.x, S.y, S.w, S.h);
      ctx.strokeStyle = "#e8b83a"; ctx.lineWidth = 6; ctx.setLineDash([18, 12]); ctx.strokeRect(S.x + 10, S.y + 10, S.w - 20, S.h - 20); ctx.setLineDash([]);
      for (const c of MAP.crates) { ctx.fillStyle = "#c8a070"; ctx.fillRect(c.x, c.y, c.w, c.h); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 3; ctx.strokeRect(c.x, c.y, c.w, c.h); ctx.beginPath(); ctx.moveTo(c.x, c.y + c.h / 2); ctx.lineTo(c.x + c.w, c.y + c.h / 2); ctx.stroke(); }
      for (const r of MAP.solids.slice(-2)) { ctx.fillStyle = "#e4e0d6"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "#9a968e"; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); }
      sign(S.x + S.w / 2, S.y + S.h + 50, "倉庫・員工專用", "#5a5a64");
      ctx.fillStyle = "#6a5a4a"; ctx.fillRect(MAP.back.x - 50, 40, 100, 30); api.text("後門", MAP.back.x, 100, "#6a5a4a", 13, 900);
      // 貨架
      for (const g of MAP.gondolas) if (inView(g)) {
        ctx.fillStyle = "#b8bcc4"; ctx.fillRect(g.x, g.y, g.w, g.h); ctx.fillStyle = "#e4e6ea"; ctx.fillRect(g.x + g.w / 2 - 3, g.y, 6, g.h);
        let k = g.x.toString().length + g.y; for (let y = g.y + 12; y < g.y + g.h - 12; y += 26) { for (const side of [0, 1]) { k = (k * 7 + 3) % 97; ctx.fillStyle = COLS[k % COLS.length]; ctx.fillRect(g.x + 6 + side * (g.w / 2), y, g.w / 2 - 12, 18); } }
        ctx.strokeStyle = "#7a7e88"; ctx.lineWidth = 2; ctx.strokeRect(g.x, g.y, g.w, g.h);
        sign(g.x + g.w / 2, g.y - 26, `${g.label}・${DD.cats[g.cat]}`, "#c8202a", "#fff", 130);
      }
      // 冷藏櫃（玻璃門）
      const F = MAP.fridge; ctx.fillStyle = "#cfe4ee"; ctx.fillRect(F.x, F.y, F.w, F.h); for (let y = F.y; y < F.y + F.h; y += 120) { ctx.strokeStyle = "#7aa8c0"; ctx.lineWidth = 3; ctx.strokeRect(F.x + 6, y + 6, F.w - 12, 108); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(F.x + 14, y + 14, 10, 90); }
      sign(F.x + F.w / 2 + 40, F.y - 26, "冷藏櫃・生鮮", "#2a8ac8", "#fff", 130);
      // 精品玻璃櫃（寶物）、鑰匙櫃台、今日特價專櫃
      const C = MAP.cases; ctx.fillStyle = "#3a3440"; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.fillStyle = "rgba(200,230,255,.55)"; ctx.fillRect(C.x + 8, C.y + 8, C.w - 16, C.h - 30);
      Object.keys(sm.stock.cases || {}).forEach((sku, i, a) => { if (!sm.stock.cases[sku]) return; const x = C.x + ((i + 0.5) * C.w) / a.length, tw = 0.5 + 0.5 * Math.sin(now / 300 + i); ctx.fillStyle = `rgba(255,230,140,${0.4 + 0.4 * tw})`; ctx.beginPath(); ctx.arc(x, C.y + 34, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4c430"; ctx.fillRect(x - 6, C.y + 28, 12, 12); });
      sign(C.x + C.w / 2, C.y + C.h + 30, "精品玻璃櫃", "#3a3440", "#f4d860", 150);
      const K = MAP.keyDesk; ctx.fillStyle = "#6a4a2a"; ctx.fillRect(K.x, K.y, K.w, K.h); for (let i = 0; i < 8; i++) { ctx.fillStyle = "#e8c040"; ctx.beginPath(); ctx.arc(K.x + 40 + i * 60, K.y + 30, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(K.x + 38 + i * 60, K.y + 34, 4, 22); }
      sign(K.x + K.w / 2, K.y + K.h + 30, "鑰匙・通往高等時空", "#6a4a2a", "#f4d860", 190);
      const B = MAP.boost; ctx.fillStyle = "#e85a3a"; ctx.fillRect(B.x, B.y, B.w, B.h); for (let i = 0; i < 5; i++) { ctx.fillStyle = ["#d8a040", "#e8603a", "#5ad83a", "#e8e8f0", "#3a7ad8"][i]; ctx.fillRect(B.x + 30 + i * 68, B.y + 18, 40, 52); }
      sign(B.x + B.w / 2, B.y + B.h + 30, "今日特價", "#e85a3a", "#fff", 150);
      // 清倉花車、試吃攤、失物招領
      for (const b of MAP.bins) { ctx.fillStyle = "#b8c0c8"; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = "#6a7480"; ctx.lineWidth = 2; for (let x = b.x; x <= b.x + b.w; x += 14) { ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x, b.y + b.h); ctx.stroke(); } ctx.fillStyle = "#f4d030"; ctx.fillRect(b.x + 10, b.y - 26, b.w - 20, 20); api.text("清倉", b.x + b.w / 2, b.y - 16, "#c8202a", 12, 900); }
      const SA = MAP.sample; ctx.fillStyle = "#f4f2ee"; ctx.fillRect(SA.x, SA.y, SA.w, SA.h); ctx.strokeStyle = "#c8202a"; ctx.lineWidth = 3; ctx.strokeRect(SA.x, SA.y, SA.w, SA.h); api.text("試吃", SA.x + SA.w / 2, SA.y - 14, "#c8202a", 13, 900);
      const LO = MAP.lost; ctx.fillStyle = "#8a7a5a"; ctx.fillRect(LO.x, LO.y, LO.w, LO.h); api.text("失物招領", LO.x + LO.w / 2, LO.y - 14, "#5a4a2a", 13, 900);
      // 推車區
      const CO = MAP.corral; ctx.strokeStyle = "#9aa4ae"; ctx.lineWidth = 4; ctx.strokeRect(CO.x, CO.y, CO.w, CO.h);
      for (let i = 0; i < 5; i++) cart(CO.x + 40 + i * 58, CO.y + 32, 0.8, false);
      api.text(sm.cart || !sm.in ? "推車區" : "推車區 ▼ 推一台", CO.x + CO.w / 2, CO.y - 18, "#3a4a5a", 13, 900);
      // 雜物：地點上露出一點點東西（走近才看得到名字）
      for (const [id, name, x, y] of MAP.junkSpots) { const st = sm.stock[id]; if (!st) continue; const has = Object.entries(st).find(([, n]) => n > 0); if (!has) continue;
        const near = dist(me.x, me.y, x, y) < 260; ctx.save(); ctx.globalAlpha = near ? 1 : 0.55; ctx.fillStyle = "#8a8478"; ctx.beginPath(); ctx.ellipse(x, y + 4, 12, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#c8c0b0"; ctx.fillRect(x - 6, y - 8, 12, 10); ctx.restore();
        if (near) api.text(`${name}：${info(has[0]).name}`, x, y - 22, "#5a5448", 11, 700); }
      // 結帳櫃台那一排
      ctx.fillStyle = "#5a5a64"; ctx.fillRect(40, MAP.CY - 30, MAP.w - 80, 60);
      for (const t of MAP.tills) { ctx.fillStyle = "#3a3a42"; ctx.fillRect(t.x - 70, MAP.CY - 34, 140, 68); ctx.fillStyle = "#9ad0e8"; ctx.fillRect(t.x - 30, MAP.CY - 26, 40, 26); ctx.fillStyle = "#2a2a30"; ctx.fillRect(t.x + 18, MAP.CY - 24, 36, 22); ctx.fillStyle = sm.paid ? "#4aa85a" : "#c8202a"; ctx.beginPath(); ctx.arc(t.x + 36, MAP.CY + 14, 7, 0, Math.PI * 2); ctx.fill(); }
      sign(975, MAP.CY - 62, "收銀台（出口）", "#3a7a5a", "#fff", 160); sign(2625, MAP.CY - 62, "收銀台（出口）", "#3a7a5a", "#fff", 160);
      ctx.fillStyle = "#2a2a30"; ctx.fillRect(1560, MAP.CY - 34, 480, 68);
      for (const g of MAP.gates) turnstile(g.x, g.y, now);
      sign(1800, MAP.CY + 62, sm.in ? "入口（只進不出）" : "入口・三滾閘 ▲", "#c8202a", "#fff", 170);
    }
    function turnstile(x, y, now) {
      ctx.fillStyle = "#c8ccd2"; ctx.fillRect(x - 26, y - 26, 52, 52); ctx.strokeStyle = "#5a5e66"; ctx.lineWidth = 3; ctx.strokeRect(x - 26, y - 26, 52, 52);
      ctx.fillStyle = "#3a3e46"; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e4e6ea"; ctx.lineWidth = 5; ctx.lineCap = "round"; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + (sm.in ? 0.6 : 0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); ctx.stroke(); } ctx.lineCap = "butt";
      ctx.fillStyle = sm.in ? "#c8202a" : "#4aa85a"; ctx.fillRect(x - 8, y - 38, 16, 8);
    }
    function cart(x, y, s, mine) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.strokeStyle = "#5a6470"; ctx.lineWidth = 3; ctx.fillStyle = "rgba(200,210,220,.5)";
      ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(24, -18); ctx.lineTo(18, 10); ctx.lineTo(-20, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(-34, -28); ctx.stroke();
      ctx.fillStyle = "#2a2e34"; ctx.beginPath(); ctx.arc(-14, 16, 4, 0, Math.PI * 2); ctx.arc(12, 16, 4, 0, Math.PI * 2); ctx.fill();
      if (mine) { const n = Math.min(CAP, used()); for (let i = 0; i < n; i++) { ctx.fillStyle = COLS[i % COLS.length]; ctx.fillRect(-22 + (i % 6) * 7, -14 - Math.floor(i / 6) * 8 + 8, 6, 8); } }
      ctx.restore();
    }
    function draw() { if (sm.in && sm.cart) cart(me.x + 30, me.y + 10, 1, true); }
    hud();
    return {
      drawFloor, draw, click, act, update,
      _api: api, _sm: () => sm, _minFill: minFill,
    };
  };
})();
