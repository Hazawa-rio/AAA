/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/st00001.js": "20261230062719" });
// #ST00001 時空驛站（過渡時空；使用者 12/26）：地圖在 js/maps/st00001.js，懸賞、任務在 js/bounty.js，台詞在 js/data/stations.js
//   委託欄：每次來隨機挑三個有委託的時空，分別掛在北牆的三扇出發門上——選一扇門出發＝出口（沒有別的出口）
//   懸賞板：隨機懸賞特定時空的 Boss、特定時空的物品；接下之後完成，回到驛站（或永® 休息站代收）領賞
//   任務欄：打贏幾場、完美閃避幾次、完成幾個時空的正規化；酒保桑恩賣驛站特調（金幣）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const D = () => R.Data.get("stations");
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 使用者 12/27：驛站的玩法做成共用的（冒險者協會 js/worlds/ag00001.js 也用）——O：
  //   key（存在 run 的哪裡）、S()（台詞資料）、place（名字）、worlds()（委託欄挑哪些時空）、bounties(n)／quests(n)（貼出來的懸賞、任務）
  //   tickets（票務窗口：S 級的入場道具）、drawFloor／drawNpc（地圖的畫法，沒給就用驛站的）、talk／act（多的 NPC、按鈕）、guild（專屬任務可以在這裡交）
  const SPECIAL0 = ["LB51726", "WW00001", "NP12091", "PD11111", "SW00003", "AM06661"];
  function makeStation(MAP, O) {
  MAP.hub = true;                                     // 據點：商店收寶物（使用者 12/29）
  MAP.normalized = () => true;                       // 出口由委託欄決定，不用累積正規化進度
  MAP.normalizeText = O.normalizeText || (() => "委託欄和酒館的一樣：接下委託，從那個時空的門出發。懸賞板、任務欄、吧檯也可以看看");
  return function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), S = O.S(), BO = R.Bounty, CM = R.Commissions;
    // 這一次來的委託欄、懸賞單、任務（重新整理不變）
    if (!run[O.key]) {
      const ws = O.worlds();
      run[O.key] = { worlds: shuffle(ws).slice(0, 3), posted: O.bounties() || [], quests: O.quests() || [] };
      save();
    }
    const st = run[O.key];
    // 使用者 12/29（瀧月坂的繪馬沒更新）：存下來的委託欄是之前挑的；之後才做好的時空、已經不能去的時空要補上／拿掉（已接委託的時空保留）
    { const ws = O.worlds(), keep = st.worlds.filter((w) => ws.includes(w) || (st.acc || []).some((x) => CM.get(x)?.world === w)), add = shuffle(ws.filter((w) => !keep.includes(w))).slice(0, Math.max(0, 3 - keep.length));
      if (keep.length !== st.worlds.length || add.length) { st.worlds = [...keep, ...add]; save(); } }
    // 票務窗口：做好了的 S 級時空的入場道具＋藥水
    const enterable = (w) => !!CM.WORLDS[w] && CM.WORLDS[w].ready !== false && !!R.MAPS?.[w];
    const ENTRY = Object.entries(R.Bag?.ITEMS || {}).filter(([, it]) => it.entry).map(([id, it]) => ({ id, w: it.entry }));
    const shop = O.tickets && MAP.shops.find((x) => x.id === "stTicket"); if (shop) shop.potions = [...ENTRY.filter((e) => enterable(e.w)).map((e) => e.id), "potionHp", "potionMp"];
    const NPC = (k) => ({ name: S[k].name, face: S[k].face, color: S[k].color });
    const btn = (act, label, extra = "", cls = "primary") => `<button type="button" class="${cls}" data-act="${act}"${extra}>${label}</button>`;
    const close = `<button type="button" class="ghost" data-close>離開</button>`;
    const W = (w) => CM.WORLDS[w] || {};
    let leaving = false;
    function go(i) {
      const w = st.worlds[i]; if (!w || leaving) return;
      const acc = W(w).rank === "S" && !W(w).campaign ? CM.ofWorld(w).filter((c) => !c.retired && !c.campaign && !c.extra && CM.rankOk(w, R.Adventure?.license?.().rank || "C", c) && CM.canAccept(c.id, [], R.Adventure?.get()).ok).map((c) => c.id) : (st.acc || []).filter((x) => CM.get(x)?.world === w);
      leaving = true; api.closePanel?.(); toast(`${O.goWord ? O.goWord(i) : `推開第 ${i + 1} 號門`}——通往 ${W(w).code || ""} ${W(w).name || w}${acc.length ? `（帶著 ${acc.length} 張委託）` : ""}`);
      setTimeout(() => R.Transit.go(trip, run, w, { accepted: acc }), 900);
    }
    // 委託欄（使用者 12/26：照搬酒館的時空委託欄，用一樣的方式出發）：三個時空的直幅 → 點進去看委託單、接下 → 從那扇門出發（帶著接下的委託）
    const SPECIAL = SPECIAL0;      // 出發前有特別步驟的時空（門票、陣營、推薦信、警告）：不貼在驛站
    st.acc = st.acc || [];
    let boardWorld = null, slipMsg = "";
    const isS = (w) => W(w).rank === "S" && !W(w).campaign;
    const rankNow = () => R.Adventure?.license?.().rank || "C";
    const sList = (w) => { const adv = R.Adventure?.get(); return CM.ofWorld(w).filter((c) => !c.retired && !c.campaign && !c.extra && CM.rankOk(w, rankNow(), c) && CM.canAccept(c.id, [], adv).ok).map((c) => c.id); };
    function board(text) {
      if (text) slipMsg = text;
      const adv = R.Adventure?.get(), tilt = [-1.6, 1.1, -0.8];
      let html = `<p class="tv-note" style="margin:0 0 10px">${esc(S.board.greet)}接下委託後從那個時空的門出發，就會帶著委託抵達；也可以不接委託直接出發。</p>`;
      if (slipMsg) html += `<p class="tv-err" role="alert">${esc(slipMsg)}</p>`;
      if (!boardWorld) {
        html += `<div class="banners${O.wish ? " emas" : ""}">${st.worlds.map((wid, i) => { const Wd = W(wid), n = CM.ofWorld(wid).filter((c) => !c.retired && !c.campaign).length, mine = st.acc.filter((x) => CM.get(x)?.world === wid).length, wish = O.wish?.(wid);
          return `<button type="button" class="banner${O.wish ? " ema" : ""}" style="--wc:${Wd.color};--tilt:${tilt[i % 3]}deg" data-act="stWtab" data-w="${wid}"><span class="pin" aria-hidden="true"></span><b class="code">${Wd.code}</b><strong>${esc(Wd.name)}</strong><span class="meta"><i class="rk">${Wd.rank || "C"}</i>${esc(Wd.level || "")}</span>${wish ? `<span class="wish">${esc(wish)}</span>` : ""}<span class="intro">${esc(Wd.summary || "")}</span><span class="foot">${O.door ? O.door(i) : `第 ${i + 1} 號門`}・${n ? `${n} 張委託` : O.wish ? "心願" : "沒有委託"}${mine ? `・已接 ${mine} 張` : ""}</span></button>`; }).join("")}</div>`;
      } else {
        const wid = boardWorld, Wd = W(wid), gi = st.worlds.indexOf(wid), gap = CM.rankGap?.(wid, rankNow()) || 0;
        html += `<div class="tv-row" style="margin:0 0 10px"><button type="button" class="ghost" data-act="stWtab" data-w="">← 回到委託欄</button></div>`;
        html += `<div class="world-h" style="--wc:${Wd.color}"><i class="rk">${Wd.rank || "C"}</i><b>${Wd.code}</b> ${esc(Wd.name)}<span>${esc(Wd.level || "")}</span></div><p class="tv-note" style="margin:0 0 8px">${esc(Wd.summary || "")}${gap > 0 ? `<br><b style="color:#c0303a">比你的執照高 ${gap} 級：敵人更強（食物鏈補正），回報也更多</b>` : ""}</p>`;
        if (isS(wid)) {
          const L = sList(wid);
          html += `<p class="tv-note">S 級時空不貼委託單：從門出發時，這個時空裡你能接的委託會自動接下（目前 ${L.length} 張）。</p>`;
        } else {
          if (!CM.ofWorld(wid).some((x) => !x.retired && !x.campaign)) html += `<p class="tv-note">${O.wish?.(wid) ? `這塊繪馬上沒有委託單，寫的是妖怪的心願：<b>${esc(O.wish(wid))}</b>。到了那邊完成正規化，就算實現了心願。` : "這個時空沒有委託單：直接出發，完成正規化就好。"}</p>`;
          for (const c of CM.ofWorld(wid).filter((x) => !x.retired && !x.campaign)) {
            const on = st.acc.includes(c.id), cleared = adv?.done?.includes(c.id), chk = on ? { ok: true } : CM.canAccept(c.id, st.acc, adv), conf = (c.conflicts || []).map((x) => CM.get(x)?.title).filter(Boolean);
            html += `<article class="slip${on ? " taken" : ""}${c.shady ? " shady" : ""}${cleared ? " cleared" : ""}" style="--wc:${Wd.color}">
              <header><span class="stamp">${Wd.code}</span><span class="wn">${esc(Wd.name)}</span>${on ? '<span class="got">已接下</span>' : cleared ? '<span class="got done">本輪已完成</span>' : ""}</header>
              <h3>${esc(c.title)}</h3>
              <dl><dt>委託人</dt><dd>${esc(c.client)}<small>${esc(c.clientNote || "")}</small></dd>
                <dt>委託內容</dt><dd>${esc(CM.contentOf(c, adv?.flags))}</dd>
                <dt>報酬</dt><dd class="rw">${esc(CM.rewardText(c.reward))}<small>分 ${CM.steps(c)} 個進度${c.extra ? "・額外委託不能單獨接取" : ""}</small></dd></dl>
              <footer><span class="tags">${(c.tags || []).map((x) => `<i>${esc(x)}</i>`).join("")}</span>
                ${on ? `<button type="button" class="ghost" data-act="stDrop" data-id="${c.id}">取消</button>` : `<button type="button" class="primary" data-act="stAcc" data-id="${c.id}" ${chk.ok ? "" : `disabled title="${esc(chk.why || "")}"`}>接下委託</button>`}</footer>
              ${conf.length ? `<p class="conf">不能和「${conf.map(esc).join("」「")}」同時接取</p>` : ""}</article>`;
          }
        }
        const mine = st.acc.filter((x) => CM.get(x)?.world === wid).length;
        html += `<div class="tv-row" style="margin-top:12px">${btn("stGo", isS(wid) ? `從${O.door ? O.door(gi) : `第 ${gi + 1} 號門`}出發（自動接下委託）` : mine ? `從${O.door ? O.door(gi) : `第 ${gi + 1} 號門`}出發（帶著 ${mine} 張委託）` : `從${O.door ? O.door(gi) : `第 ${gi + 1} 號門`}出發（不接委託）`, ` data-id="${gi}"`)}</div>`;
      }
      // 入場道具：行囊裡有的話，可以直接從驛站出發去那個 S 級時空
      if (!boardWorld && O.tickets) {
        const have = ENTRY.filter((e) => enterable(e.w) && (R.Bag.count(run.items, e.id) || 0) > 0);
        html += `<h4 class="st-h" style="margin-top:14px">入場道具</h4>` + (have.length ? `<div class="tv-row">${have.map((e) => btn("stEntry", `出示「${esc(R.Bag.get(e.id).name)}」→ ${esc(W(e.w).name)}`, ` data-id="${e.id}"`)).join("")}</div>` : `<p class="tv-note">S 級時空的參加券、推薦信可以在旁邊的票務窗口買到；帶在行囊裡，就能從這裡直接出發。</p>`);
      }
      api.openPanel(O.boardTitle || "時空委託欄", html);
    }
    // 出示入場道具出發：洛比遊戲秀＝自動接委託；索德綜合學院＝先寫推薦信（分校決定出生點、可接的委託）；有陣營的時空＝先表態
    function entryGo(itemId) {
      const e = ENTRY.find((x) => x.id === itemId); if (!e || leaving || !R.Bag.count(run.items, itemId)) return;
      const w = e.w, ch = api.CH.id;
      const depart = (acc, sc, pos) => { R.Bag.remove(run.items, itemId, 1); save(); leaving = true; api.closePanel?.(); toast(`出示了「${R.Bag.get(itemId).name}」——通往 ${W(w).code} ${W(w).name}`); setTimeout(() => R.Transit.go(trip, run, w, { accepted: acc, scene: sc, pos }), 900); };
      if (w === "SW00003" && R.Recommend) { R.Recommend.open(ch, (l) => { if (!l) return board(); const sp = R.Recommend.spawn(ch); depart(sList(w).filter((id) => R.Recommend.allows(id, ch)), sp?.scene, sp?.pos); }); return; }
      if (R.Factions && ["WW00001", "NP12091", "PD11111"].includes(w)) { R.Factions.open(w, ch, (rec) => { if (!rec) return board(); depart(sList(w).filter((id) => R.Factions.allows(w, id))); }); return; }
      depart(sList(w));
    }
    function bounty(text) {
      R.BoardUI.open(api, { title: `${O.place}・懸賞欄`, theme: O.theme || "cork", who: NPC("bounty"), text: esc(text || S.bounty.greet), body: BO ? BO.cardsHtml({ posted: st.posted, quests: [], run, esc, quests: false, guild: O.guild }) : "" });
    }
    function quests(text) {
      R.BoardUI.open(api, { title: `${O.place}・任務欄`, theme: O.theme || "cork", who: NPC("quest"), text: esc(text || S.quest.greet), body: BO ? BO.cardsHtml({ posted: [], quests: st.quests, run, esc, bounties: false, guild: O.guild }) : "" });
    }
    let lastPanel = "bounty";
    function bar(text) {
      const d = run.drink, drinks = S.drinks.map((x) => btn("stDrink", `${x.name}（${x.price} 金幣・${R.Profile.bonusText({ adds: x.adds })}）`, ` data-id="${x.id}"`, "ghost")).join("");
      api.dlg(S.bartender.name, NPC("bartender"), `${esc(text || S.bartender.greet)}${d ? `<br><small>你手上那杯：${esc(d.name || (d.base + "特調"))}（${esc(R.Profile.bonusText(d))}）</small>` : ""}`,
        drinks + btn("stChat", "隨便聊聊", "", "ghost") + close, "驛站特調會取代你手上那杯，下一場戰鬥就生效", true);
    }
    function gateAt(p) { return MAP.gates.find((g) => p.x > g.x - g.w / 2 && p.x < g.x + g.w / 2 && p.y > g.y - g.h && p.y < g.y + 70); }

    // ===== 畫圖 =====
    const H = { api, ctx, st, MAP, W, CM, BO, me };
    function drawFloor(now, x0, y0) {
      if (O.drawFloor) return O.drawFloor(H, now, x0, y0);
      ctx.fillStyle = "#1a120c"; ctx.fillRect(x0 - 200, y0 - 200, 1800, 1200);
      // 木地板
      for (let y = 230; y < MAP.h; y += 40) { ctx.fillStyle = (y / 40) % 2 ? "#8a6240" : "#7e5838"; ctx.fillRect(0, y, MAP.w, 40); ctx.strokeStyle = "rgba(40,24,12,.35)"; ctx.lineWidth = 1; for (let x = ((y / 40) % 2) * 90; x < MAP.w; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); } }
      // 北牆
      ctx.fillStyle = "#4a2e1c"; ctx.fillRect(0, 0, MAP.w, 230); ctx.fillStyle = "#3a2214"; for (let x = 0; x < MAP.w; x += 60) ctx.fillRect(x, 0, 6, 230);
      ctx.fillStyle = "#2a180c"; ctx.fillRect(0, 222, MAP.w, 10);
      // 大招牌
      ctx.fillStyle = "#2a180c"; api.rr(820, 18, 360, 58, 8); ctx.fill(); ctx.strokeStyle = "#c8a050"; ctx.lineWidth = 3; ctx.stroke();
      api.text("時空驛站", 1000, 47, "#f4d890", 32, 900);
      // 三扇出發門（上面掛著委託單：時空的名字）
      for (const g of MAP.gates) {
        const w = st.worlds[g.i], col = W(w).color || "#8a6a4a", near = Math.hypot(me.x - g.x, me.y - (g.y + 40)) < 160;
        ctx.fillStyle = "#2a180c"; ctx.fillRect(g.x - g.w / 2 - 8, g.y - g.h - 8, g.w + 16, g.h + 8);
        ctx.fillStyle = w ? `rgba(255,220,150,${0.55 + 0.25 * Math.sin(now / 400 + g.i)})` : "#3a2a1a"; ctx.fillRect(g.x - g.w / 2, g.y - g.h, g.w, g.h);
        ctx.fillStyle = "#6a4024"; ctx.fillRect(g.x - g.w / 2, g.y - g.h, g.w / 2 - 3, g.h); ctx.fillRect(g.x + 3, g.y - g.h, g.w / 2 - 3, g.h);
        ctx.fillStyle = w ? col : "#5a4a3a"; ctx.fillRect(g.x - g.w / 2 + 10, g.y - g.h + 14, g.w - 20, 38);
        api.text(w ? (W(w).name || w) : "（沒有委託）", g.x, g.y - g.h + 33, "#fff8e8", W(w).name?.length > 6 ? 12 : 15, 900);
        api.text(`${g.i + 1}`, g.x, g.y - 30, "#f4d890", 26, 900);
        const k = (st.acc || []).filter((x) => CM.get(x)?.world === w).length;
        if (k) api.text(`已接 ${k} 張委託`, g.x, g.y - 62, "#fff8e8", 13, 900);
        if (near && w) api.text("點門看委託、出發 ▲", g.x, g.y + 22, "#f4d890", 13, 900);
      }
      // 吧檯
      const B = MAP.bar; ctx.fillStyle = "#3a2214"; ctx.fillRect(B.x, B.y - 90, B.w, 80);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = ["#8a2a2a", "#2a6a3a", "#c8a040", "#3a4a8a"][i % 4]; ctx.fillRect(B.x + 30 + i * 52, B.y - 80, 14, 34); }
      ctx.fillStyle = "#6a3a1e"; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.fillStyle = "#8a5232"; ctx.fillRect(B.x, B.y, B.w, 14);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = "#3a2214"; ctx.beginPath(); ctx.arc(B.x + 60 + i * 85, B.y + B.h + 40, 16, 0, Math.PI * 2); ctx.fill(); }
      // 懸賞板、任務欄（牆上的板子）
      const board = (x, y, w, h, title, col, n) => { ctx.fillStyle = "#5a3a1e"; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = "#c8a878"; ctx.fillRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16); for (let i = 0; i < n; i++) { ctx.fillStyle = "#f4ecd8"; ctx.save(); ctx.translate(x - w / 2 + 40 + (i % 3) * 70, y - h + 56 + Math.floor(i / 3) * 52); ctx.rotate((i % 2 ? 1 : -1) * 0.05); ctx.fillRect(-24, -18, 48, 40); ctx.fillStyle = col; ctx.fillRect(-24, -18, 48, 8); ctx.restore(); } api.text(title, x, y - h - 14, "#f4e8d0", 15, 900); };
      board(1620, 330, 240, 160, "懸賞板", "#a82a1a", st.posted.length + (BO?.get()?.active.length || 0));
      board(1620, 590, 240, 140, "任務欄", "#3a6a4a", st.quests.length);
      // 長椅
      for (const b of MAP.benches) { ctx.fillStyle = "#5a3a1e"; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "#7a5232"; ctx.fillRect(b.x, b.y, b.w, 12); }
      // 進來的門（南）
      ctx.fillStyle = "#3a2214"; ctx.fillRect(930, MAP.h - 46, 140, 46); ctx.fillStyle = "#6a4024"; ctx.fillRect(938, MAP.h - 40, 60, 40); ctx.fillRect(1002, MAP.h - 40, 60, 40);
      // 吊燈
      for (const x of [400, 1000, 1600]) { const k = 0.6 + 0.1 * Math.sin(now / 700 + x); const g = ctx.createRadialGradient(x, 640, 10, x, 640, 420); g.addColorStop(0, `rgba(255,210,140,${0.18 * k})`); g.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = g; ctx.fillRect(x - 420, 220, 840, 840); }
    }
    function drawNpc(n) {
      if (O.drawNpc) { const r = O.drawNpc(H, n); if (r != null) return r; }
      if (n.id === "board" || n.id === "bounty" || n.id === "quest") { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(n.x, n.y + 14, 22, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ecd8"; ctx.fillRect(n.x - 14, n.y - 18, 28, 32); ctx.strokeStyle = n.color; ctx.lineWidth = 3; ctx.strokeRect(n.x - 14, n.y - 18, 28, 32); api.text(n.face, n.x, n.y - 1, n.color, 14, 900); return true; }
      return false;
    }
    return {
      drawFloor, drawNpc,
      talk(n) {
        if (O.talk?.(H, n)) return true;
        if (n.id === "bartender") { bar(); return true; }
        if (n.id === "board") { boardWorld = null; slipMsg = ""; board(); return true; }
        if (n.id === "bounty") { lastPanel = "bounty"; bounty(); return true; }
        if (n.id === "quest") { lastPanel = "quest"; quests(); return true; }
        if (n.id.startsWith("traveler")) { api.dlg(n.name, { name: n.name, face: n.face, color: n.color }, pick(S.travelers)); return true; }
        return false;
      },
      click(p) {
        if (O.click?.(H, p)) return true;
        const g = gateAt(p);
        if (g) { api.goTo({ x: g.x, y: g.y + 50 }, { type: "hook", reach: 70, fn: () => { const w = st.worlds[g.i]; if (!w) return toast("這扇門今天沒有委託。"); boardWorld = w; slipMsg = ""; board(); } }); return true; }
        return false;
      },
      act(a, b) {
        const id = b?.dataset?.id;
        if (O.act?.(H, a, b)) return true;
        if (a === "stGo") { go(Number(id)); return true; }
        if (a === "stEntry") { entryGo(id); return true; }
        if (a === "stWtab") { boardWorld = b.dataset.w || null; slipMsg = ""; board(); return true; }
        if (a === "stAcc" || a === "stDrop") {
          if (a === "stAcc") { const c = CM.get(id), ok = CM.canAccept(id, st.acc, R.Adventure?.get()); if (!ok.ok) { board(ok.why); return true; } const other = st.acc.filter((x) => CM.get(x)?.world !== c.world).length; st.acc = st.acc.filter((x) => CM.get(x)?.world === c.world); st.acc.push(id); slipMsg = other ? `一次只能帶一個時空的委託出發：已取消其他時空的 ${other} 張` : ""; }
          else { st.acc = st.acc.filter((x) => x !== id); slipMsg = ""; }
          save(); board(); return true;
        }
        if (a === "stTake") { const r = BO.accept(st.posted.find((x) => x.id === id)); bounty(r.text); return true; }
        if (a === "stTurn") { const r = BO.turnIn(id, run, api.CH.id, 0); save(); api.renderHud(); bounty(r.text); return true; }
        if (a === "stQTake") { const r = BO.acceptQuest(st.quests.find((x) => x.id === id)); quests(r.text); return true; }
        if (a === "stQTurn") { const r = BO.turnInQuest(id, run, api.CH.id); save(); api.renderHud(); quests(r.text); return true; }
        if (a === "stDrink") {
          const x = S.drinks.find((d) => d.id === id); if (!x) return true;
          if (run.gold < x.price) { bar(`「${x.price} 金幣，朋友。這裡不收時空幣。」`); return true; }
          run.gold -= x.price; run.drink = { base: x.base, adds: x.adds.slice(), name: x.name }; save(); api.renderHud();
          bar(`「${x.name}，請慢用。」（${R.Profile.bonusText(x)}，下一場戰鬥就生效）`); return true;
        }
        if (a === "stChat") { bar(`「${pick(S.bartender.lines)}」`); return true; }
        return false;
      },
      _st: () => st,
    };
  };
  }
  R.makeStation = makeStation;
  if (R.MAPS.ST00001) R.WorldHooks.ST00001 = makeStation(R.MAPS.ST00001, {
    key: "st", place: "時空驛站", tickets: true, S: () => D().station,
    worlds: () => { const CM = R.Commissions; return Object.keys(CM?.WORLDS || {}).filter((w) => R.Transit?.playable(w) && !SPECIAL0.includes(w) && CM.ofWorld(w).some((c) => !c.campaign && !c.retired)); },
    bounties: () => R.Bounty?.genBounties(D().bounty.post), quests: () => R.Bounty?.genQuests(D().quests.post),
  });
})();
