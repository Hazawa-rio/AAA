/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/isekai-dungeon.js": "20261229220303" });
// 「劍與魔法的異世界」的共用地牢（使用者 12/26）：R.Isekai.Dungeon(api, C)
//   從 #DN10010 無盡的地下城抽出來的，給「地牢模式」的地圖共用（無盡的地下城、不死者宮殿的宮殿內部……）
//   每趟照 seed 產生：每層幾個房間＋走廊（第一個房間一定在左邊中間）、寶箱（有些是寶箱怪）、看不見的陷阱、敵人；
//   古代遺跡的機關（定時尖刺、噴火石像、滾石、崩塌的地板、符文石門）；沒走過的地方是黑的；最後一層是 Boss 的大廳
//   地圖要有：T、COLS、ROWS、GAP、floors（每層一塊，並排放在同一張大地圖上）
//   C（設定）：key（存在 trip.qdata 的名字）、P（房間數、寶箱、陷阱、敵人數、金幣）、kinds（每層的敵人群）、art（敵人群 → [畫法, 半徑, 標籤]）、
//     boss { variant, art, r, name, color, down }、mimic（寶箱怪的戰鬥）、ground／wall／void／torch（外觀）、
//     exitUp（第一層的上樓梯＝出口，回到別的場景）、onCircle（打倒 Boss 之後的魔法陣）、onBossDown、deepMsg、floorName、salt（同一個 seed 產生不同的地牢）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.Isekai = R.Isekai || {};
  R.Isekai.Dungeon = function (api, C) {
    const { MAP, trip, run, me, toast, save, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, DD = C.P, { T, COLS, ROWS, GAP, floors } = MAP, NF = floors.length, VOID = C.void || "#0a080c";
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata[C.key] = trip.qdata[C.key] || { seed: 1 + Math.floor(Math.random() * 999999), fl: [], seen: [], deepest: 0, boss: false, nid: 1, lastAt: Date.now() });

    // ===== 產生每一層 =====
    const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const L = [];          // { grid, rooms, down, up }
    for (let f = 0; f < NF; f++) {
      const rnd = rng(q.seed + f * 7919 + (C.salt || 0)), grid = new Uint8Array(COLS * ROWS);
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
      L.push({ grid, rooms, rnd, up: f > 0 || C.exitUp ? [first.x + 1, first.y + 1] : null, down: f < NF - 1 ? ctr(last) : null, boss: f === NF - 1 ? ctr(last) : null });
    }
    const wx = (f, i) => floors[f].x + i * T + T / 2, wy = (j) => floors[0].y + j * T + T / 2;
    const floorOf = (x) => Math.max(0, Math.min(NF - 1, Math.floor(x / GAP)));
    const tileOf = (x, y) => { const f = floorOf(x); return [f, Math.floor((x - floors[f].x) / T), Math.floor((y - floors[f].y) / T)]; };
    const open = (f, i, j) => i >= 0 && j >= 0 && i < COLS && j < ROWS && L[f].grid[j * COLS + i] === 1;
    function blocked(x, y, h) {
      for (const [dx, dy] of [[-h, -h], [h, -h], [-h, h], [h, h]]) { const [f, i, j] = tileOf(x + dx, y + dy); if (!open(f, i, j) || floorOf(x + dx) !== floorOf(x) || M[f]?.door?.set.has(j * COLS + i) && !q.runes[f]) return true; }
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
        const kinds = C.kinds[Math.min(C.kinds.length - 1, f)];
        const n = DD.enemies[0] + Math.floor(rnd() * (DD.enemies[1] - DD.enemies[0] + 1));
        for (let k = 0; k < n; k++) { const r = others[Math.floor(rnd() * others.length)], [i, j] = [Math.floor(r.x + r.w / 2), Math.floor(r.y + r.h / 2)]; out.mons.push({ id: `${C.key}${f}-${q.nid++}`, kind: kinds[Math.floor(rnd() * kinds.length)], x: wx(f, i) + (k % 2) * 30, y: wy(j) }); }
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
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; if ((LB.variant === C.boss.variant || C.boss.alt?.includes(LB.variant)) && LB.result === "win" && !q.boss) { q.boss = true; save(); setTimeout(() => toast(C.boss.downOf?.(LB.variant) || C.boss.down), 900); C.onBossDown?.(LB.variant); } }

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

    // ===== 古代遺跡的機關（使用者 12/26：機關不夠豐富，可以像古代遺跡一樣設計）=====
    //   定時尖刺地板（走廊）、噴火的石像（房間的上牆，往下噴一整條）、滾石（長走廊：踩到機關，石頭從背後滾過來）、
    //   崩塌的地板（踩上去一下就塌，掉到下一層＝捷徑但會受傷；塌掉的洞之後還能再跳）、符文石門（擋住通往樓梯的房間：牆上的壁畫寫著順序，照順序點亮其他房間的符文石柱）
    //   機關的位置照存檔的 seed 每次一樣地產生（不用存）；只存「石門解開了沒」「哪裡塌了」
    const MC = IS.D.mech;
    q.runes = q.runes || []; q.holes = q.holes || [];
    const roomAt = (f, i, j) => L[f].rooms.find((r) => i >= r.x && i < r.x + r.w && j >= r.y && j < r.y + r.h);
    const isCorr = (f, i, j) => open(f, i, j) && !roomAt(f, i, j);
    const M = [];
    for (let f = 0; f < NF; f++) {
      const rnd = rng(q.seed + f * 104729 + 17), Lf = L[f], rooms = Lf.rooms, m = { spikes: [], statues: [], boulder: null, door: null, cracks: [] };
      M.push(m);
      if (f === NF - 1) continue;
      const busy = new Set([Lf.down, Lf.up].filter(Boolean).map(([i, j]) => j * COLS + i));
      for (const c of q.fl[f].chests) busy.add(c.j * COLS + c.i);
      const corr = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (isCorr(f, i, j) && !busy.has(j * COLS + i)) corr.push([i, j]);
      // 定時尖刺
      for (let k = 0; k < MC.spikes && corr.length; k++) { const [i, j] = corr.splice(Math.floor(rnd() * corr.length), 1)[0]; m.spikes.push({ i, j, ph: rnd() }); busy.add(j * COLS + i); }
      // 噴火的石像（第二層起）
      if (f >= 1) for (const r of rooms.slice(1, -1)) if (rnd() < 0.7 && r.h >= 4) { const i = r.x + Math.floor(r.w / 2); if (!open(f, i, r.y - 1)) m.statues.push({ i, j0: r.y, len: r.h, ph: rnd() }); }
      // 滾石（第二層起；最長的一段橫向走廊）
      if (f >= 1) {
        let best = null;
        for (let j = 1; j < ROWS - 1; j++) { let run = []; for (let i = 0; i <= COLS; i++) { if (i < COLS && isCorr(f, i, j) && !open(f, i, j - 1) && !open(f, i, j + 1)) run.push(i); else { if (run.length >= 5 && (!best || run.length > best.i1 - best.i0)) best = { j, i0: run[0], i1: run[run.length - 1] }; run = []; } } }
        if (best) m.boulder = { ...best, trig: best.i0 + 2, on: false, x: 0, cd: 0, hit: false };
      }
      // 符文石門：擋住樓梯那間房的入口
      const last = rooms[rooms.length - 1], ring = [];
      for (let j = last.y - 1; j <= last.y + last.h; j++) for (let i = last.x - 1; i <= last.x + last.w; i++) { if (roomAt(f, i, j) === last) continue; if (open(f, i, j)) ring.push([i, j]); }
      const set = new Set(ring.map(([i, j]) => j * COLS + i)), seen0 = new Uint8Array(COLS * ROWS), qq = [[rooms[0].x + 1, rooms[0].y + 1]]; seen0[qq[0][1] * COLS + qq[0][0]] = 1;
      while (qq.length) { const [i, j] = qq.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + di, y = j + dj, k = y * COLS + x; if (!open(f, x, y) || seen0[k] || set.has(k)) continue; seen0[k] = 1; qq.push([x, y]); } }
      const reach = rooms.slice(0, -1).filter((r) => seen0[(r.y + 1) * COLS + r.x + 1]);
      if (ring.length && reach.length >= 2) {
        const pick = reach.slice(1).concat(reach.slice(0, 1)).slice(0, 3), syms = MC.symbols.slice().sort(() => rnd() - 0.5).slice(0, pick.length);
        const pillars = pick.map((r, k) => { let i = r.x + r.w - 2, j = r.y + 1; if (busy.has(j * COLS + i)) i = r.x + 1; busy.add(j * COLS + i); return { i, j, sym: syms[k] }; });
        m.door = { tiles: ring, set, pillars, order: syms.slice().sort(() => rnd() - 0.5), seq: [] };
      }
      // 崩塌的地板（第一、二層；掉到下一層）
      if (f < NF - 2) { const cand = []; for (const r of rooms.slice(1, -1)) for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) if (!busy.has(j * COLS + i)) cand.push([i, j]); for (let k = 0; k < MC.cracks && cand.length; k++) { const [i, j] = cand.splice(Math.floor(rnd() * cand.length), 1)[0]; m.cracks.push({ i, j, t: 0 }); } }
    }
    const holeSet = (f) => new Set(q.holes[f] || []);
    function hurt(frac, msg) {
      const d = Math.max(1, Math.round(api.maxHp() * frac)); run.hp = Math.max(1, run.hp - d); save(); api.renderHud();
      api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${d}`, color: "#e53935", t: performance.now(), dur: 900 }); if (msg) toast(msg);
    }
    function fall(f) {
      const rs = L[f + 1].rooms.slice(1, -1), r = rs.length ? rs[Math.floor(Math.random() * rs.length)] : L[f + 1].rooms[0];
      goFloor(f + 1, [r.x + Math.floor(r.w / 2), r.y + Math.floor(r.h / 2)]); hurt(MC.fallDmg, `地板塌了——你掉到了第 ${f + 2} 層！`); api.sfx?.("sounds/slime-slam.mp3");
    }
    function pressPillar(f, k) {
      const D0 = M[f].door; if (!D0 || q.runes[f]) return;
      const P = D0.pillars[k]; if (D0.seq.includes(k)) return;
      if (P.sym === D0.order[D0.seq.length]) {
        D0.seq.push(k); api.sfx?.("sounds/cangyou-bubbles.mp3");
        if (D0.seq.length === D0.order.length) { q.runes[f] = true; save(); api.resetPaths?.(); toast("轟隆隆——遠處的石門緩緩升了起來"); api.sfx?.("sounds/slime-slam.mp3"); }
        else toast(`石柱上的「${P.sym}」亮了起來（${D0.seq.length} / ${D0.order.length}）`);
      } else { D0.seq = []; hurt(MC.runeDmg, `「${P.sym}」不對——石柱噴出一陣刺鼻的灰，亮著的符文全熄了`); }
    }

    // 給設定用的工具（C.update／drawFloor／drawTop／click／bossTouch／drawBoss 的最後一個參數）
    const H = { q, L, M, wx, wy, floorOf, tileOf, open, seen: () => seen, hurt, T, COLS, ROWS, floors, ctx, roomAt };

    // ===== 移動到別層 =====
    let stairCd = 0;
    function goFloor(f, at) {
      me.x = wx(f, at[0]); me.y = wy(at[1]); me.target = null; api.resetPaths?.();
      q.deepest = Math.max(q.deepest, f); stairCd = 1.2; flushSeen(); save(); api.renderHud();
      toast(f === NF - 1 ? (C.deepMsg || `第 ${f + 1} 層……空氣冷得像冰。最裡面有什麼在等著`) : `${C.floorName || "第 {n} 層"}`.replace("{n}", f + 1));
    }

    function update(dt) {
      look();
      stairCd -= dt;
      const [f, i, j] = tileOf(me.x, me.y), F = q.fl[f], Lf = L[f];
      if (stairCd <= 0) {
        if (Lf.down && i === Lf.down[0] && j === Lf.down[1]) return goFloor(f + 1, [L[f + 1].rooms[0].x + 2, L[f + 1].rooms[0].y + 2]);
        if (Lf.up && i === Lf.up[0] && j === Lf.up[1]) { if (f === 0) { stairCd = 3; return C.exitUp?.(); } const pv = L[f - 1]; return goFloor(f - 1, [pv.down[0] - 1, pv.down[1]]); }
        if (q.boss && Lf.boss && dist(me.x, me.y, wx(f, Lf.boss[0]), wy(Lf.boss[1])) < 50) { if (C.onCircle) { stairCd = 3; return C.onCircle(); } goFloor(0, [5, 10]); toast("魔法陣一亮——你回到了地下城的入口"); return; }
      }
      // 陷阱
      for (const t of F.traps) if (!t.hit && t.i === i && t.j === j && dist(me.x, me.y, wx(f, t.i), wy(t.j)) < 30) {
        t.hit = true; const d = Math.max(1, Math.round(api.maxHp() * DD.trapDmg)); run.hp = Math.max(1, run.hp - d); save(); api.renderHud();
        api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `-${d}`, color: "#e53935", t: performance.now(), dur: 900 }); api.sfx?.("sounds/slime-slam.mp3"); toast("喀嚓——地上冒出了尖刺！");
      }
      // 古代遺跡的機關
      const m = M[f], tn = performance.now() / 1000, on = (a, b) => a === i && b === j;
      for (const s of m.spikes) { const up = ((tn / MC.spikeCycle + s.ph) % 1) < MC.spikeUp / MC.spikeCycle; if (up && on(s.i, s.j) && !s.hit) { s.hit = true; hurt(MC.spikeDmg, "尖刺從地板竄了上來！"); api.sfx?.("sounds/robot-move.mp3"); } if (!up) s.hit = false; }
      for (const st of m.statues) { const t = ((tn / MC.fireCycle + st.ph) % 1) * MC.fireCycle, fire = t > MC.fireCycle - MC.fireDur; if (fire && i === st.i && j >= st.j0 && j < st.j0 + st.len && !st.hit) { st.hit = true; hurt(MC.fireDmg, "石像的嘴噴出了火！"); } if (!fire) st.hit = false; }
      const Bd = m.boulder;
      if (Bd) {
        Bd.cd -= dt;
        if (!Bd.on && Bd.cd <= 0 && on(Bd.trig, Bd.j)) { Bd.on = true; Bd.x = wx(f, Bd.i0) - T; Bd.hit = false; toast("喀嚓——腳下的石板陷了下去。背後傳來轟隆隆的聲音……快跑！"); api.sfx?.("sounds/rex-roar.mp3"); }
        if (Bd.on) { Bd.x += MC.boulderSpeed * dt; if (!Bd.hit && Math.abs(Bd.x - me.x) < 50 && Math.abs(wy(Bd.j) - me.y) < 46) { Bd.hit = true; hurt(MC.boulderDmg, "被滾石輾過去了！"); } if (Bd.x > wx(f, Bd.i1) + T) { Bd.on = false; Bd.cd = 6; api.sfx?.("sounds/slime-slam.mp3"); } }
      }
      const H0 = holeSet(f);
      if (H0.has(j * COLS + i) && stairCd <= 0) return fall(f);
      for (const c of m.cracks) {
        if (H0.has(c.j * COLS + c.i)) continue;
        if (!c.t && on(c.i, c.j)) { c.t = tn; toast("腳下的地板發出喀啦喀啦的聲音……"); }
        if (c.t && tn - c.t > MC.crackTime) { q.holes[f] = [...H0, c.j * COLS + c.i]; save(); c.t = 0; if (on(c.i, c.j)) return fall(f); }
      }
      // 寶箱
      for (const c of F.chests) if (!c.open && dist(me.x, me.y, wx(f, c.i), wy(c.j)) < 46) {
        c.open = true; save();
        if (c.mimic) { toast("寶箱的蓋子自己打開了——裡面是牙齒！"); setTimeout(() => api.ambushBattle(C.mimic || "mimicA"), 300); return; }
        if (Math.random() < 0.4 && R.Bag?.add(run.items, "potionHp", 1)) toast(`打開寶箱：${R.Bag.get("potionHp").name}`);
        else { const g = Math.round(DD.gold[0] + Math.random() * (DD.gold[1] - DD.gold[0])); run.gold += g; api.renderHud(); toast(`打開寶箱：${g} 金幣`); }
        save();
      }
      // 巫妖
      if (!q.boss && Lf.boss && dist(me.x, me.y, wx(f, Lf.boss[0]), wy(Lf.boss[1])) < 90 && !api.isBusy()) { if (C.bossTouch) C.bossTouch(H); else api.ambushBattle(C.boss.variant); }
      C.update?.(dt, f, i, j, H);
      if ((saveT += dt) > 3) { saveT = 0; flushSeen(); save(); }
    }
    let saveT = 0;
    function click(p) {
      if (C.click?.(p, floorOf(me.x), H)) return true;
      const f = floorOf(me.x), D0 = M[f].door; if (!D0 || q.runes[f]) return false;
      const k = D0.pillars.findIndex((P) => dist(wx(f, P.i), wy(P.j), p.x, p.y) < 40);
      if (k >= 0) { const P = D0.pillars[k]; if (dist(me.x, me.y, wx(f, P.i), wy(P.j)) < 90) pressPillar(f, k); else api.goTo({ x: wx(f, P.i), y: wy(P.j) + 50 }, { type: "hook", reach: 60, fn: () => pressPillar(f, k) }); return true; }
      if (D0.tiles.some(([i, j]) => dist(wx(f, i), wy(j), p.x, p.y) < 50)) { api.dlg("符文石門", { name: "石門", face: "門", color: "#8a7a5a" }, `一扇刻滿符文的石門。門上的壁畫畫著一個拿火把的人，依序指著：<br><b style="font-size:24px;letter-spacing:8px">${D0.order.join("　")}</b><br>這一層的其他房間裡，立著刻有符號的石柱。`, "", "", true); return true; }
      return false;
    }

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = VOID; ctx.fillRect(x0, y0, 1280, 720);
      const f = floorOf(me.x), Fr = floors[f];
      IS.ground(ctx, C.ground || "dungeon", Math.max(x0, Fr.x), Math.max(y0, Fr.y), Math.min(x0 + 1280, Fr.x + Fr.w) - Math.max(x0, Fr.x), Math.min(y0 + 720, Fr.y + Fr.h) - Math.max(y0, Fr.y), now);
      if (C.tint) { ctx.fillStyle = C.tint; ctx.fillRect(Math.max(x0, Fr.x), Math.max(y0, Fr.y), Math.min(x0 + 1280, Fr.x + Fr.w) - Math.max(x0, Fr.x), Math.min(y0 + 720, Fr.y + Fr.h) - Math.max(y0, Fr.y)); }
      const i0 = Math.max(0, Math.floor((x0 - Fr.x) / T) - 1), i1 = Math.min(COLS - 1, Math.ceil((x0 + 1280 - Fr.x) / T)), j0 = Math.max(0, Math.floor((y0 - Fr.y) / T) - 1), j1 = Math.min(ROWS - 1, Math.ceil((y0 + 720 - Fr.y) / T));
      const g = L[f].grid, S = seen[f];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const X = Fr.x + i * T, Y = Fr.y + j * T, k = j * COLS + i;
        if (!S[k]) { ctx.fillStyle = VOID; ctx.fillRect(X - 1, Y - 1, T + 2, T + 2); continue; }
        if (!g[k]) {
          const edge = open(f, i, j + 1) || open(f, i, j - 1) || open(f, i + 1, j) || open(f, i - 1, j);
          ctx.fillStyle = edge ? (C.wall?.[0] || "#2a2630") : VOID; ctx.fillRect(X, Y, T, T);
          if (edge) { ctx.fillStyle = C.wall?.[1] || "#3a3542"; ctx.fillRect(X, Y, T, T * 0.7); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.strokeRect(X + 2, Y + 2, T / 2 - 4, T * 0.35 - 4); ctx.strokeRect(X + T / 2 + 2, Y + 2, T / 2 - 4, T * 0.35 - 4); ctx.strokeRect(X + T / 4, Y + T * 0.35, T / 2, T * 0.35 - 2);
            if (open(f, i, j + 1) && (IS.hash(i, j + f) % 9 === 0)) (C.torch || IS.fire)(ctx, X + T / 2, Y + T * 0.6, now, 0.45); }
        }
      }
      // 階梯、陷阱、寶箱、魔法陣
      const Lf = L[f], F = q.fl[f];
      const stair = (t, down) => { if (!t || !S[t[1] * COLS + t[0]]) return; const X = Fr.x + t[0] * T, Y = Fr.y + t[1] * T; for (let k = 0; k < 4; k++) { ctx.fillStyle = down ? `rgb(${60 - k * 12},${56 - k * 12},${66 - k * 12})` : `rgb(${110 + k * 15},${106 + k * 15},${116 + k * 15})`; ctx.fillRect(X + 6 + k * 4, Y + 6 + k * 16, T - 12 - k * 8, 16); } text(down ? "往下" : f === 0 && C.exitUp ? (C.exitLabel || "出口") : "往上", X + T / 2, Y - 8, "#e8e0f0", 12, 900); };
      stair(Lf.down, true); stair(Lf.up, false);
      // 機關
      const m = M[f], tn = now / 1000, vis = (i, j) => S[j * COLS + i];
      for (const s of m.spikes) { if (!vis(s.i, s.j)) continue; const X = Fr.x + s.i * T, Y = Fr.y + s.j * T, ph = (tn / MC.spikeCycle + s.ph) % 1, up = ph < MC.spikeUp / MC.spikeCycle, warn = ph > 1 - 0.4 / MC.spikeCycle;
        ctx.fillStyle = "#3a3640"; ctx.fillRect(X + 6, Y + 6, T - 12, T - 12); ctx.fillStyle = "#1a1820"; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { ctx.beginPath(); ctx.arc(X + 20 + a * 20, Y + 20 + b * 20, 4, 0, Math.PI * 2); ctx.fill(); }
        if (up || warn) { ctx.fillStyle = up ? "#b8b8c4" : "#6a6a74"; const hgt = up ? 22 : 6; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const cx = X + 20 + a * 20, cy = Y + 24 + b * 20; ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx, cy - hgt); ctx.lineTo(cx + 5, cy); ctx.fill(); } } }
      for (const st of m.statues) { const X = Fr.x + st.i * T, Y = Fr.y + (st.j0 - 1) * T; if (!vis(st.i, st.j0)) continue; const t = ((tn / MC.fireCycle + st.ph) % 1) * MC.fireCycle, fire = t > MC.fireCycle - MC.fireDur, warn = !fire && t > MC.fireCycle - MC.fireDur - MC.fireWarn;
        ctx.fillStyle = "#8a7a5a"; ctx.fillRect(X + 12, Y + 10, T - 24, T - 14); ctx.fillStyle = "#6a5a3a"; ctx.fillRect(X + 18, Y + T - 26, T - 36, 14);
        ctx.fillStyle = warn || fire ? "#ff4a2a" : "#2a1a10"; ctx.fillRect(X + 24, Y + 26, 10, 8); ctx.fillRect(X + T - 34, Y + 26, 10, 8);
        if (warn) { ctx.fillStyle = `rgba(229,57,53,${0.12 + 0.1 * Math.sin(now / 50)})`; ctx.fillRect(X + 8, Fr.y + st.j0 * T, T - 16, st.len * T); }
        if (fire) { const g = ctx.createLinearGradient(0, Fr.y + st.j0 * T, 0, Fr.y + (st.j0 + st.len) * T); g.addColorStop(0, "rgba(255,240,140,.95)"); g.addColorStop(0.5, "rgba(255,120,30,.85)"); g.addColorStop(1, "rgba(200,40,20,.2)"); ctx.fillStyle = g; ctx.fillRect(X + 14 + Math.sin(now / 40) * 3, Fr.y + st.j0 * T, T - 28, st.len * T); } }
      if (m.boulder && vis(m.boulder.trig, m.boulder.j)) { const B0 = m.boulder, X = Fr.x + B0.trig * T, Y = Fr.y + B0.j * T; ctx.fillStyle = "#4e4a56"; ctx.fillRect(X + 14, Y + 14, T - 28, T - 28); ctx.strokeStyle = "#2a2630"; ctx.lineWidth = 2; ctx.strokeRect(X + 14, Y + 14, T - 28, T - 28);
        if (B0.on) { const bx = B0.x, by = wy(B0.j), r = 36; ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(bx, by + 30, r, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#7a6a52"; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a3e2e"; ctx.lineWidth = 3; ctx.stroke(); const a = bx / r; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); ctx.lineTo(bx - Math.cos(a) * r, by - Math.sin(a) * r); ctx.moveTo(bx + Math.cos(a + 1.6) * r * 0.8, by + Math.sin(a + 1.6) * r * 0.8); ctx.lineTo(bx - Math.cos(a + 1.6) * r * 0.5, by - Math.sin(a + 1.6) * r * 0.5); ctx.stroke(); } }
      const H0 = holeSet(f);
      for (const c of m.cracks) { if (!vis(c.i, c.j)) continue; const X = Fr.x + c.i * T, Y = Fr.y + c.j * T;
        if (H0.has(c.j * COLS + c.i)) { ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(X + T / 2, Y + T / 2, T * 0.42, T * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#2a2630"; ctx.lineWidth = 3; ctx.stroke(); continue; }
        const sh = c.t ? Math.sin(now / 25) * 2 : 0; ctx.strokeStyle = c.t ? "#e8c070" : "rgba(20,16,24,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + 14 + sh, Y + 20); ctx.lineTo(X + 34, Y + 38); ctx.lineTo(X + 30, Y + 60); ctx.moveTo(X + 34, Y + 38); ctx.lineTo(X + 60 + sh, Y + 30); ctx.moveTo(X + 34, Y + 38); ctx.lineTo(X + 56, Y + 62); ctx.stroke(); }
      if (m.door) { const D0 = m.door;
        for (const P of D0.pillars) { if (!vis(P.i, P.j)) continue; const X = wx(f, P.i), Y = wy(P.j), lit = q.runes[f] || D0.seq.some((k) => D0.pillars[k] === P);
          ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(X, Y + 26, 24, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#9a8a6a"; ctx.fillRect(X - 18, Y - 40, 36, 66); ctx.fillStyle = "#b8a882"; ctx.fillRect(X - 22, Y - 46, 44, 10);
          if (lit) { ctx.fillStyle = "rgba(120,220,255,.25)"; ctx.beginPath(); ctx.arc(X, Y - 10, 34, 0, Math.PI * 2); ctx.fill(); } text(P.sym, X, Y - 8, lit ? "#7ae8ff" : "#4a3e2e", 22, 900); }
        if (!q.runes[f]) for (const [i, j] of D0.tiles) { if (!vis(i, j)) continue; const X = Fr.x + i * T, Y = Fr.y + j * T; ctx.fillStyle = "#7a6a4a"; ctx.fillRect(X + 2, Y + 2, T - 4, T - 4); ctx.strokeStyle = "#4a3e2e"; ctx.lineWidth = 3; ctx.strokeRect(X + 6, Y + 6, T - 12, T - 12); text(D0.order.join(""), X + T / 2, Y + T / 2, "#e8d8a8", 14, 900); } }
      for (const t of F.traps) if (t.hit) { const X = Fr.x + t.i * T + T / 2, Y = Fr.y + t.j * T + T / 2; ctx.fillStyle = "#8a8a96"; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * 18 - 5, Y + Math.sin(a) * 14 + 6); ctx.lineTo(X + Math.cos(a) * 18, Y + Math.sin(a) * 14 - 14); ctx.lineTo(X + Math.cos(a) * 18 + 5, Y + Math.sin(a) * 14 + 6); ctx.fill(); } }
      for (const c of F.chests) if (S[c.j * COLS + c.i]) IS.chest(ctx, Fr.x + c.i * T + T / 2, Fr.y + c.j * T + T / 2, c.open, now);
      if (Lf.boss) { const X = wx(f, Lf.boss[0]), Y = wy(Lf.boss[1]); if (q.boss) { IS.circle(ctx, X, Y, 46, "#8ad8ff", now); text(C.circleLabel || "回到地面", X, Y - 60, "#bfe8ff", 13, 900); } }
      C.drawFloor?.(now, f, H);
    }
    function draw(now) {
      const f = floorOf(me.x), Lf = L[f];
      C.drawTop?.(now, f, H);
      if (C.drawBoss && Lf.boss && !q.boss && seen[f][Lf.boss[1] * COLS + Lf.boss[0]]) C.drawBoss(now, wx(f, Lf.boss[0]), wy(Lf.boss[1]), H);
      else if (Lf.boss && !q.boss && seen[f][Lf.boss[1] * COLS + Lf.boss[0]]) { R.EnemyArt[C.boss.art](ctx, { r: C.boss.r || 40, alive: true }, { x: wx(f, Lf.boss[0]), y: wy(Lf.boss[1]) }, now); text(C.boss.name, wx(f, Lf.boss[0]), wy(Lf.boss[1]) - (C.boss.labelDy || 110), C.boss.color || "#c8a8ff", 14, 900); }
    }
    function drawEnemy(e, now, red) {
      const f = floorOf(e.x), [, i, j] = tileOf(e.x, e.y);
      if (f !== floorOf(me.x) || !seen[f][j * COLS + i]) return true;          // 沒看過的地方：看不到
      const [k, r0, lab] = C.art[e.kind] || ["isSkeleton", 22, ""];
      R.EnemyArt[k](ctx, { r: r0, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now);
      if (lab) text(lab, e.x + 30, e.y - 30, "#e8e0d0", 11, 900);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    const hideOnMini = (e) => { const f = floorOf(e.x), [, i, j] = tileOf(e.x, e.y); return f !== floorOf(me.x) || !seen[f][j * COLS + i]; };
    function miniOverride(c) {
      const w = c.canvas.width, h = c.canvas.height, f = floorOf(me.x), S = seen[f], g = L[f].grid, s = Math.min(w / COLS, h / ROWS), ox = (w - COLS * s) / 2, oy = (h - ROWS * s) / 2;
      c.fillStyle = VOID; c.fillRect(0, 0, w, h);
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const k = j * COLS + i; if (!S[k]) continue; c.fillStyle = g[k] ? "#6a6474" : "#2a2630"; c.fillRect(ox + i * s, oy + j * s, s + 0.5, s + 0.5); }
      const Lf = L[f];
      if (Lf.down && S[Lf.down[1] * COLS + Lf.down[0]]) { c.fillStyle = "#f2d048"; c.fillRect(ox + Lf.down[0] * s, oy + Lf.down[1] * s, s, s); }
      if (Lf.up && S[Lf.up[1] * COLS + Lf.up[0]]) { c.fillStyle = "#8ad8ff"; c.fillRect(ox + Lf.up[0] * s, oy + Lf.up[1] * s, s, s); }
      for (const e of api.enemies) if (!hideOnMini(e)) { const [, i, j] = tileOf(e.x, e.y); c.fillStyle = "#e53935"; c.beginPath(); c.arc(ox + (i + 0.5) * s, oy + (j + 0.5) * s, 2.5, 0, Math.PI * 2); c.fill(); }
      const [, mi, mj] = tileOf(me.x, me.y); c.fillStyle = "#fff"; c.beginPath(); c.arc(ox + (mi + 0.5) * s, oy + (mj + 0.5) * s, 3.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#e8e0f0"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(`第 ${f + 1} 層 / ${NF}`, 6, 4);
      return true;
    }
    return { update, click, draw, drawFloor, drawEnemy, blocked, hideOnMini, miniOverride, _api: api, dbg: { q, L, M, H, goFloor, wx, wy, floorOf, pressPillar } };
  };
})();
