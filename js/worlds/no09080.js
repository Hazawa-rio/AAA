/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/no09080.js": "20261226062326" });
// #NO09080 無人響應（SS 級；使用者 12/26：放開來設計這個荒蕪絕望的冰原，玩法不被委託綁著）
//   地圖在 js/maps/no09080.js；敵人、戰鬥、罹難者在 js/noresponse.js；數值和文本在 js/data/noresponse.js
//   核心：用無線電找方向
//     天線＝滑鼠的方向：轉動滑鼠，指針會告訴你那個方向的訊號有多強（在一片白裡，只能靠它走）
//     雪原上有好幾個求救信標（極星七號的隊員錄好的錄音），和「另一個東西」——它也發出一樣的訊號
//     規則：真的求救都是早就錄好的，永遠不會回應你；會回應的，就是那個東西
//     呼叫：按下通話鍵，天線指著的方向如果有東西回答你——那就不是人。可是每次呼叫，它都會聽到你在哪裡
//   體溫：一直在掉；停下來、暴風雪掉得更快；小屋、火堆（要柴火）、暖暖包可以回。體溫 0 會開始扣生命——生命扣到 1，倒在雪裡（這輪冒險結束）
//   正規化：找到並關掉 need 個求救信標（每一趟隨機的地點）；之後營地的雪地車發動＝出口
//   那個東西（罹難者）在雪原上遊蕩；你停下來太久、或呼叫之後，它會朝你過來——碰到你＝遇襲（Boss 戰，打贏有寶物）
//   揮手的人：雪裡提著燈、在揮的人。走近就會撲上來
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.NO09080;
  if (!MAP) return;
  const D = () => R.Data.get("noresponse");
  const off = (trip) => trip.run?.no?.off?.length || 0;
  MAP.normalized = (trip) => off(trip) >= D().need;
  MAP.normalizeProgress = (trip) => Math.min(1, off(trip) / D().need);
  MAP.normalizeText = (trip) => MAP.normalized(trip) ? "" : `關掉雪原上的求救信標（${off(trip)} / ${D().need}）——用無線電找方向`;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  R.WorldHooks.NO09080 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), DD = D(), C = DD.cold, ST = DD.storm, RA = DD.radio, L = DD.lines;
    const pname = () => { try { return R.Profile?.get()?.name || "旅人"; } catch (e) { return "旅人"; } };

    // ===== 這一趟的狀態 =====
    let no = run.no;
    if (!no) {
      const bs = shuffle(DD.beacons).slice(0, DD.need), ms = shuffle(DD.members.map((_, i) => i));
      const far = shuffle(DD.beacons.filter((b) => !bs.includes(b)))[0] || { x: 600, y: 600 };
      no = run.no = { beacons: bs.map((b, i) => ({ id: b.id, name: b.name, x: b.x, y: b.y, m: ms[i] })), off: [], temp: C.max, wood: DD.wood.start, huts: [], fires: {}, t: 0,
        fake: { x: far.x + 200, y: far.y + 200, alert: 0 }, logs: [], wavers: [], seen: [] };
      save();
      setTimeout(() => toast(L.arrive), 1600);
    }
    // 打完仗回來：罹難者、揮手的人
    const lb = run.lastBattle;
    if (lb && lb.room === "noField" && !lb.noSeen) {
      lb.noSeen = 1;
      if (lb.variant === "boss" && lb.result === "win") { no.fakeDead = true; setTimeout(() => api.dlg("無人響應", { name: "無線電", face: "訊", color: "#5a6a7a" }, "那個一直回應你的訊號……斷了。耳機裡只剩下錄音，和風聲。"), 800); }
      if (lb.variant === "boss" && lb.result !== "win") { no.fake.x = me.x + 900; no.fake.y = me.y; }
      save();
    }
    const B = () => no.beacons.filter((b) => !no.off.includes(b.id));

    // ===== 結束：倒在雪裡（這輪冒險結束）=====
    let dead = false;
    function die() {
      if (dead) return; dead = true;
      const CM = R.Commissions, W = CM.WORLDS[trip.world];
      try {
        const st = CM.settle(trip, true);
        R.Profile.addCoins(st.coins);
        if (st.xp && R.Progress) R.Progress.addXp(trip.char, st.xp);
        const adv = R.Adventure.end();
        R.Profile.clearTrip();
        sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, frozen: true, coins: st.coins, xp: st.xp, lines: st.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 }));
      } catch (e) { console.error(e); }
      api.setBusy?.(true);
      api.dlg("無人響應", { name: "……", face: "　", color: "#8aa8c8" }, L.die, `<button type="button" class="primary" onclick="location.href='tavern.html'">……</button>`);
      setTimeout(() => { location.href = "tavern.html"; }, 6000);
    }

    // ===== 無線電 =====
    // 訊號強度：距離衰減 × 天線指向的增益（真的信標 1，罹難者稍微強一點）
    function sources() { const s = B().map((b) => ({ kind: "beacon", b, x: b.x, y: b.y, p: 1 })); if (!no.fakeDead) s.push({ kind: "fake", x: no.fake.x, y: no.fake.y, p: 1.15 }); return s; }
    const fall = (d) => Math.pow(Math.max(0, 1 - d / RA.range), 1.3);
    function antenna() { const m = api.mouse?.(); return m ? Math.atan2(m.y - me.y, m.x - me.x) : (no.face || 0); }
    function strength(ang) { let s = 0, best = null, bv = 0; for (const q of sources()) { const d = dist(me.x, me.y, q.x, q.y), g = Math.pow((1 + Math.cos(angDiff(ang, Math.atan2(q.y - me.y, q.x - me.x)))) / 2, RA.beam), v = q.p * fall(d) * g; s += v; if (v > bv) { bv = v; best = q; } } return { s, best, bv }; }
    let callCd = 0, txT = 6, txText = "……（雜訊）……", txFrom = null;
    function transmit() {
      // 錄音：照距離挑一個收得到的訊號源；真的永遠是同樣的那幾句，罹難者會模仿（有點不對勁）
      const list = sources().map((q) => ({ q, w: q.p * fall(dist(me.x, me.y, q.x, q.y)) })).filter((x) => x.w > 0.02);
      if (!list.length) { txText = "……（只有雜訊）……"; return; }
      let r = Math.random() * list.reduce((a, x) => a + x.w, 0), q = list[0].q;
      for (const x of list) { if ((r -= x.w) <= 0) { q = x.q; break; } }
      txFrom = q.kind;
      txText = q.kind === "beacon" ? pick(DD.members[q.b.m].rec) : pick(DD.fake.mimic).replace("{name}", pname());
    }
    function call() {
      if (callCd > 0 || dead) return;
      callCd = RA.call;
      const { best, bv } = strength(antenna());
      toast(L.call);
      no.fake.alert = Math.max(no.fake.alert, 10);              // 它聽到你了
      setTimeout(() => {
        if (best && best.kind === "fake" && bv > 0.03) { txText = pick(DD.fake.replies).replace("{name}", pname()); txFrom = "fake"; no.fake.alert = RA.alert; api.sfx?.("sounds/slime-move.mp3"); }
        else { txText = best?.kind === "beacon" ? `${L.silent}「${DD.members[best.b.m].rec[0]}」` : L.silent; txFrom = "beacon"; }
        hud(); save();
      }, 1600);
      hud();
    }

    // ===== 畫面上的面板（體溫、無線電）=====
    let el = document.getElementById("noHud");
    if (!el) {
      el = document.createElement("div"); el.id = "noHud"; el.className = "no-hud";
      el.innerHTML = `<div class="no-temp"><b>體溫</b><span class="no-bar"><i></i></span><em></em></div>
        <div class="no-radio"><canvas width="168" height="96"></canvas><div class="no-tx"></div></div>
        <div class="no-btns"><button type="button" data-no="call">呼叫</button><button type="button" data-no="pack">暖暖包</button><span class="no-wood"></span></div>`;
      document.body.appendChild(el);
      el.addEventListener("click", (e) => { const k = e.target.closest("[data-no]")?.dataset.no; if (k === "call") call(); if (k === "pack") usePack(); });
    }
    const meter = el.querySelector("canvas").getContext("2d");
    function hud() {
      const t = Math.max(0, no.temp), k = t / C.max;
      el.querySelector(".no-bar i").style.width = `${k * 100}%`; el.querySelector(".no-bar i").style.background = t < C.warn ? "#5a9ad8" : "#e8a040";
      el.querySelector(".no-temp em").textContent = t <= 0 ? "凍傷中" : `${Math.round(t)}`;
      el.querySelector(".no-tx").textContent = txText;
      const packs = R.Bag.count(run.items, "noHeatPack") || 0;
      el.querySelector("[data-no=pack]").textContent = `暖暖包 ×${packs}`; el.querySelector("[data-no=pack]").disabled = !packs;
      el.querySelector("[data-no=call]").textContent = callCd > 0 ? `呼叫（${Math.ceil(callCd)}）` : "呼叫";
      el.querySelector(".no-wood").textContent = `柴火 ×${no.wood}`;
    }
    function drawMeter(now) {
      const g = meter, w = 168, h = 96, { s } = strength(antenna()), noise = (no.storm ? 0.08 : 0.03) * Math.sin(now / 37) + (Math.random() - 0.5) * (no.storm ? 0.06 : 0.02);
      const v = Math.max(0, Math.min(1, s * 1.6 + noise));
      g.clearRect(0, 0, w, h); g.fillStyle = "#1a2228"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#5a7a8a"; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h - 10, 70, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.1 + 0.08 * i); g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 62, h - 10 + Math.sin(a) * 62); g.lineTo(w / 2 + Math.cos(a) * 70, h - 10 + Math.sin(a) * 70); g.strokeStyle = i > 7 ? "#e85a4a" : "#8aa8b8"; g.stroke(); }
      const a = Math.PI * (1.1 + 0.8 * v); g.strokeStyle = "#f4e8c8"; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h - 10); g.lineTo(w / 2 + Math.cos(a) * 64, h - 10 + Math.sin(a) * 64); g.stroke();
      g.fillStyle = "#8aa8b8"; g.font = "700 11px 'Noto Sans TC',sans-serif"; g.textAlign = "left"; g.fillText("7.15 MHz", 6, 14); g.textAlign = "right"; g.fillText("訊號", w - 6, 14);
    }
    function usePack() { if (!R.Bag.count(run.items, "noHeatPack")) return; R.Bag.remove(run.items, "noHeatPack", 1); no.temp = Math.min(C.max, no.temp + C.heatPack); toast("撕開暖暖包——手指終於有了一點感覺"); save(); hud(); }

    // ===== 每一幀 =====
    let stillT = 0, saveT = 0, warned = 0, hpAcc = 0, lastStorm = no.storm;
    const inHut = (x, y) => MAP.huts.find((h) => x > h.rect.x && x < h.rect.x + h.rect.w && y > h.rect.y && y < h.rect.y + h.rect.h);
    const nearFire = () => DD.fires.some(([x, y], i) => (no.fires[i] || 0) > no.t && dist(me.x, me.y, x, y) < C.fireRadius);
    function update(dt) {
      if (dead) return;
      const busy = api.isBusy();
      if (!busy) {
        no.t += dt;
        // 風雪的循環
        const cyc = ST.calm + ST.storm, ph = no.t % cyc; no.storm = ph > ST.calm;
        if (no.storm !== lastStorm) { lastStorm = no.storm; toast(no.storm ? L.stormIn : L.stormOut); }
        // 體溫
        if (api.moving()) { stillT = 0; const m = api.mouse?.(); no.face = Math.atan2((m?.y ?? me.y) - me.y, (m?.x ?? me.x + 1) - me.x); } else stillT += dt;
        const hut = inHut(me.x, me.y);
        if (hut) { no.temp = Math.min(C.max, no.temp + C.hut * dt); if (!no.huts.includes(hut.id)) visitHut(hut); }
        else if (nearFire()) no.temp = Math.min(C.max, no.temp + C.fire * dt);
        else no.temp -= C.drain * dt * (stillT > C.stillAfter ? C.still : 1) * (no.storm ? C.storm : 1);
        if (no.temp < C.warn && warned < 1) { warned = 1; toast(L.cold); }
        if (no.temp <= 0) {
          no.temp = 0; if (warned < 2) { warned = 2; toast(L.freezing); }
          hpAcc += api.maxHp() * C.freeze * dt;
          if (hpAcc >= 1) { const d = Math.floor(hpAcc); hpAcc -= d; run.hp = Math.max(1, run.hp - d); api.renderHud(); if (run.hp <= 1) return die(); }
        } else if (no.temp > C.warn) warned = 0;
        // 罹難者：遊蕩；你停下來太久、或呼叫之後朝你過來
        if (!no.fakeDead) {
          const F = no.fake; F.alert = Math.max(0, F.alert - dt);
          const hunt = F.alert > 0 || stillT > 6, sp = hunt ? DD.echo.hunt : DD.echo.wander;
          let a = hunt ? Math.atan2(me.y - F.y, me.x - F.x) : (F.a ?? 0);
          if (!hunt && Math.random() < dt * 0.3) F.a = Math.random() * Math.PI * 2;
          F.x = Math.max(80, Math.min(MAP.w - 80, F.x + Math.cos(a) * sp * dt)); F.y = Math.max(80, Math.min(MAP.h - 80, F.y + Math.sin(a) * sp * dt));
          if (dist(me.x, me.y, F.x, F.y) < DD.echo.catch) { F.x = me.x + 600; F.y = me.y - 400; save(); api.dlg("無人響應", { name: "？？？", face: "　", color: "#5a6a7a" }, "耳機裡的聲音忽然變得很近：「……收到。」<br>它就在你面前。", "", "", true); setTimeout(() => { api.closePanel(); api.ambushBattle("boss"); }, 1600); return; }
        }
        // 揮手的人
        wavers(dt);
        callCd = Math.max(0, callCd - dt);
        if ((txT -= dt) <= 0) { txT = RA.every[0] + Math.random() * (RA.every[1] - RA.every[0]); transmit(); }
      }
      if ((saveT += dt) > 2) { saveT = 0; save(); hud(); }
    }
    function visitHut(h) {
      no.huts.push(h.id); no.wood += DD.wood.hut; const n = R.Bag.add(run.items, "noHeatPack", h.pack) || 0;
      if (!no.logs.includes(h.note)) no.logs.push(h.note);
      save(); hud();
      api.dlg(h.name, { name: h.name, face: "屋", color: "#6a7a8a" }, `${esc(h.note)}<br><br><small>找到了柴火 ×${DD.wood.hut}${n ? `、暖暖包 ×${n}` : ""}。待在屋子裡，體溫會慢慢回升。</small>`, "", "", true);
    }
    function wavers(dt) {
      // 最多兩個；在你視野邊緣、暴風雪時比較常出現；太遠就消失
      no.wavers = no.wavers.filter((w) => dist(me.x, me.y, w.x, w.y) < 1600);
      if (no.wavers.length < 2 && Math.random() < dt * (no.storm ? 0.05 : 0.015)) {
        const a = Math.random() * Math.PI * 2, r = 520 + Math.random() * 200, x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r;
        if (x > 100 && y > 100 && x < MAP.w - 100 && y < MAP.h - 100 && !api.blocked(x, y, 24)) { no.wavers.push({ id: `wv${Math.round(no.t)}`, x, y }); if (!no.waverSaid) { no.waverSaid = 1; toast(L.waver); } }
      }
      for (const w of no.wavers) if (dist(me.x, me.y, w.x, w.y) < 110) { no.wavers = no.wavers.filter((x) => x !== w); save(); toast("提燈的光照到你身上——那不是人。"); setTimeout(() => api.ambushBattle("wavers"), 500); return; }
    }

    // ===== 畫圖 =====
    const inView = (x, y, m) => Math.abs(x - me.x) < 760 + m && Math.abs(y - me.y) < 460 + m;
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#dfe8f0"; ctx.fillRect(x0 - 200, y0 - 200, 1700, 1200);
      ctx.fillStyle = "#eef3f8"; ctx.fillRect(0, 0, MAP.w, MAP.h);
      // 雪堆（照格子的雜湊，固定）
      const T = 200;
      for (let gx = Math.floor(x0 / T) * T; gx < x0 + 1280 + T; gx += T) for (let gy = Math.floor(y0 / T) * T; gy < y0 + 720 + T; gy += T) {
        const hsh = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1, px = gx + hsh * T, py = gy + ((hsh * 7) % 1) * T;
        ctx.fillStyle = `rgba(170,195,220,${0.12 + hsh * 0.12})`; ctx.beginPath(); ctx.ellipse(px, py, 60 + hsh * 70, 14 + hsh * 8, 0, 0, Math.PI * 2); ctx.fill();
        if (hsh > 0.85) { ctx.strokeStyle = "rgba(120,150,180,.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 24, py + 8); ctx.lineTo(px + 40, py - 4); ctx.stroke(); }
      }
      // 冰裂縫、冰脊
      for (const c of MAP.cracks) if (inView(c.x + c.w / 2, c.y + c.h / 2, Math.max(c.w, c.h))) { ctx.fillStyle = "#2a3a52"; ctx.fillRect(c.x, c.y, c.w, c.h); ctx.fillStyle = "#4a6a8a"; ctx.fillRect(c.x + 4, c.y + 4, Math.max(2, c.w - 8), Math.max(2, c.h - 8)); ctx.strokeStyle = "#c8dcec"; ctx.lineWidth = 3; ctx.strokeRect(c.x, c.y, c.w, c.h); }
      for (const r of MAP.ridges) if (inView(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h))) { ctx.fillStyle = "#c0d4e4"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = "#e8f2fa"; ctx.fillRect(r.x, r.y, r.w, r.h * 0.4); ctx.strokeStyle = "#8aa8c0"; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); }
      // 石頭、枯樹
      for (const t of MAP.stones) if (inView(t.x, t.y, 60)) {
        if (t.tree) { ctx.strokeStyle = "#5a5048"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(t.x, t.y + 12); ctx.lineTo(t.x, t.y - 40); ctx.moveTo(t.x, t.y - 14); ctx.lineTo(t.x - 18, t.y - 34); ctx.moveTo(t.x, t.y - 24); ctx.lineTo(t.x + 16, t.y - 44); ctx.stroke(); ctx.lineCap = "butt"; ctx.fillStyle = "#fff"; ctx.fillRect(t.x - 20, t.y - 36, 8, 3); ctx.fillRect(t.x + 10, t.y - 46, 8, 3); }
        else { ctx.fillStyle = "#8a94a0"; ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r, t.r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4f8fc"; ctx.beginPath(); ctx.ellipse(t.x, t.y - t.r * 0.35, t.r * 0.85, t.r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); }
      }
      // 營地、雪地車
      const cp = MAP.camp; if (inView(cp.x, cp.y, 300)) {
        ctx.fillStyle = "#c84a3a"; ctx.beginPath(); ctx.moveTo(cp.x - 90, cp.y + 10); ctx.lineTo(cp.x - 30, cp.y - 70); ctx.lineTo(cp.x + 30, cp.y + 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#f4f8fc"; ctx.fillRect(cp.x - 90, cp.y - 74, 120, 12);
        const sc = MAP.snowcat, ok = MAP.normalized(trip);
        ctx.fillStyle = "#e8a020"; ctx.fillRect(sc.x - 60, sc.y - 40, 120, 50); ctx.fillStyle = "#3a4a5a"; ctx.fillRect(sc.x - 30, sc.y - 64, 70, 28); ctx.fillStyle = ok ? "#ffe8a0" : "#8aa8c0"; ctx.fillRect(sc.x - 24, sc.y - 58, 26, 18);
        ctx.fillStyle = "#2a2a30"; ctx.fillRect(sc.x - 68, sc.y + 8, 136, 16); for (let i = 0; i < 6; i++) { ctx.fillStyle = "#5a5a64"; ctx.beginPath(); ctx.arc(sc.x - 55 + i * 22, sc.y + 16, 6, 0, Math.PI * 2); ctx.fill(); }
        if (ok) { ctx.fillStyle = `rgba(255,230,150,${0.4 + 0.3 * Math.sin(now / 250)})`; ctx.beginPath(); ctx.ellipse(sc.x + 70, sc.y - 20, 30, 10, 0, 0, Math.PI * 2); ctx.fill(); api.text("雪地車（發動了）▼ 點這裡離開", sc.x, sc.y - 86, "#2a3a52", 14, 900); }
        else api.text("極星七號的雪地車", sc.x, sc.y - 86, "#4a5a6a", 13, 700);
      }
      // 小屋
      for (const h of MAP.huts) if (inView(h.x, h.y, 200)) {
        const r = h.rect, inside = !!inHut(me.x, me.y) && inHut(me.x, me.y).id === h.id;
        ctx.fillStyle = "#b8a890"; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 - 30, r.y + r.h); ctx.lineTo(r.x, r.y + r.h); ctx.lineTo(r.x, r.y); ctx.lineTo(r.x + r.w, r.y); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.lineTo(r.x + r.w / 2 + 30, r.y + r.h); ctx.stroke();
        if (!inside) { ctx.fillStyle = "rgba(90,74,58,.92)"; ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h * 0.7); ctx.fillStyle = "#f4f8fc"; ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, 18); }
        else { ctx.fillStyle = "rgba(255,200,120,.25)"; ctx.fillRect(r.x, r.y, r.w, r.h); }
        api.text(h.name, h.x, r.y - 16, "#3a4a5a", 13, 900);
      }
      // 火堆
      DD.fires.forEach(([x, y], i) => { if (!inView(x, y, 200)) return; const lit = (no.fires[i] || 0) > no.t;
        ctx.fillStyle = "#6a6a72"; for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 12, 6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = "#4a3a2a"; ctx.fillRect(x - 14, y - 4, 28, 6);
        if (lit) { const g = ctx.createRadialGradient(x, y, 5, x, y, C.fireRadius); g.addColorStop(0, "rgba(255,170,80,.4)"); g.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, C.fireRadius, 0, Math.PI * 2); ctx.fill(); for (let k = 0; k < 3; k++) { ctx.fillStyle = ["#ff6a2a", "#ffa040", "#ffd060"][k]; ctx.beginPath(); ctx.moveTo(x - 10 + k * 3, y); ctx.quadraticCurveTo(x + Math.sin(now / 120 + k) * 6, y - 30 + k * 6, x + 10 - k * 3, y); ctx.fill(); } }
        else api.text(no.wood ? "點火（柴火 1）" : "火堆（要柴火）", x, y - 26, "#5a6a7a", 12, 700);
      });
      // 求救信標（倒著一位隊員＋閃著紅燈的天線）
      for (const b of no.beacons) { if (!inView(b.x, b.y, 200)) continue; const on = !no.off.includes(b.id), M = DD.members[b.m];
        R.NoArt.box(ctx, b.x - 40, b.y + 10, 20, "#8aa8c8", "　", true);
        ctx.strokeStyle = "#4a5a6a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + 20, b.y + 20); ctx.lineTo(b.x + 20, b.y - 60); ctx.moveTo(b.x + 6, b.y - 40); ctx.lineTo(b.x + 34, b.y - 40); ctx.stroke();
        ctx.fillStyle = on ? `rgba(232,60,40,${0.5 + 0.5 * Math.sin(now / 300)})` : "#4a4a52"; ctx.beginPath(); ctx.arc(b.x + 20, b.y - 64, 6, 0, Math.PI * 2); ctx.fill();
        api.text(on ? b.name : `${b.name}（信標已關）`, b.x, b.y - 86, "#2a3a52", 13, 900); if (dist(me.x, me.y, b.x, b.y) < 300 && !no.seen.includes(b.id)) no.seen.push(b.id); }
    }
    function draw(now) {
      // 揮手的人（遠遠看像是在揮手的求救者）
      for (const w of no.wavers) if (inView(w.x, w.y, 100)) R.NoArt.waver(ctx, w.x, w.y, 17, now, false);
      // 罹難者在附近時：雪地上的雜訊
      if (!no.fakeDead && dist(me.x, me.y, no.fake.x, no.fake.y) < 700) { const F = no.fake; ctx.fillStyle = "rgba(90,100,110,.12)"; for (let i = 0; i < 20; i++) ctx.fillRect(F.x + Math.sin(now / 50 + i * 7) * 60, F.y + Math.cos(now / 70 + i * 3) * 40, 4, 4); }
      // 天線的方向（腳下淡淡的扇形，越強越亮）
      const a = antenna(), { s } = strength(a), k = Math.min(1, s * 1.6);
      ctx.fillStyle = `rgba(60,120,170,${0.08 + 0.2 * k})`; ctx.beginPath(); ctx.moveTo(me.x, me.y); ctx.arc(me.x, me.y, 120 + 60 * k, a - 0.3, a + 0.3); ctx.closePath(); ctx.fill();
    }
    function drawTop(now) {
      // 風雪的視野：身邊一圈看得到，越外面越白
      const sight = no.storm ? ST.sightStorm : ST.sight, g = ctx.createRadialGradient(me.x, me.y, sight * 0.45, me.x, me.y, sight);
      const cold = no.temp < C.warn ? (1 - no.temp / C.warn) * 0.35 : 0;
      g.addColorStop(0, "rgba(240,246,252,0)"); g.addColorStop(1, `rgba(${240 - cold * 120},${246 - cold * 60},252,${no.storm ? 0.97 : 0.9})`);
      ctx.fillStyle = g; ctx.fillRect(me.x - 1400, me.y - 900, 2800, 1800);
      // 雪
      ctx.fillStyle = "rgba(255,255,255,.9)"; const n = no.storm ? 140 : 60, wind = no.storm ? 0.35 : 0.12;
      for (let i = 0; i < n; i++) { const x = me.x - 700 + ((i * 173 + now * wind * (1 + (i % 4) * 0.3)) % 1400), y = me.y - 420 + ((i * 97 + now * (0.06 + (i % 3) * 0.03)) % 840); ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 3)); }
      drawMeter(now);
    }
    // 小地圖整個屏蔽（使用者 12/26）：一片雜訊＋「沒有訊號」
    function miniOverride(c, now) {
      const w = c.canvas.width, h = c.canvas.height;
      c.fillStyle = "#1a1e24"; c.fillRect(0, 0, w, h);
      let seed = Math.floor(now / 90);
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = Math.floor(rnd() * 60 + 30); c.fillStyle = `rgb(${v},${v + 4},${v + 10})`; c.fillRect(x, y, 4, 4); }
      c.fillStyle = `rgba(255,255,255,${0.06 + 0.04 * Math.sin(now / 120)})`; c.fillRect(0, (now / 12) % h, w, 6);
      c.fillStyle = "rgba(10,12,16,.72)"; c.fillRect(0, h / 2 - 22, w, 44);
      c.fillStyle = "#d8e2ec"; c.font = "900 18px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.globalAlpha = 0.75 + 0.25 * Math.sin(now / 300); c.fillText("沒有訊號", w / 2, h / 2 - 3); c.globalAlpha = 1;
      c.fillStyle = "#7a8a9a"; c.font = "11px 'Noto Sans TC',sans-serif"; c.fillText("NO SIGNAL", w / 2, h / 2 + 13);
      c.textAlign = "start"; c.textBaseline = "alphabetic";
      return true;
    }
    // ===== 點東西 =====
    function click(p) {
      const sc = MAP.snowcat;
      if (dist(p.x, p.y, sc.x, sc.y) < 80) { api.goTo({ x: sc.x, y: sc.y + 60 }, { type: "hook", reach: 60, fn: snowcat }); return true; }
      const fi = DD.fires.findIndex(([x, y]) => dist(p.x, p.y, x, y) < 40);
      if (fi >= 0) { const [x, y] = DD.fires[fi]; api.goTo({ x, y: y + 40 }, { type: "hook", reach: 50, fn: () => light(fi) }); return true; }
      const b = no.beacons.find((q) => dist(p.x, p.y, q.x, q.y) < 70);
      if (b) { api.goTo({ x: b.x, y: b.y + 50 }, { type: "hook", reach: 60, fn: () => beacon(b) }); return true; }
      return false;
    }
    function light(i) {
      if ((no.fires[i] || 0) > no.t) return toast("火還在燒。");
      if (no.wood <= 0) return toast("沒有柴火了。小屋裡也許還找得到。");
      no.wood--; no.fires[i] = no.t + C.fireTime; save(); hud(); toast("火點起來了。");
    }
    function beacon(b) {
      const M = DD.members[b.m];
      if (no.off.includes(b.id)) return api.dlg(b.name, { name: M.name, face: "　", color: "#8aa8c8" }, `${esc(M.log)}`, "", "", true);
      api.dlg(b.name, { name: M.name, face: "　", color: "#8aa8c8" }, `雪裡倒著一個人，凍得發白。身邊的信標還在閃，一遍一遍地重播：<br><i>「${esc(M.rec.join(" "))}」</i>`, `<button type="button" class="primary" data-act="noOff" data-id="${b.id}">關掉信標</button><button type="button" class="ghost" data-close>離開</button>`, "", true);
    }
    let leaving = false;
    function snowcat() {
      if (!MAP.normalized(trip)) return api.dlg("雪地車", { name: "雪地車", face: "車", color: "#e8a020" }, "引擎凍住了。雪地車上的無線電還開著，一直在收那幾個求救訊號。……也許要先讓它們安靜下來。");
      if (leaving) return;
      const pool = R.Transit?.randomPool("NO09080", ["NO09080"]) || [], to = pick(pool);
      if (!to) return toast("雪地車發動了，可是哪裡都去不了。");
      leaving = true; toast("雪地車發動了。後照鏡裡，雪原上有一盞燈，一直跟在後面——然後不見了。");
      setTimeout(() => R.Transit.go(trip, run, to), 1300);
    }
    function act(a, bt) {
      if (a === "noOff") {
        const b = no.beacons.find((q) => q.id === bt?.dataset?.id); if (!b || no.off.includes(b.id)) return true;
        no.off.push(b.id); const M = DD.members[b.m]; if (!no.logs.includes(M.log)) no.logs.push(M.log); save(); api.renderHud();
        const done = no.off.length >= DD.need;
        api.dlg(b.name, { name: M.name, face: "　", color: "#8aa8c8" }, `${esc(L.beaconOff)}<br><br>${esc(M.log)}${done ? `<br><br><b>${esc(L.allOff)}</b><br>${esc(L.exit)}` : ""}`, "", "", true);
        return true;
      }
      return false;
    }
    // 樹、石頭的碰撞
    function blocked(x, y, h) { for (const c of MAP.round) if (Math.abs(c.x - x) < 80 && Math.abs(c.y - y) < 80 && dist(x, y, c.x, c.y) < c.r + h * 0.8) return true; return false; }
    // 敵人在地圖上的樣子
    function drawEnemy(e, now, red) {
      if (e.kind === "wolves") { const T = DD.enemies.noWolf.wolf; for (let i = 0; i < 3; i++) api.wolfIcon(e.x + (i - 1) * 34, e.y + (i % 2) * 14 + Math.sin(now / 120 + i) * (e.chasing ? 2 : 0.5), e.face, 0.9, false, T); }
      else if (e.kind === "frozen") { for (let i = 0; i < 2; i++) R.NoArt.box(ctx, e.x + (i ? 24 : -24), e.y, 18, "#8ab0c8", "凍", true); }
      else return false;
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 50, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    hud();
    return {
      drawFloor, draw, drawTop, miniOverride, click, act, blocked, drawEnemy, update,
      hideOnMini: () => true,
      useItem(id) { if (id !== "noHeatPack") return false; usePack(); return "close"; },
      _api: api, _no: () => no, _die: die, _strength: strength,
    };
  };
})();
