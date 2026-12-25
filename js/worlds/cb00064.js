/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/cb00064.js": "20261226022446" });
// #CB00064 黑白迷城（使用者 12/25，B 級）
//   選邊站：打倒的第一個棋子是哪一色，那一色就是敵人；另一色結盟——盟友的棋子變成 NPC
//   每打倒一種敵方棋子，同一種的盟友棋子就會給獎勵（跟它說話領）
//   正規化（這個時空的出口條件）：士兵（兩組）、城堡、主教、騎士、皇后都打倒 → 王座廳的大門打開 → 打倒敵方國王＝正規化完成，出口才會出現
//   CB00064-01 將死：跟裁判說話 → 打倒敵方國王 → 回報裁判
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.CB00064;
  if (!MAP) return;
  const ORDER = ["pawn", "rook", "bishop", "knight", "queen"];
  const NAME = { pawn: "士兵", rook: "城堡", bishop: "主教", knight: "騎士", queen: "皇后", king: "國王" };
  const GLYPH = { pawn: "♟", rook: "♜", bishop: "♝", knight: "♞", queen: "♛", king: "♚" };
  const COL = { w: { name: "白", fill: "#f4f2ea", edge: "#2a2a2a", ink: "#1a1a1a" }, b: { name: "黑", fill: "#24242a", edge: "#e8e8e8", ink: "#f4f4f4" } };
  // 盟友的獎勵（NPC 的話可以寫）
  const GIFT = {
    pawn: { gold: 40, line: "你打倒了他們的士兵？好樣的。這是我們這排的一點心意。" },
    rook: { item: ["potionHp", 2], line: "城牆後面藏著的藥水，拿去吧。站在直線上的時候，別發呆。" },
    bishop: { item: ["potionMp", 2], line: "願光指引你。順便一提，斜線也是一條路。" },
    knight: { gold: 80, line: "跳得漂亮！騎士之間，看的是誰先落地。" },
    queen: { gold: 120, heal: true, line: "……你打倒了她？那麼，你值得我親自為你療傷。" },
    king: { gold: 200, line: "將死。這盤棋，終於下完了。黑白迷城欠你一份情。" },
  };

  // 這一趟的局面（從打倒的棋子算出來；地圖載入時算一次）
  function state(run) {
    const ids = (run.defeated || []).filter((id) => /^[wb]-/.test(id));
    const foe = ids.length ? ids[0][0] : null, ally = foe ? (foe === "w" ? "b" : "w") : null;
    const done = (type) => !!foe && MAP.pieces.filter((p) => p.side === foe && p.type === type).every((p) => (run.defeated || []).includes(p.id));
    const steps = ORDER.filter(done).length, gateOpen = steps >= ORDER.length, king = done("king");
    return { foe, ally, done, steps, gateOpen, king, prog: steps + (king ? 1 : 0) };
  }
  R.CB00064 = { state, ORDER, NAME };

  MAP.prepare = function (trip, run) {
    const S = state(run);
    MAP.enemies = MAP.pieces.filter((p) => !S.foe || p.side === S.foe);
    MAP.solids = [...MAP.walls, ...MAP.hallWalls, ...(S.gateOpen ? [] : [MAP.gate])];
    // 盟友的棋子：變成 NPC
    MAP.npcs = MAP.npcs.filter((n) => !n.ally);
    if (S.ally) for (const p of MAP.pieces.filter((q) => q.side === S.ally && (q.type !== "pawn" || q.id.endsWith("1")))) {
      MAP.npcs.push({ id: `ally-${p.type}`, ally: true, type: p.type, name: `${COL[S.ally].name}${NAME[p.type]}`, x: p.x, y: p.y + (p.type === "king" ? 60 : 0), color: S.ally === "w" ? "#d8d4c4" : "#3a3a44", face: GLYPH[p.type], lines: [] });
    }
  };
  // 正規化：打倒敵方國王才完成（js/transit.js 會問這裡）
  MAP.normalized = (trip) => state(trip.run || {}).king;
  MAP.normalizeProgress = (trip) => state(trip.run || {}).prog / 6;
  MAP.normalizeText = (trip) => { const S = state(trip.run || {}); return S.foe ? `棋子 ${S.prog} / 6（${[...ORDER, "king"].map((t) => (S.done(t) ? "✓" : "") + NAME[t]).join("、")}）` : "還沒選邊（打倒第一個棋子）"; };

  R.WorldHooks.CB00064 = function (api) {
    const { run, trip, toast, save, dist } = api;
    const K = R.BKit(api), ctx = api.ctx();
    const S = state(run);
    run.cb = run.cb || { gift: {} };
    // 委託：打倒敵方國王
    if (S.king && K.is("CB00064-01", "cbMate")) K.adv("CB00064-01", "「將死」：敵方的國王倒下了");
    if (S.foe && !run.cb.told) { run.cb.told = S.foe; save(); setTimeout(() => toast(`你和${COL[S.ally].name}方結盟了。之後只會遇到${COL[S.foe].name}方的棋子；打倒一種，${COL[S.ally].name}方同一種的棋子會給你獎勵`), 1200); }
    if (S.gateOpen && !run.cb.gate) { run.cb.gate = 1; save(); setTimeout(() => toast("北邊王座廳的大門打開了"), 2200); }

    function piece(x, y, side, type, s = 20, now = 0) {
      const C = COL[side], b = Math.sin(now / 400 + x) * 1.5;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + s, s, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      api.rr(x - s, y - s + b, s * 2, s * 2, 6); ctx.fillStyle = C.fill; ctx.fill(); ctx.strokeStyle = C.edge; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `${Math.round(s * 1.4)}px 'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(GLYPH[type], x, y + b + 1);
    }
    return {
      drawFloor(now, x0, y0) {
        const T = MAP.tile;
        ctx.fillStyle = "#111116"; ctx.fillRect(x0 - 2000, y0 - 2000, 8000, 8000);
        for (let y = 0; y < MAP.h; y += T) for (let x = 0; x < MAP.w; x += T) { ctx.fillStyle = ((x + y) / T) % 2 ? "#3a3842" : "#dcd7c8"; ctx.fillRect(x, y, T, T); }
        // 王座廳的地毯
        const Hh = MAP.hall; ctx.fillStyle = "rgba(120,30,40,.35)"; ctx.fillRect(Hh.x + 360, Hh.y, 240, Hh.h);
        // 牆：灰色的石塊
        for (const r of [...MAP.walls, ...MAP.hallWalls]) { ctx.fillStyle = "#5a5862"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "#2a2830"; ctx.lineWidth = 3; ctx.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(r.x, r.y, r.w, 8); }
        // 大門
        const G = MAP.gate;
        if (!S.gateOpen) { ctx.fillStyle = "#3a2a1a"; ctx.fillRect(G.x, G.y, G.w, G.h); ctx.strokeStyle = "#c8a040"; ctx.lineWidth = 3; ctx.strokeRect(G.x + 2, G.y + 2, G.w - 4, G.h - 4); api.text("王座廳（鎖著）", G.x + G.w / 2, G.y + G.h / 2, "#f0d890", 13, 900); }
        // 兩張王座
        for (const [x, side] of [[MAP.hall.x + 240, "w"], [MAP.hall.x + 720, "b"]]) { ctx.fillStyle = side === "w" ? "#e8e4d8" : "#2a2a30"; ctx.fillRect(x - 40, MAP.hall.y + 60, 80, 90); ctx.strokeStyle = "#c8a040"; ctx.lineWidth = 3; ctx.strokeRect(x - 40, MAP.hall.y + 60, 80, 90); }
      },
      drawEnemy(e, now, red) {
        piece(e.x, e.y, e.side, e.type, e.type === "king" || e.type === "queen" ? 24 : 20, now);
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.strokeRect(e.x - 30, e.y - 30, 60, 60); }
        api.text(`${COL[e.side].name}${NAME[e.type]}`, e.x, e.y - 36, e.side === "w" ? "#f4f2ea" : "#2a2a30", 12, 900);
        return true;
      },
      drawNpc(n, now) {
        if (!n.ally) return false;
        piece(n.x, n.y, S.ally, n.type, 20, now);
        const g = GIFT[n.type];
        if (g && S.done(n.type) && !run.cb.gift[n.type]) api.marker(n.x, n.y - 60, now, "#f2c94c");
        return true;
      },
      talk(n) {
        if (!n.ally) return false;
        const g = GIFT[n.type], who = { name: n.name, color: n.color, face: n.face };
        if (!S.done(n.type)) { api.dlg(n.name, who, n.type === "king" ? "將死對面的國王吧。我會在這裡看著。" : `${COL[S.foe].name}方的${NAME[n.type]}還在。打倒它，我就有東西給你。`); return true; }
        if (run.cb.gift[n.type]) { api.dlg(n.name, who, "這盤棋還沒結束。小心那些斜著走的傢伙。"); return true; }
        run.cb.gift[n.type] = 1;
        const got = [];
        if (g.gold) { run.gold += g.gold; got.push(`${g.gold} 金幣`); }
        if (g.item && R.Bag) { R.Bag.add(run.items, g.item[0], g.item[1]); got.push(`${R.Bag.get(g.item[0]).name} ×${g.item[1]}`); }
        if (g.heal) { api.heal(api.maxHp(), "皇后的療傷"); got.push("生命回滿"); }
        save(); api.renderHud();
        api.dlg(n.name, who, `${api.esc(g.line)}<br><b>得到：${api.esc(got.join("、"))}</b>`, "", "", true);
        return true;
      },
      stageText(id, st) { if (st?.type === "cbMate") return `${st.text}（${MAP.normalizeText(trip)}）`; },
    };
  };
})();
