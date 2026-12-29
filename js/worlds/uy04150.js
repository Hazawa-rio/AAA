/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/uy04150.js": "20261230072414" });
// #UY04150 浮世瀧月坂（主題過渡時空・日式妖怪；使用者 12/28）：地圖在 js/maps/uy04150.js，台詞、數值在 js/data/yokai.js 的 hub
//   和驛站相似的部分（共用 js/worlds/st00001.js 的 R.makeStation）：委託欄＝瀧前的繪馬掛、出發的門＝三座鳥居（只通往妖怪的時空）、
//     討伐的高札（懸賞：只貼妖怪時空的大妖怪、掉落物）、妖怪的手習帖（任務：在妖怪的時空打贏、打倒大妖怪、完成正規化）、月見茶屋的女將（茶＝下一場戰鬥的加成）、小間物屋
//   和驛站不一樣的部分：
//     夜限：街上的提燈一盞一盞熄滅（開著面板時不算），全熄＝天亮 → 被趕到隨機的出口（妖怪的時空優先）
//     茶屋的妖怪客人：每次來三位，各有一個請託（打倒某隻大妖怪／陪他玩＝完成某個時空的正規化／在妖怪的時空打贏幾場），回到茶屋找他交付 → 金幣＋花札
//     花札：在茶屋換只在這裡有的寶物
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.UY04150;
  if (!MAP || !R.makeStation || !R.Yokai) return;
  const Y = R.Yokai, D = () => Y.D.hub;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const yokaiWorlds = () => (R.Bounty?.ykWorlds?.() || []).filter((w) => R.Transit?.playable(w));

  // ===== 地圖的畫法 =====
  function drawFloor(H, now, x0, y0) {
    const { ctx, api, st, W, me } = H, M = MAP, S = M.STREET, run = api.run;
    const lit = litCount(run);
    // 夜空、北邊的山崖
    ctx.fillStyle = "#0a0c1c"; ctx.fillRect(x0 - 200, y0 - 200, 1900, 1300);
    const sky = ctx.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, "#0a0c22"); sky.addColorStop(1, "#1a1a34"); ctx.fillStyle = sky; ctx.fillRect(0, 0, M.w, 700);
    for (let k = 0; k < 60; k++) { const hh = Y.hash(k, 77); ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(now / 800 + k)})`; ctx.fillRect(hh % M.w, (hh >> 8) % 400, 2, 2); }
    Y.moon(ctx, 1700, 130, 70, now);
    ctx.fillStyle = "#1e1c2a"; ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(0, 260); ctx.quadraticCurveTo(500, 180, 1000, 120); ctx.lineTo(1400, 120); ctx.quadraticCurveTo(1900, 200, M.w, 280); ctx.lineTo(M.w, 700); ctx.closePath(); ctx.fill();      // 山崖
    Y.waterfall(ctx, 1200, 120, 280, 460, now);
    Y.ground(ctx, "water", 960, 560, 480, 130, now);      // 瀑布的水潭
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(1200, 600, 200, 30, 0, 0, Math.PI * 2); ctx.stroke();
    // 地面：兩旁的土、中間的石階坂道
    Y.ground(ctx, "dirt", 360, 690, 1680, 1910, now);
    Y.ground(ctx, "stone", 640, 690, 1120, 260, now);      // 瀧前的石疊廣場
    Y.ground(ctx, "steps", S.x, 940, S.w, M.h - 940, now);
    // 小河＋太鼓橋
    Y.ground(ctx, "water", 360, M.STREAM.y, 1680, M.STREAM.h, now);
    Y.willow(ctx, 900, M.STREAM.y - 6, 1, now); Y.willow(ctx, 1500, M.STREAM.y - 6, 1, now);
    Y.bridge(ctx, M.BRIDGE.x + M.BRIDGE.w / 2, M.STREAM.y + M.STREAM.h / 2, M.BRIDGE.w, M.STREAM.h + 40);
    // 三座鳥居（出發的門）：今天的繪馬掛著哪個時空
    for (const g of M.gates) {
      const w = st.worlds[g.i], col = W(w).color || "#c8302a", near = Math.hypot(me.x - g.x, me.y - (g.y + 40)) < 160;
      Y.torii(ctx, g.x, g.y, g.w, g.h, w ? "#c8302a" : "#5a3a3a", w ? 0.6 + 0.3 * Math.sin(now / 500 + g.i) : 0);
      if (w) { ctx.fillStyle = col; ctx.globalAlpha = 0.25 + 0.1 * Math.sin(now / 400 + g.i); ctx.fillRect(g.x - g.w * 0.35, g.y - g.h * 0.75, g.w * 0.7, g.h * 0.75); ctx.globalAlpha = 1; }
      ctx.fillStyle = "#1a1a1e"; ctx.fillRect(g.x - 50, g.y - g.h - 2, 100, 26); api.text(w ? (W(w).name || w) : "（沒有繪馬）", g.x, g.y - g.h + 11, "#f4e8d0", (W(w).name || "").length > 6 ? 11 : 13, 900);
      const k = (st.acc || []).filter((x) => R.Commissions.get(x)?.world === w).length;
      if (k) api.text(`已接 ${k} 張委託`, g.x, g.y - g.h - 18, "#ffd890", 12, 900);
      if (near && w) api.text("點鳥居看委託、出發 ▲", g.x, g.y + 40, "#ffd890", 13, 900);
    }
    // 繪馬掛（委託欄）
    ctx.fillStyle = "#3a2214"; ctx.fillRect(1080, 840, 240, 14); ctx.fillRect(1090, 840, 10, 80); ctx.fillRect(1300, 840, 10, 80);
    for (let k = 0; k < 9; k++) { const x = 1100 + k * 22, y = 860 + (k % 2) * 16; ctx.fillStyle = "#e8d0a0"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y); ctx.lineTo(x + 18, y + 14); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x, y + 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#a8302a"; ctx.fillRect(x + 6, y + 4, 6, 6); }
    // 町家
    for (const h of M.houses) Y.machiya(ctx, h.x, h.y, h.w, h.h, now, { noren: h.noren, mark: h.mark, lit: lit > 0 });
    Y.machiya(ctx, M.shopHouse.x, M.shopHouse.y, M.shopHouse.w, M.shopHouse.h, now, { noren: M.shopHouse.noren, mark: M.shopHouse.mark, roof: "#2a2634" });
    // 月見茶屋：屋簷下的紅傘、緣台
    const T = M.teahouse; Y.machiya(ctx, T.x, T.y, T.w, T.h, now, { noren: T.noren, mark: T.mark, roof: "#3a2230" });
    ctx.fillStyle = "#c8302a"; ctx.beginPath(); ctx.moveTo(T.x + T.w - 60, T.y + T.h + 60); ctx.lineTo(T.x + T.w - 60, T.y + T.h - 10); ctx.stroke();
    { const ux = T.x + T.w - 40, uy = T.y + T.h + 20; ctx.fillStyle = "#c8302a"; ctx.beginPath(); ctx.moveTo(ux - 60, uy); ctx.quadraticCurveTo(ux, uy - 50, ux + 60, uy); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#3a2214"; ctx.fillRect(ux - 2, uy, 4, 70); }      // 野点傘
    for (const b of M.benches) { ctx.fillStyle = "#b8302a"; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "#e85a4a"; ctx.fillRect(b.x, b.y, b.w, 8); ctx.fillStyle = "#3a2214"; ctx.fillRect(b.x + 8, b.y + b.h, 6, 10); ctx.fillRect(b.x + b.w - 14, b.y + b.h, 6, 10); }
    // 高札場
    for (const [i, k] of M.kosatsu.entries()) {
      ctx.fillStyle = "#2a1a10"; ctx.fillRect(k.x - 70, k.y - 130, 140, 12); ctx.fillRect(k.x - 60, k.y - 120, 8, 90); ctx.fillRect(k.x + 52, k.y - 120, 8, 90);
      ctx.fillStyle = "#e8dcc0"; ctx.fillRect(k.x - 52, k.y - 116, 104, 62); ctx.fillStyle = "#1a1a1a"; for (let r = 0; r < 4; r++) ctx.fillRect(k.x - 40 + r * 22, k.y - 108, 4, 46);
      api.text(i ? "手習帖" : "討伐の高札", k.x, k.y - 142, "#f4e8d0", 14, 900);
    }
    // 大門（南）
    ctx.fillStyle = "#2a1a14"; ctx.fillRect(960, M.h - 120, 40, 120); ctx.fillRect(1400, M.h - 120, 40, 120); ctx.fillRect(940, M.h - 140, 520, 30);
    ctx.fillStyle = "#1a1210"; ctx.fillRect(1080, M.h - 136, 240, 24); api.text("浮世瀧月坂", 1200, M.h - 124, "#ffd890", 18, 900);
    // 櫻花
    for (const [x, y] of [[400, 880], [2000, 880], [400, 1420], [2000, 1420], [400, 2470], [2000, 2470]]) Y.sakura(ctx, x, y, 0.9, now);
    // 赤提燈（夜限）：還亮著的 lit 盞（照熄滅的順序）
    for (const l of M.lanterns) Y.lantern(ctx, l.x, l.y - 30, l.out >= M.lanterns.length - lit, now, 0.9, "灯");
    // 天快亮：最後 15% 開始泛白
    const left = lit / M.lanterns.length;
    if (left < 0.15) { ctx.fillStyle = `rgba(200,210,240,${(0.15 - left) * 1.6})`; ctx.fillRect(x0 - 200, y0 - 200, 1900, 1300); }
  }
  function drawNpc(H, n) {
    const { ctx } = H;
    if (n.id === "board" || n.id === "bounty" || n.id === "quest") return true;       // 繪馬掛、高札本身就是看板
    if (n.id === "fudaShop") { ctx.fillStyle = "#3a2214"; ctx.fillRect(n.x - 26, n.y - 20, 52, 40); ctx.fillStyle = "#c8302a"; for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(n.x - 12 + k * 12, n.y); ctx.rotate((k - 1) * 0.25); ctx.fillRect(-7, -12, 14, 22); ctx.restore(); } return true; }
    if (n.patron != null) { const p = H.patron(n.patron); if (!p) return true; Y.person(ctx, n.x, n.y, p.kind || p.id, p.color, p.face, 24, performance.now()); return true; }
    if (n.kind) { Y.person(ctx, n.x, n.y, n.kind, n.color, n.face, 26, performance.now()); return true; }
    return null;
  }
  // 還亮著幾盞（夜限）
  function litCount(run) {
    const N = MAP.lanterns.length, T = D().night.seconds;
    return Math.max(0, Math.ceil(N * (1 - (run.uyNight || 0) / T)));
  }

  const base = R.makeStation(MAP, {
    key: "uy", place: "浮世瀧月坂", tickets: false, guild: false, S: () => D(),
    boardTitle: "瀧前的繪馬掛",
    goWord: (i) => `穿過第 ${i + 1} 座鳥居`, door: (i) => `第 ${i + 1} 座鳥居`,
    normalizeText: () => "浮世瀧月坂：瀧前的繪馬掛選一個時空，從鳥居出發（只通往妖怪的時空）。提燈全熄＝天亮，會被趕出花街",
    worlds: () => yokaiWorlds(),
    wish: (w) => { const M = R.MAPS?.[w]; try { return M?.normalizeText?.(null) || ""; } catch (e) { return ""; } },      // 繪馬上寫的心願＝那個時空的正規化目標
    bounties: () => R.Bounty?.genBounties(D().bountyPost, R.Bounty.ykWorlds()) || [],
    quests: () => R.Bounty?.genQuests(D().quests.post, D().quests),
    drawFloor: (H, now, x0, y0) => drawFloor(H, now, x0, y0), drawNpc: (H, n) => drawNpc(H, n),
    talk(H, n) {
      const api = H.api;
      if (n.patron != null) { patronTalk(H, n.patron); return true; }
      if (n.id === "fudaShop") { fudaShop(H); return true; }
      if (n.lines?.length) { api.dlg(n.name, { name: n.name, face: n.face || "?", color: n.color }, api.esc(pick(n.lines))); return true; }
      if (n.id.startsWith("traveler")) { api.dlg(n.name, { name: n.name, face: n.face || "?", color: n.color }, api.esc(pick(D().travelers))); return true; }
      return false;
    },
    act(H, a, b) {
      if (a === "uyReqTake") { takeReq(H, Number(b.dataset.i)); return true; }
      if (a === "uyReqTurn") { turnReq(H, Number(b.dataset.i)); return true; }
      if (a === "uyFuda") { buyFuda(H, b.dataset.id); return true; }
      return false;
    },
  });

  // ===== 茶屋的妖怪客人（請託）=====
  //   這一次來的三位（run.uy.patrons）；接下的請託存在這一輪冒險（adv.uyReq，換時空也還在）
  function adv() { return R.Adventure?.get?.() || null; }
  function genReq(p) {
    const yw = yokaiWorlds(), bosses = (R.Bounty?.ykBosses?.() || []).filter((b) => yw.includes(b.world));
    const kinds = [...(bosses.length ? ["boss"] : []), ...(yw.length ? ["game"] : []), "wins"];
    const kind = pick(kinds), r = D().patronReward, gold = rnd(r.gold[0], r.gold[1]);
    if (kind === "boss") { const b = pick(bosses); return { kind, kindId: b.kind, world: b.world, gold, fuda: r.fuda + 1 }; }
    if (kind === "game") return { kind, world: pick(yw), gold, fuda: r.fuda };
    return { kind, need: rnd(2, 4), gold: Math.round(gold * 0.6), fuda: r.fuda };
  }
  const wName = (w) => R.Transit?.name?.(w) || R.Commissions?.WORLDS?.[w]?.name || w;
  const reqText = (q) => q.kind === "boss" ? `在 ${wName(q.world)} 打倒「${R.CONFIG?.enemies?.[q.kindId]?.name || q.kindId}」` : q.kind === "game" ? `去 ${wName(q.world)} 陪那裡的妖怪玩（完成那裡的正規化後離開）` : `在妖怪的時空打贏 ${q.need} 場戰鬥`;
  function reqDone(q) {
    const s = R.Bounty?.get?.(); if (!s) return false;
    if (q.kind === "boss") return (s.killed || []).slice(q.start || 0).includes(q.kindId);
    if (q.kind === "game") return (s.normed || []).slice(q.start || 0).includes(q.world);
    return ((s.c.ykWins || 0) - (q.start || 0)) >= q.need;
  }
  function startOf(q) { const s = R.Bounty?.get?.(); if (!s) return 0; return q.kind === "boss" ? (s.killed || []).length : q.kind === "game" ? (s.normed || []).length : (s.c.ykWins || 0); }

  R.WorldHooks.UY04150 = function (api) {
    const h = base(api), run = api.run;
    if (!run.uyP) {
      run.uyP = shuffle(D().patrons).slice(0, 3).map((p) => ({ id: p.id, req: genReq(p) }));
      api.save();
    }
    const H = { api, patron: (i) => { const s = run.uyP[i]; return s && { ...D().patrons.find((p) => p.id === s.id), ...s }; } };
    // 茶屋客人的名字、顏色（NPC 的名字是畫在頭上的）
    for (const n of MAP.npcs) if (n.patron != null) { const p = H.patron(n.patron); if (p) { n.name = p.name; n.color = p.color; n.face = p.face; } }
    let warned = false, dawned = false, lastNow = 0;
    const baseTalk = h.talk, baseAct = h.act, baseDrawNpc = h.drawNpc;
    return Object.assign(h, {
      drawNpc(n) { if (n.patron != null) { const p = H.patron(n.patron); if (p) Y.person(api.ctx(), n.x, n.y, p.id, p.color, p.face, 24, performance.now()); return true; } return baseDrawNpc(n); },
      talk(n) { if (n.patron != null) { patronTalk({ api, patron: H.patron }, n.patron); return true; } return baseTalk(n); },
      act(a, b) { return baseAct(a, b); },
      update(dt, now) {
        if (dawned) return;
        const real = lastNow ? Math.min(1, (now - lastNow) / 1000) : 0; lastNow = now;      // 用真實的時間算（畫面卡的時候 dt 會被壓小）
        run.uyNight = (run.uyNight || 0) + real;
        const lit = litCount(run);
        if (!warned && lit <= D().night.warnAt) { warned = true; api.toast(D().dawnWarn); api.save(); }
        if (run.uyNight - (run.uySaved || 0) > 5) { run.uySaved = run.uyNight; api.save(); }
        if (lit <= 0) { dawned = true; dawn(api); }
      },
      mini(dot) { for (const g of MAP.gates) dot(g.x, g.y, 6, "#c8302a"); dot(560, 1640, 5, "#e8902a"); dot(1700, 1250, 5, "#a86ad8"); },
    });
  };
  // 天亮：被趕出花街（隨機的出口：妖怪的時空優先）
  function dawn(api) {
    api.dlg("浮世瀧月坂", { name: "天亮了", face: "曉", color: "#c8c8e8" }, api.esc(D().dawn), "", "", true);
    const pool = yokaiWorlds(), to = pool.length ? pick(pool) : shuffle(R.Transit.randomPool("UY04150", ["UY04150"]))[0];
    setTimeout(() => { api.closePanel?.(); if (to) R.Transit.go(api.trip, api.run, to); }, 3200);
  }
  function patronTalk(H, i) {
    const api = H.api, p = H.patron(i); if (!p) return;
    const a = adv(), mine = (a?.uyReq || []).find((q) => q.patron === p.id);
    const who = { name: p.name, face: p.face, color: p.color };
    if (mine) {
      if (reqDone(mine)) { api.dlg(p.name, who, api.esc(p.thanks), `<button type="button" class="primary" data-act="uyReqTurn" data-i="${i}">交付</button>`, "", true); return; }
      api.dlg(p.name, who, api.esc(`「${reqText(mine)}」——還沒好嗎？`)); return;
    }
    if (run_has(api, p)) { api.dlg(p.name, who, api.esc("謝謝你，今晚已經夠了。")); return; }
    const q = p.req;
    api.dlg(p.name, who, api.esc(p.ask) + `　<b>【請託】${api.esc(reqText(q))}</b>　<small>謝禮：${q.gold} 金幣、花札 ${q.fuda} 張（回到浮世瀧月坂的茶屋找他交付）</small>`,
      `<button type="button" class="primary" data-act="uyReqTake" data-i="${i}">接下</button><button type="button" class="ghost" data-close>下次吧</button>`, "", true);
  }
  const run_has = (api, p) => (api.run.uyDone || []).includes(p.id);
  function takeReq(H, i) {
    const api = H.api, run = api.run, s = run.uyP[i], a = adv(); if (!s || !a) { api.toast("（測試模式：沒有冒險進行中）"); return; }
    a.uyReq = a.uyReq || [];
    if (a.uyReq.length >= 3) { api.toast("請託最多同時接 3 個"); return; }
    a.uyReq.push({ ...s.req, patron: s.id, start: startOf(s.req) }); R.Adventure.save(a);
    api.closePanel?.(); api.toast("接下請託——完成之後回到茶屋找他");
  }
  function turnReq(H, i) {
    const api = H.api, run = api.run, s = run.uyP[i], a = adv(); if (!s || !a) return;
    const q = (a.uyReq || []).find((x) => x.patron === s.id); if (!q || !reqDone(q)) return;
    a.uyReq = a.uyReq.filter((x) => x !== q); a.uyFuda = (a.uyFuda || 0) + q.fuda; R.Adventure.save(a);
    run.gold = (run.gold || 0) + q.gold; run.uyDone = [...(run.uyDone || []), s.id]; api.save(); api.renderHud();
    let mk = null; try { mk = R.Engravings?.trigger(api.CH.id, "uyTask", { world: "UY04150" }); } catch (e) { console.error(e); }      // 刻印：瀧月坂的請託獎勵（機率）
    api.closePanel?.(); api.toast(`得到 ${q.gold} 金幣、花札 ${q.fuda} 張（現在有 ${a.uyFuda} 張）${mk ? `；客人還留下了一枚刻印「${mk.name}」` : ""}`);
  }
  // ===== 花札換寶物 =====
  function fudaShop(H, msg) {
    const api = H.api, a = adv(), have = a?.uyFuda || 0, owned = R.Progress?.load(api.CH.id)?.items || [];
    const rows = D().fudaShop.map((f) => { const it = R.Items?.LIST?.[f.id]; if (!it) return ""; const got = owned.includes(f.id);
      return `<div style="display:flex;align-items:center;gap:12px;padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.25);border-radius:10px"><span style="flex:0 0 40px;width:40px;height:40px;display:block">${(it.icon || "").replace("<svg ", '<svg width="40" height="40" ')}</span><span style="flex:1"><b>${api.esc(it.name)}</b><br><small>${api.esc(it.desc)}</small></span>${got ? "<small>已經有了</small>" : `<button type="button" class="primary" data-act="uyFuda" data-id="${f.id}"${have < f.cost ? " disabled" : ""}>花札 ${f.cost} 張</button>`}</div>`; }).join("");
    R.BoardUI.open(api, { title: "花札的兌換", theme: "felt", who: { name: "茶屋的女將・月乃", face: "月", color: "#7a2a4a" }, text: api.esc(msg || "茶屋的客人們給的花札，可以在這裡換成只有這條坂道才有的東西喔。"), body: `<div>${rows}</div>`, foot: `<small>手上的花札：${have} 張（茶屋客人的請託給的；這一輪冒險內有效）</small>` });
  }
  function buyFuda(H, id) {
    const api = H.api, a = adv(), f = D().fudaShop.find((x) => x.id === id); if (!a || !f) return;
    if ((a.uyFuda || 0) < f.cost) return fudaShop(H, "花札不夠喔。");
    const g = R.Items.give(api.CH.id, id); if (!g.ok) return fudaShop(H, g.text);
    a.uyFuda -= f.cost; R.Adventure.save(a); fudaShop(H, `換到了「${R.Items.LIST[id].name}」。`);
  }
})();
