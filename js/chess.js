/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/chess.js": "20261229035722" });
// #CB00064 黑白迷城（使用者 12/25，B 級）：8×8 棋盤上的戰鬥
//   敵我都只能停在 64 個格子上（玩家照原本的移動距離、停在最近的空格子：battle.js 的 gridSnap／gridFix）
//   棋子照西洋棋的規則移動和攻擊，攻擊都有紅框預告：
//     定點：士兵（斜前方兩格）、騎士（所有「日」字的格子）、國王（身邊一圈）
//     遠距離：城堡（直線）、主教（斜線）、皇后（直線＋斜線）——你站在牠的線上就開砲，砲打到第一個擋住的棋子為止
//     軌跡：城堡、主教、皇后滑行時，經過的格子留下軌跡，下次輪到牠時炸開（別停在上面）
//   士兵走到最下面一列＝升變成皇后；國王每 3 回合叫士兵、殘血時王車易位（和城堡換位置）
//   數值、房間在 js/data/chess.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.AI = R.AI || {};
  const D = R.Data?.get("chess");
  if (!D) return;
  const G = D.board, N = G.n;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const kindOf = (side, type) => `cb${side.toUpperCase()}${cap(type)}`;          // 例如 cbWRook
  const center = (c, r) => ({ x: G.x0 + (c + 0.5) * G.sq, y: G.y0 + (r + 0.5) * G.sq });
  const cellOf = (p) => ({ c: Math.max(0, Math.min(N - 1, Math.floor((p.x - G.x0) / G.sq))), r: Math.max(0, Math.min(N - 1, Math.floor((p.y - G.y0) / G.sq))) });
  const inB = (c, r) => c >= 0 && r >= 0 && c < N && r < N;
  const K = (c, r) => `${c},${r}`;
  const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KING = [...ORTH, ...DIAG];
  const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const LINES = { rook: ORTH, bishop: DIAG, queen: KING };
  R.Chess = { D, kindOf, center, cellOf };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies;
    for (const side of ["w", "b"]) for (const [type, P] of Object.entries(D.pieces)) {
      E[kindOf(side, type)] = {
        name: `${D.colors[side].name}${P.name}`, ai: "chess", piece: type, side, color: side === "w" ? "#b8b4a4" : "#3a3a44",
        hp: P.hp, atk: P.atk, df: P.df, spd: P.spd, ap: P.ap, moveCost: 1, r: P.r, bigBar: type === "queen" || type === "king",
        sounds: { move: "sounds/slime-move.mp3" },
        // 圖鑑用的技能清單（12/26 補）
        bxSkills: [
          ["移動", ({ pawn: "往前一格（照西洋棋）", rook: "直線，不限格數", bishop: "斜線，不限格數", knight: "L 形跳躍（可以越過棋子）", queen: "直線或斜線，不限格數", king: "周圍一格" })[type] + "・停在格子上"],
          [P.attack.name, `行動點 2・傷害 ${P.attack.base}・${P.attack.style === "beam" ? "沿著移動路線的遠距離直線" : type === "pawn" ? "斜前方的格子" : "定點：打它能走到的格子"}・預告 ${P.attack.reaction} 秒`],
          ...(P.trail ? [[P.trail.name, `滑過的格子留下軌跡・傷害 ${P.trail.base}`]] : []),
          ...(P.summon ? [["召喚士兵", `每 ${P.summon.every} 回合・最多 ${P.summon.max} 隻`]] : []),
          ...(P.phase2?.rook ? [["王車易位", "生命剩一半時叫來城堡"]] : []),
        ],
      };
    }
    const variants = {};
    for (const side of ["w", "b"]) for (const [type, rm] of Object.entries(D.rooms)) {
      variants[side + cap(type)] = {
        name: `${D.colors[side].name}${rm.name}`, desc: `黑白迷城：${D.colors[side].name}方的${rm.name}`, xp: rm.xp, gold: rm.gold,
        retreat: rm.boss ? null : { min: 0.15, max: 0.9, near: 120, far: 650 },
        bgm: rm.boss ? "sounds/boss-bgm.mp3" : "sounds/bgm-battle.mp3",
        playerStart: center(4, 7),
        wave: rm.pieces.map(([t, c, r]) => Object.assign({ kind: kindOf(side, t) }, center(c, r))),
      };
    }
    R.CONFIG.rooms.chess = {        // 黑白迷城：也用移動條（使用者 12/27）；格子上的移動照舊吸到格子中心
      name: "黑白迷城的棋盤", desc: "8×8 的棋盤", hidden: true, grid: G,
      walk: { x: G.x0, y: G.y0, w: G.sq * N, h: G.sq * N },
      help: D.help, variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        ctx.fillStyle = "#16161c"; ctx.fillRect(0, 0, A.w, A.h);
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { ctx.fillStyle = (r + c) % 2 ? "#3c3a44" : "#e6e1d2"; ctx.fillRect(G.x0 + c * G.sq, G.y0 + r * G.sq, G.sq, G.sq); }
        ctx.strokeStyle = "#8a8070"; ctx.lineWidth = 4; ctx.strokeRect(G.x0 - 2, G.y0 - 2, G.sq * N + 4, G.sq * N + 4);
        ctx.fillStyle = "#8a8070"; ctx.font = "700 13px 'Noto Sans TC', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        for (let i = 0; i < N; i++) { ctx.fillText("abcdefgh"[i], G.x0 + (i + 0.5) * G.sq, G.y0 + G.sq * N + 14); ctx.fillText(String(N - i), G.x0 - 16, G.y0 + (i + 0.5) * G.sq); }
        // 軌跡：下次輪到那個棋子時炸開
        for (const ch of B.charges) if (ch.kind === "cbTrail") {
          const a = 0.25 + 0.15 * Math.sin(now / 200);
          ctx.fillStyle = `rgba(200,60,50,${a})`; ctx.fillRect(ch.x - G.sq / 2 + 4, ch.y - G.sq / 2 + 4, G.sq - 8, G.sq - 8);
          ctx.strokeStyle = "rgba(200,60,50,.8)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeRect(ch.x - G.sq / 2 + 4, ch.y - G.sq / 2 + 4, G.sq - 8, G.sq - 8); ctx.setLineDash([]);
        }
        // 自己的回合：走得到的格子
        if (B.phase === "player" && B.player.alive && (B.barOn ? B.mvLeft(B.player) >= 6 : B.player.ap >= B.cfg.moveCost)) {
          const R0 = B.moveRadius(B.player) + 1;
          for (const p of B.gridCenters()) if (Math.hypot(p.x - B.player.x, p.y - B.player.y) <= R0 && Math.hypot(p.x - B.player.x, p.y - B.player.y) > 4 && B.gridFree(B.player, p)) {
            ctx.fillStyle = "rgba(60,160,110,.35)"; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
          }
        }
      },
    };
  }

  // ===== 畫棋子：方塊＋棋子的符號（黑／白）=====
  const ART = (R.EnemyArt = R.EnemyArt || {});
  for (const side of ["w", "b"]) for (const [type, P] of Object.entries(D.pieces)) {
    const C = D.colors[side];
    ART[kindOf(side, type)] = function (ctx, u, p, now) {
      const s = u.r, x = p.x, y = p.y;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + s * 0.95, s * 0.95, s * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); const rr = Math.max(6, s * 0.3);
      ctx.moveTo(x - s + rr, y - s); ctx.arcTo(x + s, y - s, x + s, y + s, rr); ctx.arcTo(x + s, y + s, x - s, y + s, rr); ctx.arcTo(x - s, y + s, x - s, y - s, rr); ctx.arcTo(x - s, y - s, x + s, y - s, rr); ctx.closePath();
      ctx.fillStyle = C.fill; ctx.fill(); ctx.strokeStyle = C.edge; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `${Math.round(s * 1.35)}px 'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(P.glyph, x, y + s * 0.06);
    };
    ART[kindOf(side, type)].top = 14;
  }

  // ===== AI =====
  function occMap(b) { const m = new Map(); for (const o of b.units) if (o.alive && !o.part && !o.cage) m.set(K(cellOf(o).c, cellOf(o).r), o); return m; }
  function attackCells(type, c, r, occ) {
    const cells = [], lines = [];
    if (type === "pawn") for (const dc of [-1, 1]) { if (inB(c + dc, r + 1)) cells.push([c + dc, r + 1]); }
    else if (type === "knight") for (const [dc, dr] of KNIGHT) { if (inB(c + dc, r + dr)) cells.push([c + dc, r + dr]); }
    else if (type === "king") for (const [dc, dr] of KING) { if (inB(c + dc, r + dr)) cells.push([c + dc, r + dr]); }
    else for (const [dc, dr] of LINES[type]) {
      const L = [];
      for (let k = 1; inB(c + dc * k, r + dr * k); k++) { L.push([c + dc * k, r + dr * k]); if (occ.has(K(c + dc * k, r + dr * k))) break; }
      if (L.length) { lines.push({ d: [dc, dr], cells: L }); cells.push(...L); }
    }
    return { cells, lines };
  }
  function moveCells(type, c, r, occ) {
    const out = [], free = (x, y) => inB(x, y) && !occ.has(K(x, y));
    if (type === "pawn") { if (free(c, r + 1)) { out.push({ c, r: r + 1, path: [] }); if (r === 1 && free(c, r + 2)) out.push({ c, r: r + 2, path: [[c, r + 1]] }); } }
    else if (type === "knight") { for (const [dc, dr] of KNIGHT) if (free(c + dc, r + dr)) out.push({ c: c + dc, r: r + dr, path: [], jump: true }); }
    else if (type === "king") { for (const [dc, dr] of KING) if (free(c + dc, r + dr)) out.push({ c: c + dc, r: r + dr, path: [] }); }
    else for (const [dc, dr] of LINES[type]) { const path = []; for (let k = 1; free(c + dc * k, r + dr * k); k++) { out.push({ c: c + dc * k, r: r + dr * k, path: path.slice() }); path.push([c + dc * k, r + dr * k]); } }
    return out;
  }
  const has = (cells, c, r) => cells.some(([x, y]) => x === c && y === r);
  const sqShape = (c, r, k = 0.92) => { const p = center(c, r); return { shape: "rect", x: p.x - (G.sq * k) / 2, y: p.y, ang: 0, length: G.sq * k, width: G.sq * k, noCover: true }; };

  async function attack(b, u, type, A, pc) {
    const P = D.pieces[type], M = P.attack;
    b.enemySpend(u, 2);
    const once = { hit: false };
    if (M.style === "beam") {
      const L = A.lines.filter((l) => has(l.cells, pc.c, pc.r));
      b.say(`${u.name} 的${M.name}！`);
      await Promise.all(L.map((l) => {
        const p0 = center(cellOf(u).c, cellOf(u).r), ang = Math.atan2(l.d[1], l.d[0]), step = Math.hypot(l.d[0], l.d[1]) * G.sq;
        return b.telegraph(u, { shape: "rect", x: p0.x, y: p0.y, ang, length: step * (l.cells.length + 0.5), width: G.sq * 0.8, reaction: M.reaction, shot: true, noCover: true, vis: "beam" }, { base: M.base, label: `${u.name} 的${M.name}`, quiet: true, once });
      }));
    } else {
      b.say(`${u.name} 的${M.name}！`);
      await Promise.all(A.cells.map(([c, r]) => b.telegraph(u, Object.assign(sqShape(c, r), { reaction: M.reaction, vis: "quake" }), { base: M.base, label: `${u.name} 的${M.name}`, quiet: true, once })));
    }
  }
  async function moveTo(b, u, mv, type) {
    const from = { x: u.x, y: u.y }, to = center(mv.c, mv.r);
    b.emit({ type: "leap", unit: u, from, to, duration: mv.jump ? 0.35 : 0.22 });
    await b.wait(mv.jump ? 0.36 : 0.23);
    if (!u.alive) return;
    u.x = to.x; u.y = to.y; u.facing = Math.atan2(to.y - from.y, to.x - from.x);
    b.enemySpend(u, 1, from);
    b.emit({ type: "move", unit: u });
    // 軌跡：滑過的格子，下次輪到牠時炸開
    const T = D.pieces[type].trail;
    if (T && mv.path.length) for (const [c, r] of mv.path) { const p = center(c, r); b.charges.push({ kind: "cbTrail", hidden: true, owner: u, x: p.x, y: p.y, c, r, base: T.base, move: T }); }
    // 升變：士兵走到最下面一列
    if (type === "pawn" && mv.r === N - 1) {
      const k = kindOf(u.def.side, "queen");
      b.say(`${u.name} 走到了底線——升變成皇后！`);
      u.alive = false; u.hp = 0; b.emit({ type: "death", unit: u });
      b.summonEnemy(k, to.x, to.y);
    }
  }
  function chooseMove(b, u, type, occ, pc) {
    const me = cellOf(u), L = moveCells(type, me.c, me.r, occ);
    if (!L.length) return null;
    const cheb = (c, r) => Math.max(Math.abs(c - pc.c), Math.abs(r - pc.r));
    let best = null, bs = -Infinity;
    for (const mv of L) {
      occ.delete(K(me.c, me.r));
      const A = attackCells(type, mv.c, mv.r, occ);
      occ.set(K(me.c, me.r), u);
      let s = has(A.cells, pc.c, pc.r) ? 50 : 0;
      s -= cheb(mv.c, mv.r) * (type === "knight" ? 0.5 : 1);
      if (cheb(mv.c, mv.r) <= 1 && type !== "king" && type !== "pawn") s -= 6;          // 遠距離的棋子不想貼著你
      s += Math.random() * 0.8;
      if (s > bs) { bs = s; best = mv; }
    }
    return best;
  }
  R.AI.chess = {
    init(b, u) { u.state.t = 0; },
    async takeTurn(b, u) {
      const type = u.def.piece, P = D.pieces[type];
      u.state.t++;
      // 國王：叫士兵、王車易位
      if (type === "king") {
        const S = P.summon;
        if (S && u.state.t % S.every === 0 && b.mainEnemies().filter((e) => e.def.piece === "pawn").length < S.max) {
          const occ = occMap(b), spots = []; for (let c = 0; c < N; c++) if (!occ.has(K(c, 1))) spots.push(c);
          if (spots.length) { const c = spots[Math.floor(Math.random() * spots.length)], p = center(c, 1); b.say(`${u.name}：「${S.line}」`); b.summonEnemy(kindOf(u.def.side, "pawn"), p.x, p.y); await b.wait(0.4); }
        }
        if (P.phase2 && !u.state.p2 && u.hp <= u.maxHp * 0.5) {
          u.state.p2 = true;
          const rook = b.mainEnemies().find((e) => e.def.piece === "rook" && e.alive);
          if (rook) {
            b.say(`${u.name}：「${P.phase2.line}」`); b.emit({ type: "bossUlt", unit: u, text: "王車易位" });
            const a = { x: u.x, y: u.y }, z = { x: rook.x, y: rook.y };
            b.emit({ type: "leap", unit: u, from: a, to: z, duration: 0.4 }); b.emit({ type: "leap", unit: rook, from: z, to: a, duration: 0.4 });
            await b.wait(0.45); u.x = z.x; u.y = z.y; rook.x = a.x; rook.y = a.y; b.emit({ type: "move", unit: u }); b.emit({ type: "bossUltEnd" });
          }
        }
      }
      let moved = false, attacked = false, guard = 0;
      while (u.ap > 0 && u.alive && !b.dead && b.phase !== "over" && guard++ < 6) {
        const t = b.aggroTarget(u) || b.player, pc = cellOf(t), occ = occMap(b), me = cellOf(u);
        const A = attackCells(type, me.c, me.r, occ);
        if (!attacked && u.ap >= 2 && has(A.cells, pc.c, pc.r)) { await attack(b, u, type, A, pc); attacked = true; b.emit(); if (u.ap > 0) await b.wait(b.cfg.aiDelay); continue; }
        if (!moved && u.ap >= 1) { const mv = chooseMove(b, u, type, occ, pc); moved = true; if (mv) { await moveTo(b, u, mv, type); b.emit(); if (u.ap > 0) await b.wait(b.cfg.aiDelay); continue; } }
        break;
      }
      u.ap = 0;
    },
    // 軌跡在牠的回合開始時炸開
    //   （同一個棋子的軌跡一起炸；battle.js 會一格一格呼叫，已經炸過的就略過）
    async resolveCharge(b, ch) {
      if (!b.charges.includes(ch)) return;
      const u = ch.owner, L = b.charges.filter((x) => x.owner === u && x.kind === "cbTrail");
      b.charges = b.charges.filter((x) => !L.includes(x));
      if (!u.alive || !L.length) return;
      b.say(`${u.name} 留下的${ch.move.name}炸開了！`);
      const once = { hit: false };
      await Promise.all(L.map((x) => b.telegraph(u, Object.assign(sqShape(x.c, x.r), { reaction: x.move.reaction ?? 0.5, vis: "quake" }), { base: x.base, label: `${u.name} 的${x.move.name}`, quiet: true, once })));
    },
  };
})();
