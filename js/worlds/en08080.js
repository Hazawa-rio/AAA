/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/en08080.js": "20261230071108" });
// #EN08080 煙煙羅的惡作劇（日式妖怪・B；使用者 12/29）：地圖在 js/maps/en08080.js
//   正規化＝照輪廓在濃煙裡找東西（使用者 12/29：視野有限，會碰到陷阱和假的東西）
//     ・點煙囪下的煙煙羅開始：牠在天上用煙畫出一個輪廓（enenra.things 其中一種）；輪廓一直浮在你頭上
//     ・整條街被濃煙蓋住，只看得到身邊 enenra.view 的半徑
//     ・煙裡散著：真的那一個、牠用煙變的假東西（同樣的形狀，碰到就噗地散掉——沒有影子、邊緣會晃）、
//       別的東西（形狀不對）、陷阱（肥皂＝滑到別的地方；熱水＝扣一點生命；煙圈＝頭昏，停一下）
//     ・找到真的 → 下一題；共 enenra.rounds 題。沒有失敗條件
//   完成 → 煙散開，寶物「煙煙羅的煙管」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.EN08080, Y = R.Yokai;
  if (!MAP || !Y) return;
  const IMG = {};
  function silImg(k) {
    if (IMG[k]) return IMG[k];
    const cv = document.createElement("canvas"); cv.width = 120; cv.height = 120; const c = cv.getContext("2d");
    c.shadowColor = "rgba(255,255,255,.8)"; c.shadowBlur = 10; Y.thing(c, k, 60, 64, 2.4, true, "#e8e8f4"); IMG[k] = cv.toDataURL(); return IMG[k];
  }

  R.WorldHooks.EN08080 = function (api) {
    const { me, run, trip, save, esc, toast } = api, ctx = api.ctx();
    const D = Y.D.enenra || {}, TH = D.things || {}, KINDS = Object.keys(TH), ROUNDS = D.rounds || 4, VIEW = D.view || 190;
    const who = { name: "煙煙羅", face: "煙", color: "#8a8aa0" };
    const q = (trip.qdata.EN08080 = trip.qdata.EN08080 || { won: false, round: 0, used: [] });
    const G = { on: false, target: null, items: [], traps: [], freeze: 0, warned: {} };
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const rint = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
    function freeSpot(taken) {
      for (let k = 0; k < 200; k++) {
        const x = 220 + Math.random() * (MAP.w - 440), y = 560 + Math.random() * (MAP.h - 780);
        if (api.blocked(x, y, 30)) continue;
        if (Math.hypot(x - me.x, y - me.y) < 360) continue;
        if (taken.some((p) => Math.hypot(p.x - x, p.y - y) < 150)) continue;
        return { x, y };
      }
      return { x: 300 + Math.random() * 1800, y: 900 };
    }
    function layout() {
      const pool = KINDS.filter((k) => !q.used.includes(k)); G.target = pick(pool.length ? pool : KINDS);
      const taken = [], items = [], traps = [];
      const put = (o) => { const p = freeSpot(taken); taken.push(p); return Object.assign(o, p); };
      items.push(put({ k: G.target, real: true }));
      for (let i = 0; i < rint(D.fakes || [2, 3]); i++) items.push(put({ k: G.target, fake: true }));
      for (let i = 0; i < (D.others || 3); i++) items.push(put({ k: pick(KINDS.filter((k) => k !== G.target)) }));
      for (let i = 0; i < rint(D.traps || [3, 4]); i++) traps.push(put({ t: pick(["soap", "hot", "ring"]) }));
      G.items = items; G.traps = traps; G.on = true; G.warned = {};
    }
    function startRound() {
      layout();
      api.dlg("煙煙羅", who, esc(D.show || "找這個！") + `<div style="text-align:center;margin-top:8px"><img src="${silImg(G.target)}" alt="要找的形狀" style="width:120px;height:120px;background:#3a3a48;border-radius:12px"></div>`, "", "", true);
    }
    function win() {
      q.won = true; G.on = false;
      let loot = "";
      if (R.Items?.LIST?.ykEnenraPipe) { const g = R.Items.give(api.CH.id, "ykEnenraPipe"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykEnenraPipe.name}`) : g.text); }
      save(); setTimeout(() => api.dlg("煙煙羅", who, esc(D.win || "") + loot, "", "", true), 500);
    }
    function trap(t, now) {
      t.used = true; api.sfx?.("sounds/firsler-smoke.mp3");
      if (t.t === "soap") {
        const a = Math.random() * Math.PI * 2; let to = null;
        for (let d = 260; d > 40 && !to; d -= 20) { const x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d; if (!api.blocked(x, y, 22)) to = { x, y }; }
        if (to) { me.x = to.x; me.y = to.y; } me.path = []; me.target = null; toast(D.trapSoap || "滑倒了！");
      } else if (t.t === "hot") {
        const m = api.maxHp?.() || 100, dmg = Math.max(1, Math.round(m * 0.06)); run.hp = Math.max(1, (run.hp ?? m) - dmg); api.renderHud?.(); save(); toast(`${D.trapHot || "熱水！"}（生命 −${dmg}）`);
      } else { G.freeze = now + 1500; me.path = []; me.target = null; toast(D.trapRing || "頭好暈……"); }
    }
    function update(dt, now) {
      if (!G.on) return;
      if (now < G.freeze) { me.path = []; me.target = null; return; }
      for (const t of G.traps) if (!t.used && Math.hypot(me.x - t.x, me.y - t.y) < 30) trap(t, now);
      for (const it of G.items) {
        if (it.gone || Math.hypot(me.x - it.x, me.y - it.y) > 36) continue;
        if (it.real) {
          G.on = false; q.round++; q.used.push(G.target); save(); api.sfx?.("sounds/guan-chime.mp3");
          if (q.round >= ROUNDS) { toast(pick(D.found || ["找到了！"])); win(); return; }
          toast(`${pick(D.found || ["找到了！"])}（${q.round} / ${ROUNDS}）`); setTimeout(startRound, 1400); return;
        }
        if (it.fake) { it.gone = true; it.poof = now; toast(`煙煙羅：「${pick(D.fake || ["騙到你了！"])}」`); continue; }
        if (!G.warned[it.x]) { G.warned[it.x] = true; toast(`這是${TH[it.k] || "別的東西"}——形狀不對`); }
      }
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1a1820"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      Y.ground(ctx, "stone", 120, 160, MAP.w - 240, MAP.h - 220, now);
      const B = MAP.bath; Y.machiya(ctx, B.x, B.y, B.w, B.h, now, { noren: "#2a5a8a", mark: "ゆ", lit: true, roof: "#2a2a34" });
      const C = MAP.chimney; ctx.fillStyle = "#5a4a44"; ctx.fillRect(C.x - 22, C.y - 120, 44, 200); ctx.fillStyle = "#3a2e2a"; ctx.fillRect(C.x - 26, C.y - 126, 52, 12);
      for (const h of MAP.houses) Y.machiya(ctx, h.x, h.y, h.w, h.h, now, { noren: h.noren, mark: h.mark, lit: true, roof: "#3a3040" });
      for (const [x, y] of [[700, 760], [1600, 800], [800, 1250], [1600, 1300]]) Y.lantern(ctx, x, y, true, now, 0.7, "");
      const pt = MAP.portal; ctx.fillStyle = "rgba(255,226,150,.25)"; ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 70, 24, 0, 0, Math.PI * 2); ctx.fill();
    }
    function draw(now) {
      // 煙裡的東西
      for (const it of G.on ? G.items : []) {
        if (it.gone) { const k = (now - it.poof) / 600; if (k < 1) { ctx.fillStyle = `rgba(220,220,230,${0.7 * (1 - k)})`; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(it.x + Math.cos(i) * k * 40, it.y - 10 + Math.sin(i) * k * 30, 14 * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill(); } } continue; }
        if (!it.fake) Y.shadow(ctx, it.x, it.y + 22, 18, 0.25);      // 假的沒有影子
        ctx.save(); if (it.fake) { ctx.globalAlpha = 0.78 + 0.18 * Math.sin(now / 180 + it.x); ctx.translate(Math.sin(now / 140 + it.y) * 1.5, 0); }
        Y.thing(ctx, it.k, it.x, it.y, 1.1); ctx.restore();
      }
      // 陷阱：靠近才看得到一點點
      for (const t of G.on ? G.traps : []) {
        if (t.used || Math.hypot(me.x - t.x, me.y - t.y) > 110) continue;
        ctx.globalAlpha = 0.55;
        if (t.t === "soap") { ctx.fillStyle = "#f4f0e8"; Y.rr(ctx, t.x - 10, t.y - 5, 20, 10, 4); ctx.fill(); ctx.fillStyle = "rgba(200,230,255,.6)"; ctx.beginPath(); ctx.arc(t.x + 12, t.y - 8, 4, 0, Math.PI * 2); ctx.fill(); }
        else if (t.t === "hot") { ctx.fillStyle = "#8a6a3a"; ctx.fillRect(t.x - 12, t.y - 14, 24, 18); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(t.x - 8 + k * 8, t.y - 16); ctx.quadraticCurveTo(t.x - 4 + k * 8, t.y - 26 + Math.sin(now / 200 + k) * 3, t.x - 8 + k * 8, t.y - 36); ctx.stroke(); } }
        else { ctx.strokeStyle = "rgba(220,220,235,.9)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(t.x, t.y - 4, 20, 8, now / 300, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    }
    function drawTop(now) {
      const R0 = q.won ? VIEW * 4 : VIEW;
      ctx.save();
      const g = ctx.createRadialGradient(me.x, me.y, R0 * 0.5, me.x, me.y, R0);
      g.addColorStop(0, "rgba(196,196,208,0)"); g.addColorStop(1, `rgba(196,196,208,${q.won ? 0.25 : 0.97})`);
      ctx.fillStyle = g; ctx.fillRect(me.x - 2400, me.y - 1600, 4800, 3200);
      for (let k = 0; k < 10 && !q.won; k++) { const a = now / 3000 + k, r = R0 * (0.9 + 0.15 * Math.sin(now / 900 + k)); ctx.fillStyle = "rgba(210,210,222,.35)"; ctx.beginPath(); ctx.arc(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, 50, 0, Math.PI * 2); ctx.fill(); }      // 煙在邊緣捲動
      // 煙煙羅（煙囪上，穿過濃煙看得到）
      const E = MAP.enenra; Y.enenra(ctx, E.x, E.y - 40, 40, now);
      if (Math.hypot(me.x - E.x, me.y - E.y) < 700) api.text(q.won ? "煙煙羅（鬧脾氣中）" : "煙煙羅", E.x, E.y - 100, "#3a3a4a", 14, 900);
      // 要找的輪廓：浮在頭上
      if (G.on && G.target) {
        const bx = me.x, by = me.y - 118; ctx.fillStyle = "rgba(40,40,56,.55)"; ctx.beginPath(); ctx.arc(bx, by, 40, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 8; Y.thing(ctx, G.target, bx, by + 2, 1.05, true, "#f4f4fc"); ctx.shadowBlur = 0;
        api.text(`找這個（${q.round + 1} / ${ROUNDS}）`, bx, by + 54, "#3a3a4a", 12, 900);
      }
      if (now < G.freeze) api.text("頭好暈……", me.x, me.y - 60, "#5a5a7a", 14, 900);
      ctx.restore();
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, drawTop, update, drawEnemy,
      click(p) {
        const E = MAP.enenra;
        if (Math.hypot(p.x - E.x, p.y - (E.y - 40)) < 80) {
          api.goTo({ x: E.x, y: E.y + 60 }, { type: "hook", reach: 24, fn: () => {
            if (q.won) return api.dlg("煙煙羅", who, esc(D.done || ""));
            if (G.on) return api.dlg("煙煙羅", who, esc("還沒找到喔？嘿嘿。") + `<div style="text-align:center;margin-top:8px"><img src="${silImg(G.target)}" alt="" style="width:100px;height:100px;background:#3a3a48;border-radius:12px"></div>`);
            api.dlg("煙煙羅", who, esc(D.intro || ""), `<button type="button" class="primary" data-act="enGo">${q.round ? "繼續玩" : "好，來玩"}</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
          } });
          return true;
        }
        return false;
      },
      act(a) { if (a === "enGo") { api.closePanel?.(); setTimeout(startRound, 200); return true; } return false; },
      _dbg: () => G,      // 測試用
      mini(dot) { dot(MAP.enenra.x, MAP.enenra.y, 6, q.won ? "#8a8a8a" : "#9a9ab0"); },
    };
  };
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.EN08080; return q?.won ? 1 : Math.min(0.99, (q?.round || 0) / ((R.Yokai?.D.enenra?.rounds) || 4)); };
  MAP.normalized = (trip) => !!trip?.qdata?.EN08080?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.EN08080?.won ? "煙煙羅玩夠了" : "照煙煙羅畫的輪廓，在濃煙裡找出東西（小心陷阱和煙做的假東西）");
})();
