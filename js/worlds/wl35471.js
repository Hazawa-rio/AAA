/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/wl35471.js": "20261229031517" });
// #WL35471 狂野之地（使用者 12/26，S 級）：地圖在 js/maps/wl35471.js，敵人和畫法在 js/wildland.js，資料在 js/data/wildland.js
//   固定玩法：決定搜查對象（酒館的通緝令）→ 調查 → 追捕 → 戰鬥
//   1. 每次進來，酒館貼出 rosterSize 張通緝令（隨機抽）＋傑德・「獠牙」・摩根；每個亡命徒藏在一個隨機的藏身處（這一趟固定，存在 run.wl）
//   2. 調查：沒有固定的方法。鎮上每棟建築、路人、荒野的空屋、地上的足跡、打倒手下逼問……每一種只能用一次（對同一個人），
//      成功率看亡命徒的情報多寡（info）。每一條情報會排除一些藏身處（地圖上的「？」＝還有可能的地方），情報不夠也可以先去賭
//   3. 追捕：走近他真正的藏身處就會被發現——騎馬的會逃（要追上，馬廄可以租馬），不逃的會在原地等你；走到錯的藏身處會撲空（有時被手下埋伏）
//      追丟了：他會換到附近的另一個藏身處（可能的地方縮小到他逃走的那一帶），不用從頭查
//   4. 戰鬥（每個人一組不同的招式）；打贏＝領賞金、正規化進度 +norm（越危險越多），被打倒的人還會吐露傑德的情報
//   傑德的 Boss 戰等使用者設計：ready 是 false 時，追到他只會撲空（留下爪痕），換一個地方躲
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.WL35471;
  if (!MAP) return;
  const D = () => R.Data.get("wildland");
  const pts = (wl) => (wl?.caught || []).reduce((s, id) => s + (id === "morgan" ? (D().morgan.ready ? D().morgan.norm : 0) : D().outlaws[id]?.norm || 0), 0);
  MAP.normalized = (trip) => pts(trip.run?.wl) >= 0.999;
  MAP.normalizeProgress = (trip) => Math.min(1, pts(trip.run?.wl));
  MAP.normalizeText = (trip) => {
    const wl = trip.run?.wl; if (!wl) return "去酒館看看牆上的通緝令";
    if (!wl.target) return "去金馬刺酒館的通緝令選一個搜查對象";
    const o = wl.o[wl.target], O = outlawDef(wl.target);
    if (o.state === "flee") return `追上${O.short}！`;
    return `搜查：${O.name}｜最可能的藏身處 ${o.cands.length} 個${o.cands.length === 1 ? `（${D().hideouts[o.cands[0]].name}）` : ""}`;
  };
  const outlawDef = (id) => (id === "morgan" ? D().morgan : D().outlaws[id]);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const stars = (n) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));

  R.WorldHooks.WL35471 = function (api) {
    const { me, run, trip, toast, save, dist, esc } = api;
    const ctx = api.ctx(), A = R.WildArt, DD = D(), HO = DD.hideouts, HIDS = Object.keys(HO);

    // ===== 這一趟的狀態（進來時產生一次；重新整理、打完仗回來都不變）=====
    function newOutlaw(id, hide) { return { hide, cands: HIDS.slice(), maybe: [], contra: {}, ruled: [], given: [], used: [], log: [], state: "hidden", tracks: [] }; }
    let wl = run.wl;
    if (!wl) {
      const roster = shuffle(Object.keys(DD.outlaws)).slice(0, DD.rosterSize);
      const ids = [...roster, "morgan"], spots = shuffle(HIDS);
      wl = run.wl = { roster: ids, o: {}, target: null, caught: [], horse: false, gangs: [], folkAt: {} };
      ids.forEach((id, i) => { wl.o[id] = newOutlaw(id, spots[i % spots.length]); });
      // 開始就知道的情報（通緝令上寫的）
      for (const id of ids) { const O = outlawDef(id); for (let k = 0; k < (O.start || 0); k++) clue(id, ["dir", "land", "roof", "water", "rail"], "通緝令上寫著"); }
      save();
    }
    const tgt = () => (wl.target ? wl.o[wl.target] : null);
    // 舊存檔（12/26 改成嫌疑制之前）：補上 contra／ruled，撲空過的地方算確定排除，舊的「可能」以外的地方先記一點矛盾
    for (const o of Object.values(wl.o)) {
      if (o.ruled && o.contra) continue;
      o.ruled = (o.visited || []).slice(); o.contra = {};
      if (Array.isArray(o.cands)) for (const h of HIDS) if (!o.cands.includes(h)) o.contra[h] = 1;
      delete o.visited; refresh(o);
    }

    // ===== 情報：嫌疑（使用者 12/26：越危險的亡命徒，關於他的情報有越多是假的傳聞）=====
    //   每條情報不再直接刪掉藏身處，而是讓「對不上」的藏身處多一點矛盾（contra）；
    //   矛盾最少的那些＝「最可能」（地圖上的紅色？），多一點的＝「也許」（淡的？）；走過去撲空＝確定排除（ruled）
    //   傳聞（rumor 的方法：酒保、賭桌、路人、巡邏報告…）有機率是假的（亡命徒的 rumor）；痕跡、帳本、電報這類是真的
    function refresh(o) {
      o.contra = o.contra || {}; o.ruled = o.ruled || [];
      const live = HIDS.filter((h) => !o.ruled.includes(h)), c = (h) => o.contra[h] || 0, m = Math.min(...live.map(c));
      o.cands = live.filter((h) => c(h) === m); o.maybe = live.filter((h) => c(h) === m + 1);
    }
    function clue(id, types, prefix, at, rumor) {
      const o = wl.o[id], O = outlawDef(id), C = DD.clues, h = HO[o.hide];
      refresh(o);
      const lie = !!rumor && Math.random() < (O.rumor || 0);
      const add = (hid, n = 1) => { o.contra[hid] = (o.contra[hid] || 0) + n; };
      const live = HIDS.filter((x) => !o.ruled.includes(x));
      let text = null;
      const attr = types.filter((t) => C[t]), fresh = attr.filter((t) => !o.given.includes(t));
      if (types.includes("near") && at) {
        for (const x of live) if (dist(HO[x].x, HO[x].y, at.x, at.y) >= 1000) add(x, 2);
        text = id === "morgan" ? DD.trackText.wolf : DD.trackText.hit;
      } else if (types.some((t) => t.startsWith("exclude"))) {
        const t = types.find((x) => x.startsWith("exclude")), wrong = shuffle(o.cands.filter((c) => c !== o.hide)).concat(shuffle(live.filter((c) => c !== o.hide && !o.cands.includes(c))));
        const n = t === "exclude2" ? 2 : t === "excludeHalf" ? Math.max(1, Math.floor(o.cands.length / 2)) : Math.max(0, o.cands.length - 1);
        const out = wrong.slice(0, n);
        if (lie && out.length) out[0] = o.hide;
        for (const x of out) add(x, t === "excludeMost" ? 2 : 1);
        text = out.length ? `${O.pron || "他"}不在這些地方：${shuffle(out).map((c) => HO[c].name).join("、")}` : null;
      } else if (attr.length) {
        const t = pick(fresh.length ? fresh : attr); let v = h[t];
        if (lie) { if (typeof v === "boolean") v = !v; else v = pick([...new Set(Object.values(HO).map((x) => x[t]))].filter((x) => x !== v)); }
        if (!o.given.includes(t)) o.given.push(t);
        for (const x of live) if (HO[x][t] !== v) add(x);
        text = `${O.short}${C[t][String(v)]}`;
      }
      if (!text) return null;
      refresh(o);
      const line = (rumor ? "（傳聞）" : "") + (prefix ? prefix + "：" : "") + text;
      o.log.push(line + `（最可能的藏身處 ${o.cands.length} 個）`);
      return line;
    }
    // 調查方法：key＝用過的記號（同一個方法對同一個人只能用一次）
    function investigate(mid, key, at) {
      const M = DD.methods[mid], id = wl.target, o = tgt(), O = outlawDef(id);
      if (!o) return { text: "先去酒館的通緝令選一個搜查對象吧。", fail: true };
      key = key || mid;
      if (o.used.includes(key)) return { text: "這個已經查過了。", fail: true };
      if (M.cost && run.gold < M.cost) return { text: `需要 ${M.cost} 金幣。`, fail: true, noPay: true };
      if (M.cost) run.gold -= M.cost;
      o.used.push(key);
      if (M.horse && !O.horse && id !== "morgan") { save(); api.renderHud(); return { text: DD.npcs.stable.noHorse, fail: true }; }
      const mm = id === "morgan" ? M.morgan : M.mult;
      if (!mm) { save(); api.renderHud(); return { text: DD.morgan.nobody, fail: true }; }
      const ok = Math.random() < Math.min(0.95, O.info * mm);
      const line = ok ? clue(id, M.gives, "", at, M.rumor) : null;
      save(); api.renderHud();
      return line ? { text: line } : { text: null, fail: true };
    }

    // ===== 打完仗回來：抓到了誰、逼問手下 =====
    let pendingMsg = [], fangMsg = "", fangWho = null;
    for (const id of wl.roster) {
      if (wl.caught.includes(id) || !(run.defeated || []).includes(`wlO_${id}`)) continue;
      const O = outlawDef(id); wl.caught.push(id); wl.o[id].state = "caught";
      if (wl.target === id) wl.target = null;
      run.gold += O.bounty;
      if (id === "morgan") {
        // 傑德不會被逮捕：他自己說完話就走了（使用者 12/26 原文；12/27：說話人是他、不描述動作；項鍊只是拿去交差的，不是寶物）
        const you = R.Net?.peers?.length ? "你們" : "你";
        fangMsg = O.defeat.map((l) => `「${esc(l.replace("{you}", you))}」`).join("<br><br>");
        fangWho = { name: O.name, face: O.dlg?.face || "獠", color: O.dlg?.color || "#7a5a42" };
        // 獠牙的承諾（使用者 12/27）：偷偷記在這輪冒險裡，玩家看不到（之後的 Boss 戰才會用到；js/morgan.js 的 R.FangPromise）
        { const adv = R.Adventure?.get(); if (adv && !adv.fangPromise) { adv.fangPromise = true; R.Adventure.save(adv); } }
        pendingMsg.push(`「${esc((O.defeatSheriff || "").replace("{bounty}", O.bounty))}」`);
        continue;
      }
      let msg = `${O.name} 落網！${O.lose || ""}<br>警長把賞金 <b>${O.bounty}</b> 金幣送來了。`;
      // 被抓的人吐露傑德的情報
      if (!wl.caught.includes("morgan")) { const l = clue("morgan", ["dir", "land", "roof", "water", "rail"], `${O.short}說`, null, true); if (l) msg += `<br><br>${esc(pick(DD.morganLeak))}<br><i>${esc(l)}</i>`; }
      pendingMsg.push(msg);
    }
    // 撤退回來：他知道你找到他了——留在原地（藏身處就是那裡）
    const lb = run.lastBattle;
    if (lb && lb.room === "wildland" && /^o_/.test(lb.variant || "") && lb.result !== "win" && !lb.wlSeen) {
      lb.wlSeen = 1; const id = lb.variant.slice(2), o = wl.o[id];
      if (o && !wl.caught.includes(id)) { o.state = "hidden"; o.contra = Object.fromEntries(HIDS.filter((x) => x !== o.hide).map((x) => [x, 9])); refresh(o); me.x = HO[o.hide].x + 320; me.y = HO[o.hide].y + 80; if (api.blocked(me.x, me.y, me.half)) { me.x = HO[o.hide].x; me.y = HO[o.hide].y + 330; } }
    }
    for (const g of MAP.enemies) {
      if (!/^g\d/.test(g.id) || !(run.defeated || []).includes(g.id) || wl.gangs.includes(g.id)) continue;
      wl.gangs.push(g.id);
      const id = wl.target && wl.target !== "morgan" ? wl.target : pick(wl.roster.filter((x) => x !== "morgan" && !wl.caught.includes(x)));
      if (!id) continue;
      const l = clue(id, ["excludeMost"], `手下招了（${outlawDef(id).short}）`);
      pendingMsg.push(`你揪住最後一個還站得起來的手下逼問——<br>「別、別開槍！我說！」<br><i>${esc(l || "……他知道的也不多。")}</i>`);
    }
    const sheriffDlg = () => api.dlg("狂野之地", { name: "警長・哈蘭", face: "警", color: "#4a4a5a" }, pendingMsg.join("<hr>"), "", "", true);
    if (fangMsg) { save(); setTimeout(() => { api.dlg("狂野之地", fangWho, fangMsg, "", "", true); const pnl = document.getElementById("wxPanel"); if (!pendingMsg.length || !pnl) return; const mo = new MutationObserver(() => { if (pnl.classList.contains("hidden")) { mo.disconnect(); setTimeout(sheriffDlg, 300); } }); mo.observe(pnl, { attributes: true, attributeFilter: ["class"] }); }, 700); }
    else if (pendingMsg.length) { save(); setTimeout(sheriffDlg, 700); }

    // ===== 足跡（選了搜查對象才會出現：在真正的藏身處附近）=====
    function makeTracks(id) {
      const o = wl.o[id], h = HO[o.hide]; o.tracks = [];
      for (let k = 0, tries = 0; k < 3 && tries < 200; tries++) {
        const a = Math.random() * Math.PI * 2, r = 450 + Math.random() * 400, x = Math.round(h.x + Math.cos(a) * r), y = Math.round(h.y + Math.sin(a) * r);
        if (x < 80 || y < 80 || x > MAP.w - 80 || y > MAP.h - 80 || api.blocked(x, y, 20) || o.tracks.some((t) => dist(t.x, t.y, x, y) < 300)) continue;
        o.tracks.push({ x, y, a: Math.atan2(h.y - y, h.x - x) }); k++;
      }
    }
    function setTarget(id) { wl.target = id; const o = wl.o[id]; if (!o.tracks.length) makeTracks(id); save(); }
    // 換藏身處（追丟、撲空的傑德）：near＝逃走的位置，可能的地方縮小到那一帶
    function relocate(id, near) {
      const o = wl.o[id], cur = o.hide;
      const pool = HIDS.filter((c) => c !== cur && !Object.entries(wl.o).some(([k, x]) => k !== id && x.hide === c && !wl.caught.includes(k)));
      const close = near ? pool.filter((c) => dist(HO[c].x, HO[c].y, near.x, near.y) < 1900) : pool;
      const list = close.length >= 2 ? close : pool;
      o.hide = pick(list); o.contra = Object.fromEntries(HIDS.filter((x) => !list.includes(x)).map((x) => [x, 2])); o.ruled = [cur]; o.given = []; o.state = "hidden"; o.tracks = []; makeTracks(id); refresh(o);
    }

    // ===== 鎮上的人：建築的對話 =====
    const NPC = (bid) => { const N = DD.npcs[bid]; return { name: N.name, face: N.face, color: N.color }; };
    const btn = (act, label, extra = "", cls = "primary") => `<button type="button" class="${cls}" data-act="${act}"${extra}>${label}</button>`;
    const methodsAt = (bid) => Object.entries(DD.methods).filter(([, M]) => M.where === bid);
    function building(bid, text) {
      const N = DD.npcs[bid], o = tgt(), O = wl.target && outlawDef(wl.target);
      let opts = "";
      if (bid === "saloon") opts += btn("wlBoard", "看通緝令");
      if (bid === "stable") opts += btn("wlHorse", wl.horse ? "已經有馬了" : `租一匹馬（${DD.horse.price} 金幣）`, wl.horse ? " disabled" : "", "ghost");
      if (bid === "hotel") opts += btn("wlRest", `休息一下（${DD.rest.price} 金幣，回復 ${Math.round(DD.rest.heal * 100)}% 生命）`, "", "ghost");
      if (bid === "church") opts += btn("wlPray", wl.prayed ? "已經禱告過了" : "禱告（回復 20% 生命，一次）", wl.prayed ? " disabled" : "", "ghost");
      if (bid === "sheriff") opts += btn("wlCases", "目前的搜查進度", "", "ghost");
      if (bid === "station" && MAP.normalized(trip)) { opts += btn("wlTrain", "搭上火車離開"); text = text || DD.train.board; }
      for (const [mid, M] of methodsAt(bid)) {
        if (mid === "poker") continue;
        const used = o?.used.includes(mid);
        opts += btn("wlM", `${M.name}${M.cost ? `（${M.cost} 金幣）` : ""}${used ? "（查過了）" : ""}`, ` data-id="${mid}"${!o || used ? " disabled" : ""}`);
      }
      if (bid === "poker") opts += btn("wlPoker", `上賭桌（${DD.methods.poker.cost} 金幣）`, !o || o.used.includes("poker") ? " disabled" : "");
      opts += `<button type="button" class="ghost" data-close>離開</button>`;
      const note = O ? `搜查對象：${O.name}（最可能的藏身處 ${o.cands.length} 個；情報裡可能有假的傳聞）` : "還沒有搜查對象——去酒館的通緝令選一個";
      api.dlg(DD.npcs[bid] ? N.name : "", NPC(bid), text || N.greet, opts, note);
    }
    function board() {
      // 傑德的通緝令：只有名字和一個牙印（使用者 12/26），其他情報都不顯示
      const FANG = (() => {
        // 咬痕：上下兩排齒印（弧形），兩顆犬齒的洞特別深；右上那顆被子彈打穿
        const row = (cy, k) => { let o = ""; for (let i = 0; i < 7; i++) { const t = (i - 3) / 3, x = 60 + t * 40, y = cy + k * t * t * 14, big = i === 1 || i === 5; o += big ? `<path d="M${x - 5} ${y - k * 2} Q${x} ${y + k * 18} ${x + 5} ${y - k * 2} Z" fill="#4a1810"/>` : `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.4" fill="#4a1810" opacity=".75"/>`; } return o; };
        return `<svg class="wl-fang" viewBox="0 0 120 90" aria-label="牙印">${row(26, 1)}${row(68, -1)}<circle cx="80" cy="36" r="6" fill="#e8d4a8" stroke="#2a0e08" stroke-width="2.4"/><path d="M80 29 L81 23 M86 35 L92 33 M75 40 L70 44 M84 41 L88 46" stroke="#2a0e08" stroke-width="1.6"/></svg>`;
      })();
      // 使用者 12/27：通緝令不用對話框，改成一面告示板的介面（一張一張的通緝海報）
      const face = (O) => `<div class="wl-mug" style="--c:${O.color || "#6a4a2a"};--h:${O.hat || "#3a2a1a"}"><i class="hat"></i><span>${esc(O.face || "?")}</span></div>`;
      const intel = (o, label) => o.log.length ? `<details class="wl-intel"><summary>${label}（${o.log.length}）</summary><ul>${o.log.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></details>` : `<p class="wl-intel none">還沒有情報</p>`;
      const posters = wl.roster.map((id) => {
        const O = outlawDef(id), o = wl.o[id], caught = wl.caught.includes(id), on = wl.target === id, fang = id === "morgan";
        const stamp = caught ? `<b class="wl-stamp">已落網</b>` : on ? `<b class="wl-stamp on">搜查中</b>` : "";
        const act = caught ? "" : on ? `<div class="wl-act on">正在搜查這個人</div>` : `<button type="button" class="primary wl-act" data-act="wlPick" data-id="${id}">搜查這個人</button>`;
        return `<article class="wl-poster${fang ? " morgan" : ""}${caught ? " caught" : ""}${on ? " on" : ""}"><i class="pin"></i>
          <header>WANTED<small>${fang ? "生死不論" : "活捉或死亡皆可"}</small></header>
          ${fang ? FANG : face(O)}
          <h3>${esc(O.name)}</h3><div class="wl-stars" title="危險程度">${stars(O.danger)}</div>
          <div class="wl-bounty">賞金 <b>${O.bounty}</b> 金幣</div>
          ${fang ? "" : `<p class="wl-desc">${esc(O.poster)}</p><div class="wl-meta"><span>正規化 +${Math.round(O.norm * 100)}%</span><span>${caught ? "已落網" : `可能的藏身處 ${o.cands.length} 個`}</span></div>`}
          ${intel(o, fang ? "你查到的情報" : "已知的情報")}${act}${stamp}</article>`;
      }).join("");
      const T = wl.target && outlawDef(wl.target);
      api.openPanel("金馬刺酒館・通緝告示板", `<div class="wl-ui"><div class="wl-top"><span>${T ? `目前搜查：<b>${esc(T.name)}</b>` : "選一個人搜查——同時只能追一個"}</span><span>已落網 ${wl.caught.length} / ${wl.roster.length}</span></div><div class="wl-board">${posters}</div></div>`);
      api.panel.classList.add("wl-ui-on"); api.afterClose(() => api.panel.classList.remove("wl-ui-on"));
    }
    // 賭桌：三戰兩勝的比大小（贏了：情報＋20 金幣）
    let poker = null;
    function pokerShow(msg, P) {
      // 使用者 12/27：賭桌改成牌桌介面（不用對話框）——上面山姆、下面你，最新翻的那張有翻牌動畫
      const RK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], SU = ["♠", "♥", "♦", "♣"];
      const card = (v, i, a, who) => { const s = SU[(v * 7 + i * 3 + (who === "me" ? 1 : 0)) % 4], red = s === "♥" || s === "♦", last = i === a.length - 1 && P.fresh;
        const res = P.me[i] === undefined || P.sam[i] === undefined ? "" : (who === "me" ? P.me[i] > P.sam[i] : P.sam[i] > P.me[i]) ? " win" : P.me[i] === P.sam[i] ? " tie" : " lose";
        return `<div class="pk-card${red ? " red" : ""}${last ? " flip" : ""}${res}"><b>${RK[v]}</b><i>${s}</i><b class="br">${RK[v]}</b></div>`; };
      const hand = (a, who) => a.length ? a.map((v, i) => card(v, i, a, who)).join("") : `<div class="pk-card back"></div>`;
      const pips = (n, cls) => [0, 1].map((i) => `<i class="pk-pip ${i < n ? cls : ""}"></i>`).join("");
      const done = P.win >= 2 || P.lose >= 2;
      P.fresh = false;
      R.BoardUI.open(api, { title: "金馬刺酒館・賭桌", theme: "felt", who: NPC("poker"), text: msg,
        body: `<div class="pk-table"><div class="pk-side"><span class="pk-name">山姆 ${pips(P.lose, "red")}</span><div class="pk-hand">${hand(P.sam, "sam")}</div></div>
          <div class="pk-mid">比大小・三戰兩勝<small>A 最小、K 最大；平手再翻一張</small></div>
          <div class="pk-side"><div class="pk-hand">${hand(P.me, "me")}</div><span class="pk-name">你 ${pips(P.win, "gold")}</span></div></div>`,
        foot: done ? `<button type="button" class="ghost" data-close>離開賭桌</button>` : btn("wlDeal", P.me.length ? "再翻一張" : "翻牌") });
    }
    function pokerDeal() {
      const P = poker; if (!P) return;
      const a = 1 + Math.floor(Math.random() * 13), b = 1 + Math.floor(Math.random() * 13);
      P.me.push(a); P.sam.push(b); P.fresh = true;
      let msg = a > b ? "這把你贏了。" : a < b ? "山姆咧嘴笑了。" : "平手——再翻一張。";
      if (a > b) P.win++; else if (a < b) P.lose++;
      if (P.win >= 2) {
        run.gold += 20; poker = null;
        const l = clue(wl.target, DD.methods.poker.gives, "");
        msg = `「……行，願賭服輸。」山姆把一疊鈔票推過來（+20 金幣），壓低聲音：<br><i>${esc(l || "那傢伙的事，我知道的都被你們問光了。")}</i>`;
        save(); api.renderHud();
      } else if (P.lose >= 2) { poker = null; msg = "「謝啦，陌生人。下次再來。」山姆把你的錢收進口袋。"; save(); }
      pokerShow(msg, P);
    }

    // ===== 路人（在鎮上走來走去；可以打聽）=====
    const folk = [[4300, 2220], [4700, 2190], [5200, 2250], [5600, 2200], [4900, 2700], [5900, 2240], [4400, 2260]].map(([x, y], i) => ({ i, hx: x, hy: y, x, y, tx: x, ty: y, wait: Math.random() * 3, color: ["#8a6a4a", "#6a7a5a", "#7a5a7a", "#5a6a8a", "#8a5a4a", "#7a7a4a", "#5a7a7a"][i], hat: ["#5a3a1a", "#3a3a3a", "#7a5a3a", "#4a3a2a", "#2a2a2a", "#6a4a2a", "#5a4a3a"][i] }));
    function askFolk(f) {
      const r = investigate("folk", `folk:${f.i}`);
      api.dlg("路人", { name: "鏽水鎮的鎮民", face: "民", color: f.color }, r.text && !r.fail ? `「${r.text}——我是聽人家說的啦。」` : pick(DD.folkIdle));
    }
    function searchCabin(c) {
      const r = investigate("cabin", `cabin:${c.id}`);
      api.dlg("荒野的空屋", { name: "空屋", face: "屋", color: "#7a5a3a" }, r.text && !r.fail ? `你在屋子裡翻到了一些東西——<br><i>${esc(r.text)}</i>` : esc(r.text || pick(DD.cabinIdle)), "", "", true);
    }
    function readTrack(t) {
      const o = tgt(); if (!o) return;
      const r = investigate("tracks", `t:${o.tracks.indexOf(t)}`, t);
      api.dlg("足跡", { name: wl.target === "morgan" ? "爪印" : "足跡", face: "跡", color: "#7a5a3a" }, esc(r.text || "足跡被風吹亂了。"), "", "", true);
    }

    // ===== 追捕 =====
    let flee = null;          // { x, y, t0, far }
    function spotted(id) {
      const o = wl.o[id], O = outlawDef(id), h = HO[o.hide];
      if (id === "morgan" && !O.ready) {
        relocate(id, null); save();
        api.dlg(h.name, { name: "？？？", face: "牙", color: O.color }, `${esc(O.gone)}<br><small>（傑德的 Boss 戰還在設計中）</small>`, "", "", true);
        return;
      }
      if (O.stand || !O.horse) {
        o.state = "found"; save();
        api.dlg(h.name, { name: O.name, face: O.face, color: O.color }, O.spot, btn("wlDraw", "拔槍", ` data-id="${id}"`));
        return;
      }
      o.state = "flee"; o.fx = h.x; o.fy = h.y; o.ft = Date.now(); save();
      flee = { far: 0 };
      api.dlg(h.name, { name: O.name, face: O.face, color: O.color }, `${O.spot}<br><small>（他跳上馬逃走了——追上他！）</small>`, btn("wlChase", "追！"), "", true);
    }
    function fight(id) { api.closePanel?.(); const o = wl.o[id]; o.state = "found"; save(); api.battle({ id: `wlO_${id}`, kind: `o_${id}`, x: o.fx || HO[o.hide].x, y: o.fy || HO[o.hide].y }, 1); }
    function baseSpeed() { return me.speed; }
    function fleeTick(dt) {
      const id = wl.target, o = tgt();
      if (!o || o.state !== "flee" || api.isBusy()) return;
      if (!flee) flee = { far: 0 };
      const age = (Date.now() - o.ft) / 1000, sp = baseSpeed() * (age < 9 ? 0.98 : 0.66);
      const away = Math.atan2(o.fy - me.y, o.fx - me.x);
      let moved = false;
      for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) {
        const a = away + da, nx = o.fx + Math.cos(a) * sp * dt, ny = o.fy + Math.sin(a) * sp * dt;
        if (nx < 60 || ny < 60 || nx > MAP.w - 60 || ny > MAP.h - 60 || api.blocked(nx, ny, 24)) continue;
        o.fx = nx; o.fy = ny; o.fa = a; moved = true; break;
      }
      const d = dist(me.x, me.y, o.fx, o.fy);
      if (d < 62) { flee = null; return fight(id); }
      flee.far = d > 1050 ? flee.far + dt : 0;
      if (flee.far > 3 || age > 60) {
        const at = { x: o.fx, y: o.fy }, O = outlawDef(id); flee = null;
        relocate(id, at); save();
        api.dlg("追丟了", { name: O.name, face: O.face, color: O.color }, `${O.short}的身影消失在地平線上……<br>${O.pron || "他"}會躲到這一帶的某個地方（最可能的藏身處 ${wl.o[id].cands.length} 個）。`, "", "", true);
      }
      if (moved && Math.random() < dt * 2) save();
    }

    // ===== 每一幀 =====
    let lastX = me.x, face = 1, spotArmed = true, leaving = false, trainSaid = !!wl.trainSaid;
    function update(dt) {
      if (Math.abs(me.x - lastX) > 0.5) face = me.x > lastX ? 1 : -1; lastX = me.x;
      fleeTick(dt);
      if (!trainSaid && MAP.normalized(trip) && !api.isBusy()) { trainSaid = wl.trainSaid = true; save(); setTimeout(() => toast(DD.train.arrive), 2600); }
      // 路人走動
      for (const f of folk) {
        if ((f.wait -= dt) > 0) continue;
        const d = dist(f.x, f.y, f.tx, f.ty);
        if (d < 4) { f.wait = 2 + Math.random() * 4; f.tx = f.hx + (Math.random() - 0.5) * 300; f.ty = f.hy + (Math.random() - 0.5) * 60; if (api.blocked(f.tx, f.ty, 16)) { f.tx = f.hx; f.ty = f.hy; } continue; }
        const s = Math.min(d, 50 * dt); f.x += ((f.tx - f.x) / d) * s; f.y += ((f.ty - f.y) / d) * s;
      }
      const o = tgt();
      if (!o || api.isBusy() || o.state === "flee") return;
      const h = HO[o.hide], dh = dist(me.x, me.y, h.x, h.y);
      if (dh > 420) spotArmed = true;          // 走開再回來才會再觸發（關掉對話框不會一直跳出來）
      if (o.state !== "caught" && spotArmed && dh < 260) { spotArmed = false; me.target = null; return spotted(wl.target); }
      for (const c of HIDS) {
        if (c === o.hide || o.ruled.includes(c) || dist(me.x, me.y, HO[c].x, HO[c].y) > 130) continue;
        const was = o.cands.includes(c); o.ruled.push(c); refresh(o); o.log.push(`${outlawDef(wl.target).pron || "他"}不在${HO[c].name}（撲空，確定）`); save();
        if (was && Math.random() < 0.3) { toast(`${HO[c].name}沒有人……是陷阱！`); setTimeout(() => api.ambushBattle(Math.random() < 0.5 ? "gang" : "gang2"), 400); }
        else toast(`${HO[c].name}沒有人。（最可能的藏身處 ${o.cands.length} 個）`);
        break;
      }
    }

    // ===== 畫圖 =====
    const inView = (x, y, m, x0, y0) => x > x0 - m && x < x0 + 1280 + m && y > y0 - m && y < y0 + 720 + m;
    function ground(x0, y0) {
      ctx.fillStyle = "#2a1a10"; ctx.fillRect(x0 - 200, y0 - 200, 1700, 1200);
      ctx.fillStyle = "#e2c48e"; ctx.fillRect(0, 0, MAP.w, MAP.h);
      // 地區的顏色：北邊的樹林（乾草地）、西邊的紅土、南邊的鹼地
      let g = ctx.createLinearGradient(0, 1250, 0, 1550); g.addColorStop(0, "#c8bc84"); g.addColorStop(1, "rgba(200,188,132,0)");
      ctx.fillStyle = g; ctx.fillRect(2200, 1250, MAP.w - 2200, 300); ctx.fillStyle = "#c8bc84"; ctx.fillRect(2200, 0, MAP.w - 2200, 1250);
      g = ctx.createLinearGradient(1500, 0, 1900, 0); g.addColorStop(0, "#d8946a"); g.addColorStop(1, "rgba(216,148,106,0)");
      ctx.fillStyle = "#d8946a"; ctx.fillRect(0, 0, 1500, 3300); ctx.fillStyle = g; ctx.fillRect(1500, 0, 400, 3300);
      g = ctx.createLinearGradient(0, 3330, 0, 3500); g.addColorStop(0, "rgba(232,220,190,0)"); g.addColorStop(1, "#e8dcbe");
      ctx.fillStyle = g; ctx.fillRect(0, 3330, MAP.w, 170); ctx.fillStyle = "#e8dcbe"; ctx.fillRect(0, 3500, MAP.w, MAP.h - 3500);
      // 小石頭、乾草（照格子的雜湊，固定）
      const T = 160;
      for (let gx = Math.floor(x0 / T) * T; gx < x0 + 1280 + T; gx += T) for (let gy = Math.floor(y0 / T) * T; gy < y0 + 720 + T; gy += T) {
        const hsh = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1;
        const px = gx + hsh * T, py = gy + ((hsh * 7) % 1) * T;
        if (hsh < 0.5) { ctx.fillStyle = "rgba(110,80,50,.28)"; ctx.beginPath(); ctx.arc(px, py, 2 + hsh * 5, 0, Math.PI * 2); ctx.fill(); }
        else if (hsh < 0.75) { ctx.strokeStyle = "rgba(140,120,60,.55)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + k * 5, py - 10 - Math.abs(k) * -2); ctx.stroke(); } }
        else if (hsh < 0.8 && py > 3400) { ctx.strokeStyle = "rgba(150,130,100,.4)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 18, py + 6); ctx.lineTo(px + 30, py - 4); ctx.stroke(); }
        else if (hsh > 0.93) { ctx.fillStyle = "rgba(160,130,70,.55)"; ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(120,90,40,.5)"; ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.moveTo(px - 9, py); ctx.lineTo(px + 9, py); ctx.stroke(); }
      }
    }
    function roads(x0, y0) {
      for (const r of MAP.roads) {
        ctx.fillStyle = "#c9a46a"; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = "rgba(120,84,40,.35)"; ctx.lineWidth = 3; ctx.setLineDash([26, 14]);
        ctx.beginPath();
        if (r.w > r.h) { ctx.moveTo(Math.max(r.x, x0 - 50), r.y + r.h * 0.35); ctx.lineTo(Math.min(r.x + r.w, x0 + 1330), r.y + r.h * 0.35); ctx.moveTo(Math.max(r.x, x0 - 50), r.y + r.h * 0.65); ctx.lineTo(Math.min(r.x + r.w, x0 + 1330), r.y + r.h * 0.65); }
        else { ctx.moveTo(r.x + r.w * 0.35, Math.max(r.y, y0 - 50)); ctx.lineTo(r.x + r.w * 0.35, Math.min(r.y + r.h, y0 + 770)); ctx.moveTo(r.x + r.w * 0.65, Math.max(r.y, y0 - 50)); ctx.lineTo(r.x + r.w * 0.65, Math.min(r.y + r.h, y0 + 770)); }
        ctx.stroke(); ctx.setLineDash([]);
      }
      // 鎮上的木棧道（建築前面）
      ctx.fillStyle = "#a07848";
      for (const b of MAP.town) { if (b.id === "station") continue; const y = b.side === "s" ? b.y + b.h : b.y - 22; ctx.fillRect(b.x - 6, y, b.w + 12, 22); ctx.strokeStyle = "rgba(60,40,20,.4)"; ctx.lineWidth = 1; for (let x = b.x; x < b.x + b.w; x += 14) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke(); } }
    }
    function riverAndRail(x0, y0) {
      // 乾河床（南北向，從鐵路往南）
      if (inView(3320, y0 + 300, 400, x0, y0)) {
        ctx.fillStyle = "#d8ccb0"; ctx.beginPath(); ctx.moveTo(3240, 3200);
        for (let y = 3200; y <= MAP.h; y += 100) ctx.lineTo(3240 + Math.sin(y / 260) * 60, y);
        for (let y = MAP.h; y >= 3200; y -= 100) ctx.lineTo(3400 + Math.sin(y / 260) * 60, y);
        ctx.fill();
        ctx.strokeStyle = "rgba(120,100,70,.35)"; ctx.lineWidth = 1.5;
        for (let y = 3220; y < MAP.h; y += 46) { const cx = 3320 + Math.sin(y / 260) * 60; ctx.beginPath(); ctx.moveTo(cx - 40, y); ctx.lineTo(cx - 8, y + 12); ctx.lineTo(cx + 20, y + 4); ctx.lineTo(cx + 44, y + 18); ctx.stroke(); }
        ctx.fillStyle = "rgba(90,140,170,.55)"; ctx.beginPath(); ctx.ellipse(HO.riverbed.x + 10, HO.riverbed.y + 60, 50, 18, 0, 0, Math.PI * 2); ctx.fill();
      }
      // 鐵路
      const y = MAP.rail.y;
      if (y > y0 - 60 && y < y0 + 780) {
        ctx.fillStyle = "#7a5a3a"; for (let x = Math.floor((x0 - 40) / 34) * 34; x < x0 + 1320; x += 34) ctx.fillRect(x, y - 24, 14, 48);
        ctx.fillStyle = "#6a6a72"; ctx.fillRect(x0 - 40, y - 15, 1400, 5); ctx.fillRect(x0 - 40, y + 10, 1400, 5);
        // 鐵路橋（過乾河床）
        ctx.fillStyle = "#4a3422"; ctx.fillRect(3180, y - 32, 300, 10); ctx.fillRect(3180, y + 22, 300, 10);
        for (let x = 3200; x < 3480; x += 60) ctx.fillRect(x, y + 30, 10, 40);
      }
    }
    function mesa(r) {
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(r.x + 14, r.y + 18, r.w, r.h);
      ctx.fillStyle = "#a8482a"; ctx.fillRect(r.x, r.y + r.h * 0.3, r.w, r.h * 0.7);
      ctx.fillStyle = "#c86a3a"; ctx.fillRect(r.x + 8, r.y, r.w - 16, r.h * 0.42);
      ctx.strokeStyle = "rgba(90,30,10,.35)"; ctx.lineWidth = 3;
      for (let k = 1; k < 4; k++) { const yy = r.y + r.h * (0.3 + k * 0.17); ctx.beginPath(); ctx.moveTo(r.x, yy); ctx.lineTo(r.x + r.w, yy + Math.sin(k) * 6); ctx.stroke(); }
      ctx.strokeStyle = "#7a2a14"; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h);
    }
    function falseFront(b) {
      // 屋頂（俯視）＋門那一面的假門面（西部小鎮的招牌牆）
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(b.x + 10, b.y + 12, b.w, b.h);
      ctx.fillStyle = "#7a5a3a"; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = "rgba(40,24,12,.35)"; ctx.lineWidth = 2; for (let x = b.x + 20; x < b.x + b.w; x += 20) { ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x, b.y + b.h); ctx.stroke(); }
      const fh = Math.min(120, b.h * 0.5), fy = b.side === "s" ? b.y + b.h - fh : b.y, sy = b.side === "s" ? fy + 12 : fy + fh - 40;
      ctx.fillStyle = b.color; ctx.fillRect(b.x - 4, fy, b.w + 8, fh);
      // 假門面的頂（階梯狀）
      ctx.fillStyle = b.color; const ty = b.side === "s" ? fy - 18 : fy + fh; ctx.fillRect(b.x + b.w * 0.2, ty, b.w * 0.6, 18);
      ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.strokeRect(b.x - 4, fy, b.w + 8, fh);
      // 招牌
      ctx.fillStyle = "#f4e8c8"; const sw = Math.min(b.w - 30, 30 + b.name.length * 22); ctx.fillRect(b.x + b.w / 2 - sw / 2, sy, sw, 30); ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 2; ctx.strokeRect(b.x + b.w / 2 - sw / 2, sy, sw, 30);
      api.text(b.name, b.x + b.w / 2, sy + 16, "#3a2414", 18, 900);
      // 門、窗
      const dy = b.side === "s" ? b.y + b.h - 46 : b.y + 4;
      ctx.fillStyle = "#3a2414"; ctx.fillRect(b.x + b.w / 2 - 20, dy, 40, 42);
      if (b.id === "saloon") { ctx.fillStyle = "#c8945a"; ctx.fillRect(b.x + b.w / 2 - 19, dy + 10, 18, 20); ctx.fillRect(b.x + b.w / 2 + 1, dy + 10, 18, 20); }
      ctx.fillStyle = "#8ab0c0"; for (const k of [-1, 1]) ctx.fillRect(b.x + b.w / 2 + k * (b.w * 0.3) - 16, dy + 6, 32, 24);
      if (b.id === "church") { ctx.fillStyle = "#f4f0e8"; ctx.fillRect(b.x + b.w / 2 - 30, b.y - 30, 60, 80); ctx.fillStyle = "#3a2414"; ctx.fillRect(b.x + b.w / 2 - 3, b.y - 70, 6, 46); ctx.fillRect(b.x + b.w / 2 - 15, b.y - 58, 30, 6); }
      if (b.id === "bank") { ctx.fillStyle = "#e8c040"; api.text("$", b.x + 30, b.y + 40, "#e8c040", 34, 900); }
      if (b.id === "undertaker") { ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.moveTo(b.x + 30, b.y + 30); ctx.lineTo(b.x + 50, b.y + 22); ctx.lineTo(b.x + 70, b.y + 30); ctx.lineTo(b.x + 62, b.y + 90); ctx.lineTo(b.x + 38, b.y + 90); ctx.closePath(); ctx.fill(); }
      if (b.id === "telegraph") { ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + b.w + 30, b.y - 40); ctx.lineTo(b.x + b.w + 30, b.y + 120); ctx.moveTo(b.x + b.w + 10, b.y - 30); ctx.lineTo(b.x + b.w + 50, b.y - 30); ctx.stroke(); }
      if (b.id === "station") { ctx.fillStyle = "#b8a888"; ctx.fillRect(b.x - 60, b.y + b.h, b.w + 120, 40); }
    }
    function corralTower() {
      const c = MAP.corral; ctx.strokeStyle = "#6a4422"; ctx.lineWidth = 5; ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.lineWidth = 3; ctx.strokeRect(c.x + 6, c.y + 6, c.w - 12, c.h - 12);
      ctx.fillStyle = "#5a3a1a"; for (let x = c.x; x <= c.x + c.w; x += 46) { ctx.fillRect(x - 4, c.y - 4, 8, 8); ctx.fillRect(x - 4, c.y + c.h - 4, 8, 8); }
      A.horse(ctx, c.x + 70, c.y + 80, 20, "#8a5a32", 1); A.horse(ctx, c.x + 160, c.y + 130, 20, "#e8dcc8", -1);
      const t = MAP.tower; ctx.fillStyle = "#5a3a1a"; for (const [dx, dy] of [[-30, 30], [30, 30], [-30, -10], [30, -10]]) ctx.fillRect(t.x + dx - 4, t.y + dy - 4, 8, 50);
      ctx.fillStyle = "#8a6a4a"; ctx.beginPath(); ctx.ellipse(t.x, t.y - 20, t.r, t.r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(t.x - t.r, t.y - 70, t.r * 2, 50);
      ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.moveTo(t.x - t.r - 6, t.y - 70); ctx.lineTo(t.x, t.y - 110); ctx.lineTo(t.x + t.r + 6, t.y - 70); ctx.fill();
      api.text("水塔", t.x, t.y - 45, "#f4e8c8", 14, 900);
    }
    function hideoutArt(id, h, now) {
      const b = MAP.hideB.find((x) => x.id === id);
      if (b) {
        if (b.kind === "cabin" || b.kind === "shed" || b.kind === "barn") {
          ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(b.x + 10, b.y + 10, b.w, b.h);
          ctx.fillStyle = b.kind === "barn" ? "#9a3a2a" : "#8a6a42"; ctx.fillRect(b.x, b.y + b.h * 0.35, b.w, b.h * 0.65);
          ctx.strokeStyle = "rgba(40,24,12,.5)"; ctx.lineWidth = 2; for (let y = b.y + b.h * 0.35; y < b.y + b.h; y += 12) { ctx.beginPath(); ctx.moveTo(b.x, y); ctx.lineTo(b.x + b.w, y); ctx.stroke(); }
          ctx.fillStyle = b.kind === "barn" ? "#5a2418" : "#5a4028"; ctx.beginPath(); ctx.moveTo(b.x - 10, b.y + b.h * 0.4); ctx.lineTo(b.x + b.w / 2, b.y - 10); ctx.lineTo(b.x + b.w + 10, b.y + b.h * 0.4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#2a1a10"; ctx.fillRect(b.x + b.w / 2 - 16, b.y + b.h - 40, 32, 40);
          if (b.kind === "barn") { ctx.strokeStyle = "#f4e8c8"; ctx.lineWidth = 3; ctx.strokeRect(b.x + b.w / 2 - 16, b.y + b.h - 40, 32, 40); }
          if (b.kind === "shed") { ctx.fillStyle = "#a8844a"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(b.x + b.w + 40, b.y + 30 + i * 22, 50, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#6a4a2a"; ctx.stroke(); } }
        } else if (b.kind === "tank") {
          ctx.fillStyle = "#5a3a1a"; for (const dx of [10, b.w - 18]) ctx.fillRect(b.x + dx, b.y + 40, 8, b.h - 40);
          ctx.fillStyle = "#7a5a3a"; ctx.fillRect(b.x, b.y, b.w, 60); ctx.fillStyle = "#5a4028"; ctx.beginPath(); ctx.moveTo(b.x - 6, b.y); ctx.lineTo(b.x + b.w / 2, b.y - 26); ctx.lineTo(b.x + b.w + 6, b.y); ctx.fill();
          ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + b.w, b.y + 40); ctx.lineTo(b.x + b.w + 30, b.y + 80); ctx.stroke();
        } else if (b.kind === "mine") {
          ctx.fillStyle = "#8a4a2a"; ctx.fillRect(b.x - 20, b.y - 20, b.w + 40, b.h + 20);
          ctx.fillStyle = "#1a1210"; ctx.beginPath(); ctx.moveTo(b.x + 50, b.y + b.h); ctx.lineTo(b.x + 50, b.y + 40); ctx.quadraticCurveTo(b.x + b.w / 2, b.y + 10, b.x + b.w - 50, b.y + 40); ctx.lineTo(b.x + b.w - 50, b.y + b.h); ctx.fill();
          ctx.fillStyle = "#6a4422"; ctx.fillRect(b.x + 40, b.y + 30, 14, b.h - 30); ctx.fillRect(b.x + b.w - 54, b.y + 30, 14, b.h - 30); ctx.fillRect(b.x + 36, b.y + 26, b.w - 72, 14);
          ctx.fillStyle = "#6a6a72"; ctx.fillRect(b.x + b.w / 2 - 20, b.y + b.h, 4, 60); ctx.fillRect(b.x + b.w / 2 + 16, b.y + b.h, 4, 60);
          api.text("危險・勿入", b.x + b.w / 2, b.y + 18, "#f4e8c8", 12, 900);
        }
      }
      if (id === "campfire") { ctx.fillStyle = "#6a6a6a"; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.arc(h.x + Math.cos(a) * 22, h.y - 40 + Math.sin(a) * 14, 6, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = "#3a2a1a"; ctx.fillRect(h.x - 14, h.y - 44, 28, 6); ctx.fillStyle = "rgba(120,120,120,.4)"; ctx.beginPath(); ctx.arc(h.x + Math.sin(now / 900) * 6, h.y - 70 - ((now / 30) % 40), 8, 0, Math.PI * 2); ctx.fill(); }
      if (id === "oasis") { ctx.fillStyle = "#5a9ab8"; ctx.beginPath(); ctx.ellipse(h.x, h.y - 90, 120, 50, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#8ab890"; ctx.lineWidth = 6; ctx.stroke(); for (const [dx, dy] of [[-150, -110], [140, -120], [100, -40]]) { ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(h.x + dx, h.y + dy + 40); ctx.quadraticCurveTo(h.x + dx + 8, h.y + dy, h.x + dx, h.y + dy - 30); ctx.stroke(); ctx.fillStyle = "#4a8a3a"; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(h.x + dx + Math.cos(a) * 18, h.y + dy - 30 + Math.sin(a) * 8, 22, 7, a, 0, Math.PI * 2); ctx.fill(); } } }
      if (id === "bones") { ctx.fillStyle = "#f4ecd8"; ctx.strokeStyle = "#a89a7a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(h.x - 60, h.y - 50, 26, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.arc(h.x - 68, h.y - 52, 4, 0, Math.PI * 2); ctx.arc(h.x - 52, h.y - 52, 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#f4ecd8"; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(h.x + 40, h.y - 60 + i * 12, 30, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(h.x + 10, h.y - 70); ctx.lineTo(h.x + 70, h.y - 70); ctx.stroke(); }
      if (id === "canyon" || id === "vulture") { ctx.fillStyle = "#b8562e"; ctx.beginPath(); ctx.moveTo(h.x - 70, h.y - 30); ctx.lineTo(h.x - 40, h.y - 190); ctx.lineTo(h.x + 30, h.y - 210); ctx.lineTo(h.x + 70, h.y - 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#7a2a14"; ctx.lineWidth = 3; ctx.stroke();
        if (id === "vulture") for (let i = 0; i < 3; i++) { const a = now / 1500 + i * 2.1; A.vulture(ctx, h.x + Math.cos(a) * 110, h.y - 260 + Math.sin(a) * 40, 10, "#2a1a1a", now + i * 300); } }
      if (id === "boothill") { for (const [dx, dy] of [[-80, -60], [-20, -80], [40, -60], [90, -90], [-50, -120], [20, -130]]) { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(h.x + dx - 3, h.y + dy - 26, 6, 34); ctx.fillRect(h.x + dx - 12, h.y + dy - 18, 24, 6); ctx.fillStyle = "rgba(90,70,40,.35)"; ctx.fillRect(h.x + dx - 14, h.y + dy + 8, 28, 10); } }
    }
    function tree(t) {
      ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(t.x + 8, t.y + 14, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
      if (t.pine) { ctx.fillStyle = "#5a3a1a"; ctx.fillRect(t.x - 4, t.y - 4, 8, 22); ctx.fillStyle = "#3a5a32"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(t.x - 28 + k * 5, t.y - k * 20); ctx.lineTo(t.x, t.y - 46 - k * 20); ctx.lineTo(t.x + 28 - k * 5, t.y - k * 20); ctx.closePath(); ctx.fill(); } }
      else { ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(t.x, t.y + 14); ctx.lineTo(t.x, t.y - 40); ctx.moveTo(t.x, t.y - 16); ctx.lineTo(t.x - 22, t.y - 40); ctx.moveTo(t.x, t.y - 26); ctx.lineTo(t.x + 20, t.y - 50); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(t.x - 14, t.y - 30); ctx.lineTo(t.x - 24, t.y - 28); ctx.moveTo(t.x + 12, t.y - 38); ctx.lineTo(t.x + 26, t.y - 40); ctx.stroke(); ctx.lineCap = "butt"; }
    }
    function cactus(c) {
      ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(c.x + 6, c.y + 12, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a8a3a"; ctx.strokeStyle = "#2a5a22"; ctx.lineWidth = 2;
      const rrect = (x, y, w, h) => { A.rr(ctx, x, y, w, h, w / 2); ctx.fill(); ctx.stroke(); };
      rrect(c.x - 8, c.y - 52, 16, 64);
      if (c.arms >= 1) { rrect(c.x - 26, c.y - 34, 10, 26); rrect(c.x - 26, c.y - 16, 22, 10); }
      if (c.arms >= 2) { rrect(c.x + 16, c.y - 44, 10, 24); rrect(c.x + 4, c.y - 28, 22, 10); }
    }
    function sign(x, y, t) { ctx.fillStyle = "#6a4422"; ctx.fillRect(x - 3, y - 6, 6, 30); ctx.fillStyle = "#c8a070"; const w = 24 + t.length * 15; ctx.fillRect(x - w / 2, y - 24, w, 22); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - 24, w, 22); api.text(t, x, y - 13, "#3a2414", 14, 900); }
    function tracksArt(t, now, wolf) {
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.a);
      for (let i = -3; i <= 3; i++) {
        const x = i * 26, y = (i % 2) * 14 - 7;
        ctx.fillStyle = "rgba(70,44,20,.6)";
        if (wolf) { ctx.beginPath(); ctx.ellipse(x, y, 6, 5, 0, 0, Math.PI * 2); ctx.fill(); for (const [dx, dy] of [[6, -6], [9, 0], [6, 6], [10, -3]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy * 0.7, 2.2, 0, Math.PI * 2); ctx.fill(); } }
        else { ctx.beginPath(); ctx.arc(x, y, 7, 0.4, Math.PI * 2 - 0.4); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(70,44,20,.6)"; ctx.stroke(); }
      }
      ctx.restore();
      api.text("？", t.x, t.y - 26 + Math.sin(now / 300) * 3, "#a85a1a", 18, 900);
    }
    function drawFloor(now, x0, y0) {
      ground(x0, y0); roads(x0, y0); riverAndRail(x0, y0);
      for (const r of MAP.mesas) if (r.x < x0 + 1400 && r.x + r.w > x0 - 100 && r.y < y0 + 800 && r.y + r.h > y0 - 100) mesa(r);
      for (const [id, h] of Object.entries(HO)) if (inView(h.x, h.y, 360, x0, y0)) hideoutArt(id, h, now);
      for (const c of MAP.cabins) if (inView(c.x, c.y, 200, x0, y0)) { hideoutArt("x", c, now); const b = { kind: "cabin", ...c }; ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(b.x + 8, b.y + 8, b.w, b.h); ctx.fillStyle = "#7a6044"; ctx.fillRect(b.x, b.y + 30, b.w, b.h - 30); ctx.fillStyle = "#4a3624"; ctx.beginPath(); ctx.moveTo(b.x - 8, b.y + 36); ctx.lineTo(b.x + b.w / 2, b.y - 6); ctx.lineTo(b.x + b.w + 8, b.y + 36); ctx.fill(); ctx.fillStyle = "#1a120a"; ctx.fillRect(b.x + b.w / 2 - 14, b.y + b.h - 34, 28, 34); ctx.strokeStyle = "#a8844a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + 20, b.y + 50); ctx.lineTo(b.x + 44, b.y + 74); ctx.moveTo(b.x + 44, b.y + 50); ctx.lineTo(b.x + 20, b.y + 74); ctx.stroke(); }
      for (const b of MAP.town) if (inView(b.x, b.y, 450, x0, y0)) falseFront(b);
      if (inView(5700, 2440, 400, x0, y0)) corralTower();
      const T = MAP.flora.filter((t) => inView(t.x, t.y, 80, x0, y0)).sort((a, b) => a.y - b.y);
      for (const t of T) t.arms ? cactus(t) : tree(t);
      for (const r of MAP.stones) if (inView(r.x, r.y, 60, x0, y0)) { ctx.fillStyle = "#9a8a72"; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#b8a88e"; ctx.beginPath(); ctx.ellipse(r.x - r.r * 0.25, r.y - r.r * 0.25, r.r * 0.5, r.r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); }
      // 藏身處的路牌（名字一直看得到——情報說的「地形、方位」要對得上）
      for (const h of Object.values(HO)) if (inView(h.x, h.y, 200, x0, y0)) sign(h.x - 90, h.y + 40, h.name);
      // 搜查對象：還有可能的藏身處（？）、足跡
      const o = tgt();
      if (o && o.state !== "caught") {
        for (const c of o.maybe || []) { const h = HO[c]; if (!inView(h.x, h.y, 120, x0, y0)) continue; api.text("？", h.x, h.y - 10, "rgba(200,40,30,.35)", 28, 900); }
        for (const c of o.cands) { const h = HO[c]; if (!inView(h.x, h.y, 120, x0, y0)) continue; ctx.strokeStyle = "rgba(200,40,30,.6)"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(h.x, h.y, 120, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); api.text("？", h.x, h.y - 10 + Math.sin(now / 280) * 4, "#c8281e", 34, 900); }
        o.tracks.forEach((t, i) => { if (!o.used.includes(`t:${i}`) && inView(t.x, t.y, 120, x0, y0)) tracksArt(t, now, wl.target === "morgan"); });
      }
    }
    function draw(now) {
      // 路人
      for (const f of folk) A.person(ctx, f.x, f.y - 6, 15, f.color, "民", f.hat);
      // 逃跑中的亡命徒（騎著馬）
      const o = tgt();
      if (o && o.state === "flee") { const O = outlawDef(wl.target), fc = Math.cos(o.fa || 0) >= 0 ? 1 : -1; A.horse(ctx, o.fx, o.fy + 6, 26, "#3a2a1a", fc, now, true); A.person(ctx, o.fx, o.fy - 30, 17, O.color, O.face, O.hat); }
      // 正規化完成：火車停在車站
      if (MAP.normalized(trip)) train(5150, MAP.rail.y, now);
      // 自己的馬
      if (wl.horse) A.horse(ctx, me.x, me.y + 14, 24, "#8a5a32", face, now, api.moving());
    }
    function train(x, y, now) {
      const car = (cx, w, col) => { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(cx + 6, y - 22, w, 50); ctx.fillStyle = col; ctx.fillRect(cx, y - 30, w, 50); ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 3; ctx.strokeRect(cx, y - 30, w, 50); ctx.fillStyle = "#e8d8a0"; for (let k = cx + 16; k < cx + w - 20; k += 34) ctx.fillRect(k, y - 22, 20, 14); };
      car(x + 360, 150, "#6a2a1a"); car(x + 200, 150, "#6a2a1a");
      ctx.fillStyle = "#2a2a30"; ctx.fillRect(x, y - 28, 190, 46); ctx.fillStyle = "#1a1a1a"; ctx.fillRect(x + 130, y - 50, 60, 70); ctx.fillStyle = "#c8a040"; ctx.fillRect(x + 4, y - 12, 120, 6);
      ctx.fillStyle = "#1a1a1a"; ctx.fillRect(x + 20, y - 62, 26, 36); ctx.beginPath(); ctx.moveTo(x - 20, y + 18); ctx.lineTo(x, y - 6); ctx.lineTo(x, y + 18); ctx.fill();
      for (let i = 0; i < 4; i++) { const k = ((now / 1200 + i / 4) % 1); ctx.fillStyle = `rgba(240,240,240,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + 33 - k * 40, y - 70 - k * 90, 12 + k * 26, 0, Math.PI * 2); ctx.fill(); }
    }
    // 地圖上的敵人：手下＝戴牛仔帽、蒙面巾的方塊（使用者 12/26：亡命徒不要用狼的圖）；動物用各自的樣子
    function drawEnemy(e, now, red) {
      const G = DD.groups[e.kind]; if (!G) return false;
      const L = G.list.map(([k]) => k), n = L.length, bob = (i) => Math.sin(now / 120 + i) * (e.chasing ? 2.5 : 0.6);
      L.forEach((k, i) => {
        const a = (i / n) * Math.PI * 2 + e.hx, ox = n > 1 ? Math.cos(a) * 32 : 0, oy = n > 1 ? Math.sin(a) * 20 : 0, F = DD.enemies[k], x = e.x + ox, y = e.y + oy + bob(i);
        if (k === "wlGunman" || k === "wlBrawler") A.person(ctx, x, y, 18, F.color, F.face, k === "wlBrawler" ? "#3a2a1a" : "#5a4632", { bandana: "#a82a2a" });
        else if (k === "wlCoyote") api.wolfIcon(x, y, e.face, 0.85, false, F.wolf);      // 郊狼＝魔狼換顏色
        else if (k === "wlRattler") A.snake(ctx, x - 8, y - 6, 14, F.color, now);
        else if (k === "wlVulture") A.vulture(ctx, x, y - (e.chasing ? 10 : 4), 15, F.color, now);
      });
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 48, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    function mini(dot, now, M) {
      M.rect(0, 0, MAP.w, MAP.h, "#e2c48e");
      M.rect(0, 0, 1500, 3300, "#c8845a"); M.rect(2200, 0, MAP.w - 2200, 1350, "#b8b07a"); M.rect(0, 3400, MAP.w, MAP.h - 3400, "#ddd0b0");
      for (const r of MAP.roads) M.rect(r.x, r.y, r.w, r.h, "#b8945a");
      M.rect(0, MAP.rail.y - 10, MAP.w, 20, "#5a5a62");
      for (const r of MAP.mesas) M.rect(r.x, r.y, r.w, r.h, "#8a3a1a");
      for (const b of MAP.town) M.rect(b.x, b.y, b.w, b.h, "#6a4a2a");
      for (const c of MAP.cabins) M.rect(c.x, c.y, c.w, c.h, "#7a6044");
      const o = tgt();
      for (const [id, h] of Object.entries(HO)) { const on = o && o.state !== "caught"; dot(h.x, h.y, on && o.cands.includes(id) ? 5 : on && o.maybe?.includes(id) ? 3.5 : 2.5, on && o.cands.includes(id) ? "#c8281e" : on && o.maybe?.includes(id) ? "#e8908a" : "#5a4028"); }
      if (o && o.state === "flee") dot(o.fx, o.fy, 5, "#1a1a1a");
    }

    // 點地圖：路人、空屋、足跡
    function click(p) {
      const f = folk.find((q) => dist(q.x, q.y, p.x, p.y) < 30);
      if (f) { api.goTo({ x: f.x, y: f.y + 40 }, { type: "hook", reach: 70, fn: () => askFolk(f) }); return true; }
      const c = MAP.cabins.find((q) => p.x > q.x - 10 && p.x < q.x + q.w + 10 && p.y > q.y - 10 && p.y < q.y + q.h + 40);
      if (c) { api.goTo(c.door, { type: "hook", reach: 50, fn: () => searchCabin(c) }); return true; }
      const o = tgt();
      if (o) { const i = o.tracks.findIndex((t, k) => !o.used.includes(`t:${k}`) && dist(t.x, t.y, p.x, p.y) < 90); if (i >= 0) { const t = o.tracks[i]; api.goTo({ x: t.x, y: t.y }, { type: "hook", reach: 60, fn: () => readTrack(t) }); return true; } }
      return false;
    }
    function talk(n) {
      if (n.id === "poker") { building("poker"); return true; }
      if (DD.npcs[n.id]) { building(n.id); return true; }
      return false;
    }
    function act(a, b) {
      const id = b?.dataset?.id;
      if (a === "wlBoard") { board(); return true; }
      if (a === "wlPick") { setTarget(id); toast(`搜查對象：${outlawDef(id).name}`); board(); return true; }
      if (a === "wlM") {
        const M = DD.methods[id], r = investigate(id);
        const N = DD.npcs[M.where], who = NPC(M.where);
        const text = r.text && !r.fail ? r.text : r.text || pick(N.fail || ["……沒查到什麼。"]);
        building(M.where, text); return true;
      }
      if (a === "wlPoker") {
        const o = tgt(); if (!o) return true;
        if (run.gold < DD.methods.poker.cost) { building("poker", `「錢不夠就別坐下，陌生人。」（需要 ${DD.methods.poker.cost} 金幣）`); return true; }
        run.gold -= DD.methods.poker.cost; o.used.push("poker"); save(); api.renderHud();
        poker = { me: [], sam: [], win: 0, lose: 0 }; pokerShow("山姆洗好了牌。「比大小，三戰兩勝。」", poker); return true;
      }
      if (a === "wlDeal") { pokerDeal(); return true; }
      if (a === "wlHorse") {
        if (wl.horse) return true;
        if (run.gold < DD.horse.price) { building("stable", `「租金是 ${DD.horse.price} 金幣，朋友。」`); return true; }
        run.gold -= DD.horse.price; wl.horse = true; save(); api.renderHud(); building("stable", "「牠叫老麥。不太聰明，但跑得很快。別讓牠喝太多水。」（移動速度 ×1.5，這一趟都有效）"); return true;
      }
      if (a === "wlRest") {
        if (run.gold < DD.rest.price) { building("hotel", `「住宿要 ${DD.rest.price} 金幣喔。」`); return true; }
        run.gold -= DD.rest.price; save(); api.heal(Math.round(api.maxHp() * DD.rest.heal), "在旅館休息了一下"); api.renderHud(); building("hotel", "「睡得好嗎？熱水澡算你免費吧。」"); return true;
      }
      if (a === "wlPray") { if (!wl.prayed) { wl.prayed = true; save(); api.heal(Math.round(api.maxHp() * 0.2), "神父為你祝福"); } building("church", "「願主看顧你的每一顆子彈。」"); return true; }
      if (a === "wlCases") {
        const o = tgt(), O = wl.target && outlawDef(wl.target);
        const txt = `已經落網：${wl.caught.length ? wl.caught.map((x) => outlawDef(x).short).join("、") : "還沒有"}<br>` + (o ? `正在搜查：${esc(O.name)}<br>${o.log.length ? o.log.map(esc).join("<br>") : "還沒有情報。"}` : "還沒有搜查對象。");
        api.dlg("警長辦公室", NPC("sheriff"), txt, `<button type="button" class="ghost" data-close>離開</button>`, "", true); return true;
      }
      if (a === "wlDraw") { fight(id); return true; }
      if (a === "wlChase") { api.closePanel?.(); return true; }
      if (a === "wlTrain") {
        if (!MAP.normalized(trip) || leaving) return true;
        const pool = R.Transit?.randomPool("WL35471", ["WL35471"]) || [], to = pick(pool);
        if (!to) { building("station", "「……今天好像沒有車了。」"); return true; }
        leaving = true; api.closePanel?.(); toast(DD.train.leave); setTimeout(() => R.Transit.go(trip, run, to), 1200); return true;
      }
      return false;
    }
    // 樹、仙人掌、石頭的碰撞（照 200 格分桶，大地圖找路時才不會慢）
    const BK = 200, buckets = new Map();
    for (const c of MAP.round) { const k0 = Math.floor((c.x - c.r - 40) / BK), k1 = Math.floor((c.x + c.r + 40) / BK), j0 = Math.floor((c.y - c.r - 40) / BK), j1 = Math.floor((c.y + c.r + 40) / BK); for (let i = k0; i <= k1; i++) for (let j = j0; j <= j1; j++) { const k = i * 1000 + j; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(c); } }
    function blocked(x, y, h) { const L = buckets.get(Math.floor(x / BK) * 1000 + Math.floor(y / BK)); if (!L) return false; for (const c of L) if (dist(x, y, c.x, c.y) < c.r + h * 0.8) return true; return false; }
    return {
      drawFloor, blocked, drawEnemy, draw, mini, click, talk, act,
      update: (dt) => update(dt),
      speedMul: () => (wl.horse ? DD.horse.speed : 1),
      hideOnMini: () => false,
      // 測試用
      _api: api, _wl: () => wl, _clue: clue, _investigate: investigate, _spotted: spotted, _relocate: relocate,
    };
  };
})();
