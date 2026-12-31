/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/it05050.js": "20261231213442" });
// #IT05050 夜裡的「要到何時」（日式妖怪・C；使用者 12/29）：地圖在 js/maps/it05050.js
//   正規化＝供養荒原上沒人弔祭的地方（itsumade.spots 處；每一趟從 MAP.candidates 隨機挑、隨機配上 kinds）
//     ・畫面很暗（itsumade.light＝看得到的半徑）；以津真天每隔 cryEvery 秒叫一聲「要到何時……」
//     ・提示兩種都有（使用者 12/29）：叫聲的音量、頭上的字越近越大越清楚；天上掉下來的羽毛越近越多
//     ・走到那個地方點它 → 供養（點香、扶起地藏、折好旗子、蓋上布、念名字、合十）
//   沒有失敗條件（難度最低）；遊蕩的骸骨武者、鬼火碰到就是一般戰鬥（在黑暗裡會透出一點光）
//   完成 → 以津真天降落、道謝，寶物「以津真天的尾羽」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.IT05050, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.IT05050 = function (api) {
    const { me, trip, save, esc, toast } = api, ctx = api.ctx();
    const D = Y.D.itsumade || {}, K = D.kinds || {}, N = D.spots || 5, LIGHT = D.light || 270;
    const q = (trip.qdata.IT05050 = trip.qdata.IT05050 || { won: false, spots: null, done: [] });
    if (!q.spots) {
      const C = MAP.candidates.slice().sort(() => Math.random() - 0.5).slice(0, N), kinds = Object.keys(K).sort(() => Math.random() - 0.5);
      q.spots = C.map(([x, y], i) => ({ x, y, k: kinds[i % kinds.length] })); save();
    }
    const who = { name: "以津真天", face: "以", color: "#4a4458" };
    const left = () => q.spots.filter((_, i) => !q.done.includes(i));
    const nearest = () => { let b = null, bd = 1e9; q.spots.forEach((s, i) => { if (q.done.includes(i)) return; const d = Math.hypot(s.x - me.x, s.y - me.y); if (d < bd) { bd = d; b = s; } }); return b ? { s: b, d: bd } : null; };
    const close01 = () => { const n = nearest(); return n ? Math.max(0, Math.min(1, 1 - (n.d - 120) / 1600)) : 0; };      // 1＝就在旁邊
    // 叫聲（聲音提示）：越近越大聲；用老鷹的叫聲放慢
    let cryAt = performance.now() + 2500, cryText = "", cryT = 0;
    function cry(now) {
      if (q.won) return;
      const k = close01(), lines = D.cries || ["要到何時……"];
      cryText = lines[Math.floor(Math.random() * lines.length)]; cryT = now;
      try { if (!api.isMuted?.()) { const a = new Audio("sounds/eagle-1.mp3"); a.volume = Math.min(1, 0.06 + 0.6 * k * k) * (R.CONFIG?.volume ?? 0.5) * 1.6; a.playbackRate = 0.55; a.preservesPitch = false; a.play().catch(() => {}); } } catch (e) { /* 沒有聲音就算了 */ }
    }
    function offer(i) {
      const s = q.spots[i], k = K[s.k] || {};
      if (q.done.includes(i) || q.won) return;
      api.dlg(k.name || "", { name: k.name || "", face: "供", color: "#8a8a92" }, esc(k.text || ""), `<button type="button" class="primary" data-act="itOffer" data-i="${i}">${esc(k.act || "供養")}</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
    }
    function finish(i) {
      if (q.done.includes(i)) return;
      q.done.push(i); save(); api.closePanel?.(); api.sfx?.("sounds/passion-bell.mp3");
      if (!left().length) { win(); return; }
      const A = D.after || ["叫聲停了一下。"]; toast(`${A[Math.floor(Math.random() * A.length)]}（還有 ${left().length} 處）`);
      cryAt = performance.now() + 3500;
    }
    function win() {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykItsumadeFeather) { const g = R.Items.give(api.CH.id, "ykItsumadeFeather"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykItsumadeFeather.name}`) : g.text); }
      save(); setTimeout(() => api.dlg("以津真天", who, esc(D.win || "") + loot, "", "", true), 600);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0c0c14"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      Y.ground(ctx, "dirt", 120, 160, MAP.w - 240, MAP.h - 220, now);
      ctx.strokeStyle = "rgba(140,130,90,.55)"; ctx.lineWidth = 1.5;
      for (let k = 0; k < 500; k++) { const hh = Y.hash(k, 73), x = 140 + (hh % (MAP.w - 280)), y = 180 + ((hh >> 9) % (MAP.h - 260)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + Math.sin(now / 1100 + k) * 3, y - 14); ctx.stroke(); }
      for (const d of MAP.deco) {
        if (d.t === "tree") { ctx.strokeStyle = "#2a2420"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 4, d.y - 70); ctx.moveTo(d.x + 2, d.y - 40); ctx.lineTo(d.x - 24, d.y - 70); ctx.moveTo(d.x + 4, d.y - 56); ctx.lineTo(d.x + 26, d.y - 84); ctx.stroke(); }
        else if (d.t === "stake") { ctx.fillStyle = "#3a2e24"; for (let k = 0; k < 3; k++) ctx.fillRect(d.x + k * 16, d.y - 30 + (k % 2) * 6, 6, 30); }
        else if (d.t === "stone") { ctx.fillStyle = "#3a3a40"; ctx.beginPath(); ctx.ellipse(d.x, d.y, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.strokeStyle = "#3a2e24"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 6, d.y - 80); ctx.stroke(); ctx.fillStyle = "rgba(120,60,40,.6)"; ctx.beginPath(); ctx.moveTo(d.x + 6, d.y - 80); ctx.lineTo(d.x + 34, d.y - 72); ctx.lineTo(d.x + 24, d.y - 58); ctx.lineTo(d.x + 5, d.y - 60); ctx.fill(); }
      }
      const pt = MAP.portal; ctx.fillStyle = "rgba(160,140,100,.35)"; ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 80, 26, 0, 0, Math.PI * 2); ctx.fill();
    }
    // 供養的地方
    function drawSpot(s, i, now) {
      const done = q.done.includes(i), x = s.x, y = s.y;
      if (s.k === "grave") { ctx.fillStyle = "#4a3a2a"; ctx.beginPath(); ctx.ellipse(x, y, 30, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 2, y - 40); ctx.stroke(); }
      else if (s.k === "jizo") { if (done) { ctx.fillStyle = "#7a7a72"; Y.rr(ctx, x - 12, y - 40, 24, 40, 10); ctx.fill(); ctx.fillStyle = "#c8302a"; ctx.fillRect(x - 13, y - 22, 26, 8); ctx.fillStyle = "#f4f0e0"; ctx.beginPath(); ctx.arc(x + 18, y - 2, 5, 0, Math.PI * 2); ctx.fill(); } else { ctx.save(); ctx.translate(x, y - 8); ctx.rotate(1.3); ctx.fillStyle = "#5a6a52"; Y.rr(ctx, -12, -20, 24, 40, 10); ctx.fill(); ctx.restore(); } }
      else if (s.k === "banner") { ctx.strokeStyle = "#3a2e24"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 20, y - 20); ctx.stroke(); ctx.fillStyle = done ? "#8a6a4a" : "#5a2a1a"; ctx.fillRect(x - 10, y - 12, done ? 18 : 30, done ? 12 : 22); }
      else if (s.k === "armor") { ctx.fillStyle = "#4a3a30"; ctx.fillRect(x - 18, y - 30, 36, 30); ctx.fillStyle = "#8a3a2a"; for (let k = 0; k < 3; k++) ctx.fillRect(x - 16, y - 26 + k * 9, 32, 4); if (done) { ctx.fillStyle = "rgba(230,225,210,.9)"; ctx.fillRect(x - 24, y - 36, 48, 38); } }
      else if (s.k === "letter") { ctx.fillStyle = done ? "#e8e0d0" : "#a8a090"; ctx.fillRect(x - 14, y - 10, 28, 18); ctx.strokeStyle = "#6a6058"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 14, y - 10); ctx.lineTo(x, y); ctx.lineTo(x + 14, y - 10); ctx.stroke(); }
      else { ctx.strokeStyle = "#3a3440"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 50); ctx.stroke(); ctx.fillStyle = "rgba(80,70,90,.85)"; ctx.beginPath(); ctx.moveTo(x - 30, y - 34); ctx.quadraticCurveTo(x + 6, y - 66, x + 42, y - 34); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#e8e0d0"; for (let k = 0; k < 4; k++) ctx.fillRect(x - 12 + k * 8, y - 4, 6, 3); }
      if (done) { ctx.strokeStyle = "rgba(230,230,240,.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 22, y - 6); for (let k = 0; k < 6; k++) ctx.lineTo(x + 22 + Math.sin(now / 400 + k) * 4, y - 12 - k * 10); ctx.stroke(); ctx.fillStyle = "#e8802a"; ctx.fillRect(x + 21, y - 8, 2, 6); }      // 香的煙
      else if (Math.hypot(me.x - x, me.y - y) < LIGHT * 0.9) api.text((K[s.k] || {}).name || "", x, y - 54, "#e8e0f0", 12, 800);
    }
    function draw(now) { q.spots.forEach((s, i) => drawSpot(s, i, now)); }
    // 黑暗、以津真天、羽毛、叫聲（畫在玩家上面）
    const feathers = [];
    function drawTop(now) {
      const R0 = q.won ? LIGHT * 2.2 : LIGHT;
      ctx.save();
      const g = ctx.createRadialGradient(me.x, me.y, R0 * 0.45, me.x, me.y, R0);
      g.addColorStop(0, "rgba(6,6,14,0)"); g.addColorStop(1, `rgba(6,6,14,${q.won ? 0.6 : 0.94})`);
      ctx.fillStyle = g; ctx.fillRect(me.x - 2400, me.y - 1600, 4800, 3200);
      // 遊蕩的魔物：在黑暗裡透出一點光
      for (const e of api.enemies || []) { if (e.dead || e.gone) continue; const d = Math.hypot(e.x - me.x, e.y - me.y); if (d > R0 * 0.9 && d < 900) { ctx.fillStyle = `rgba(150,210,255,${0.25 + 0.15 * Math.sin(now / 300 + e.x)})`; ctx.beginPath(); ctx.arc(e.x, e.y - 10, 8, 0, Math.PI * 2); ctx.fill(); } }
      // 以津真天：在上空盤旋的影子
      const a = now / 4200, bx = me.x + Math.cos(a) * 340, by = me.y - 200 + Math.sin(a) * 90;
      Y.itsumade(ctx, bx, by, 26, now, q.won ? 0.25 : 0.55);
      // 羽毛（畫面提示）：越近掉越多
      const k = q.won ? 0 : close01();
      if (Math.random() < 0.02 + 0.22 * k * k) feathers.push({ x: me.x + (Math.random() - 0.5) * LIGHT * 1.6, y: me.y - LIGHT, r: Math.random() * 6, t: now });
      for (let i = feathers.length - 1; i >= 0; i--) { const f = feathers[i], age = (now - f.t) / 1000; if (age > 4) { feathers.splice(i, 1); continue; } const fx = f.x + Math.sin(age * 2 + f.r) * 18, fy = f.y + age * 90; ctx.save(); ctx.globalAlpha = Math.min(1, 4 - age) * 0.85; ctx.translate(fx, fy); ctx.rotate(Math.sin(age * 3 + f.r) * 0.6); ctx.fillStyle = "#d8d4e0"; ctx.beginPath(); ctx.ellipse(0, 0, 3, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      // 叫聲（畫面提示）：越近字越大、越清楚
      if (cryText && now - cryT < 2600) { const f = Math.min(1, (now - cryT) / 400) * Math.max(0, 1 - (now - cryT - 1800) / 800); ctx.globalAlpha = f * (0.25 + 0.75 * k); api.text(`「${cryText}」`, me.x, me.y - 120 - 10 * k, "#e8e0f0", Math.round(12 + 14 * k), 900); ctx.globalAlpha = 1; }
      if (!q.won) api.text(`供養 ${q.done.length} / ${q.spots.length}`, me.x, me.y + 64, "#c8c0d8", 12, 800);
      ctx.restore();
    }
    function update(dt, now) { if (!q.won && now >= cryAt) { cry(now); cryAt = now + (D.cryEvery || 6.5) * 1000 * (0.8 + Math.random() * 0.4); } }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    if (!trip.qdata.IT05050.seen) { trip.qdata.IT05050.seen = true; save(); setTimeout(() => api.dlg("荒原", who, esc(D.intro || "")), 900); }
    return {
      drawFloor, draw, drawTop, update, drawEnemy,
      click(p) {
        for (let i = 0; i < q.spots.length; i++) {
          const s = q.spots[i]; if (q.done.includes(i)) continue;
          if (Math.hypot(p.x - s.x, p.y - s.y) < 50 && Math.hypot(me.x - s.x, me.y - s.y) < LIGHT) { api.goTo({ x: s.x, y: s.y + 46 }, { type: "hook", reach: 24, fn: () => offer(i) }); return true; }
        }
        return false;
      },
      act(a, b) { if (a === "itOffer") { finish(Number(b.dataset.i)); return true; } return false; },
      mini(dot) { q.spots.forEach((s, i) => { if (q.done.includes(i)) dot(s.x, s.y, 4, "#e8e0f0"); }); },      // 地圖上只標已經供養過的
    };
  };
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.IT05050; return q?.won ? 1 : Math.min(0.99, (q?.done?.length || 0) / (q?.spots?.length || 5)); };
  MAP.normalized = (trip) => !!trip?.qdata?.IT05050?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.IT05050?.won ? "以津真天不再叫了" : "循著以津真天的叫聲，供養荒原上沒人弔祭的地方（叫聲越大、羽毛越多就是越近）");
})();
