/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/et11789.js": "20261226192231" });
// #ET11789 熵的妥善處理方法（C 級；使用者 12/26）：清理熵增區域＝正規化（看得到的正規化）
//   地上的熵＝亂碼樣的髒污，一格一格（js/data/entropy.js 的 cell）。四種熵：亂碼污漬、雜訊斑、黏稠的錯誤、結塊的壞軌
//   清理工具（1／2／3 切換，0 收起；拿著工具時按住左鍵往滑鼠的方向清，點一下還是走路）：
//     高壓水槍＝要先把水管接到水泵（點水泵），離水泵超過水管長度就噴不出來；刮刀＝近身；溶解噴霧＝把結塊的壞軌泡軟（用完去補給車裝）
//   清乾淨一格可能冒出怪物（變體史萊姆）：一開始是廢料，清到 30% 之後開始有堆積廢料；打贏也會把那一區清掉一塊
//   清到 60%：錯化熵（Boss）從中央的熵源冒出來，在中央附近順移、帶著兩個分身；打倒牠中央區域全部乾淨、其他區域也各清掉一些
//   清理進度＝正規化進度（地圖的 normalizeProgress）；到 80% 出口才會出現
//   委託：ET11789-01 清理（etClean）、ET11789-02 錯化熵（boss）、ET11789-03 熵的分類（etSort）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};

  R.WorldHooks.ET11789 = function (api) {
    const { MAP, trip, run, me, CM, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), D = R.Data.get("entropy"), EN = R.Entropy, L = D.lines, CS = D.cell;
    const active = (id) => trip.accepted.includes(id) && !trip.done.includes(id);
    const stageOf = (id) => (active(id) ? CM.stage(trip, id) : null);
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.et = trip.qdata.et || { seed: 1 + Math.floor(Math.random() * 99999), pump: -1, tank: D.tools.solvent.tank, tool: null, mons: [], nid: 1, boss: null, lastAt: Date.now(), zdone: [], sorted: {}, frac: 0 });

    // ===== 一格一格的熵 =====
    const cells = [];          // { x, y, z, t }
    const rnd = EN.seeded(q.seed);
    MAP.zones.forEach((Z, zi) => {
      const mix = Object.entries(D.zones[zi].mix), cols = Math.floor(Z.w / CS), rows = Math.floor(Z.h / CS);
      const wob = [rnd() * 6, rnd() * 6, rnd() * 6];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        // 不規則的形狀：離中心越遠越可能沒有（邊緣起伏）
        const u = (i + 0.5) / cols - 0.5, v = (j + 0.5) / rows - 0.5, a = Math.atan2(v, u);
        const edge = 0.5 + Math.sin(a * 3 + wob[0]) * 0.05 + Math.sin(a * 5 + wob[1]) * 0.04;
        const r0 = rnd(), r1 = rnd();
        if (Math.hypot(u, v) > edge + (r0 - 0.5) * 0.06) continue;
        let k = r1, t = mix[0][0]; for (const [tt, p] of mix) { if ((k -= p) <= 0) { t = tt; break; } t = tt; }
        cells.push({ x: Z.x + i * CS, y: Z.y + j * CS, z: zi, t });
      }
    });
    const N = cells.length;
    if (!Array.isArray(q.hp) || q.hp.length !== N) q.hp = cells.map(() => 100);
    q.soft = q.soft || []; q.sf = q.sf || {};
    const soft = new Set(q.soft);
    const typeOf = (i) => (cells[i].t === "crust" && soft.has(i) ? "soft" : cells[i].t);
    const EFF = { soft: { water: 1, scraper: 0.6, solvent: 0.4, spawn: 0.03 } };
    const eff = (i, tool) => { const t = typeOf(i); return (D.dirt[t] || EFF[t])[tool] || 0; };
    const zoneCells = MAP.zones.map((_, zi) => cells.map((c, i) => (c.z === zi ? i : -1)).filter((i) => i >= 0));
    let sum = q.hp.reduce((a, b) => a + b, 0);
    const zoneFrac = (zi) => { const L2 = zoneCells[zi]; let s = 0; for (const i of L2) s += q.hp[i]; return 1 - s / (L2.length * 100 || 1); };
    function refresh() { q.frac = Math.max(0, Math.min(1, 1 - sum / (N * 100))); }
    refresh();

    // 清掉一格（hp 到 0）的事
    let lastSpawn = 0;
    function cleared(i) {
      const t = cells[i].t; q.sorted[t] = (q.sorted[t] || 0) + 1;
      const zi = cells[i].z;
      if (!q.zdone.includes(zi) && zoneFrac(zi) >= 0.97) { q.zdone.push(zi); for (const k of zoneCells[zi]) { sum -= q.hp[k]; q.hp[k] = 0; } toast(L.zoneDone.replace("{zone}", D.zones[zi].name)); }
      maybeSpawn(i);
    }
    function hurt(i, n) {
      if (q.hp[i] <= 0 || n <= 0) return;
      const b = q.hp[i]; q.hp[i] = Math.max(0, b - n); sum -= b - q.hp[i];
      if (q.hp[i] <= 0) cleared(i);
      refresh();
    }
    // 打贏一場：那一區清掉最髒的幾格
    function cleanZone(zi, n) {
      const L2 = zoneCells[zi].filter((i) => q.hp[i] > 0).sort((a, b) => q.hp[b] - q.hp[a]).slice(0, n);
      for (const i of L2) { sum -= q.hp[i]; q.hp[i] = 0; const t = cells[i].t; q.sorted[t] = (q.sorted[t] || 0) + 1; }
      if (!q.zdone.includes(zi) && zoneFrac(zi) >= 0.97) q.zdone.push(zi);
      refresh();
    }

    // ===== 怪物（變體史萊姆）=====
    const mk = (m) => ({ ...m, hx: m.x, hy: m.y, r: m.kind === "pile" ? 30 : 26, tx: m.x, ty: m.y, wait: 1 + Math.random(), chasing: false, face: 0 });
    // 回來時：打倒的拿掉；剛打贏的那一場推進清理進度
    const LB = run.lastBattle, fresh = LB && LB.room === "etField" && LB.at > (q.lastAt || 0);
    if (fresh) q.lastAt = LB.at;
    for (const m of q.mons.slice()) {
      if (!run.defeated.includes(m.id)) continue;
      q.mons = q.mons.filter((x) => x !== m);
      if (fresh && LB.result === "win") { cleanZone(m.z, D.winClean[m.kind] || 8); setTimeout(() => toast(`打倒了${m.kind === "pile" ? "堆積廢料" : "廢料"}，${D.zones[m.z].name}跟著乾淨了一塊`), 900); }
    }
    for (const m of q.mons) api.enemies.push(mk(m));
    function maybeSpawn(i) {
      const S = D.spawn, now = performance.now() / 1000;
      if (q.mons.length >= S.max || now - lastSpawn < S.gap) return;
      const t = typeOf(i), ch = (D.dirt[t] || EFF[t]).spawn || 0.03;
      if (Math.random() > ch) return;
      lastSpawn = now;
      const pileP = q.frac < S.pileFrom ? 0 : Math.min(S.pileMax, 0.2 + (q.frac - S.pileFrom) * 1.5);
      const kind = Math.random() < pileP ? "pile" : "waste";
      const m = { id: `etm${q.nid++}`, kind, x: cells[i].x + CS / 2, y: cells[i].y + CS / 2, z: cells[i].z };
      q.mons.push(m); api.enemies.push(mk(m)); save();
      toast(kind === "pile" ? L.spawnPile : L.spawnWaste);
    }

    // ===== 錯化熵 =====
    const core = MAP.zones[4], CC = { x: core.x + core.w / 2, y: core.y + core.h / 2 };
    const boss = { x: CC.x, y: CC.y, t: 0, echo: [] };
    function bossPts() { return [0, 1, 2].map(() => ({ x: CC.x + (Math.random() - 0.5) * 520, y: CC.y + (Math.random() - 0.5) * 440 })); }
    function bossHop() { const P = bossPts(); boss.x = P[0].x; boss.y = P[0].y; boss.echo = P.slice(1); boss.t = 3.2 + Math.random() * 1.5; boss.flash = 0.25; }
    if (fresh && LB.variant === "etBoss" && LB.result === "win" && q.boss !== "done") bossDown();
    if (q.boss === "out") bossHop();
    function bossDown() {
      q.boss = "done";
      for (const i of zoneCells[4]) { sum -= q.hp[i]; q.hp[i] = 0; }
      if (!q.zdone.includes(4)) q.zdone.push(4);
      for (let zi = 0; zi < 4; zi++) cleanZone(zi, Math.round(zoneCells[zi].length * D.boss.rest));
      refresh(); save();
      setTimeout(() => toast(L.bossDown), 900);
    }
    function bossTouch() {
      if (api.isBusy()) return;
      const st = stageOf("ET11789-02");
      if (st?.type === "boss") api.questBattle({ id: "ET11789-02", st });
      else api.ambushBattle("etBoss");
    }

    // ===== 工具 =====
    const TL = D.tools;
    let hold = false, holdAt = 0, swallow = false;
    const cv = ctx.canvas;
    cv.addEventListener("pointerdown", (e) => { if (e.button !== 0 || !q.tool || api.isBusy()) return; hold = true; holdAt = performance.now(); swallow = false; });
    window.addEventListener("pointerup", () => { if (hold && performance.now() - holdAt > 180) swallow = true; hold = false; });
    function unhook() { if (q.pump < 0) return; q.pump = -1; if (q.tool === "water") q.tool = null; save(); renderBar(); toast(L.unhook); }
    function setTool(t) {
      q.tool = q.tool === t ? null : t; save(); renderBar();
      if (q.tool === "water" && q.pump < 0) toast(L.noPump);
      else if (q.tool) toast(`拿起了${TL[q.tool].name}——按住左鍵往滑鼠的方向清`);
    }
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || api.isBusy()) return;
      if (e.key === "1") setTool("water"); else if (e.key === "2") setTool("scraper"); else if (e.key === "3") setTool("solvent");
      else if (e.key === "0") { q.tool = null; save(); renderBar(); }
      else if (e.key.toLowerCase() === "h") unhook();
    });
    let saidFar = 0, saidEmpty = 0;
    const sprays = [];
    function useTool(dt, now) {
      const T = TL[q.tool], m = api.mouse(); if (!m) return;
      const a = Math.atan2(m.y - me.y, m.x - me.x);
      me.target = null; me.face = a;
      if (q.tool === "water") {
        if (q.pump < 0) { if (now - saidFar > 3000) { saidFar = now; toast(L.noPump); } return; }
        const P = MAP.pumps[q.pump]; if (dist(me.x, me.y, P.x, P.y) > D.hose) { if (now - saidFar > 3000) { saidFar = now; toast(L.tooFar); } return; }
      }
      if (q.tool === "solvent") {
        if (q.tank <= 0) { if (now - saidEmpty > 3000) { saidEmpty = now; toast(L.empty); } return; }
        q.tank = Math.max(0, q.tank - T.use * dt);
      }
      const half = (T.half * Math.PI) / 180;
      // 碰得到的格子
      for (let zi = 0; zi < MAP.zones.length; zi++) {
        const Z = MAP.zones[zi]; if (me.x < Z.x - T.range || me.x > Z.x + Z.w + T.range || me.y < Z.y - T.range || me.y > Z.y + Z.h + T.range) continue;
        for (const i of zoneCells[zi]) {
          if (q.hp[i] <= 0) continue;
          const c = cells[i], cx = c.x + CS / 2, cy = c.y + CS / 2, d = dist(me.x, me.y, cx, cy);
          if (d > T.range + CS * 0.4) continue;
          let da = Math.abs(Math.atan2(cy - me.y, cx - me.x) - a); if (da > Math.PI) da = Math.PI * 2 - da;
          if (d > CS * 0.8 && da > half + Math.atan2(CS * 0.5, d)) continue;
          // 結塊的壞軌：溶解噴霧把它泡軟
          if (q.tool === "solvent" && cells[i].t === "crust" && !soft.has(i)) {
            q.sf[i] = (q.sf[i] || 0) + T.rate * dt;
            if (q.sf[i] >= D.dirt.crust.soften) { soft.add(i); q.soft.push(i); delete q.sf[i]; }
            continue;
          }
          hurt(i, T.rate * eff(i, q.tool) * dt * (1 - Math.min(0.5, d / (T.range * 2.2))));
        }
      }
      refresh();
      // 水花
      const n = q.tool === "scraper" ? 1 : 3;
      for (let k = 0; k < n; k++) { const aa = a + (Math.random() - 0.5) * half * 2, sp = q.tool === "scraper" ? 0 : T.range * (0.6 + Math.random() * 0.5); sprays.push({ x: me.x + Math.cos(a) * 18, y: me.y + Math.sin(a) * 18, vx: Math.cos(aa) * sp * 2.4, vy: Math.sin(aa) * sp * 2.4, life: 0.4, t: q.tool }); }
      noise(true);
    }

    // ===== 噴水聲（用 Web Audio 合成的白噪音）=====
    let ac = null, ng = null, nf = null;
    function noise(on) {
      if (!on) { if (ng) ng.gain.value = 0; return; }
      if (api.isMuted()) return;
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
          nf = ac.createBiquadFilter(); nf.type = "bandpass"; nf.Q.value = 0.7; ng = ac.createGain(); ng.gain.value = 0;
          src.connect(nf); nf.connect(ng); ng.connect(ac.destination); src.start();
        }
        nf.frequency.value = q.tool === "water" ? 2200 : q.tool === "solvent" ? 4200 : 900;
        ng.gain.value = (R.CONFIG?.volume ?? 0.5) * (q.tool === "scraper" ? 0.12 : 0.22);
      } catch (e) { /* 忽略 */ }
    }
    window.addEventListener("pagehide", () => { try { ac?.close(); } catch (e) { /* 忽略 */ } });

    // ===== 畫面上的工具列 =====
    let bar = null;
    function renderBar() {
      if (!bar) {
        bar = document.createElement("div"); bar.className = "et-bar"; document.body.appendChild(bar);
        // 使用者 12/26：工具列擋住對話框——面板、對話框開著時先藏起來（地圖的 update 在面板開著時不會跑，所以用 MutationObserver 盯著面板）
        const pnl = document.getElementById("wxPanel"), sync = () => bar.classList.toggle("hide", !!pnl && !pnl.classList.contains("hidden"));
        if (pnl) new MutationObserver(sync).observe(pnl, { attributes: true, attributeFilter: ["class"] });
        sync();
        bar.addEventListener("click", (e) => { if (e.target.closest("[data-unhook]")) { if (!api.isBusy()) unhook(); return; } const b = e.target.closest("[data-tool]"); if (b && !api.isBusy()) { if (b.dataset.tool === "none") { q.tool = null; save(); renderBar(); } else setTool(b.dataset.tool); } });
      }
      const pump = q.pump >= 0 ? `水管：${q.pump + 1} 號水泵` : "水管：沒接";
      bar.innerHTML = `<div class="et-meter"><b>熵</b><span><i style="width:${Math.round((1 - q.frac) * 100)}%"></i><em style="left:${Math.round((1 - D.need) * 100)}%"></em></span><small>清理 ${Math.round(q.frac * 100)}%</small></div>
        <div class="et-tools">${Object.entries(TL).map(([k, T]) => `<button type="button" data-tool="${k}" class="${q.tool === k ? "on" : ""}" title="${esc(T.desc)}">${T.key} ${esc(T.name)}${k === "solvent" ? `<i class="et-tank"><i style="width:${Math.round((q.tank / T.tank) * 100)}%"></i></i>` : ""}</button>`).join("")}<button type="button" data-tool="none" class="${q.tool ? "" : "on"}">0 空手</button></div>
        <div class="et-hint">${esc(pump)}${q.pump >= 0 ? `<button type="button" data-unhook>鬆開水管（H）</button>` : ""}・${esc(D.hint)}</div>`;
    }
    let barT = 0;

    // ===== 委託的進度 =====
    function quests() {
      const s1 = stageOf("ET11789-01");
      if (s1?.type === "etClean" && q.frac >= s1.need) { CM.advance(trip, "ET11789-01"); save(); toast(`「${CM.get("ET11789-01").title}」：清到 ${Math.round(s1.need * 100)}% 了，回去找莫比`); }
      const s2 = stageOf("ET11789-02");
      if (s2?.type === "boss" && q.boss === "done") { CM.advance(trip, "ET11789-02"); save(); toast("錯化熵已經被打倒了——回去找莫比"); }
      const s3 = stageOf("ET11789-03");
      if (s3?.type === "etSort" && Object.entries(s3.need).every(([t, n]) => (q.sorted[t] || 0) >= n)) { CM.advance(trip, "ET11789-03"); save(); toast(`「${CM.get("ET11789-03").title}」：每一種熵都收集到了，回去找凜`); }
    }
    function stageText(id, st) {
      if (!st) return null;
      if (st.type === "etClean") return `${st.text}（${Math.round(q.frac * 100)}% / ${Math.round(st.need * 100)}%）`;
      if (st.type === "etSort") return `${st.text}（${Object.entries(st.need).map(([t, n]) => `${D.dirt[t].name} ${Math.min(n, q.sorted[t] || 0)}/${n}`).join("、")}）`;
      if (id === "ET11789-02" && st.type === "boss") return q.boss === "out" ? "錯化熵出現在中央的熵源附近——走過去面對牠" : `把整片處理場清到 ${Math.round(D.boss.at * 100)}%，錯化熵就會從熵源出來（目前 ${Math.round(q.frac * 100)}%）`;
      return null;
    }

    // ===== 每一幀 =====
    let saveT = 0, normSaid = q.frac >= D.need;
    function update(dt, now) {
      if (hold && q.tool && !api.isBusy() && performance.now() - holdAt > 120) useTool(dt, now); else noise(false);
      for (let i = sprays.length - 1; i >= 0; i--) { const s = sprays[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.9; s.vy *= 0.9; if ((s.life -= dt) <= 0) sprays.splice(i, 1); }
      // 怪物的位置記下來（重新載入時從那裡出現）
      for (const m of q.mons) { const e = api.enemies.find((x) => x.id === m.id); if (e) { m.x = Math.round(e.x); m.y = Math.round(e.y); } }
      if (!q.boss && q.frac >= D.boss.at) { q.boss = "out"; bossHop(); save(); toast(L.boss); }
      if (q.boss === "out") {
        boss.flash = Math.max(0, (boss.flash || 0) - dt);
        if ((boss.t -= dt) <= 0) bossHop();
        if (dist(me.x, me.y, boss.x, boss.y) < 80) bossTouch();
      }
      if (!normSaid && q.frac >= D.need) { normSaid = true; toast(L.norm); }
      quests();
      if ((barT -= dt) <= 0) { barT = 0.25; renderBar(); }
      // 使用者 12/26：工具列擋住對話框——有面板、對話框開著時先藏起來
      if (bar) bar.classList.toggle("hide", !!document.querySelector("#wxPanel:not(.hidden)") || api.isBusy());
      if ((saveT += dt) > 3) { saveT = 0; q.soft = [...soft]; save(); }
    }

    function click(p) {
      if (swallow) { swallow = false; return true; }
      if (q.boss === "out" && dist(p.x, p.y, boss.x, boss.y) < 70) { if (dist(me.x, me.y, boss.x, boss.y) < 200) bossTouch(); else api.goTo({ x: boss.x, y: boss.y }, { type: "hook", reach: 60, fn: bossTouch }); return true; }
      const pi = MAP.pumps.findIndex((P) => dist(P.x, P.y, p.x, p.y) < 50);
      if (pi >= 0) {
        // 使用者 12/26：水管要能鬆開——點已經接著的水泵＝鬆開（不用走過去）
        if (q.pump === pi) { unhook(); return true; }
        api.goTo({ x: MAP.pumps[pi].x, y: MAP.pumps[pi].y + 50 }, { type: "hook", reach: 70, fn: () => { q.pump = pi; save(); renderBar(); toast(`${L.pumpOn}（${pi + 1} 號水泵；水管最長 ${D.hose}）`); if (!q.tool) setTool("water"); } }); return true;
      }
      const ci = MAP.carts.findIndex((C) => dist(C.x, C.y, p.x, p.y) < 55);
      if (ci >= 0) { api.goTo({ x: MAP.carts[ci].x, y: MAP.carts[ci].y + 50 }, { type: "hook", reach: 70, fn: () => { q.tank = TL.solvent.tank; save(); renderBar(); toast(L.refill); } }); return true; }
      return false;
    }

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#c8c6bc"; ctx.fillRect(x0, y0, 1280, 720);
      // 地磚的縫
      ctx.strokeStyle = "rgba(0,0,0,.07)"; ctx.lineWidth = 2;
      for (let x = Math.floor(x0 / 160) * 160; x < x0 + 1280; x += 160) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 720); ctx.stroke(); }
      for (let y = Math.floor(y0 / 160) * 160; y < y0 + 720; y += 160) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 1280, y); ctx.stroke(); }
      // 黃色的警戒線圍著熵增區域
      MAP.zones.forEach((Z, zi) => {
        if (Z.x > x0 + 1280 || Z.x + Z.w < x0 || Z.y > y0 + 720 || Z.y + Z.h < y0) return;
        const f = zoneFrac(zi);
        ctx.setLineDash([18, 12]); ctx.strokeStyle = f >= 0.97 ? "rgba(60,160,90,.6)" : "rgba(220,170,20,.75)"; ctx.lineWidth = 4; ctx.strokeRect(Z.x - 16, Z.y - 16, Z.w + 32, Z.h + 32); ctx.setLineDash([]);
        for (const i of zoneCells[zi]) {
          const c = cells[i]; if (q.hp[i] <= 0 || c.x > x0 + 1280 || c.x + CS < x0 || c.y > y0 + 720 || c.y + CS < y0) continue;
          EN.drawDirt(ctx, typeOf(i), c.x, c.y, CS, q.hp[i], i, now);
          if (q.sf[i]) { ctx.fillStyle = `rgba(120,200,255,${Math.min(0.5, q.sf[i] / D.dirt.crust.soften)})`; ctx.fillRect(c.x + 3, c.y + 3, CS - 6, CS - 6); }
        }
        text(`${D.zones[zi].name}・清理 ${Math.round(f * 100)}%`, Z.x + Z.w / 2, Z.y - 30, f >= 0.97 ? "#2a8a4a" : "#8a6a10", 15, 900);
      });
      // 熵源（中央）：一個慢慢轉的漩渦
      if (q.boss !== "done") {
        ctx.save(); ctx.translate(CC.x, CC.y); ctx.rotate(now / 1800);
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,32,48,${0.25 - k * 0.06})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 40 + k * 22, k, k + Math.PI * 1.3); ctx.stroke(); }
        ctx.restore();
      }
      // 辦公室、儲水槽、紙箱
      const O = MAP.office; api.rr(O.x, O.y, O.w, O.h, 10); ctx.fillStyle = "#e8e4d8"; ctx.fill(); ctx.strokeStyle = "#5a5a64"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#2a8ab8"; ctx.fillRect(O.x, O.y, O.w, 34); text("熵處理所・第 11789 號處理場", O.x + O.w / 2, O.y + 18, "#fff", 14, 900);
      for (const T of MAP.tanks) { ctx.fillStyle = "#8aa0a8"; ctx.beginPath(); ctx.arc(T.x, T.y, T.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a5a62"; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "#6a8088"; ctx.beginPath(); ctx.arc(T.x, T.y, T.r * 0.55, 0, Math.PI * 2); ctx.fill(); text("水", T.x, T.y + 1, "#e8f4f8", 18, 900); }
      for (const C of MAP.crates) { ctx.fillStyle = "#b8925a"; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.strokeStyle = "#7a5a2a"; ctx.lineWidth = 3; ctx.strokeRect(C.x, C.y, C.w, C.h); ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(C.x + C.w, C.y + C.h); ctx.stroke(); }
      // 水泵
      MAP.pumps.forEach((P, i) => {
        const on = q.pump === i;
        api.rr(P.x - 26, P.y - 30, 52, 52, 8); ctx.fillStyle = on ? "#2a9ad8" : "#3a6a8a"; ctx.fill(); ctx.strokeStyle = "#1a3a4a"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#e8f4f8"; ctx.beginPath(); ctx.arc(P.x, P.y - 4, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1a3a4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(P.x, P.y - 4); ctx.lineTo(P.x + Math.cos(on ? now / 120 : 0) * 10, P.y - 4 + Math.sin(on ? now / 120 : 0) * 10); ctx.stroke();
        text(`${i + 1} 號水泵`, P.x, P.y - 44, on ? "#1a6a9a" : "#3a5a6a", 12, 900);
        if (on) { ctx.strokeStyle = "rgba(42,154,216,.18)"; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(P.x, P.y, D.hose, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      });
      // 補給車
      for (const C of MAP.carts) {
        api.rr(C.x - 34, C.y - 24, 68, 40, 6); ctx.fillStyle = "#e8e4d8"; ctx.fill(); ctx.strokeStyle = "#7a4ac8"; ctx.lineWidth = 3; ctx.stroke();
        for (const dx of [-18, 0, 18]) { ctx.fillStyle = "#9a6ae8"; ctx.fillRect(C.x + dx - 6, C.y - 34, 12, 18); }
        ctx.fillStyle = "#3a3a44"; ctx.beginPath(); ctx.arc(C.x - 22, C.y + 18, 6, 0, Math.PI * 2); ctx.arc(C.x + 22, C.y + 18, 6, 0, Math.PI * 2); ctx.fill();
        text("溶解噴霧補給車", C.x, C.y - 46, "#5a3a9a", 12, 900);
      }
      // 水管（接著的水泵 → 玩家）
      if (q.pump >= 0) {
        const P = MAP.pumps[q.pump], d = dist(P.x, P.y, me.x, me.y), far = d > D.hose;
        const sag = Math.max(0, 1 - d / D.hose) * 60;
        ctx.strokeStyle = far ? "#c83a3a" : "#e8a020"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.quadraticCurveTo((P.x + me.x) / 2, (P.y + me.y) / 2 + sag, me.x, me.y); ctx.stroke(); ctx.lineCap = "butt";
      }
    }
    function draw(now) {
      for (const s of sprays) {
        ctx.globalAlpha = Math.max(0, s.life / 0.4) * 0.8;
        ctx.fillStyle = s.t === "water" ? "#7ad0f8" : s.t === "solvent" ? "#c8a8f8" : "#e8e0c8";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.t === "scraper" ? 3 : 4 + (0.4 - s.life) * 10, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // 拿著工具：畫出範圍
      if (q.tool) {
        const T = TL[q.tool], m = api.mouse();
        if (m) {
          const a = Math.atan2(m.y - me.y, m.x - me.x), half = (T.half * Math.PI) / 180;
          ctx.fillStyle = hold ? "rgba(122,208,248,.16)" : "rgba(255,255,255,.12)"; ctx.strokeStyle = "rgba(42,138,184,.5)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(me.x, me.y); ctx.arc(me.x, me.y, T.range, a - half, a + half); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      // 錯化熵（地圖上）：在熵源附近順移，旁邊有兩個分身
      if (q.boss === "out" && EN) {
        for (const e of boss.echo) EN.drawEntropy(ctx, { r: 34, x: e.x, alive: true }, { x: e.x, y: e.y }, now, true);
        EN.drawEntropy(ctx, { r: 34, x: boss.x, alive: true }, { x: boss.x, y: boss.y }, now, false);
        if (boss.flash > 0) { ctx.strokeStyle = `rgba(255,32,48,${boss.flash * 3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(boss.x, boss.y, 70 - boss.flash * 120, 0, Math.PI * 2); ctx.stroke(); }
        text("錯化熵", boss.x, boss.y - 66, "#c81828", 14, 900);
      }
    }
    function drawEnemy(e, now, red) {
      const A = R.EnemyArt?.[e.kind === "pile" ? "etPile" : "etWaste"]; if (!A) return false;
      A(ctx, { r: e.kind === "pile" ? 24 : 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    function mini(dot, now, M) {
      MAP.zones.forEach((Z, zi) => { const f = zoneFrac(zi); M?.rect(Z.x, Z.y, Z.w, Z.h, f >= 0.97 ? "rgba(60,160,90,.35)" : `rgba(200,${Math.round(60 + 120 * f)},40,.45)`); });
      MAP.pumps.forEach((P, i) => dot(P.x, P.y, 3.5, q.pump === i ? "#2a9ad8" : "#3a6a8a"));
      for (const C of MAP.carts) dot(C.x, C.y, 3.5, "#9a6ae8");
      if (q.boss === "out") dot(boss.x, boss.y, 5, `rgba(255,32,48,${0.6 + 0.4 * Math.sin(now / 200)})`);
    }
    renderBar();
    return { update, click, draw, drawFloor, drawEnemy, mini, stageText, _api: api, dbg: { q, boss, cells, zoneFrac, cleanZone, hurt, setTool, refresh: () => { sum = q.hp.reduce((a, b) => a + b, 0); refresh(); } } };
  };
})();
