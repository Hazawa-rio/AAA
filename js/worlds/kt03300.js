/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/kt03300.js": "20261229030231" });
// #KT03300 狐之嫁入的鄉里（日式妖怪・B；使用者 12/29）：地圖在 js/maps/kt03300.js
//   正規化＝陪妖怪玩：九尾的狐要辦狐之嫁入，可是五隻小狐狸變成村民混在村子裡——把牠們找出來
//     ・狐狸變的村民，尾巴偶爾會露出來一下（kitsune.tailEvery／tailShow）
//     ・點村民 →「你是狐狸吧！」：猜對＝小狐狸回神社；猜錯三次（kitsune.miss）＝九尾生氣 → 和九尾打一場（ktKyubi；打贏也算）
//   找齊 → 狐之嫁入的隊伍出現，正規化＋寶物「九尾的狐珠」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.KT03300, Y = R.Yokai;
  if (!MAP || !Y) return;

  R.WorldHooks.KT03300 = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const K = Y.D.kitsune || {}, NEED = K.foxes || 5, MISS = K.miss || 3;
    const q = (trip.qdata.KT03300 = trip.qdata.KT03300 || { won: false, foxes: null, found: [], miss: 0, lastAt: 0 });
    if (!q.foxes) { const idx = MAP.folk.map((_, i) => i).sort(() => Math.random() - 0.5); q.foxes = idx.slice(0, NEED); save(); }
    const kyu = { name: "九尾的狐", face: "狐", color: "#e8a030" };
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "ktKyubi" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at; q.miss = 0;
      if (LB.result === "win" && !q.won) win(K.winFight);
      save();
    }
    function win(text) {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykFoxPearl) { const g = R.Items.give(api.CH.id, "ykFoxPearl"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykFoxPearl.name}`) : g.text); }
      save(); setTimeout(() => api.dlg("狐之嫁入", kyu, esc(text || "") + loot, "", "", true), 500);
    }
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const isFox = (i) => q.foxes.includes(i);
    const gone = (i) => q.found.includes(i) || (q.won && isFox(i));
    // 尾巴露出來的時機（每個村民自己的節奏）
    function tailOut(i, now) {
      if (!isFox(i) || gone(i)) return false;
      const [a, b] = K.tailEvery || [4500, 8500], per = a + (Y.hash(i, 7) % (b - a)), ph = Y.hash(i, 13) % per;
      return (now + ph) % per < (K.tailShow || 900);
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#2a3a24"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      ctx.fillStyle = "#6a8a4a"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);
      Y.ground(ctx, "dirt", 1110, 300, 180, MAP.h - 380, now); Y.ground(ctx, "dirt", 400, 980, 1500, 120, now);      // 村子的路
      // 水田
      const P = MAP.paddy; ctx.fillStyle = "#5a7a8a"; ctx.fillRect(P.x, P.y, P.w, P.h);
      ctx.strokeStyle = "#4a6a3a"; ctx.lineWidth = 8; for (let y = P.y; y <= P.y + P.h; y += 150) { ctx.beginPath(); ctx.moveTo(P.x, y); ctx.lineTo(P.x + P.w, y); ctx.stroke(); }
      ctx.fillStyle = "#8ac86a"; for (let y = P.y + 20; y < P.y + P.h; y += 26) for (let x = P.x + 16; x < P.x + P.w; x += 30) ctx.fillRect(x, y, 3, 9);
      // 竹林
      const G = MAP.grove; ctx.fillStyle = "rgba(40,70,40,.4)"; ctx.fillRect(G.x, G.y, G.w, G.h);
      for (let k = 0; k < 26; k++) { const hh = Y.hash(k, 41); Y.bamboo(ctx, G.x + 20 + (hh % (G.w - 40)), G.y + 120 + ((hh >> 8) % (G.h - 100)), 0.9, now); }
      for (const h of MAP.houses) Y.machiya(ctx, h.x, h.y, h.w, h.h, now, { noren: h.noren, mark: h.mark, lit: false, roof: "#4a3a2a" });
      // 稻荷神社：鳥居、狐狸像、本殿
      const S = MAP.shrine; ctx.fillStyle = "#3a2a1e"; ctx.fillRect(1080, 160, 240, 80); ctx.fillStyle = "#c8302a"; ctx.fillRect(1080, 230, 240, 10);
      Y.torii(ctx, S.x, S.y + 150, 180, 150, "#c8302a", 0.3);
      for (const k of [-1, 1]) { ctx.fillStyle = "#e8e0d0"; ctx.beginPath(); ctx.ellipse(S.x + k * 150, S.y + 60, 14, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(S.x + k * 150 - 9, S.y + 46); ctx.lineTo(S.x + k * 150 - 5, S.y + 30); ctx.lineTo(S.x + k * 150, S.y + 44); ctx.lineTo(S.x + k * 150 + 5, S.y + 30); ctx.lineTo(S.x + k * 150 + 9, S.y + 46); ctx.fill(); ctx.fillStyle = "#c8302a"; ctx.fillRect(S.x + k * 150 - 10, S.y + 62, 20, 6); }
      // 村口的地藏（隨機出口）
      const pt = MAP.portal; ctx.fillStyle = "#8a8a92"; Y.rr(ctx, pt.x - 16, pt.y - 40, 32, 46, 14); ctx.fill(); ctx.fillStyle = "#c8302a"; ctx.fillRect(pt.x - 18, pt.y - 14, 36, 10);
    }
    function draw(now) {
      // 太陽雨
      ctx.strokeStyle = "rgba(220,235,255,.35)"; ctx.lineWidth = 1.5;
      for (let k = 0; k < 70; k++) { const hh = Y.hash(k, 59), xx = me.x - 700 + (hh % 1400), yy = me.y - 420 + (((hh >> 8) + now / 2) % 840); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 3, yy + 14); ctx.stroke(); }
      // 村民（狐狸的尾巴偶爾露出來）
      MAP.folk.forEach((f, i) => {
        if (gone(i)) return;
        const y = f.y + Math.sin(now / 900 + i) * 1.5;
        if (tailOut(i, now)) { ctx.save(); ctx.translate(f.x + 18, y + 14); ctx.rotate(-0.6 + Math.sin(now / 120) * 0.2); ctx.fillStyle = "#e8902a"; ctx.beginPath(); ctx.ellipse(10, 0, 18, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fbf8f2"; ctx.beginPath(); ctx.arc(26, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        Y.person(ctx, f.x, y, "kimono", f.color, f.face, 22, now);
        if (Math.hypot(me.x - f.x, me.y - f.y) < 170) api.text(f.name, f.x, y - 36, "#fff4d8", 12, 800);
      });
      // 九尾、找到的小狐狸
      const Q = MAP.kyubi; R.EnemyArt.ykKyubi(ctx, { r: 30, alive: true, state: {}, def: { color: "#f4c860" } }, Q, now);
      api.text(q.won ? "九尾的狐（婚禮中）" : `九尾的狐　找到 ${q.found.length} / ${NEED}`, Q.x, Q.y - 70, "#ffe8b0", 15, 900);
      q.found.forEach((_, k) => R.EnemyArt.ykFox(ctx, { r: 14, alive: true, state: {}, def: {} }, { x: Q.x - 120 + k * 60, y: Q.y + 110 }, now + k * 200));
      if (q.won) for (let k = 0; k < 6; k++) { const x = 1200 + (k - 2.5) * 70, y = 470; R.EnemyArt.ykFox(ctx, { r: 16, alive: true, state: {}, def: { color: k === 2 ? "#fbf8f2" : "#e8902a" } }, { x, y }, now + k * 150); Y.lantern(ctx, x + 18, y - 24, true, now, 0.5, ""); }
      if (!q.won && q.miss) api.text(`認錯 ${q.miss} / ${MISS} 次`, Q.x, Q.y - 90, "#ff8a7a", 12, 900);
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    function talkFolk(i) {
      const f = MAP.folk[i], n = { name: f.name, face: f.face, color: f.color };
      if (q.won) return api.dlg(f.name, n, esc(pick(K.lines || ["……"])));
      api.dlg(f.name, n, esc(pick(K.lines || ["……"])), `<button type="button" class="primary" data-act="ktAcc" data-id="${i}">${esc(K.accuse || "你是狐狸吧！")}</button><button type="button" class="ghost" data-close>沒事</button>`, "", true);
    }
    function accuse(i) {
      const f = MAP.folk[i]; if (!f || gone(i) || q.won) return;
      if (isFox(i)) {
        q.found.push(i); save();
        if (q.found.length >= NEED) { api.dlg(f.name, { name: "小狐狸", face: "狐", color: "#e8902a" }, esc(pick(K.right || ["被發現了！"]))); setTimeout(() => win(K.win), 1400); return; }
        return api.dlg(f.name, { name: "小狐狸", face: "狐", color: "#e8902a" }, esc(`${pick(K.right || ["被發現了！"])}（還剩 ${NEED - q.found.length} 隻）`));
      }
      q.miss = (q.miss || 0) + 1; save();
      if (q.miss >= MISS) { api.dlg("九尾生氣了", kyu, esc(K.angry || ""), "", "", true); setTimeout(() => { api.closePanel?.(); api.ambushBattle("ktKyubi"); }, 1800); return; }
      api.dlg(f.name, { name: f.name, face: f.face, color: f.color }, esc(`${pick(K.wrong || ["……？"])}（認錯 ${q.miss} / ${MISS} 次）`));
    }
    return {
      drawFloor, draw, drawEnemy,
      click(p) {
        const Q = MAP.kyubi;
        if (Math.hypot(p.x - Q.x, p.y - Q.y) < 60) { api.goTo({ x: Q.x, y: Q.y + 90 }, { type: "hook", reach: 24, fn: () => api.dlg("九尾的狐", kyu, esc(q.won ? K.done || "" : q.found.length ? (K.again || "").replace("{n}", NEED - q.found.length) : K.intro || "")) }); return true; }
        for (let i = 0; i < MAP.folk.length; i++) {
          const f = MAP.folk[i]; if (gone(i)) continue;
          if (Math.hypot(p.x - f.x, p.y - f.y) < 30) { api.goTo({ x: f.x, y: f.y + 50 }, { type: "hook", reach: 24, fn: () => talkFolk(i) }); return true; }
        }
        return false;
      },
      act(a, b) { if (a === "ktAcc") { accuse(Number(b.dataset.id)); return true; } return false; },
      mini(dot) { dot(MAP.kyubi.x, MAP.kyubi.y, 6, q.won ? "#8a8a8a" : "#e8a030"); MAP.folk.forEach((f, i) => { if (!gone(i)) dot(f.x, f.y, 3, "#f4ecd8"); }); },
    };
  };
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.KT03300; return q?.won ? 1 : Math.min(0.99, (q?.found?.length || 0) / ((R.Yokai?.D.kitsune?.foxes) || 5)); };
  MAP.normalized = (trip) => !!trip?.qdata?.KT03300?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.KT03300?.won ? "狐之嫁入的婚禮開始了" : "找出變成村民的五隻小狐狸（尾巴偶爾會露出來；認錯三次九尾會生氣）");
})();
