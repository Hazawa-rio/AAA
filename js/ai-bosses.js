/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/ai-bosses.js": "20261231060948" });
// Boss 的差異化打法（使用者 12/25：遊戲流程裡遇得到、但攻擊模式單一、重複性高的 Boss，改變戰鬥方式，讓 Boss 之間有差異）
//   原本二十幾隻 Boss 共用 R.AI.captain（橫掃＋直線射擊＋叫小弟）。現在每隻 Boss 有自己的一組招式（js/data/boss-kits.js），
//   這裡是共用的招式積木＋出招的 AI（ai: "bossKit"，有招式表的 Boss 會自動換成這個 AI）
//   原則：
//     差異落在「玩家得怎麼應對」：站縫隙、記住上一招、離開蓋章、先打小兵、跟著節奏移動、跨過分界線……
//     傷害一律走 b.telegraph（掩體、召喚物、完美閃避才會生效）；位移走 b.travel／b.knockback
//     一步要逃得掉：圓的半徑 ≤ 110、長方形寬 ≤ 120（玩家一步大約 130～180）
//     一回合最多兩個要閃的大動作（應急移動一次 2 點）
//   招式（M.use）：
//     spin    以自己為中心的圓                    line   朝目標的長方形（dash：打完衝到終點）
//     fan     扇形散開的幾條直線                    rain   一次落下好幾個圓（around 圍著目標／line 從自己排向目標）
//     follow  跟著目標一個接一個落下的圓（節奏；站著不動會連吃好幾下，所以每下比較輕）
//     cross   穿過目標的十字／X 形長條
//   好幾個範圍的招式（一排落點、十字、路線、平行長條、旋轉光束）一招只會打中玩家一次（telegraph 的 once）
//     lanes   橫跨全場的平行長條（站在縫隙）          half   分界線一側全部清掉（跨過分界線）
//     blink   瞬間移動到目標背後＋扇形斬（打中回血）  pull   把目標拉過來，再爆開身邊的圓
//     stamp   蓋章：下次輪到牠時引爆（先離開）        chain  連續好幾次衝撞（每次重新瞄準）
//     route   先報出一條折線路線，再沿著路線衝撞      cloud  留下會慢慢變大的雲（每次輪到牠時炸一次）
//     command 指揮場上的小兵同時衝向目標（沒有小兵就叫）  rotor  旋轉的光束（一段一段掃過去）
//     web     網狀彈幕（ai.js 的 webBurst）           call   叫來小兵
//     stance  架勢：被打到就反擊（等牠的回合過了再打）  invent 每次從清單抽一種招（點子幽靈）
//   特性（kit）：replay＝每回合先把上一回合的攻擊在原地重播一次（悔恨）；phase2＝生命剩一半時換一句台詞、行動點 +1、開放 p2 的招式
(function () {
  const R = (window.RPG = window.RPG || {});
  R.AI = R.AI || {};
  const KITS = () => R.Data?.get("bossKits") || {};
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";
  const clampPt = (b, x, y, m = 40) => { const A = b.cfg.arena; return { x: Math.max(m, Math.min(A.w - m, x)), y: Math.max(m, Math.min(A.h - m, y)) }; };
  const words = (b, u, M) => (M.words?.length ? M.words[Math.floor(Math.random() * M.words.length)] : null);

  // 預告＋結算（記下形狀給「重播」用）
  function tg(b, u, M, shape, extra = {}) {
    const t = Object.assign({ reaction: M.reaction ?? 1.0 }, shape);
    if (u.state.rec) u.state.rec.push(Object.assign({}, t));
    return b.telegraph(u, t, Object.assign({ base: M.base, sound: M.sound, label: `${u.name} 的${M.name || "攻擊"}`, quiet: true }, extra));
  }
  const say = (b, u, M, fallback) => { const w = words(b, u, M); b.say(w ? `${u.name}：「${w}」` : `${u.name}${fallback || `：${M.name}！`}`); return w; };

  const MOVES = {
    async spin(b, u, M) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 準備${M.name}！`);
      return tg(b, u, M, { shape: "circle", x: u.x, y: u.y, radius: M.radius, follow: u, words: words(b, u, M) }, { quiet: false });
    },
    async line(b, u, M, t) {
      if (u.state.rec) { const ang = Math.atan2(t.y - u.y, t.x - u.x); u.state.rec.push({ shape: "rect", x: u.x, y: u.y, ang, length: M.length, width: M.width, reaction: M.reaction ?? 1 }); }
      return b.enemyLunge(u, t, Object.assign({ ranged: !M.dash }, M), M.name, !!M.dash);
    },
    async fan(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 準備${M.name}！`);
      const a0 = Math.atan2(t.y - u.y, t.x - u.x), n = M.n || 3, sp = ((M.spread || 40) * Math.PI) / 180;
      u.facing = a0;
      const off = Math.random() < 0.5 ? 0 : sp / (n - 1 || 1) / 2;        // 有時正中間沒有線（站在原地反而安全）
      await Promise.all(Array.from({ length: n }, (_, i) => { const a = a0 - sp / 2 + (sp * i) / (n - 1 || 1) + off; return tg(b, u, M, { shape: "rect", x: u.x + Math.cos(a) * u.r * 0.6, y: u.y + Math.sin(a) * u.r * 0.6, ang: a, length: M.length, width: M.width, shot: true }, { once }); }));
    },
    async rain(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const n = M.n || 4, r = M.radius || 80, pts = [];
      if (M.pattern === "line") {
        const a = Math.atan2(t.y - u.y, t.x - u.x), d = dist(u.x, u.y, t.x, t.y), step = r * 1.7;
        for (let i = 0; i < n; i++) { const k = d - (n - 2 - i) * step; pts.push(clampPt(b, u.x + Math.cos(a) * k, u.y + Math.sin(a) * k)); }
      } else {
        pts.push({ x: t.x, y: t.y });
        for (let tries = 0; pts.length < n && tries < 80; tries++) { const a = Math.random() * Math.PI * 2, k = rnd(r * 1.4, (M.spread || 260)); const q = clampPt(b, t.x + Math.cos(a) * k, t.y + Math.sin(a) * k); if (pts.every((o) => dist(o.x, o.y, q.x, q.y) > r * 1.7)) pts.push(q); }
      }
      await Promise.all(pts.map((q, i) => b.wait(i * (M.stagger ?? 0.12)).then(() => alive(b, u) && tg(b, u, M, { shape: "circle", x: q.x, y: q.y, radius: r, burst: true }, { once }))));
    },
    async follow(b, u, M, t) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const n = M.n || 4, L = [];
      for (let i = 0; i < n && alive(b, u); i++) {
        L.push(tg(b, u, M, { shape: "circle", x: t.x, y: t.y, radius: M.radius || 80, burst: true }));
        await b.wait(M.gap ?? 0.55);
      }
      await Promise.all(L);
    },
    async cross(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const base = Math.random() < 0.5 ? 0 : Math.PI / 4, A = b.cfg.arena, Lg = Math.hypot(A.w, A.h);
      await Promise.all([0, Math.PI / 2].map((d) => { const a = base + d; return tg(b, u, M, { shape: "rect", x: t.x - Math.cos(a) * Lg / 2, y: t.y - Math.sin(a) * Lg / 2, ang: a, length: Lg, width: M.width || 80, noCover: true }, { once }); }));
    },
    async lanes(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const A = b.cfg.arena, vert = Math.random() < 0.5, w = M.width || 50, gap = M.gap || 110, step = w + gap;
      const span = vert ? A.w : A.h, off = ((vert ? t.x : t.y) + rnd(-step / 2, step / 2)) % step;     // 目標附近一定有一條
      const L = [];
      for (let c = off - step; c < span + step; c += step) {
        if (c < -w || c > span + w) continue;
        L.push(vert ? { shape: "rect", x: c, y: 0, ang: Math.PI / 2, length: A.h, width: w, noCover: true } : { shape: "rect", x: 0, y: c, ang: 0, length: A.w, width: w, noCover: true });
      }
      await Promise.all(L.map((s, i) => b.wait((M.stagger ?? 0.05) * i).then(() => alive(b, u) && tg(b, u, M, s, { once }))));
    },
    async half(b, u, M, t) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const A = b.cfg.arena, vert = Math.random() < 0.5, sgn = Math.random() < 0.5 ? -1 : 1, edge = (vert ? t.x : t.y) + sgn * (M.margin || 90);
      // 目標所在的那一側全部清掉；分界線在目標旁邊 margin 的地方（跨過去就安全）
      let s;
      if (vert) s = sgn > 0 ? { x: 0, y: A.h / 2, ang: 0, length: Math.max(0, edge) } : { x: A.w, y: A.h / 2, ang: Math.PI, length: Math.max(0, A.w - edge) };
      else s = sgn > 0 ? { x: A.w / 2, y: 0, ang: Math.PI / 2, length: Math.max(0, edge) } : { x: A.w / 2, y: A.h, ang: -Math.PI / 2, length: Math.max(0, A.h - edge) };
      return tg(b, u, M, Object.assign({ shape: "rect", width: (vert ? A.h : A.w) * 2, noCover: true }, s), { quiet: false });
    },
    async blink(b, u, M, t) {
      b.enemySpend(u, M.ap);
      const a = Math.atan2(t.y - u.y, t.x - u.x), from = { x: u.x, y: u.y };
      let to = clampPt(b, t.x + Math.cos(a) * (M.behind || 90), t.y + Math.sin(a) * (M.behind || 90), u.r + 10);
      if (b.blocked(u, to.x, to.y)) to = b.landingSpot ? b.landingSpot(u, to.x, to.y, from) : from;
      b.emit({ type: "leap", unit: u, from, to, duration: 0.18 });
      await b.wait(0.2); if (!alive(b, u)) return;
      u.x = to.x; u.y = to.y; b.emit({ type: "move", unit: u });
      say(b, u, M, ` 出現在背後——${M.name}！`);
      const ang = Math.atan2(t.y - u.y, t.x - u.x); u.facing = ang;
      const res = await tg(b, u, M, { shape: "sector", x: u.x, y: u.y, ang, half: ((M.half || 60) * Math.PI) / 180, radius: M.radius || 150 }, { quiet: false });
      if (res === "hit" && M.heal && u.alive) { const n = Math.round(u.maxHp * M.heal); u.hp = Math.min(u.maxHp, u.hp + n); b.say(`${u.name} 吸了血，回復 ${n}`); b.emit({ type: "heal", unit: u, amount: n }); }
      return res;
    },
    async pull(b, u, M, t) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const d = dist(u.x, u.y, t.x, t.y), k = Math.max(0, Math.min(M.dist || 140, d - u.r - (t.r || 24) - 40));
      if (k > 5) { b.knockback(t, t.x + (t.x - u.x), t.y + (t.y - u.y), k); b.emit({ type: "buff", unit: t, text: "被拉過去了", color: "#8a4ad8" }); await b.wait(0.25); }
      if (!alive(b, u)) return;
      return tg(b, u, M, { shape: "circle", x: u.x, y: u.y, radius: M.radius || 170, follow: u }, { quiet: false });
    },
    async stamp(b, u, M, t) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 蓋下了「${M.name}」`);
      const pts = [{ x: t.x, y: t.y }];
      for (let i = 1; i < (M.n || 1); i++) pts.push(clampPt(b, t.x + rnd(-200, 200), t.y + rnd(-160, 160)));
      for (const q of pts) b.charges.push({ kind: "bossStamp", owner: u, x: q.x, y: q.y, radius: M.radius || 100, base: M.base, label: `${M.name}・下次輪到${u.name}時引爆`, move: M });
      b.emit({ type: "charge" }); b.emit({ type: "sfx", sound: M.sound });
      await b.wait(0.5);
    },
    async chain(b, u, M, t) {
      b.enemySpend(u, M.ap);
      const n = M.n || 2;
      for (let i = 0; i < n && alive(b, u); i++) {
        const tt = b.aggroTarget(u) || t;
        await b.enemyLunge(u, tt, Object.assign({}, M, { ap: 0 }), i ? `${M.name}（第 ${i + 1} 次）` : M.name, true);
        if (M.back && alive(b, u)) {        // 打了就跑：衝完往反方向退開
          const a = Math.atan2(u.y - tt.y, u.x - tt.x), to = b.travel(u, u, { x: u.x + Math.cos(a) * M.back, y: u.y + Math.sin(a) * M.back }, "dash");
          b.emit({ type: "leap", unit: u, from: { x: u.x, y: u.y }, to, duration: 0.2 }); await b.wait(0.2); if (u.alive) { u.x = to.x; u.y = to.y; b.emit({ type: "move", unit: u }); }
        }
      }
    },
    async route(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 報出了路線——「${M.name}」`);
      const pts = [{ x: u.x, y: u.y }], A = b.cfg.arena;
      // 三段折線：第一段指向目標附近，之後左右轉彎
      let a = Math.atan2(t.y - u.y, t.x - u.x) + rnd(-0.3, 0.3);
      for (let i = 0; i < (M.n || 3); i++) {
        // 第一個轉角在目標後面 140（站在原地只會被第一段撞到一次）
        const L = i === 0 ? Math.min(dist(u.x, u.y, t.x, t.y) + 140, 600) : rnd(260, 420), p0 = pts[pts.length - 1];
        const q = clampPt(b, p0.x + Math.cos(a) * L, p0.y + Math.sin(a) * L, u.r + 10); pts.push(q);
        a += (Math.random() < 0.5 ? 1 : -1) * rnd(1.2, 1.9);
      }
      const segs = pts.slice(1).map((q, i) => { const p0 = pts[i]; return { shape: "rect", x: p0.x, y: p0.y, ang: Math.atan2(q.y - p0.y, q.x - p0.x), length: dist(p0.x, p0.y, q.x, q.y), width: M.width || 90, lunge: true }; });
      const hits = segs.map((s) => tg(b, u, M, s, { once }));
      await Promise.all(hits);
      // 沿著路線開過去（畫面）
      for (const q of pts.slice(1)) { if (!alive(b, u)) return; const to = b.travel(u, u, q, "dash"); b.emit({ type: "leap", unit: u, from: { x: u.x, y: u.y }, to, duration: 0.16 }); await b.wait(0.16); if (u.alive) { u.x = to.x; u.y = to.y; } }
      b.emit({ type: "move", unit: u });
    },
    async cloud(b, u, M, t) {
      b.enemySpend(u, M.ap); say(b, u, M, ` 噴出了${M.name}`);
      const mine = b.charges.filter((c) => c.owner === u && c.kind === "bossCloud");
      if (mine.length >= (M.max || 3)) { const old = mine[0]; b.charges = b.charges.filter((c) => c !== old); }
      b.charges.push({ kind: "bossCloud", owner: u, x: t.x, y: t.y, radius: M.radius || 70, base: M.base, label: `${M.name}（每次輪到${u.name}時炸一次，會變大）`, move: M });
      b.emit({ type: "charge" }); b.emit({ type: "sfx", sound: M.sound });
      await b.wait(0.4);
    },
    async command(b, u, M, t) {
      const crew = b.mainEnemies().filter((e) => e !== u && e.alive && (!M.kind || e.kind === M.kind));
      if (!crew.length) return MOVES.call(b, u, Object.assign({}, M, { n: 2 }), t);
      b.enemySpend(u, M.ap); say(b, u, M, `：「${M.name}！」`);
      await Promise.all(crew.slice(0, M.max || 4).map((e, i) => b.wait(i * 0.12).then(() => {
        if (!e.alive) return; const a = Math.atan2(t.y - e.y, t.x - e.x); e.facing = a;
        return b.telegraph(e, { shape: "rect", x: e.x, y: e.y, ang: a, length: M.length || 420, width: M.width || 70, reaction: M.reaction ?? 1.1, lunge: true }, { base: M.base, sound: M.sound, label: `${e.name} 的衝鋒`, quiet: true }).then(() => {
          if (!e.alive) return; const to = b.travel(e, e, { x: e.x + Math.cos(a) * (M.length || 420) * 0.8, y: e.y + Math.sin(a) * (M.length || 420) * 0.8 }, "dash"); e.x = to.x; e.y = to.y; b.emit({ type: "move", unit: e });
        });
      })));
    },
    async rotor(b, u, M, t) {
      const once = { hit: false };
      b.enemySpend(u, M.ap); say(b, u, M, ` 的${M.name}！`);
      const n = M.arms || 2, steps = M.steps || 4, half = ((M.half || 14) * Math.PI) / 180, dir = Math.random() < 0.5 ? 1 : -1;
      let a0 = Math.atan2(t.y - u.y, t.x - u.x) - dir * half * 2;
      const L = [];
      for (let s = 0; s < steps && alive(b, u); s++) {
        for (let k = 0; k < n; k++) { const a = a0 + (k * Math.PI * 2) / n; L.push(tg(b, u, M, { shape: "sector", x: u.x, y: u.y, ang: a, half, radius: M.radius || 360 }, { once })); }
        a0 += dir * half * 2;
        await b.wait(M.gap ?? 0.35);
      }
      await Promise.all(L);
    },
    // 架勢：這回合不出手，下次輪到牠之前被打到就立刻反擊（大範圍直線）——等牠的回合過了再打
    async stance(b, u, M) {
      b.enemySpend(u, M.ap);
      u.state.stance = M;
      say(b, u, M, ` 擺出了架勢——「${M.name}」（現在出手，會被反擊！）`);
      b.emit({ type: "buff", unit: u, text: M.name, color: "#c62828" });
      b.emit({ type: "sfx", sound: M.sound });
      u.ap = 0;
    },
    // 發明（點子幽靈）：每次從清單裡抽一種「發明」來用
    async invent(b, u, M, t) {
      const L = M.pool || [], X = L[Math.floor(Math.random() * L.length)];
      if (!X) return;
      b.say(`${u.name} 的靈光一閃——「${X.name}」！`);
      b.emit({ type: "buff", unit: u, text: X.name, color: "#d8a820" });
      return MOVES[X.use](b, u, Object.assign({ ap: M.ap }, X), t);
    },
    async web(b, u, M) { await R.AI._webBurst(b, u, Object.assign({}, u.def.web || {}, { ap: M.ap })); },
    async call(b, u, M) {
      b.enemySpend(u, M.ap);
      b.say(M.line ? `${u.name}：「${M.line}」` : `${u.name} 叫來了幫手`);
      const A = b.cfg.arena, sh = b.room.pirateShip;
      for (let i = 0; i < (M.n || 1); i++) {
        if (b.mainEnemies().filter((e) => e.kind === M.kind).length >= (M.max || 2)) break;
        if (sh) b.summonEnemy(M.kind, sh.x + 40 + Math.random() * 60, sh.y + 40 + Math.random() * (sh.h - 80));
        else b.summonEnemy(M.kind, Math.random() < 0.5 ? 90 : A.w - 90, 120 + Math.random() * (A.h * 0.45));
      }
    },
  };

  // 招式能不能用
  function usable(b, u, M, d) {
    if (u.ap < (M.ap || 0)) return false;
    if (MOVES[M.use]?.usable && !MOVES[M.use].usable(b, u, M, d)) return false;      // 外掛的招式自己判斷能不能用（例如酒吞童子的喝酒）
    if ((u.state.cd?.[M.id] || 0) > 0) return false;
    if (M.p2 && !u.state.p2) return false;
    if (M.p1 && u.state.p2) return false;          // p1：只有第一階段用（例如魔王和燭台融合之後換一套招式）
    if (M.range && d > M.range) return false;
    if (M.min && d < M.min) return false;
    if (M.from && b.round < M.from) return false;
    if (M.use === "call" && b.mainEnemies().filter((e) => e.kind === M.kind).length >= (M.max || 2)) return false;
    if (M.use === "command" && !b.mainEnemies().some((e) => e !== u && e.alive && (!M.kind || e.kind === M.kind)) && !M.kind) return false;
    if (M.use === "web" && (!R.AI._webBurst || !u.def.web)) return false;
    return true;
  }
  const pick = (L) => { const tot = L.reduce((a, m) => a + (m.w ?? 1), 0); let r = Math.random() * tot; for (const m of L) { r -= m.w ?? 1; if (r <= 0) return m; } return L[L.length - 1]; };

  R.AI.bossKit = {
    MOVES,
    kit(u) { return u.def.kit || KITS()[u.kind] || KITS()[u.def.kitOf] || null; },        // def.kit：敵人自己帶的招式表（例如家具城的家具）
    init(b, u) {
      u.state.cd = {};
      const K = this.kit(u); if (!K) return;
      (K.moves || []).forEach((m, i) => { m.id = m.id || `${m.use}${i}`; if (m.first) u.state.cd[m.id] = m.first; });
    },
    async takeTurn(b, u) {
      const K = this.kit(u);
      if (!K) return R.AI.captain.takeTurn(b, u);
      for (const k in u.state.cd) if (u.state.cd[k] > 0) u.state.cd[k]--;
      if (u.state.stance) { u.state.stance = null; b.say(`${u.name} 收起了架勢`); }
      // 第二階段：生命剩一半
      if (K.phase2 && !u.state.p2 && u.hp <= u.maxHp * (K.phase2.at || 0.5)) {
        u.state.p2 = true;
        if (K.phase2.say) b.say(K.phase2.say);                                   // 旁白（例如燭台的火焰飛進魔王的身體）
        b.say(`${u.name}：「${K.phase2.line}」`);
        if (K.phase2.name) u.name = K.phase2.name;                               // 第二階段換名字（例如魔王和燭台融合）
        if (K.phase2.heal) { u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * K.phase2.heal)); b.emit({ type: "heal", unit: u, amount: Math.round(u.maxHp * K.phase2.heal) }); }
        b.emit({ type: "bossUlt", unit: u, text: K.phase2.banner || K.phase2.line });
        await b.wait(1.0); b.emit({ type: "bossUltEnd" });
        if (K.phase2.ap) { u.maxAp = (u.maxAp || u.def.ap) + K.phase2.ap; u.ap += K.phase2.ap; }
      }
      // 重播（悔恨）：先把上一回合的攻擊在原地再放一次
      if (K.replay && u.state.last?.length && alive(b, u)) {
        b.say(`${u.name}：「${K.replay.line || "要是那時候……"}」——上一回合的攻擊又重來了一次`);
        b.emit({ type: "buff", unit: u, text: K.replay.name || "重播", color: "#6a5aa8" });
        await Promise.all(u.state.last.map((s, i) => b.wait(i * 0.05).then(() => alive(b, u) && b.telegraph(u, Object.assign({}, s, { reaction: K.replay.reaction ?? 0.9 }), { base: Math.round((K.replay.base || 10)), label: `${u.name} 的${K.replay.name || "重播"}`, quiet: true }))));
      }
      u.state.rec = K.replay ? [] : null;
      let guard = 0;
      while (u.ap > 0 && alive(b, u) && guard++ < 10) {
        const t = b.aggroTarget(u) || b.player, d = dist(u.x, u.y, t.x, t.y);
        const L = (K.moves || []).filter((m) => usable(b, u, m, d));
        const calls = L.filter((m) => m.use === "call" && b.round >= (m.from || 2));
        const M = calls.length && Math.random() < 0.5 ? calls[0] : L.length ? pick(L.filter((m) => m.use !== "call").length ? L.filter((m) => m.use !== "call") : L) : null;
        if (!M) { if (!b.enemyMoveToward(u, t, K.keep || 140)) break; b.emit(); if (u.ap > 0) await b.wait(b.cfg.aiDelay); continue; }
        u.state.cd[M.id] = (M.cd ?? 1) + 1;
        try { await MOVES[M.use](b, u, M, t); } catch (e) { console.error(e); u.ap = 0; }
        b.emit();
        if (u.ap > 0 && alive(b, u)) await b.wait(b.cfg.aiDelay);
      }
      if (K.replay) u.state.last = (u.state.rec || []).slice(0, 6);
      u.state.rec = null;
      u.ap = 0;
    },
    // 架勢被打到：反擊
    onHurt(b, u) {
      const S = u.state.stance;
      if (!S || u.state.countering || !u.alive) return;
      u.state.stance = null; u.state.countering = true;
      const C = S.counter || {}, t = b.player, ang = Math.atan2(t.y - u.y, t.x - u.x);
      u.facing = ang;
      b.say(`${u.name} 的反擊——「${C.name || "反擊"}」！`);
      b.emit({ type: "bossUlt", unit: u, text: C.name || "反擊" });
      b.telegraph(u, { shape: "rect", x: u.x - Math.cos(ang) * 40, y: u.y - Math.sin(ang) * 40, ang, length: C.length || 700, width: C.width || 200, reaction: C.reaction ?? 0.6, bigSlash: true }, { base: C.base || S.base, sound: C.sound || S.sound, label: `${u.name} 的${C.name || "反擊"}` })
        .finally(() => { u.state.countering = false; b.emit({ type: "bossUltEnd" }); b.emit(); });
    },
    // 蓋章／雲：在牠的回合開始時結算
    async resolveCharge(b, c) {
      const u = c.owner, M = c.move || {};
      if (!u.alive) { b.charges = b.charges.filter((x) => x !== c); return; }
      if (c.kind === "bossStamp") {
        b.charges = b.charges.filter((x) => x !== c);
        b.say(`「${M.name}」引爆了！`);
        await b.telegraph(u, { shape: "circle", x: c.x, y: c.y, radius: c.radius, reaction: 0.45, burst: true }, { base: c.base, sound: M.boomSound || M.sound, label: `${u.name} 的${M.name}`, quiet: true });
        return;
      }
      if (c.kind === "bossCloud") {
        await b.telegraph(u, { shape: "circle", x: c.x, y: c.y, radius: c.radius, reaction: 0.6, burst: true }, { base: c.base, sound: M.sound, label: `${u.name} 的${M.name}`, quiet: true });
        c.radius = Math.min(M.maxRadius || 150, c.radius + (M.grow || 25));
        c.life = (c.life || 0) + 1;
        if (c.life >= (M.life || 4)) b.charges = b.charges.filter((x) => x !== c);
      }
    },
  };

  // 有招式表的 Boss 換成這個 AI（招式表在 js/data/boss-kits.js）
  //   房間的說明（help）也換成新打法的說明
  const E = R.CONFIG?.enemies || {}, ROOMS = R.CONFIG?.rooms || {};
  for (const [k, K] of Object.entries(KITS())) {
    if (k.startsWith("//") || !E[k]) continue;
    E[k].ai = "bossKit";
    if (!K.help) continue;
    const help = `<b>${E[k].name}</b>：${K.help}`;
    for (const r of Object.values(ROOMS)) {
      // 只有這隻 Boss 的房間：整段換掉；還有別的敵人：接在原本的說明後面
      const put = (o) => { if (!(o.wave || []).some((w) => w.kind === k)) return; o.help = o.wave.length === 1 || !o.help ? help : `${o.help}<br>${help}`; };
      put(r);
      for (const v of Object.values(r.variants || {})) put(v);
    }
  }
})();
