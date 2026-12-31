/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/stalk.js": "20270101011917" });
// 共用的追逐、躲藏系統（使用者 12/31：深入逃脫玩法，小遊戲太多會喧賓奪主）
//   R.Stalk.create(api, opts) → 一個時空用一個；共用的只有四塊：
//     1. 聲音：你的腳步聲（一般走路大、小步走＝潛行很小）、丟東西落地、時空自己發出的聲音（St.noise）
//     2. 狀態：平常（時空自己決定怎麼巡邏）→ 起疑（聽到聲音，走去看看）→ 追（看到你）→ 搜索（跟丟了，在最後看到的地方附近找）→ 放棄
//     3. 躲藏：St.hidden；躲進去的那一刻被看到＝那隻會走過來把你拖出來（St.enterHide）
//     4. 丟東西：行囊裡 use.throw 的東西（空罐、空酒瓶）→ 點地上丟出去 → 落地的聲音把附近的引過去
//   移動方式、生成、被抓之後進哪一場戰鬥都留在各時空（住戶走流場、店員只走直線）
//   opts：sees(a)（看不看得到你，時空自己算視線）、los(x0,y0,x1,y1)（聲音有沒有隔牆）、param（蓋掉預設數值）
//   計時都用 dt 累加：對話、面板開著（時空不呼叫 tick）時不會走
(function () {
  const R = (window.RPG = window.RPG || {});
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const deep = (a, b) => { const o = { ...a }; for (const k in b || {}) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? deep(a?.[k] || {}, b[k]) : b[k]; return o; };

  R.Stalk = {
    create(api, opts = {}) {
      const P = deep(R.Data?.get?.("stalk") || {}, opts.param || {}), N = P.noise || {}, TH = P.think || {}, TX = P.text || {};
      const me = api.me;
      const St = {
        P, hidden: null, rings: [], flying: [], aim: null, t: 0, stepT: 0, lastX: me.x, lastY: me.y,
        // ===== 聲音 =====
        // 時空也可以呼叫：St.noise(x, y, r, "kind")；r 是牆另一邊聽到的範圍 ×wall 之前的半徑
        noise(x, y, r, kind) {
          const n = { x, y, r, kind: kind || "", t: St.t };
          St.rings.push({ x, y, r, t0: St.t, dur: kind === "step" ? 0.5 : N.ring ?? 0.9, step: kind === "step" });
          if (St.rings.length > 40) St.rings.shift();
          for (const a of opts.agents?.() || []) St.hear(a, n);
          return n;
        },
        hear(a, n) {
          if (a.st === "chase" || a.drag) return;
          const d = dist(a.x, a.y, n.x, n.y), wall = opts.los && !opts.los(a.x, a.y, n.x, n.y);
          if (d > n.r * (wall ? N.wall ?? 0.6 : 1)) return;
          a.st = a.st === "search" ? "search" : "sus"; a.goal = { x: n.x, y: n.y }; a.lookT = 0; a.arrived = false;
          if (a.st === "search") a.searchAt = { x: n.x, y: n.y };
          a.heardAt = St.t;
        },
        // 你的腳步聲：一直在走才會有（停下來沒聲音）；小步走＝很小聲
        steps(dt) {
          const moved = dist(me.x, me.y, St.lastX, St.lastY) > 0.6; St.lastX = me.x; St.lastY = me.y;
          if (!moved || St.hidden) { St.stepT = 0; return; }
          if ((St.stepT -= dt) > 0) return;
          St.stepT = N.every ?? 0.45;
          const r = api.shortStep?.() ? N.sneak ?? 60 : N.walk ?? 300;
          if (r > 0) St.noise(me.x, me.y, r, "step");
        },
        // ===== 狀態 =====
        // 每一隻每一格呼叫：回傳 { goal, look }；goal＝要去的地方（null＝照時空自己的巡邏），look＝站在原地東張西望
        //   a 會被寫上：st（idle/sus/chase/search）、last（最後看到你的地方）、aware（0～1，看到你多久）
        think(a, dt, o = {}) {
          a.st = a.st || "idle";
          if (a.drag) {      // 看到你躲進去：直接走過去拖人
            return { goal: a.drag, drag: true };
          }
          const sees = !St.hidden && !!opts.sees?.(a), d = dist(a.x, a.y, me.x, me.y);
          if (o.omni && !St.hidden) { a.st = "chase"; a.last = { x: me.x, y: me.y }; a.lost = 0; a.aware = 1; return { goal: a.last }; }
          if (sees) {
            const k = d < (TH.close ?? 110) ? 99 : 1 / Math.max(0.05, (o.aware ?? TH.aware ?? 0.5) * Math.min(1, d / (o.range || 400) + 0.35));
            a.aware = Math.min(1, (a.aware || 0) + dt * k);
            if (a.aware >= 1 || a.st === "chase" || a.st === "search") { if (a.st !== "chase") a.spotted = St.t; a.st = "chase"; a.last = { x: me.x, y: me.y }; a.lost = 0; return { goal: a.last }; }
          } else a.aware = Math.max(0, (a.aware || 0) - dt * 0.6);
          if (a.st === "chase") {
            a.lost = (a.lost || 0) + dt;
            // 剛跟丟的那一下還記得你往哪跑（memory 秒內照樣跟著真正的位置——不然轉個彎就甩掉了，太容易）
            if (a.lost < (TH.memory ?? 1.2) && !St.hidden) a.last = { x: me.x, y: me.y };
            if (dist(a.x, a.y, a.last.x, a.last.y) < (TH.arrive ?? 50) || a.stuck > 1.5) { a.st = "search"; a.searchT = 0; a.searchAt = { ...a.last }; a.goal = null; a.stuck = 0; a.fromChase = !a.drag; }
            else return { goal: a.last };
          }
          if (a.st === "sus") {
            if (!a.goal) { a.st = "idle"; return { goal: null }; }
            if (a.arrived || dist(a.x, a.y, a.goal.x, a.goal.y) < (TH.arrive ?? 50) || a.stuck > 1.5) { a.arrived = true; a.stuck = 0; a.lookT = (a.lookT || 0) + dt; if (a.lookT > (TH.look ?? 2.6)) { a.st = "idle"; a.goal = null; a.arrived = false; } return { goal: null, look: true }; }
            return { goal: a.goal };
          }
          if (a.st === "search") {
            a.searchT = (a.searchT || 0) + dt;
            if (a.searchT > (o.search ?? TH.search ?? 6)) { a.st = "idle"; a.goal = null; if (a.fromChase) { a.fromChase = false; opts.onShake?.(a); } return { goal: null }; }
            if (!a.goal || dist(a.x, a.y, a.goal.x, a.goal.y) < (TH.arrive ?? 50) || a.stuck > 1.2) {
              a.stuck = 0; a.lookT = (a.lookT || 0) + dt;
              if (a.lookT < 0.8) return { goal: null, look: true };
              a.lookT = 0;
              const c = a.searchAt || a.last || a, rr = TH.searchR ?? 260;
              a.goal = opts.pick?.(c, rr) || { x: c.x + (Math.random() * 2 - 1) * rr, y: c.y + (Math.random() * 2 - 1) * rr };
            }
            return { goal: a.goal };
          }
          return { goal: null };
        },
        // 走不動（被擋住）：時空每一格把「這一格有沒有前進」報上來，卡太久就換下一步
        progress(a, dt, moved) { a.stuck = moved ? 0 : (a.stuck || 0) + dt; },
        // ===== 躲藏 =====
        // 躲進去：那一刻看得到你的（而且在追你的、或已經在起疑的），會記住你躲在哪
        enterHide(spot, list) {
          const seenBy = (list || opts.agents?.() || []).filter((a) => (a.st === "chase" || (a.aware || 0) > 0.4) && opts.sees?.(a));
          St.hidden = spot;
          for (const a of seenBy) { a.drag = { x: spot.x, y: spot.y }; a.st = "chase"; }
          if (seenBy.length) api.toast(TX.seenHide || "");
          return seenBy.length;
        },
        leaveHide() { St.hidden = null; },
        // 被拖出來的那隻走到藏身處了嗎
        dragged(a, r = 70) { return a.drag && St.hidden && dist(a.x, a.y, a.drag.x, a.drag.y) < r; },
        clearDrag(list) { for (const a of list || opts.agents?.() || []) a.drag = null; },
        // 戰鬥回來、或甩開之後：所有的都忘了你
        forget(list) { for (const a of list || opts.agents?.() || []) { a.st = "idle"; a.drag = null; a.aware = 0; a.goal = null; a.last = null; } },
        // ===== 丟東西 =====
        useItem(id, it) {
          if (!it?.use?.throw) return false;
          St.aim = { id, name: it.name, r: it.use.throw };
          api.toast((TX.aim || "").replace("{name}", it.name).replace("{r}", P.throw?.range ?? 480));
          return "close";
        },
        // 時空的 click 最先呼叫：瞄準中就把這一下當成丟的位置
        click(p) {
          if (!St.aim) return false;
          const A = St.aim, rg = P.throw?.range ?? 480, d = dist(me.x, me.y, p.x, p.y);
          let to = { x: p.x, y: p.y };
          if (d > rg) { to = { x: me.x + ((p.x - me.x) / d) * rg, y: me.y + ((p.y - me.y) / d) * rg }; api.toast(TX.aimFar || ""); }
          if (opts.land) to = opts.land(me, to) || to;      // 時空自己決定落點（撞牆會停在牆前面）
          St.aim = null;
          api.BAG.remove(api.run.items, A.id, 1); api.save();
          St.flying.push({ from: { x: me.x, y: me.y }, to, t: 0, dur: P.throw?.fly ?? 0.55, r: A.r, id: A.id });
          api.sfx?.("sounds/slime-move.mp3");
          return true;
        },
        cancelAim() { if (St.aim) { St.aim = null; api.toast(TX.cancel || ""); } },
        // ===== 險境值（使用者 1/1：高風險時空要有高報酬）=====
        //   opts.risk＝{ q（存在哪）, R（加分規則）}；撐得越久、甩開越多、打贏越難的，逃出去拿得越多（死了什麼都沒有）
        addRisk(n, why, quiet) {
          const RQ = opts.risk; if (!RQ || !n) return;
          RQ.q.risk = (RQ.q.risk || 0) + n; api.save();
          if (!quiet) api.toast((TX.risk || "").replace("{n}", n).replace("{why}", why || ""));
        },
        riskTick(dt) {
          const RQ = opts.risk; if (!RQ) return;
          const per = RQ.R?.time ?? 30, cap = RQ.R?.timeCap ?? 20;
          RQ.q.riskT = (RQ.q.riskT || 0) + dt;
          if ((RQ.q.riskTN || 0) < cap && RQ.q.riskT >= per * ((RQ.q.riskTN || 0) + 1)) { RQ.q.riskTN = (RQ.q.riskTN || 0) + 1; St.addRisk(1, "", true); }
        },
        riskHud(E) { const n = opts.risk?.q?.risk || 0; return (TX.riskHud || "").replace("{n}", n).replace("{c}", R.Stalk.payout(E, n).coins); },
        // ===== 每一格 =====
        tick(dt) {
          St.t += dt;
          St.steps(dt);
          for (let i = St.flying.length - 1; i >= 0; i--) {
            const f = St.flying[i]; f.t += dt;
            if (f.t >= f.dur) { St.flying.splice(i, 1); St.noise(f.to.x, f.to.y, f.r, "throw"); api.sfx?.("sounds/slime-slam.mp3"); api.toast(TX.landed || ""); }
          }
          for (let i = St.rings.length - 1; i >= 0; i--) if (St.t - St.rings[i].t0 > St.rings[i].dur) St.rings.splice(i, 1);
        },
        // ===== 畫 =====
        // 聲音的圈（地上）：你的腳步聲淡淡的、丟東西的大圈
        drawUnder(c) {
          for (const g of St.rings) {
            const k = (St.t - g.t0) / g.dur, rr = g.r * (g.step ? 0.4 + 0.6 * k : k);
            c.strokeStyle = g.step ? `rgba(255,255,255,${0.22 * (1 - k)})` : `rgba(255,230,140,${0.7 * (1 - k)})`; c.lineWidth = g.step ? 1.5 : 3;
            c.setLineDash(g.step ? [6, 8] : []); c.beginPath(); c.arc(g.x, g.y, rr, 0, TAU); c.stroke(); c.setLineDash([]);
          }
        },
        // 飛在空中的東西、瞄準線、每一隻頭上的「？」「！」
        drawTop(c, list) {
          for (const f of St.flying) {
            const k = f.t / f.dur, x = f.from.x + (f.to.x - f.from.x) * k, y = f.from.y + (f.to.y - f.from.y) * k - Math.sin(k * Math.PI) * 70;
            c.fillStyle = f.id === "stBottle" ? "#5a8a5a" : "#c8ccd4"; c.save(); c.translate(x, y); c.rotate(k * 9); c.fillRect(-6, -9, 12, 18); c.restore();
          }
          const m = api.mouse?.();
          if (St.aim && m) {
            const rg = P.throw?.range ?? 480, d = dist(me.x, me.y, m.x, m.y), k = Math.min(1, rg / Math.max(1, d)), tx = me.x + (m.x - me.x) * k, ty = me.y + (m.y - me.y) * k;
            c.strokeStyle = "rgba(255,230,140,.8)"; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(me.x, me.y); c.lineTo(tx, ty); c.stroke();
            c.beginPath(); c.arc(tx, ty, 22, 0, TAU); c.stroke(); c.setLineDash([]);
            c.strokeStyle = "rgba(255,230,140,.18)"; c.beginPath(); c.arc(me.x, me.y, rg, 0, TAU); c.stroke();
          }
          for (const a of list || opts.agents?.() || []) St.mark(c, a, a.markY ?? 48);
        },
        mark(c, a, up) {
          let s = null, col = "#ffd24a";
          if (a.drag || a.st === "chase") { s = "！"; col = "#ff4a3a"; }
          else if (a.st === "sus" || (a.aware || 0) > 0.05) s = "？";
          else if (a.st === "search") { s = "…"; col = "#c8d8ff"; }
          if (!s) return;
          if (a.st !== "chase" && !a.drag && (a.aware || 0) > 0.05) {      // 快發現你了：問號底下一條小小的量條
            c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(a.x - 14, a.y - up + 8, 28, 4); c.fillStyle = "#ffd24a"; c.fillRect(a.x - 14, a.y - up + 8, 28 * a.aware, 4);
          }
          api.text(s, a.x, a.y - up, col, 18, 900);
        },
      };
      return St;
    },
    // 逃出獎勵：底 + 險境值 × per（最多算 cap）
    payout(E, n) { E = E || {}; const k = Math.min(n || 0, E.cap ?? 80), P = E.per || {}; return { coins: Math.round((E.coins || 0) + (P.coins || 0) * k), xp: Math.round((E.xp || 0) + (P.xp || 0) * k), license: Math.round((E.license || 0) + (P.license || 0) * k) }; },
    // ===== 流場（給走格子的追逐者用）：goal 不一定是你——搜索、聽到聲音的時候是別的點 =====
    //   flow({ cell, w, h, open(i,j) })：每次門開關要 bump() 讓快取失效
    flow(F) {
      const C = F.cell || 50, W = F.w, H = F.h, cache = new Map();
      let ver = 0;
      const openArr = () => { const a = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) a[j * W + i] = F.open(i, j) ? 1 : 0; return a; };
      let open = openArr();
      function build(gk) {
        const f = new Int32Array(W * H).fill(-1); if (gk < 0 || gk >= f.length) return f;
        const Q = new Int32Array(W * H); let h0 = 0, t0 = 0; Q[t0++] = gk; f[gk] = 0;
        while (h0 < t0) { const k = Q[h0++], x = k % W, y = (k / W) | 0, d = f[k] + 1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (f[n] >= 0 || !open[n]) continue; f[n] = d; Q[t0++] = n; } }
        return f;
      }
      const keyOf = (x, y) => Math.floor(y / C) * W + Math.floor(x / C);
      const api = {
        bump() { ver++; open = openArr(); cache.clear(); },
        field(goal, maxAge = 0.35, now = performance.now() / 1000) {
          const gk = keyOf(goal.x, goal.y);
          let e = cache.get(gk);
          if (!e || now - e.t > maxAge) { e = { f: build(gk), t: now }; cache.set(gk, e); if (cache.size > 24) cache.delete(cache.keys().next().value); }
          return e.f;
        },
        reach(from, goal) { const f = api.field(goal, 1); return f[keyOf(from.x, from.y)]; },
        // 下一步往哪裡走（null＝到不了）
        step(from, goal, close = 90) {
          if (dist(from.x, from.y, goal.x, goal.y) < close) return { x: goal.x, y: goal.y };
          const f = api.field(goal), i = Math.floor(from.x / C), j = Math.floor(from.y / C), k = j * W + i;
          if (f[k] === 0 || f[k] === 1) return { x: goal.x, y: goal.y };
          let best = null, bd = f[k] >= 0 ? f[k] : 1e9;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const nx = i + dx, ny = j + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const n = ny * W + nx, d = f[n]; if (d < 0) continue;
            if (dx && dy && (f[j * W + nx] < 0 || f[ny * W + i] < 0)) continue;      // 不切牆角
            if (d < bd) { bd = d; best = { x: nx * C + C / 2, y: ny * C + C / 2 }; }
          }
          return best;
        },
        isOpen(x, y) { const k = keyOf(x, y); return !!open[k]; },
      };
      return api;
    },
  };
})();
