/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/rs12344.js": "20261231094231" });
// #RS12344 客房服務（A；使用者 12/30）：探索這一邊
//   住戶：彼此相食的實體——門後面隨時會有斧頭劈出來（先看到斧刃劈穿門板），追著你跑；兩隻撞在一起，一隻會把另一隻吃掉、變大
//   餐車：有的有客房服務餐（補給）；可以推，推到門口＝擋住那扇門（只能擋門）
//   電梯：按鈕要等很久；門開了走進去＝隨機直接離開（正規化）或停在會議室（經理 Boss，很好的寶物；可以按「關」不進去）
//   用餐時間（週期事件）：燈變紅、到處都在劈門
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "RS12344";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const D = () => R.Data?.get?.("hotel") || {};
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  MAP.normalized = (trip) => !!trip?.qdata?.[ID]?.won;
  MAP.normalizeProgress = (trip) => (trip?.qdata?.[ID]?.won ? 1 : 0.05);
  MAP.normalizeText = (trip) => { const T = D().text || {}; return trip?.qdata?.[ID]?.won ? T.won || "" : T.goal || ""; };

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, H = R.Hotel, G = DD.map || {};
    const q = (trip.qdata[ID] = trip.qdata[ID] || {});
    if (!q.seed) q.seed = MAP.seed;
    q.broken = q.broken || {};
    // 餐車（位置會被推動，存起來）
    if (!q.carts) { const rr = rngOf(q.seed); q.carts = (G.carts || []).map(([x, y]) => ({ x, y, door: null, open: false, supply: rr() < (DD.cart?.supply ?? 0.45) })); }
    q.lift = q.lift || {};
    const who = (n, f, c) => ({ name: n, face: f, color: c || "#5a3a2a" });
    function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const door = () => { const L = H.lobbies[q.wonLobby ?? 0]; MAP.portal = { x: L.x + L.w - 110, y: L.cy + 40 }; };
    if (q.won) door();

    let grace = performance.now() + 3000, dead = false, pushing = q.push ?? null;
    let feastAt = performance.now() + (q.feastLeft ?? DD.feast?.first ?? 120) * 1000, feastOn = false, feastEnd = 0, feastN = q.feastN || 0, warned = false;
    // 用餐時間中被抓進戰鬥：回來時接著剩下的用餐時間（不要重新倒數，不然會一直「3、2、1、用餐時間」；使用者 12/31 回報）
    if (q.feastOnLeft > 0) { feastOn = true; warned = true; feastEnd = performance.now() + q.feastOnLeft * 1000; q.feastOnLeft = 0; }
    let burstAt = performance.now() + 6000;
    const guests = [], splats = [];
    let face = { x: 1, y: 0 }, lastPos = { x: me.x, y: me.y };

    // ===== 戰鬥回來 =====
    const LB = run.lastBattle;
    if (LB && LB.room === "rsHall" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at; grace = performance.now() + 5000;
      if (LB.result === "fled") api.toast("你甩開了住戶。");
      if (q.pendingBoss != null) {
        if (LB.result === "win") { q.boss = true; q.wonLobby = q.pendingBoss; const id = DD.treasure; const g = id && R.Items?.give?.(api.CH.id, id); q.bossLoot = g?.ok ? id : null; setTimeout(bossWon, 900); }
        q.pendingBoss = null;
      }
    }
    save();
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("客房服務", who("……", "　", "#3a1a1a"), esc(T.intro || "").replace(/\n/g, "<br>") + (R.Net?.inRoom?.() ? "<br><br>" + esc(T.introNet || "") : ""), "", "", true), 900); }

    // ===== 死 =====
    function die(text) {
      if (dead) return; dead = true;
      const CM = R.Commissions, W = CM.WORLDS[trip.world];
      try {
        const s = CM.settle(trip, true);
        R.Profile.addCoins(s.coins); if (s.xp && R.Progress) R.Progress.addXp(trip.char, s.xp);
        const adv = R.Adventure.end(); R.Profile.clearTrip();
        sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, coins: s.coins, xp: s.xp, lines: s.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 }));
      } catch (e) { console.error(e); }
      api.setBusy?.(true);
      api.dlg("……", who("……", "　", "#1a1a1a"), esc(text || T.dead || ""), `<button type="button" class="primary" onclick="location.href='tavern.html'">……</button>`, "", true);
      setTimeout(() => { if (R.Trans) R.Trans.washBack?.(); else location.href = "tavern.html"; }, 7000);
    }

    // ===== 流場（住戶怎麼走）：50 一格，從你所在的格子往外 BFS，每 0.35 秒算一次 =====
    const FC = 50, FW = Math.ceil(MAP.w / FC), FH = Math.ceil(MAP.h / FC);
    const open = new Uint8Array(FW * FH);
    for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = i * FC + FC / 2, y = j * FC + FC / 2; open[j * FW + i] = H.walk.some((r) => x > r.x + 20 && x < r.x + r.w - 20 && y > r.y + 20 && y < r.y + r.h - 20) ? 1 : 0; }
    const field = new Int32Array(FW * FH).fill(-1);
    let fieldT = 0;
    function buildField() {
      field.fill(-1);
      const s = Math.floor(me.y / FC) * FW + Math.floor(me.x / FC); if (s < 0 || s >= field.length) return;
      const Q = new Int32Array(FW * FH); let h0 = 0, t0 = 0; Q[t0++] = s; field[s] = 0;
      while (h0 < t0) { const k = Q[h0++], x = k % FW, y = (k / FW) | 0, d = field[k] + 1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue; const n = ny * FW + nx; if (field[n] >= 0 || (!open[n] && n !== s)) continue; field[n] = d; Q[t0++] = n; } }
    }
    function stepToward(g) {
      const i = Math.floor(g.x / FC), j = Math.floor(g.y / FC), k = j * FW + i;
      if (dist(g.x, g.y, me.x, me.y) < 90 || field[k] <= 1) return { x: me.x, y: me.y };
      let best = null, bd = field[k] >= 0 ? field[k] : 1e9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = i + dx, ny = j + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
        const n = ny * FW + nx, d = field[n]; if (d < 0) continue;
        if (dx && dy && (field[j * FW + nx] < 0 || field[ny * FW + i] < 0)) continue;      // 不切牆角
        if (d < bd) { bd = d; best = { x: nx * FC + FC / 2, y: ny * FC + FC / 2 }; }
      }
      return best;
    }

    // ===== 門 =====
    const blockedDoor = (d) => q.carts.some((c) => c.door === d.id);
    const doorFront = (d, k = 70) => ({ x: d.x + d.nx * k, y: d.y + d.ny * k });
    const nearLobbyWaiting = (d) => H.lobbies.some((L, i) => q.lift[i]?.state === "wait" && dist(d.x, d.y, L.cx, L.cy) < 900);
    function pickBurst() {
      const B = DD.burst || {}, [n0, n1] = B.near || [450, 1100];
      const C = H.doors.filter((d) => !q.broken[d.id] && !d.warnUntil && (() => { const dd = dist(d.x, d.y, me.x, me.y); return dd >= n0 && dd <= n1; })());
      if (!C.length) return null;
      const w = C.map((d) => (nearLobbyWaiting(d) ? B.liftMul ?? 2 : 1));
      let s = w.reduce((a, b) => a + b, 0) * Math.random();
      for (let i = 0; i < C.length; i++) { s -= w[i]; if (s <= 0) return C[i]; }
      return C[C.length - 1];
    }
    function startBurst(d) {
      const B = DD.burst || {};
      d.warnUntil = performance.now() + (B.warn ?? 1.4) * 1000;
      api.sfx?.("sounds/pirate-slash.mp3");
      if (dist(d.x, d.y, me.x, me.y) < 700) api.toast((T.burstWarn || "").replace("{room}", d.room));
    }
    function finishBurst(d) {
      d.warnUntil = 0;
      if (blockedDoor(d)) { d.chopped = performance.now(); api.sfx?.("sounds/slime-slam.mp3"); if (dist(d.x, d.y, me.x, me.y) < 900) api.toast((T.blocked || "").replace("{room}", d.room)); return; }
      q.broken[d.id] = 1; save();
      api.sfx?.("sounds/ilshu-slash-strong.mp3");
      const f = doorFront(d, 60);
      guests.push({ x: f.x, y: f.y, size: 1, eat: 0, door: d.id, born: performance.now() });
      // 站在門前：斧頭砍在你身上
      const ff = doorFront(d, 70);
      if (dist(me.x, me.y, ff.x, ff.y) < 90) {
        const hp = Math.max(1, Math.round(api.maxHp() * (DD.guest?.hurt ?? 0.15)));
        run.hp = Math.max(0, run.hp - hp); save(); api.renderHud?.();
        api.toast((T.axeHit || "").replace("{hp}", hp));
        if (run.hp <= 0) return die(T.dead);
      } else if (dist(d.x, d.y, me.x, me.y) < 1100) api.toast((T.burst || "").replace("{room}", d.room));
    }

    // ===== 住戶 =====
    function tickGuests(dt) {
      const GG = DD.guest || {}, sp0 = me.speed * (GG.speed ?? 0.86) * (feastOn ? DD.feast?.speed ?? 1.12 : 1);
      for (let i = guests.length - 1; i >= 0; i--) {
        const g = guests[i];
        if (g.eat > 0) { g.eat -= dt; continue; }
        const onScreen = Math.abs(g.x - me.x) < 700 && Math.abs(g.y - me.y) < 420;
        if (!onScreen && dist(g.x, g.y, me.x, me.y) > (GG.giveUp ?? 1900)) { guests.splice(i, 1); continue; }
        const to = stepToward(g); if (!to) continue;
        const dx = to.x - g.x, dy = to.y - g.y, L = Math.hypot(dx, dy) || 1, st = Math.min(L, sp0 * (1 + (g.size - 1) * (GG.growSpeed ?? 0.06)) * dt);
        g.x += (dx / L) * st; g.y += (dy / L) * st; g.a = Math.atan2(dy, dx);
        if (performance.now() > grace && dist(g.x, g.y, me.x, me.y) < 40 + g.size * 4) return caught(g);
      }
      // 彼此相食：兩隻撞在一起，大的（一樣大就隨便一隻）把另一隻吃掉
      for (let i = 0; i < guests.length; i++) for (let j = i + 1; j < guests.length; j++) {
        const a = guests[i], b = guests[j];
        if (a.eat > 0 || b.eat > 0 || dist(a.x, a.y, b.x, b.y) > (GG.eatDist ?? 56)) continue;
        const [eater, prey] = a.size > b.size || (a.size === b.size && Math.random() < 0.5) ? [a, b] : [b, a];
        eater.size += prey.size; eater.eat = GG.eatTime ?? 2.5;
        splats.push({ x: prey.x, y: prey.y, r: 26 + prey.size * 8, a: Math.random() * 3 }); if (splats.length > 40) splats.shift();
        guests.splice(guests.indexOf(prey), 1);
        api.sfx?.("sounds/youyan-flesh.mp3");
        if (dist(eater.x, eater.y, me.x, me.y) < 900) api.toast(T.eat || "");
        return;
      }
    }
    function caught(g) {
      if (api.isBusy() || dead) return;
      const i = guests.indexOf(g); if (i >= 0) guests.splice(i, 1);
      const now0 = performance.now();
      if (feastOn) { q.feastOnLeft = Math.max(0, (feastEnd - now0) / 1000); q.feastLeft = (DD.feast?.every ?? 160) + q.feastOnLeft; }
      else q.feastLeft = Math.max(5, (feastAt - now0) / 1000);
      q.feastN = feastN; save();
      const v = feastOn ? "rsFeast" : g.size >= 2 ? "rsGorged" : "rsOne";
      setTimeout(() => api.ambushBattle(v), 200);
    }

    // ===== 用餐時間 =====
    function tickFeast(now) {
      const F = DD.feast || {};
      if (!feastOn) {
        if (!warned && now > feastAt - (F.warn ?? 8) * 1000) { warned = true; api.toast(T.feastWarn || ""); api.sfx?.("sounds/passion-bell.mp3"); }
        if (now >= feastAt) { feastOn = true; feastEnd = now + (F.dur ?? 30) * 1000; burstAt = now + 1500; api.toast(T.feastOn || ""); }
      } else if (now >= feastEnd) {
        feastOn = false; warned = false; feastN++;
        feastAt = now + (F.every ?? 160) * 1000; q.feastN = feastN; q.feastLeft = (feastAt - now) / 1000; save();
        api.toast(T.feastOff || "");
      }
    }

    // ===== 電梯 =====
    const liftDoor = (L) => ({ x: L.x + L.w, y: L.cy - 70 }), liftPanel = (L) => ({ x: L.x + L.w, y: L.cy + 80 });
    function liftState(i) {
      const s = q.lift[i]; if (!s) return { state: "idle" };
      const now = Date.now();
      if (s.state === "wait" && now >= s.at) { s.state = "open"; s.until = s.at + (DD.lift?.open ?? 20) * 1000; if (dist(me.x, me.y, H.lobbies[i].cx, H.lobbies[i].cy) < 1400) { api.sfx?.("sounds/guan-chime.mp3"); api.toast((T.liftOpen || "").replace("{s}", Math.round((s.until - now) / 1000))); } save(); }
      if (s.state === "open" && now >= s.until) { delete q.lift[i]; save(); if (dist(me.x, me.y, H.lobbies[i].cx, H.lobbies[i].cy) < 1400) api.toast(T.liftClosed || ""); return { state: "idle" }; }
      return s;
    }
    function press(i) {
      if (q.won) return;
      const s = liftState(i);
      if (s.state === "wait") return api.toast((T.liftWaiting || "").replace("{s}", Math.ceil((s.at - Date.now()) / 1000)));
      if (s.state === "open") return enter(i);
      const [a, b] = DD.lift?.wait || [70, 100];
      q.lift[i] = { state: "wait", at: Date.now() + (a + Math.random() * (b - a)) * 1000 }; save();
      api.sfx?.("sounds/turn-start.mp3"); api.toast(T.liftPress || "");
    }
    function enter(i) {
      if (q.won) return;
      const s = liftState(i); if (s.state !== "open") return press(i);
      delete q.lift[i]; save();
      if (Math.random() < (DD.lift?.leave ?? 0.55)) {
        q.won = true; q.wonLobby = i; door(); save(); api.renderHud?.(); hud();
        return api.dlg("電梯", who("電梯", "↓", "#8a7a5a"), esc(T.liftEnter || "") + "<br><br>" + esc(T.liftLeave || ""), "", "", true);
      }
      q.meetLobby = i; save();
      api.dlg("會議室", who("經理", "經", "#0a0a0a"), esc(T.liftMeeting || ""),
        `<button type="button" class="primary" data-act="rsMeet">${esc(T.meetingGo || "")}</button><button type="button" class="ghost" data-act="rsBack">${esc(T.meetingBack || "")}</button>`, "", true);
    }
    function bossWon() {
      api.dlg("會議室", who("……", "　", "#3a1a1a"), esc(T.bossWon || "").replace(/\n/g, "<br>"), `<button type="button" class="primary" data-act="rsLeave">${esc(T.bossLeave || "")}</button>`, "", true);
    }

    // ===== 餐車 =====
    const cartPos = (i) => { const c = q.carts[i]; if (i === pushing) return { x: me.x + face.x * 56, y: me.y + face.y * 56 }; return c; };
    function cartMenu(i) {
      const c = q.carts[i], blockedRoom = c.door ? H.doors.find((d) => d.id === c.door)?.room : null;
      api.dlg("餐車", who("餐車", "車", "#8a8a92"), esc(T.cartLook || "") + (blockedRoom ? `<br>（擋在 ${blockedRoom} 號房的門口）` : ""),
        `<button type="button" class="primary" data-act="rsPush:${i}">${blockedRoom ? "拉開、推走" : "推走"}</button>${c.open ? "" : `<button type="button" data-act="rsOpen:${i}">掀開餐蓋</button>`}<button type="button" class="ghost" data-close>算了</button>`, "", true);
    }
    function openCart(i) {
      const c = q.carts[i]; if (c.open) return;
      c.open = true; const C0 = DD.cart || {};
      let msg;
      if (c.supply) {
        const hp = Math.round(api.maxHp() * (C0.heal ?? 0.35)); run.hp = Math.min(api.maxHp(), run.hp + hp); msg = esc((T.cartFood || "").replace("{hp}", hp));
        if (Math.random() < (C0.tipChance ?? 0.35)) { const [a, b] = C0.tip || [15, 40], n = a + Math.floor(Math.random() * (b - a + 1)); run.gold += n; msg += "<br>" + esc((T.cartTip || "").replace("{n}", n)); }
      } else msg = esc(T.cartEmpty || "");
      save(); api.renderHud?.();
      api.dlg("餐車", who("餐車", "車", "#8a8a92"), msg, "", "", true);
    }
    function startPush(i) {
      const c = q.carts[i];
      if (c.door) { const d = H.doors.find((x) => x.id === c.door); c.door = null; api.toast((T.unblock || "").replace("{room}", d?.room || "")); }
      pushing = i; q.push = i; save(); api.resetPaths?.(); api.toast(T.push || "");
    }
    function releaseCart(atDoor) {
      if (pushing == null) return;
      const c = q.carts[pushing];
      if (atDoor) { const p = doorFront(atDoor, 40); c.x = p.x; c.y = p.y; c.door = atDoor.id; api.toast((T.pushBlock || "").replace("{room}", atDoor.room)); }
      else { const p = cartPos(pushing); c.x = p.x; c.y = p.y; c.door = null; api.toast(T.release || ""); }
      pushing = null; q.push = null; save(); api.resetPaths?.();
    }

    // ===== 提示 =====
    let el = document.getElementById("lsHud");
    if (!el) { el = document.createElement("div"); el.id = "lsHud"; el.className = "ls-hud"; document.body.appendChild(el); }
    function hud() {
      if (api.isBusy() || q.won || dead) { el.style.display = "none"; return; }
      el.style.display = "";
      const now = performance.now(), parts = [];
      parts.push(feastOn ? `<b style="color:#ff8a7a">用餐時間 ${Math.ceil((feastEnd - now) / 1000)}s</b>` : `<span>下一次用餐時間 ${Math.max(0, Math.ceil((feastAt - now) / 1000))}s</span>`);
      H.lobbies.forEach((L, i) => { const s = q.lift[i]; if (s?.state === "wait") parts.push(`<span>電梯 ${i + 1}：還要 ${Math.max(0, Math.ceil((s.at - Date.now()) / 1000))}s</span>`); else if (s?.state === "open") parts.push(`<b style="color:#f4e050">電梯 ${i + 1} 門開著 ${Math.max(0, Math.ceil((s.until - Date.now()) / 1000))}s</b>`); });
      if (pushing != null) parts.push(`<span class="ls-doc">推著餐車（點門＝擋住、點餐車＝放開）</span>`);
      el.innerHTML = `<div class="ls-row">${parts.join("")}</div>`;
    }
    setInterval(hud, 400); hud();

    // ===== 每一格 =====
    let lastNow = performance.now();
    function update(dt, now) {
      now = now ?? performance.now(); dt = Math.min(0.1, dt || (now - lastNow) / 1000); lastNow = now;
      if (dead) return;
      const mx = me.x - lastPos.x, my = me.y - lastPos.y, ml = Math.hypot(mx, my); if (ml > 0.5) face = { x: mx / ml, y: my / ml }; lastPos = { x: me.x, y: me.y };
      H.lobbies.forEach((L, i) => liftState(i));
      if (q.won) return;
      if (api.isBusy()) { feastAt += dt * 1000; feastEnd += feastOn ? dt * 1000 : 0; burstAt += dt * 1000; return; }
      if (run.hp <= 0) return die(T.dead);
      tickFeast(now);
      if ((fieldT -= dt) <= 0) { fieldT = 0.35; buildField(); }
      for (const d of H.doors) if (d.warnUntil && now >= d.warnUntil) finishBurst(d);
      if (now >= burstAt) {
        const B = DD.burst || {}, [a, b] = feastOn ? B.feastEvery || [3, 5] : B.every || [14, 22];
        burstAt = now + (a + Math.random() * (b - a)) * 1000;
        if (guests.length < (DD.guest?.max ?? 5) || feastOn) { const d = pickBurst(); if (d) startBurst(d); }
      }
      tickGuests(dt);
    }

    // ===== 畫 =====
    function drawFloor(now) {
      const c = ctx, x0 = me.x - 1500, y0 = me.y - 1000;
      c.fillStyle = "#1e1612"; c.fillRect(x0, y0, 3000, 2000);
      for (const r of H.walk) {
        if (r.x > me.x + 1500 || r.x + r.w < x0 || r.y > me.y + 1000 || r.y + r.h < y0) continue;
        if (r.kind === "lobby") { c.fillStyle = "#c8bca8"; c.fillRect(r.x, r.y, r.w, r.h); c.strokeStyle = "rgba(90,70,50,.25)"; c.lineWidth = 1; for (let x = r.x; x < r.x + r.w; x += 60) { c.beginPath(); c.moveTo(x, r.y); c.lineTo(x, r.y + r.h); c.stroke(); } for (let y = r.y; y < r.y + r.h; y += 60) { c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); } continue; }
        c.fillStyle = "#6a1a1e"; c.fillRect(r.x, r.y, r.w, r.h);
      }
      // 地毯的花紋（只畫畫面附近）
      c.strokeStyle = "rgba(220,170,90,.16)"; c.lineWidth = 2;
      for (let y = Math.floor(y0 / 80) * 80; y < me.y + 1000; y += 80) for (let x = Math.floor(x0 / 80) * 80 + ((y / 80) % 2 ? 40 : 0); x < me.x + 1500; x += 80) {
        if (!H.walk.some((r) => r.kind !== "lobby" && x > r.x + 20 && x < r.x + r.w - 20 && y > r.y + 20 && y < r.y + r.h - 20) || H.lobbies.some((L) => x > L.x && x < L.x + L.w && y > L.y && y < L.y + L.h)) continue;
        c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x + 16, y); c.lineTo(x, y + 16); c.lineTo(x - 16, y); c.closePath(); c.stroke();
      }
      // 血跡（住戶吃掉住戶的地方）
      c.fillStyle = "rgba(60,0,0,.55)"; for (const s of splats) { c.beginPath(); c.ellipse(s.x, s.y, s.r, s.r * 0.55, s.a, 0, TAU); c.fill(); }
    }
    function drawDoor(d, now) {
      const c = ctx, W = G.doorW || 70, horiz = d.ny !== 0, warn = d.warnUntil && now < d.warnUntil, broken = q.broken[d.id];
      const sh = warn ? Math.sin(now / 25) * 2 : d.chopped && now - d.chopped < 300 ? Math.sin(now / 20) * 3 : 0;
      c.save(); c.translate(d.x + (horiz ? sh : 0), d.y + (horiz ? 0 : sh));
      if (!horiz) c.rotate(Math.PI / 2 * (d.nx > 0 ? -1 : 1));
      // 這時候門的方向：「上」＝房間裡面、「下」＝走廊
      const flip = horiz ? (d.ny > 0 ? 1 : -1) : 1;
      c.scale(1, flip);
      c.fillStyle = "#d8c8a8"; c.fillRect(-W / 2 - 16, -30, W + 32, 30);      // 門框（牆面）
      if (broken) { c.fillStyle = "#0a0505"; c.fillRect(-W / 2, -28, W, 28); c.fillStyle = "#5a3a22"; c.beginPath(); c.moveTo(-W / 2, -28); c.lineTo(-W / 2 + 14, -10); c.lineTo(-W / 2, 0); c.fill(); c.beginPath(); c.moveTo(W / 2, -28); c.lineTo(W / 2 - 18, -16); c.lineTo(W / 2 - 6, 0); c.lineTo(W / 2, 0); c.fill(); }
      else {
        c.fillStyle = "#5a3a22"; c.fillRect(-W / 2, -28, W, 28); c.strokeStyle = "#3a2412"; c.lineWidth = 2; c.strokeRect(-W / 2, -28, W, 28);
        c.fillStyle = "#c8a040"; c.beginPath(); c.arc(W / 2 - 10, -12, 3.5, 0, TAU); c.fill();      // 門把
        if (warn) { c.fillStyle = "#c8ccd4"; c.beginPath(); c.moveTo(-6, -28); c.lineTo(8, -12); c.lineTo(-4, -2); c.closePath(); c.fill(); c.strokeStyle = "#1a1a1a"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-18, -26); c.lineTo(-2, -14); c.lineTo(-14, -4); c.stroke(); }
      }
      c.restore();
      if (dist(d.x, d.y, me.x, me.y) < 380) api.text(String(d.room), d.x - d.nx * 0 + (d.ny ? 0 : d.nx * 28), d.y + (d.ny ? d.ny * -36 : 0) + (d.ny ? 0 : -44), broken ? "#c86a5a" : "#f4e0b0", 11, 900);
    }
    function draw(now) {
      const c = ctx;
      for (const d of H.doors) if (Math.abs(d.x - me.x) < 1500 && Math.abs(d.y - me.y) < 1000) drawDoor(d, now);
      // 電梯間：東邊的牆上一座電梯（樓層燈＋按鈕面板），西邊那座「維修中」
      H.lobbies.forEach((L, i) => {
        if (Math.abs(L.cx - me.x) > 1600 || Math.abs(L.cy - me.y) > 1100) return;
        const s = q.lift[i], ld = liftDoor(L), pn = liftPanel(L);
        const openK = s?.state === "open" ? Math.min(1, (Date.now() - s.at) / 800) : 0;
        c.fillStyle = "#3a3a42"; c.fillRect(ld.x - 10, ld.y - 60, 20, 120);
        c.fillStyle = openK ? "#f4e8c0" : "#8a8a92"; c.fillRect(ld.x - 8, ld.y - 56, 8, 112 * (1 - openK) / 2 + 0); c.fillRect(ld.x - 8, ld.y + 56 - 112 * (1 - openK) / 2, 8, 112 * (1 - openK) / 2);
        if (openK) { c.fillStyle = "rgba(255,240,190,.35)"; c.fillRect(ld.x - 120, ld.y - 56 * openK, 110, 112 * openK); }
        c.fillStyle = "#1a1a1a"; c.fillRect(pn.x - 14, pn.y - 20, 12, 40); c.fillStyle = s?.state === "wait" ? "#f4a040" : "#e8e0c0"; c.beginPath(); c.arc(pn.x - 8, pn.y - 6, 4, 0, TAU); c.arc(pn.x - 8, pn.y + 8, 4, 0, TAU); c.fill();
        const fl = s?.state === "wait" ? Math.max(1, Math.ceil((s.at - Date.now()) / 1000 / 3) + 1) : s?.state === "open" ? 13 : "—";
        api.text(`電梯 ${i + 1}　${fl}`, ld.x - 60, ld.y - 80, s?.state === "open" ? "#f4e050" : "#f4e0b0", 12, 900);
        if (dist(me.x, me.y, pn.x, pn.y) < 320) api.text(s?.state === "open" ? "走進電梯" : s?.state === "wait" ? "等電梯中……" : "按電梯", pn.x - 60, pn.y + 36, "#c8e8ff", 11, 800);
        c.fillStyle = "#4a4a52"; c.fillRect(L.x - 10, L.cy - 70, 20, 120); api.text("維修中", L.x + 40, L.cy - 90, "#a89888", 10, 800);
      });
      // 餐車
      q.carts.forEach((cc, i) => { if (i === pushing) return; cartArt(c, cc.x, cc.y, cc); if (dist(me.x, me.y, cc.x, cc.y) < 220 && pushing == null) api.text(cc.door ? "擋門中的餐車" : "餐車", cc.x, cc.y - 40, "#f4e0b0", 11, 800); });
      // 住戶
      for (const g of guests) R.Hotel.guest(c, g.x, g.y, 20 + g.size * 5, now, g.size >= 2, g.eat > 0);
    }
    function cartArt(c, x, y, cc) {
      c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + 22, 30, 7, 0, 0, TAU); c.fill();
      c.fillStyle = "#f4f0e8"; c.fillRect(x - 30, y - 14, 60, 30); c.strokeStyle = "#8a8a92"; c.lineWidth = 2; c.strokeRect(x - 30, y - 14, 60, 30);
      c.fillStyle = "#6a1a1e"; c.fillRect(x - 30, y + 4, 60, 6);
      if (!cc?.open) { c.fillStyle = "#d8dce4"; c.beginPath(); c.ellipse(x, y - 14, 18, 12, 0, Math.PI, TAU); c.fill(); c.strokeStyle = "#8a8a92"; c.stroke(); c.fillStyle = "#8a8a92"; c.fillRect(x - 3, y - 29, 6, 4); }
      c.fillStyle = "#3a3a42"; for (const wx of [-24, 24]) { c.beginPath(); c.arc(x + wx, y + 18, 4, 0, TAU); c.fill(); }
    }
    function drawTop(now) {
      const c = ctx;
      if (pushing != null) { const p = cartPos(pushing); cartArt(c, p.x, p.y, q.carts[pushing]); }
      const R0 = feastOn ? 380 : 820, g = c.createRadialGradient(me.x, me.y, R0 * 0.35, me.x, me.y, R0);
      g.addColorStop(0, feastOn ? "rgba(90,0,0,.12)" : "rgba(10,0,0,0)"); g.addColorStop(1, feastOn ? "rgba(40,0,0,.9)" : "rgba(10,0,0,.5)");
      c.fillStyle = g; c.fillRect(me.x - 1600, me.y - 1100, 3200, 2200);
    }

    return {
      drawFloor, draw, drawTop, update,
      speedMul: () => (pushing != null ? DD.cart?.push ?? 0.72 : 1),
      blocked(x, y, hh) { for (let i = 0; i < q.carts.length; i++) { if (i === pushing) continue; const cc = q.carts[i]; if (Math.abs(x - cc.x) < 30 + hh && Math.abs(y - cc.y) < 16 + hh) return true; } return false; },
      click(p) {
        // 推著餐車：點門＝擋住、點餐車＝放開
        if (pushing != null) {
          const cp = cartPos(pushing);
          if (dist(p.x, p.y, cp.x, cp.y) < 45) { releaseCart(null); return true; }
          const d = H.doors.find((d0) => dist(p.x, p.y, d0.x, d0.y) < 50 && !q.broken[d0.id]);
          if (d) { const st = doorFront(d, 120); api.goTo(st, { type: "hook", reach: 40, fn: () => releaseCart(d) }); return true; }
        }
        // 電梯
        for (let i = 0; i < H.lobbies.length; i++) {
          const L = H.lobbies[i], ld = liftDoor(L), pn = liftPanel(L);
          if (dist(p.x, p.y, pn.x, pn.y) < 50 || dist(p.x, p.y, ld.x, ld.y) < 70) { api.goTo({ x: pn.x - 70, y: (dist(p.x, p.y, ld.x, ld.y) < 70 ? ld.y : pn.y) }, { type: "hook", reach: 40, fn: () => press(i) }); return true; }
        }
        // 餐車
        if (pushing == null) for (let i = 0; i < q.carts.length; i++) {
          const cc = q.carts[i]; if (dist(p.x, p.y, cc.x, cc.y) > 45) continue;
          const st = [[0, 60], [0, -60], [70, 0], [-70, 0]].map(([dx, dy]) => ({ x: cc.x + dx, y: cc.y + dy })).find((s0) => !api.blocked(s0.x, s0.y, me.half || 16)) || { x: cc.x, y: cc.y + 60 };
          api.goTo(st, { type: "hook", reach: 40, fn: () => cartMenu(i) }); return true;
        }
        return false;
      },
      act(a) {
        if (typeof a !== "string") return false;
        if (a.startsWith("rsPush:")) { api.closePanel?.(); startPush(+a.slice(7)); return true; }
        if (a.startsWith("rsOpen:")) { openCart(+a.slice(7)); return true; }
        if (a === "rsMeet") { q.pendingBoss = q.meetLobby ?? 0; save(); api.closePanel?.(); setTimeout(() => api.ambushBattle("rsMeeting"), 300); return true; }
        if (a === "rsBack") { api.closePanel?.(); setTimeout(() => api.dlg("電梯", who("電梯", "↓", "#8a7a5a"), esc(T.meetingBackSay || ""), "", "", true), 200); return true; }
        if (a === "rsLeave") { q.won = true; door(); save(); api.renderHud?.(); hud(); api.closePanel?.(); setTimeout(() => api.dlg("電梯", who("電梯", "↓", "#8a7a5a"), esc(T.liftLeave || ""), "", "", true), 200); return true; }
        return false;
      },
      _calm: () => { grace = performance.now() + 1e9; burstAt = performance.now() + 1e9; },
      _q: () => q, _guests: guests, _feast: () => { feastAt = performance.now() + 100; }, _burst: (d) => startBurst(d || pickBurst()), _press: press, _enter: enter, _lift: (i) => { if (q.lift[i]) q.lift[i].at = Date.now() - 1; },
    };
  };
})();
