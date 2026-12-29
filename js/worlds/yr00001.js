/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/yr00001.js": "20261229140811" });
// #YR00001 永® 休息站（過渡時空；使用者 12/26）：地圖在 js/maps/yr00001.js，懸賞、任務在 js/bounty.js，台詞、廣告在 js/data/stations.js
//   未來風格，永駐投資建立；到處是永生計畫的廣告（看不出全貌）
//   沒有懸賞單、不能用委託決定出口——查詢終端：查某個魔物或物品在哪個時空，付連線費（每輪冒險第一次免費）就連過去＝出口
//   任務看板（接任務、領任務報酬）；代收服務機器人：替時空驛站代收懸賞（扣手續費）；自動販賣機
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.YR00001;
  if (!MAP) return;
  MAP.normalized = () => true;
  MAP.normalizeText = () => "出口：用永® 查詢終端查一個魔物或物品，終端會替你連到那個時空";
  const D = () => R.Data.get("stations");
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  R.WorldHooks.YR00001 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), S = D().rest, BO = R.Bounty, B = R.Bestiary;
    if (!run.yr) { run.yr = { quests: BO?.genQuests(D().quests.post) || [] }; save(); }
    const yr = run.yr;
    const NPC = (k) => ({ name: S[k].name, face: S[k].face, color: S[k].color });
    const btn = (act, label, extra = "", cls = "primary") => `<button type="button" class="${cls}" data-act="${act}"${extra}>${label}</button>`;
    const close = `<button type="button" class="ghost" data-close>離開</button>`;
    // 圖鑑：有看過才顯示名字
    const seen = (k) => { try { return !!B?.data().seen[B.speciesOf(k)]; } catch (e) { return false; } };
    const worldsOfKind = (k) => Object.entries(B?.BY_WORLD || {}).filter(([w, l]) => w !== "TRIAL" && R.Transit?.playable(w) && l.includes(k)).map(([w]) => w);
    const worldsOfItem = (id) => { const E = R.CONFIG.enemies, out = []; for (const [w, l] of Object.entries(B?.BY_WORLD || {})) { if (w === "TRIAL" || !R.Transit?.playable(w)) continue; if (l.some((k) => (E[k]?.drops || []).some((d) => d.item === id))) out.push(w); } return out; };
    const freeLeft = () => !R.Adventure?.get()?.yongFree;
    let tab = "boss", leaving = false;
    // 使用者 12/27：查詢終端改成搜尋引擎——打字查索引（魔物、物品一起），不再一次列出全部
    let lastQ = "";
    function terminal(text) {
      const s = BO?.get(), wanted = new Set((s?.active || []).map((b) => b.kind || b.item));
      const idx = [
        ...(BO?.bossPool() || []).map((x) => ({ k: "boss", id: x.kind, name: BO.eName(x.kind), want: wanted.has(x.kind), tag: seen(x.kind) ? "" : "未遭遇" })),
        ...(BO?.itemPool() || []).map((x) => ({ k: "item", id: x.item, name: BO.iName(x.item), want: wanted.has(x.item), tag: "" })),
      ];
      const row = (e) => `<button type="button" class="yr-hit${e.want ? " want" : ""}" data-act="yrQ" data-id="${e.k}:${esc(e.id)}"><span class="yr-kind">${e.k === "boss" ? "魔物" : "物品"}</span><b>${esc(e.name)}</b>${e.want ? `<em>懸賞中</em>` : e.tag ? `<small>${e.tag}</small>` : ""}</button>`;
      const wantRows = idx.filter((e) => e.want);
      R.BoardUI.open(api, { title: S.terminal.name, theme: "term", who: NPC("terminal"), text: esc(text || S.terminal.greet), cls: "yr-search",
        body: `<div class="bd-term-head">&gt; 永® 時空查詢系統　<span>INDEX：${idx.length} 筆</span></div>
          <label class="yr-box"><span>QUERY&gt;</span><input type="search" id="yrInput" autocomplete="off" spellcheck="false" placeholder="輸入魔物或物品的名字（例如：史萊姆、羽毛）" value="${esc(lastQ)}"></label>
          <div class="yr-hits" id="yrHits"></div>`,
        foot: `<small>連線費 ${S.connectFee} 金幣${freeLeft() ? "（本輪冒險首次連線免費！）" : ""}　｜　Enter：查第一筆</small>` });
      const inp = document.getElementById("yrInput"), out = document.getElementById("yrHits");
      const norm = (t) => String(t).toLowerCase().replace(/[「」『』・\s]/g, "");
      const render = () => {
        const q = norm(inp.value); lastQ = inp.value;
        if (q.includes("永逸")) { out.innerHTML = `<div class="yr-sub" style="color:#ff6a6a">${esc(S.terminalYongyi || "請勿在終端留下永逸兩字。")}</div>`; return; }      // 使用者 12/28：廣告「請勿在終端留下永逸兩字」
        if (!q) { out.innerHTML = wantRows.length ? `<div class="yr-sub">懸賞中的目標</div>${wantRows.map(row).join("")}` : `<div class="yr-sub">請輸入關鍵字。</div>`; return; }
        const hits = idx.filter((e) => norm(e.name).includes(q)).sort((a, b) => (b.want - a.want) || (norm(a.name).indexOf(q) - norm(b.name).indexOf(q)) || a.name.length - b.name.length);
        out.innerHTML = hits.length ? `<div class="yr-sub">找到 ${hits.length} 筆${hits.length > 12 ? "（顯示前 12 筆，請再輸入詳細一點）" : ""}</div>${hits.slice(0, 12).map(row).join("")}` : `<div class="yr-sub">查無「${esc(inp.value)}」。</div>`;
      };
      inp.addEventListener("input", render);
      inp.addEventListener("keydown", (ev) => { ev.stopPropagation(); if (ev.key === "Enter") { const f = out.querySelector(".yr-hit"); if (f) f.click(); } });
      inp.addEventListener("keyup", (ev) => ev.stopPropagation());
      render(); setTimeout(() => inp.focus(), 50);
    }
    function result(kind, id) {
      const ws = kind === "boss" ? worldsOfKind(id) : worldsOfItem(id), nm = kind === "boss" ? BO.eName(id) : BO.iName(id);
      const rows = ws.map((w) => { const W = R.Commissions?.WORLDS?.[w] || {}; return `<span class="st-card"><b>${esc(R.Transit.code(w))} ${esc(R.Transit.name(w))}</b><span class="st-body"><small>${esc(BO.rankOf(w))} 級</small></span>${btn("yrGo", freeLeft() ? "連接（首次免費）" : `連接（${S.connectFee} 金幣）`, ` data-id="${w}"`)}</span>`; }).join("");
      R.BoardUI.open(api, { title: S.terminal.name, theme: "term", who: NPC("terminal"), text: `查詢結果：「${esc(nm)}」位於以下時空。`, body: `<div class="bd-term-head">&gt; RESULT　<span>${ws.length} 筆</span></div><span class="st-cards">${rows || "<span class=\"bd-none\">查無資料。</span>"}</span>`, foot: btn("yrBack", "重新查詢", "", "ghost") });
    }
    function connect(w) {
      if (leaving) return;
      const free = freeLeft();
      if (!free && run.gold < S.connectFee) return terminal(`金幣不足。連線費為 ${S.connectFee} 金幣。`);
      if (free) { const a = R.Adventure?.get(); if (a) { a.yongFree = true; R.Adventure.save(a); } } else run.gold -= S.connectFee;
      leaving = true; save(); api.renderHud(); api.closePanel?.();
      toast(`永® 連線中……目的地：${R.Transit.name(w)}。感謝您使用永® 服務。`);
      setTimeout(() => R.Transit.go(trip, run, w), 1100);
    }
    function questPanel(text) { R.BoardUI.open(api, { title: `${S.quest.name}・任務`, theme: "yong", who: NPC("quest"), text: esc(text || S.quest.greet), body: BO ? BO.cardsHtml({ posted: [], quests: yr.quests, run, esc, bounties: false }) : "" }); }
    function counter(text) { R.BoardUI.open(api, { title: `${S.counter.name}・懸賞交付`, theme: "yong", who: NPC("counter"), text: esc(text || S.counter.greet), body: BO ? BO.cardsHtml({ posted: [], quests: [], run, esc, showPost: false, quests: false, fee: D().bounty.fee }) : "" }); }

    // 清潔機器人：慢慢地來回掃地
    const robot = MAP.npcs.find((n) => n.id === "robot"); let rt = 0;
    // ===== 畫圖 =====
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0e1a20"; ctx.fillRect(x0 - 200, y0 - 200, 1800, 1200);
      ctx.fillStyle = "#eef3f5"; ctx.fillRect(0, 230, MAP.w, MAP.h - 230);
      ctx.strokeStyle = "rgba(120,170,190,.25)"; ctx.lineWidth = 1;
      for (let x = 0; x < MAP.w; x += 80) { ctx.beginPath(); ctx.moveTo(x, 230); ctx.lineTo(x, MAP.h); ctx.stroke(); }
      for (let y = 230; y < MAP.h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(MAP.w, y); ctx.stroke(); }
      // 地上的導引光條
      ctx.strokeStyle = `rgba(60,220,235,${0.35 + 0.15 * Math.sin(now / 500)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1000, MAP.h - 40); ctx.lineTo(1000, 640); ctx.moveTo(1000, 760); ctx.lineTo(560, 760); ctx.lineTo(560, 620); ctx.moveTo(1000, 760); ctx.lineTo(1460, 760); ctx.lineTo(1460, 600); ctx.stroke();
      // 北牆＋全像廣告
      ctx.fillStyle = "#dfe8ec"; ctx.fillRect(0, 0, MAP.w, 230); ctx.fillStyle = "#c8d4da"; ctx.fillRect(0, 218, MAP.w, 12);
      const Sc = MAP.screen, ads = S.ads, k = Math.floor(now / 4200) % ads.length, fade = Math.min(1, ((now % 4200) / 400)) * Math.min(1, (4200 - (now % 4200)) / 400);
      ctx.fillStyle = "#0a1a22"; api.rr(Sc.x, Sc.y, Sc.w, Sc.h, 12); ctx.fill(); ctx.strokeStyle = "#5ae8f0"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = `rgba(90,232,240,${0.08 + 0.04 * Math.sin(now / 200)})`; for (let y = Sc.y + 6; y < Sc.y + Sc.h; y += 6) ctx.fillRect(Sc.x + 4, y, Sc.w - 8, 2);
      ctx.globalAlpha = fade; api.text("永®", Sc.x + 70, Sc.y + Sc.h / 2, "#5ae8f0", 44, 900); api.text(ads[k], Sc.x + Sc.w / 2 + 40, Sc.y + Sc.h / 2, "#e8fbff", ads[k].length > 26 ? 18 : 22, 700); ctx.globalAlpha = 1;
      // 兩側的小廣告燈箱
      for (const [x, t] of [[160, "永生計畫"], [1840, "永駐投資"]]) { ctx.fillStyle = "#0a1a22"; api.rr(x - 90, 60, 180, 100, 10); ctx.fill(); ctx.strokeStyle = "#2ab8c8"; ctx.lineWidth = 2; ctx.stroke(); api.text(t, x, 96, "#5ae8f0", 22, 900); api.text("永遠，不是夢。", x, 130, "#bfeef4", 13, 700); }
      // 查詢終端（全像投影）
      const T = MAP.terminal; ctx.fillStyle = "#c8d4da"; api.rr(T.x, T.y, T.w, T.h, 10); ctx.fill(); ctx.fillStyle = "#1a2a32"; ctx.fillRect(T.x + 14, T.y + 10, T.w - 28, 30);
      const hz = 10 * Math.sin(now / 600); ctx.fillStyle = "rgba(90,232,240,.25)"; ctx.beginPath(); ctx.moveTo(T.x + 20, T.y); ctx.lineTo(T.x + T.w - 20, T.y); ctx.lineTo(T.x + T.w / 2 + 60, T.y - 120 + hz); ctx.lineTo(T.x + T.w / 2 - 60, T.y - 120 + hz); ctx.closePath(); ctx.fill();
      api.text("查詢", T.x + T.w / 2, T.y - 70 + hz, "#0a5a64", 20, 900);
      // 任務看板、代收櫃台、自動販賣機
      const K = MAP.kiosk; ctx.fillStyle = "#c8d4da"; api.rr(K.x, K.y, K.w, K.h, 10); ctx.fill(); ctx.fillStyle = "#1a3a52"; api.rr(K.x + 10, K.y - 110, K.w - 20, 100, 6); ctx.fill(); api.text("任務", K.x + K.w / 2, K.y - 60, "#9ad8ff", 22, 900);
      const Dk = MAP.desk; ctx.fillStyle = "#d8e2e8"; api.rr(Dk.x, Dk.y, Dk.w, Dk.h, 10); ctx.fill(); ctx.fillStyle = "#2ab8c8"; ctx.fillRect(Dk.x, Dk.y, Dk.w, 6); api.text("永® 代收服務", Dk.x + Dk.w / 2, Dk.y + 36, "#1a3a48", 15, 900);
      const V = MAP.vending; ctx.fillStyle = "#e8eef2"; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.fillStyle = "#1a2a32"; ctx.fillRect(V.x + 10, V.y + 10, V.w - 20, 90); for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#e04a3a", "#3a8ae0", "#e8c030"][i % 3]; ctx.fillRect(V.x + 18 + (i % 3) * 26, V.y + 20 + Math.floor(i / 3) * 40, 18, 30); } ctx.fillStyle = "#5ae8f0"; ctx.fillRect(V.x + 10, V.y + 110, V.w - 20, 8);
      // 座椅
      for (const s of MAP.seats) { ctx.fillStyle = "#b8c8d0"; api.rr(s.x, s.y, s.w, s.h, 14); ctx.fill(); ctx.fillStyle = "#2ab8c8"; ctx.fillRect(s.x + 10, s.y + s.h - 6, s.w - 20, 4); }
      // 員工專用門
      ctx.fillStyle = "#c8d4da"; ctx.fillRect(60, 230, 100, 14); ctx.fillStyle = "#9aa8b0"; ctx.fillRect(70, 160, 80, 70); api.text("員工專用", 110, 195, "#e8f0f4", 12, 900);
      // 進來的門
      ctx.fillStyle = "#c8d4da"; ctx.fillRect(930, MAP.h - 40, 140, 40); ctx.fillStyle = `rgba(90,232,240,${0.4 + 0.2 * Math.sin(now / 300)})`; ctx.fillRect(940, MAP.h - 34, 120, 30);
    }
    function drawNpc(n, now) {
      if (n.id === "robot") {
        const x = n.x, y = n.y; ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(x, y + 16, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8eef2"; ctx.beginPath(); ctx.ellipse(x, y, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#8aa8b8"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = `rgba(90,232,240,${0.6 + 0.3 * Math.sin(now / 200)})`; ctx.fillRect(x - 10, y - 4, 20, 4); api.text("永®", x, y + 7, "#2ab8c8", 9, 900); return true;
      }
      if (n.id === "terminal" || n.id === "quest" || n.id === "counter") {
        // 方塊＋特徵：機器人櫃員（青色的方塊臉、頭上一根天線）
        ctx.fillStyle = "#fff"; api.rr(n.x - 16, n.y - 16, 32, 32, 7); ctx.fill(); ctx.strokeStyle = n.color; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = "#8aa8b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(n.x, n.y - 16); ctx.lineTo(n.x, n.y - 26); ctx.stroke(); ctx.fillStyle = `rgba(90,232,240,${0.6 + 0.4 * Math.sin(now / 250)})`; ctx.beginPath(); ctx.arc(n.x, n.y - 28, 4, 0, Math.PI * 2); ctx.fill();
        api.text(n.face, n.x, n.y + 1, n.color, 14, 900); return true;
      }
      return false;
    }
    return {
      drawFloor, drawNpc,
      update(dt) { if (!robot) return; rt += dt; robot.x = 1000 + Math.sin(rt / 4) * 380; robot.y = 760 + Math.sin(rt / 2.3) * 40; },
      talk(n) {
        if (n.id === "terminal") { terminal(); return true; }
        if (n.id === "quest") { questPanel(); return true; }
        if (n.id === "counter") { counter(); return true; }
        if (n.id === "robot") { api.dlg(n.name, { name: n.name, face: n.face, color: n.color }, pick(S.robot)); return true; }
        return false;
      },
      act(a, b) {
        const id = b?.dataset?.id;
        if (a === "yrTab") { tab = id; terminal(); return true; }
        if (a === "yrQ") { const [k, v] = id.split(":"); result(k, v); return true; }
        if (a === "yrBack") { terminal(); return true; }
        if (a === "yrGo") { connect(id); return true; }
        if (a === "stQTake") { const r = BO.acceptQuest(yr.quests.find((x) => x.id === id)); questPanel(r.text); return true; }
        if (a === "stQTurn") { const r = BO.turnInQuest(id, run, api.CH.id); save(); api.renderHud(); questPanel(r.text); return true; }
        if (a === "stTurn") { const r = BO.turnIn(id, run, api.CH.id, D().bounty.fee); save(); api.renderHud(); counter(r.text); return true; }
        return false;
      },
    };
  };
})();
