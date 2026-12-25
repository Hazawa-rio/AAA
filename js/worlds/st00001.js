/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/st00001.js": "20261226045936" });
// #ST00001 時空驛站（過渡時空；使用者 12/26）：地圖在 js/maps/st00001.js，懸賞、任務在 js/bounty.js，台詞在 js/data/stations.js
//   委託欄：每次來隨機挑三個有委託的時空，分別掛在北牆的三扇出發門上——選一扇門出發＝出口（沒有別的出口）
//   懸賞板：隨機懸賞特定時空的 Boss、特定時空的物品；接下之後完成，回到驛站（或永® 休息站代收）領賞
//   任務欄：打贏幾場、完美閃避幾次、完成幾個時空的正規化；酒保桑恩賣驛站特調（金幣）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.ST00001;
  if (!MAP) return;
  MAP.normalized = () => true;                       // 出口由委託欄決定，不用累積正規化進度
  MAP.normalizeText = () => "北牆的三扇門通往委託欄上的三個時空。懸賞板、任務欄、吧檯都可以看看";
  const D = () => R.Data.get("stations");
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  R.WorldHooks.ST00001 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), S = D().station, BO = R.Bounty, CM = R.Commissions;
    // 這一次來的委託欄、懸賞單、任務（重新整理不變）
    if (!run.st) {
      const ws = Object.keys(CM?.WORLDS || {}).filter((w) => R.Transit?.playable(w) && CM.ofWorld(w).some((c) => !c.campaign && !c.retired));
      run.st = { worlds: shuffle(ws).slice(0, 3), posted: BO?.genBounties(D().bounty.post) || [], quests: BO?.genQuests(D().quests.post) || [] };
      save();
    }
    const st = run.st;
    const NPC = (k) => ({ name: S[k].name, face: S[k].face, color: S[k].color });
    const btn = (act, label, extra = "", cls = "primary") => `<button type="button" class="${cls}" data-act="${act}"${extra}>${label}</button>`;
    const close = `<button type="button" class="ghost" data-close>離開</button>`;
    const W = (w) => CM.WORLDS[w] || {};
    let leaving = false;
    function go(i) {
      const w = st.worlds[i]; if (!w || leaving) return;
      leaving = true; api.closePanel?.(); toast(`推開第 ${i + 1} 號門——通往 ${W(w).code || ""} ${W(w).name || w}`);
      setTimeout(() => R.Transit.go(trip, run, w), 900);
    }
    function board(text) {
      const rows = st.worlds.map((w, i) => { const n = CM.ofWorld(w).filter((c) => !c.campaign && !c.retired).length; return `<span class="st-card" style="border-color:${W(w).color || "#8a5a2a"}"><b>第 ${i + 1} 號門：${esc(W(w).code || "")} ${esc(W(w).name || w)}</b><span class="st-body"><small>${esc(W(w).rank || "")} 級｜${n} 張委託｜${esc((W(w).summary || "").slice(0, 60))}…</small></span>${btn("stGo", "從這扇門出發", ` data-id="${i}"`)}</span>`; }).join("");
      api.dlg(S.board.name, NPC("board"), `<span class="st-wrap">${esc(text || S.board.greet)}<span class="st-cards">${rows}</span></span>`, close, "", true);
    }
    function bounty(text) {
      api.dlg(S.bounty.name, NPC("bounty"), `<span class="st-wrap">${esc(text || S.bounty.greet)}${BO ? BO.cardsHtml({ posted: st.posted, quests: [], run, esc, quests: false }) : ""}</span>`, close, "", true);
    }
    function quests(text) {
      api.dlg(S.quest.name, NPC("quest"), `<span class="st-wrap">${esc(text || S.quest.greet)}${BO ? BO.cardsHtml({ posted: [], quests: st.quests, run, esc, bounties: false }) : ""}</span>`, close, "", true);
    }
    let lastPanel = "bounty";
    function bar(text) {
      const d = run.drink, drinks = S.drinks.map((x) => btn("stDrink", `${x.name}（${x.price} 金幣・${R.Profile.bonusText({ adds: x.adds })}）`, ` data-id="${x.id}"`, "ghost")).join("");
      api.dlg(S.bartender.name, NPC("bartender"), `${esc(text || S.bartender.greet)}${d ? `<br><small>你手上那杯：${esc(d.name || (d.base + "特調"))}（${esc(R.Profile.bonusText(d))}）</small>` : ""}`,
        drinks + btn("stChat", "隨便聊聊", "", "ghost") + close, "驛站特調會取代你手上那杯，下一場戰鬥就生效", true);
    }
    function gateAt(p) { return MAP.gates.find((g) => p.x > g.x - g.w / 2 && p.x < g.x + g.w / 2 && p.y > g.y - g.h && p.y < g.y + 70); }

    // ===== 畫圖 =====
    function drawFloor(now, x0, y0) {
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
        if (near && w) api.text("點門出發 ▲", g.x, g.y + 22, "#f4d890", 13, 900);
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
      if (n.id === "board" || n.id === "bounty" || n.id === "quest") { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(n.x, n.y + 14, 22, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ecd8"; ctx.fillRect(n.x - 14, n.y - 18, 28, 32); ctx.strokeStyle = n.color; ctx.lineWidth = 3; ctx.strokeRect(n.x - 14, n.y - 18, 28, 32); api.text(n.face, n.x, n.y - 1, n.color, 14, 900); return true; }
      return false;
    }
    return {
      drawFloor, drawNpc,
      talk(n) {
        if (n.id === "bartender") { bar(); return true; }
        if (n.id === "board") { board(); return true; }
        if (n.id === "bounty") { lastPanel = "bounty"; bounty(); return true; }
        if (n.id === "quest") { lastPanel = "quest"; quests(); return true; }
        if (n.id.startsWith("traveler")) { api.dlg(n.name, { name: n.name, face: n.face, color: n.color }, pick(S.travelers)); return true; }
        return false;
      },
      click(p) {
        const g = gateAt(p);
        if (g) { api.goTo({ x: g.x, y: g.y + 50 }, { type: "hook", reach: 70, fn: () => { const w = st.worlds[g.i]; if (!w) return toast("這扇門今天沒有委託。"); api.dlg(`第 ${g.i + 1} 號門`, NPC("board"), `<span class="st-wrap">門上掛著委託單：<b>${esc(W(w).code || "")} ${esc(W(w).name || w)}</b>（${esc(W(w).rank || "")} 級）<br><small>${esc(W(w).summary || "")}</small></span>`, btn("stGo", "推門出發", ` data-id="${g.i}"`) + close, "", true); } }); return true; }
        return false;
      },
      act(a, b) {
        const id = b?.dataset?.id;
        if (a === "stGo") { go(Number(id)); return true; }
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
})();
