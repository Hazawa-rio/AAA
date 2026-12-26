/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/dn10010.js": "20261226212858" });
// #DN10010 無盡的地下城（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   每趟重新產生（seed 存在 trip.qdata.dn）：四層，每層幾個房間＋走廊；第一個房間一定在左邊中間
//   寶箱（有些是寶箱怪）、看不見的陷阱（踩到才現形，扣最大生命的一部分）、骷髏兵／石魔像
//   下樓梯在每層最後一個房間；上樓梯在第一個房間（可以回到上一層）
//   第四層：一間大房間，地下城之主・巫妖。打倒牠＝正規化；房間裡出現「回到地面」的魔法陣（出口在第一層）
//   沒走過的地方是黑的（走過的格子記在存檔）；小地圖只畫現在這一層走過的地方
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};

  R.WorldHooks.DN10010 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, DD = IS.D.dungeon, { T, COLS, ROWS, GAP, floors } = MAP, NF = floors.length;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.dn = trip.qdata.dn || { seed: 1 + Math.floor(Math.random() * 999999), fl: [], seen: [], deepest: 0, boss: false, nid: 1, lastAt: Date.now() });

    // ===== 產生每一層 =====
    const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const L = [];          // { grid, rooms, down, up }
    for (let f = 0; f < NF; f++) {
      const rnd = rng(q.seed + f * 7919), grid = new Uint8Array(COLS * ROWS);
      const rooms = [{ x: 3, y: 8, w: 6, h: 5 }];
      if (f === NF - 1) rooms.push({ x: 15, y: 4, w: 13, h: 12 });
      else {
        const want = DD.rooms[0] + Math.floor(rnd() * (DD.rooms[1] - DD.rooms[0] + 1));
        for (let t = 0; t < 300 && rooms.length < want; t++) {
          const w = 4 + Math.floor(rnd() * 5), h = 4 + Math.floor(rnd() * 3), x = 1 + Math.floor(rnd() * (COLS - w - 2)), y = 1 + Math.floor(rnd() * (ROWS - h - 2));
          if (rooms.some((r) => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
          rooms.push({ x, y, w, h });
        }
      }
      const rest = rooms.slice(1).sort((a, b) => a.x + a.w / 2 - (b.x + b.w / 2)); rooms.splice(1, rooms.length - 1, ...rest);
      const dig = (i, j) => { if (i > 0 && j > 0 && i < COLS - 1 && j < ROWS - 1) grid[j * COLS + i] = 1; };
      for (const r of rooms) for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) dig(i, j);
      const ctr = (r) => [Math.floor(r.x + r.w / 2), Math.floor(r.y + r.h / 2)];
      for (let k = 1; k < rooms.length; k++) {
        const [ax, ay] = ctr(rooms[k - 1]), [bx, by] = ctr(rooms[k]), hFirst = rnd() < 0.5;
        if (hFirst) { for (let i = Math.min(ax, bx); i <= Math.max(ax, bx); i++) dig(i, ay); for (let j = Math.min(ay, by); j <= Math.max(ay, by); j++) dig(bx, j); }
        else { for (let j = Math.min(ay, by); j <= Math.max(ay, by); j++) dig(ax, j); for (let i = Math.min(ax, bx); i <= Math.max(ax, bx); i++) dig(i, by); }
      }
      const first = rooms[0], last = rooms[rooms.length - 1];
      L.push({ grid, rooms, rnd, up: f > 0 ? [first.x + 1, first.y + 1] : null, down: f < NF - 1 ? ctr(last) : null, boss: f === NF - 1 ? ctr(last) : null });
    }
    const wx = (f, i) => floors[f].x + i * T + T / 2, wy = (j) => floors[0].y + j * T + T / 2;
    const floorOf = (x) => Math.max(0, Math.min(NF - 1, Math.floor(x / GAP)));
    const tileOf = (x, y) => { const f = floorOf(x); return [f, Math.floor((x - floors[f].x) / T), Math.floor((y - floors[f].y) / T)]; };
    const open = (f, i, j) => i >= 0 && j >= 0 && i < COLS && j < ROWS && L[f].grid[j * COLS + i] === 1;
    function blocked(x, y, h) {
      for (const [dx, dy] of [[-h, -h], [h, -h], [-h, h], [h, h]]) { const [f, i, j] = tileOf(x + dx, y + dy); if (!open(f, i, j) || floorOf(x + dx) !== floorOf(x)) return true; }
      return false;
    }

    // ===== 每層的東西（第一次來時產生、存起來）=====
    function fill(f) {
      if (q.fl[f]) return q.fl[f];
      const { rooms, rnd } = L[f], inRoom = (r) => [r.x + Math.floor(rnd() * r.w), r.y + Math.floor(rnd() * r.h)];
      const out = { chests: [], traps: [], mons: [] };
      const others = rooms.slice(1);
      if (f < NF - 1) {
        for (let k = 0; k < DD.chests; k++) { const r = others[Math.floor(rnd() * others.length)], [i, j] = inRoom(r); out.chests.push({ i, j, mimic: rnd() < DD.mimic, open: false }); }
        const kinds = [["skeletons"], ["skeletons", "skelMix", "golem"], ["skelMix", "golem", "skeletons"]][Math.min(2, f)];
        const n = DD.enemies[0] + Math.floor(rnd() * (DD.enemies[1] - DD.enemies[0] + 1));
        for (let k = 0; k < n; k++) { const r = others[Math.floor(rnd() * others.length)], [i, j] = [Math.floor(r.x + r.w / 2), Math.floor(r.y + r.h / 2)]; out.mons.push({ id: `dn${f}-${q.nid++}`, kind: kinds[Math.floor(rnd() * kinds.length)], x: wx(f, i) + (k % 2) * 30, y: wy(j) }); }
      }
      const cells = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (L[f].grid[j * COLS + i] && !(i >= rooms[0].x && i < rooms[0].x + rooms[0].w && j >= rooms[0].y && j < rooms[0].y + rooms[0].h)) cells.push([i, j]);
      for (let k = 0; k < DD.traps && cells.length; k++) { const [i, j] = cells.splice(Math.floor(rnd() * cells.length), 1)[0]; if ((L[f].down && i === L[f].down[0] && j === L[f].down[1]) || out.chests.some((c) => c.i === i && c.j === j)) continue; out.traps.push({ i, j, hit: false }); }
      q.fl[f] = out; save(); return out;
    }
    for (let f = 0; f < NF; f++) fill(f);
    const mk = (m) => ({ ...m, hx: m.x, hy: m.y, r: 26, tx: m.x, ty: m.y, wait: 1 + Math.random(), chasing: false, face: 0 });
    for (const F of q.fl) for (const m of F.mons) if (!run.defeated.includes(m.id)) api.enemies.push(mk(m));
    // 第一次進來：站到第一層的第一個房間
    if (!q.placed) { q.placed = true; me.x = wx(0, 5); me.y = wy(10); save(); }

    // 回來時：剛打贏巫妖
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; if (LB.variant === "lich" && LB.result === "win" && !q.boss) { q.boss = true; save(); setTimeout(() => toast("巫妖化成了一陣紫色的灰。房間中央亮起了「回到地面」的魔法陣"), 900); } }

    // ===== 看過的格子 =====
    for (let f = 0; f < NF; f++) if (typeof q.seen[f] !== "string" || q.seen[f].length !== COLS * ROWS) q.seen[f] = "0".repeat(COLS * ROWS);
    const seen = q.seen.map((s) => Uint8Array.from(s, (ch) => (ch === "1" ? 1 : 0)));
    let seenDirty = false;
    function look() {
      const [f, ci, cj] = tileOf(me.x, me.y);
      for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
        if (i < 0 || j < 0 || i >= COLS || j >= ROWS || (i - ci) ** 2 + (j - cj) ** 2 > 18) continue;
        const k = j * COLS + i; if (!seen[f][k]) { seen[f][k] = 1; seenDirty = true; }
      }
      // 進到一個房間：整間都看得到
      for (const r of L[f].rooms) if (ci >= r.x && ci < r.x + r.w && cj >= r.y && cj < r.y + r.h) for (let j = r.y - 1; j <= r.y + r.h; j++) for (let i = r.x - 1; i <= r.x + r.w; i++) { if (i < 0 || j < 0 || i >= COLS || j >= ROWS) continue; const k = j * COLS + i; if (!seen[f][k]) { seen[f][k] = 1; seenDirty = true; } }
    }
    function flushSeen() { if (!seenDirty) return; q.seen = seen.map((a) => Array.from(a).join("")); seenDirty = false; }

    // ===== 移動到別層 =====
    let stairCd = 0;
    function goFloor(f, at) {
      me.x = wx(f, at[0]); me.y = wy(at[1]); me.target = null; api.resetPaths?.();
      q.deepest = Math.max(q.deepest, f); stairCd = 1.2; flushSeen(); save(); api.renderHud();
      toast(f === NF - 1 ? `第 ${f + 1} 層……空氣冷得像冰。最裡面有什麼在等著` : `第 ${f + 1} 層`);
    }

    function update(dt) {
      look();
      stairCd -= dt;
      const [f, i, j] = tileOf(me.x, me.y), F = q.fl[f], Lf = L[f];
      if (stairCd <= 0) {
        if (Lf.down && i === Lf.down[0] && j === Lf.down[1]) return goFloor(f + 1, [L[f + 1].rooms[0].x + 2, L[f + 1].rooms[0].y + 2]);
        if (Lf.up && i === Lf.up[0] && j === Lf.up[1]) { const pv = L[f - 1]; return goFloor(f - 1, [pv.down[0] - 1, pv.down[1]]); }
        if (q.boss && Lf.boss && dist(me.x, me.y, wx(f, Lf.boss[0]), wy(Lf.boss[1])) < 50) { goFloor(0, [5, 10]); toast("魔法陣一亮——你回到了地下城的入口"); return; }
      }
      // 陷阱
      for (const t of F.traps) if (!t.hit && t.i === i && t.j === j && dist(me.x, me.y, wx(f, t.i), wy(t.j)) < 30) {
        t.hit = true; const d = Math.max(1, Math.round(api.maxHp() * DD.trapDmg)); run.hp = Math.max(1, run.hp - d); save(); api.renderHud();
        api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${d}`, color: "#e53935", t: performance.now(), dur: 900 }); api.sfx?.("sounds/slime-slam.mp3"); toast("喀嚓——地上冒出了尖刺！");
      }
      // 寶箱
      for (const c of F.chests) if (!c.open && dist(me.x, me.y, wx(f, c.i), wy(c.j)) < 46) {
        c.open = true; save();
        if (c.mimic) { toast("寶箱的蓋子自己打開了——裡面是牙齒！"); setTimeout(() => api.ambushBattle("mimicA"), 300); return; }
        if (Math.random() < 0.4 && R.Bag?.add(run.items, "potionHp", 1)) toast(`打開寶箱：${R.Bag.get("potionHp").name}`);
        else { const g = Math.round(DD.gold[0] + Math.random() * (DD.gold[1] - DD.gold[0])); run.gold += g; api.renderHud(); toast(`打開寶箱：${g} 金幣`); }
        save();
      }
      // 巫妖
      if (!q.boss && Lf.boss && dist(me.x, me.y, wx(f, Lf.boss[0]), wy(Lf.boss[1])) < 90 && !api.isBusy()) api.ambushBattle("lich");
      if ((saveT += dt) > 3) { saveT = 0; flushSeen(); save(); }
    }
    let saveT = 0;

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0a080c"; ctx.fillRect(x0, y0, 1280, 720);
      const f = floorOf(me.x), Fr = floors[f];
      IS.ground(ctx, "dungeon", Math.max(x0, Fr.x), Math.max(y0, Fr.y), Math.min(x0 + 1280, Fr.x + Fr.w) - Math.max(x0, Fr.x), Math.min(y0 + 720, Fr.y + Fr.h) - Math.max(y0, Fr.y), now);
      const i0 = Math.max(0, Math.floor((x0 - Fr.x) / T) - 1), i1 = Math.min(COLS - 1, Math.ceil((x0 + 1280 - Fr.x) / T)), j0 = Math.max(0, Math.floor((y0 - Fr.y) / T) - 1), j1 = Math.min(ROWS - 1, Math.ceil((y0 + 720 - Fr.y) / T));
      const g = L[f].grid, S = seen[f];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const X = Fr.x + i * T, Y = Fr.y + j * T, k = j * COLS + i;
        if (!S[k]) { ctx.fillStyle = "#0a080c"; ctx.fillRect(X - 1, Y - 1, T + 2, T + 2); continue; }
        if (!g[k]) {
          const edge = open(f, i, j + 1) || open(f, i, j - 1) || open(f, i + 1, j) || open(f, i - 1, j);
          ctx.fillStyle = edge ? "#2a2630" : "#0a080c"; ctx.fillRect(X, Y, T, T);
          if (edge) { ctx.fillStyle = "#3a3542"; ctx.fillRect(X, Y, T, T * 0.7); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.strokeRect(X + 2, Y + 2, T / 2 - 4, T * 0.35 - 4); ctx.strokeRect(X + T / 2 + 2, Y + 2, T / 2 - 4, T * 0.35 - 4); ctx.strokeRect(X + T / 4, Y + T * 0.35, T / 2, T * 0.35 - 2);
            if (open(f, i, j + 1) && (IS.hash(i, j + f) % 9 === 0)) IS.fire(ctx, X + T / 2, Y + T * 0.6, now, 0.45); }
        }
      }
      // 階梯、陷阱、寶箱、魔法陣
      const Lf = L[f], F = q.fl[f];
      const stair = (t, down) => { if (!t || !S[t[1] * COLS + t[0]]) return; const X = Fr.x + t[0] * T, Y = Fr.y + t[1] * T; for (let k = 0; k < 4; k++) { ctx.fillStyle = down ? `rgb(${60 - k * 12},${56 - k * 12},${66 - k * 12})` : `rgb(${110 + k * 15},${106 + k * 15},${116 + k * 15})`; ctx.fillRect(X + 6 + k * 4, Y + 6 + k * 16, T - 12 - k * 8, 16); } text(down ? "往下" : "往上", X + T / 2, Y - 8, "#e8e0f0", 12, 900); };
      stair(Lf.down, true); stair(Lf.up, false);
      for (const t of F.traps) if (t.hit) { const X = Fr.x + t.i * T + T / 2, Y = Fr.y + t.j * T + T / 2; ctx.fillStyle = "#8a8a96"; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * 18 - 5, Y + Math.sin(a) * 14 + 6); ctx.lineTo(X + Math.cos(a) * 18, Y + Math.sin(a) * 14 - 14); ctx.lineTo(X + Math.cos(a) * 18 + 5, Y + Math.sin(a) * 14 + 6); ctx.fill(); } }
      for (const c of F.chests) if (S[c.j * COLS + c.i]) IS.chest(ctx, Fr.x + c.i * T + T / 2, Fr.y + c.j * T + T / 2, c.open, now);
      if (Lf.boss) { const X = wx(f, Lf.boss[0]), Y = wy(Lf.boss[1]); if (q.boss) { IS.circle(ctx, X, Y, 46, "#8ad8ff", now); text("回到地面", X, Y - 60, "#bfe8ff", 13, 900); } }
    }
    function draw(now) {
      const f = floorOf(me.x), Lf = L[f];
      if (Lf.boss && !q.boss && seen[f][Lf.boss[1] * COLS + Lf.boss[0]]) { R.EnemyArt.isLich(ctx, { r: 40, alive: true }, { x: wx(f, Lf.boss[0]), y: wy(Lf.boss[1]) }, now); text("地下城之主・巫妖", wx(f, Lf.boss[0]), wy(Lf.boss[1]) - 110, "#c8a8ff", 14, 900); }
    }
    function drawEnemy(e, now, red) {
      const f = floorOf(e.x), [, i, j] = tileOf(e.x, e.y);
      if (f !== floorOf(me.x) || !seen[f][j * COLS + i]) return true;          // 沒看過的地方：看不到
      const k = e.kind === "golem" ? "isGolem" : e.kind === "skelMix" ? "isSkelArcher" : "isSkeleton";
      R.EnemyArt[k](ctx, { r: k === "isGolem" ? 28 : 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now);
      if (e.kind !== "golem") text(e.kind === "skelMix" ? "×3" : "×2", e.x + 30, e.y - 30, "#e8e0d0", 11, 900);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    const hideOnMini = (e) => { const f = floorOf(e.x), [, i, j] = tileOf(e.x, e.y); return f !== floorOf(me.x) || !seen[f][j * COLS + i]; };
    function miniOverride(c) {
      const w = c.canvas.width, h = c.canvas.height, f = floorOf(me.x), S = seen[f], g = L[f].grid, s = Math.min(w / COLS, h / ROWS), ox = (w - COLS * s) / 2, oy = (h - ROWS * s) / 2;
      c.fillStyle = "#0a080c"; c.fillRect(0, 0, w, h);
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const k = j * COLS + i; if (!S[k]) continue; c.fillStyle = g[k] ? "#6a6474" : "#2a2630"; c.fillRect(ox + i * s, oy + j * s, s + 0.5, s + 0.5); }
      const Lf = L[f];
      if (Lf.down && S[Lf.down[1] * COLS + Lf.down[0]]) { c.fillStyle = "#f2d048"; c.fillRect(ox + Lf.down[0] * s, oy + Lf.down[1] * s, s, s); }
      if (Lf.up && S[Lf.up[1] * COLS + Lf.up[0]]) { c.fillStyle = "#8ad8ff"; c.fillRect(ox + Lf.up[0] * s, oy + Lf.up[1] * s, s, s); }
      for (const e of api.enemies) if (!hideOnMini(e)) { const [, i, j] = tileOf(e.x, e.y); c.fillStyle = "#e53935"; c.beginPath(); c.arc(ox + (i + 0.5) * s, oy + (j + 0.5) * s, 2.5, 0, Math.PI * 2); c.fill(); }
      const [, mi, mj] = tileOf(me.x, me.y); c.fillStyle = "#fff"; c.beginPath(); c.arc(ox + (mi + 0.5) * s, oy + (mj + 0.5) * s, 3.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#e8e0f0"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(`第 ${f + 1} 層 / ${NF}`, 6, 4);
      return true;
    }
    return { update, draw, drawFloor, drawEnemy, blocked, hideOnMini, miniOverride, _api: api, dbg: { q, L, goFloor, wx, wy, floorOf } };
  };
})();
