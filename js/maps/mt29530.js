/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/mt29530.js": "20270102133251" });
// 地圖：#MT29530 退潮後的城市（S；使用者 12/29～12/30）
//   城市每一場都不一樣（照存檔的 seed 產生；CLAUDE.md：隨機地形要在地圖檔裡產生，因為魔物在時空程式之前就建立了）
//   格子城市：每格一個高度 0～4。月相決定水位（新月 4 … 滿月 0），比水位低的格子被淹（走不過去）
//   相鄰兩格的高度差超過 1 ＝崖，走不過去。木筏（raft）跟著水面漂浮：高度＝max(原本的高度, 水位)
//   信徒的家（houses）、海的祭壇（shrines）：折衷的月相＝家都不淹、海的祭壇都沉在水裡的那一個（每一場不同）
//   產生之後用 BFS 檢查：從抵達點出發，換月相（祭壇）、被拉回滿月，能不能走到教堂、每座祭壇、折衷月相的祭壇；不行就換 seed 重來
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = window.RPG.Data.get?.("tide") || {};
  const G = D.grid || { cols: 14, rows: 11, cell: 200 };
  const COLS = G.cols, ROWS = G.rows, CELL = G.cell, W = COLS * CELL, H = ROWS * CELL;
  const PH = D.phases || [];
  const FULL = PH.findIndex((p) => p.id === "full");
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const idx = (c, r) => r * COLS + c;
  const TD_adj = (i, raft) => nb(i).some((j) => raft[j]);
  const cr = (i) => [i % COLS, Math.floor(i / COLS)];
  const nb = (i) => { const [c, r] = cr(i), o = []; if (c > 0) o.push(i - 1); if (c < COLS - 1) o.push(i + 1); if (r > 0) o.push(i - COLS); if (r < ROWS - 1) o.push(i + COLS); return o; };

  function gen(seed) {
    const rnd = rng(seed);
    // 高度：隨機 → 模糊幾次 → 照比例切成 0～4
    let v = Array.from({ length: COLS * ROWS }, () => rnd());
    for (let k = 0; k < 3; k++) v = v.map((x, i) => { const n = nb(i); return (x * 2 + n.reduce((a, j) => a + v[j], 0)) / (2 + n.length); });
    const sorted = v.slice().sort((a, b) => a - b), cut = [0.18, 0.42, 0.68, 0.88].map((q) => sorted[Math.floor(q * sorted.length)]);
    const h = v.map((x) => cut.filter((c) => x >= c).length);
    // 抵達點：南邊的鐘樓頂（4），旁邊一格 3（走得下去）
    const ac = 3 + Math.floor(rnd() * (COLS - 6)), ar = ROWS - 2, A = idx(ac, ar);
    h[A] = 4; h[idx(ac, ar + 1)] = 4; for (const j of nb(A)) if (h[j] < 3) h[j] = 3;
    // 崖不要太多：高度差 3 以上的磨平成 2
    for (let k = 0; k < 2; k++) for (let i = 0; i < h.length; i++) for (const j of nb(i)) if (h[i] - h[j] > 2) h[i] = h[j] + 2;
    // 教堂（使用者 1/2：要到教堂必須控制漲潮退潮）：北邊的盆地（2×2，高度 0），往外一圈一圈是 1、2、3 的台階，
    //   再外面一圈是**深溝**（高度 −1，永遠是水），只有兩片木筏能過：木筏浮到 2～3（上弦、眉月）才接得上兩岸（高度 3）。
    //   過了深溝，等月亮被拉回滿月（水退下去），才能沿著台階走下盆地；離開時用內岸的眉月祭壇把水漲回來
    const cc = 5 + Math.floor(rnd() * (COLS - 11)), crr = 2, church = [idx(cc, crr), idx(cc + 1, crr), idx(cc, crr + 1), idx(cc + 1, crr + 1)];
    const ring = (i) => { const [c, r] = cr(i), dx = c < cc ? cc - c : c > cc + 1 ? c - cc - 1 : 0, dy = r < crr ? crr - r : r > crr + 1 ? r - crr - 1 : 0; return Math.max(dx, dy); };
    const block = [];
    for (let i = 0; i < h.length; i++) { const d = ring(i); if (d <= 4) { block.push(i); h[i] = d === 4 ? -1 : d; } }
    const raft = new Array(h.length).fill(false);
    const moatS = idx(cc + Math.floor(rnd() * 2), crr + 1 + 4), side = rnd() < 0.5 ? -1 : 1, moatE = idx(side < 0 ? cc - 4 : cc + 5, crr + Math.floor(rnd() * 2));
    const banks = [];
    for (const [m, dc, dr] of [[moatS, 0, 1], [moatE, side, 0]]) { raft[m] = true; const [c, r] = cr(m), b = idx(c + dc, r + dr); if (c + dc >= 0 && c + dc < COLS && r + dr < ROWS) { h[b] = Math.max(h[b], 3); banks.push(b); for (const j of nb(b)) if (ring(j) > 4 && h[j] < 2) h[j] = 2; } }
    const used = new Set([A, idx(ac, ar + 1), ...block, ...banks]);
    const free = (f) => { const c = []; for (let i = 0; i < h.length; i++) if (!used.has(i) && f(i)) c.push(i); return c; };
    const take = (list) => { if (!list.length) return null; const i = list[Math.floor(rnd() * list.length)]; used.add(i); return i; };
    // 木筏：跟著水面漂浮
    for (let n = 0; n < 16; n++) { const i = take(free((i) => h[i] <= 2)); if (i != null) raft[i] = true; }
    // 折衷：水位 k（1～3）。家在 ≥k（至少兩戶剛好 k），海的祭壇在 <k（至少兩座剛好 k−1）
    const k = 1 + Math.floor(rnd() * 3);
    const houses = [], shrines = [];
    for (let n = 0; n < 2; n++) { const i = take(free((i) => h[i] === k && !raft[i])); if (i != null) houses.push(i); }
    for (let n = 0; n < 4; n++) { const i = take(free((i) => h[i] >= k && h[i] <= 3 && !raft[i])); if (i != null) houses.push(i); }
    for (let n = 0; n < 2; n++) { const i = take(free((i) => h[i] === k - 1 && !raft[i])); if (i != null) shrines.push(i); }
    for (let n = 0; n < 3; n++) { const i = take(free((i) => h[i] < k && !raft[i])); if (i != null) shrines.push(i); }
    // 祭壇：新月、眉月、上弦、盈凸各一座（滿月的在教堂裡）
    const altars = [];
    // 眉月的祭壇在深溝的內岸（高度 3）：從教堂出來時把水漲回來、坐木筏回去
    const inner = block.filter((i) => ring(i) === 3 && !TD_adj(i, raft)), ci = inner[Math.floor(rnd() * inner.length)];
    const CRES = PH.findIndex((p) => p.id === "crescent");
    PH.forEach((p, pi) => { if (pi === FULL) return; if (pi === CRES && ci != null) { altars.push({ phase: pi, cell: ci, inner: true }); return; } const i = take(free((i) => !raft[i] && h[i] >= Math.min(3, p.water - 1 < 0 ? 0 : 1))); if (i != null) altars.push({ phase: pi, cell: i }); });
    altars.push({ phase: FULL, cell: church[2], church: true });
    return { seed, h, raft, A, church, block, houses, shrines, altars, k, compromise: PH.findIndex((p) => p.water === k) };
  }
  const eff = (L, i, water) => (L.raft[i] ? Math.max(L.h[i], water) : L.h[i]);
  const dry = (L, i, water) => L.raft[i] || L.h[i] >= water;
  // BFS：狀態＝(格子, 月相)。走：相鄰、兩格都乾、高度差 ≤1；在祭壇上：換成那個月相；任何時候：被拉回滿月（教堂還在）
  function solvable(L) {
    const NP = PH.length, seen = new Uint8Array(COLS * ROWS * NP), q = [[L.A, FULL]];
    seen[L.A * NP + FULL] = 1;
    const altarAt = new Map(L.altars.map((a) => [a.cell, a.phase]));
    const reachCell = new Set([L.A]);
    while (q.length) {
      const [i, p] = q.shift(), wl = PH[p].water;
      const push = (j, pp) => { const s = j * NP + pp; if (!seen[s]) { seen[s] = 1; q.push([j, pp]); reachCell.add(j); } };
      for (const j of nb(i)) if (dry(L, j, wl) && Math.abs(eff(L, i, wl) - eff(L, j, wl)) <= 1) push(j, p);
      if (altarAt.has(i) && altarAt.get(i) !== FULL) push(i, altarAt.get(i));
      if (dry(L, i, 0)) push(i, FULL);      // 被拉回滿月（站的地方在滿月一定是乾的）
    }
    const need = [L.church[0], ...L.altars.filter((a) => !a.church).map((a) => a.cell)];
    if (!need.every((c) => reachCell.has(c))) return false;
    // 只待在滿月（不動潮汐）不能走到教堂
    const s0 = new Set([L.A]), q0 = [L.A];
    while (q0.length) { const i = q0.shift(); for (const j of nb(i)) if (!s0.has(j) && dry(L, j, 0) && Math.abs(eff(L, i, 0) - eff(L, j, 0)) <= 1) { s0.add(j); q0.push(j); } }
    return !L.church.some((c) => nb(c).some((j) => s0.has(j)));
  }
  function build(seed) { for (let t = 0; t < 40; t++) { const L = gen(seed + t * 7919); if (solvable(L)) return L; } return gen(seed); }

  // 這一場的 seed（存檔裡沒有就產生一個，寫回存檔）
  let seed = 0;
  try {
    const t = JSON.parse(localStorage.getItem("rpg.trip") || "null");
    seed = t?.qdata?.MT29530?.seed || 0;
    if (!seed && t) { seed = 1 + Math.floor(Math.random() * 1e9); t.qdata = t.qdata || {}; t.qdata.MT29530 = Object.assign(t.qdata.MT29530 || {}, { seed }); localStorage.setItem("rpg.trip", JSON.stringify(t)); }
  } catch (e) { /* 忽略 */ }
  if (!seed) seed = 1 + Math.floor(Math.random() * 1e9);
  const L = build(seed);
  const ctr = (i) => { const [c, r] = cr(i); return { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 }; };
  const A0 = ctr(L.A), CH = L.church.map(ctr);
  // 魔物：放在高的地方（2 以上），離抵達點遠一點
  const er = rng(L.seed * 13 + 5), kinds = ["mtVeils", "mtFishes", "mtShells", "mtVeils", "mtFishes", "mtShells"];
  const spots = []; for (let i = 0; i < L.h.length; i++) if (L.h[i] >= 2 && !L.raft[i] && i !== L.A && !L.block.includes(i) && Math.hypot(ctr(i).x - A0.x, ctr(i).y - A0.y) > 700) spots.push(i);
  const enemies = kinds.map((kind, n) => { const i = spots.splice(Math.floor(er() * spots.length), 1)[0]; return i == null ? null : Object.assign({ id: `mt-${L.seed}-e${n}`, kind }, ctr(i)); }).filter(Boolean);
  const S = D.npcs || {};
  const near = (i, dx, dy) => { const p = ctr(i); return { x: p.x + dx, y: p.y + dy }; };
  R.Tide = Object.assign(R.Tide || {}, { COLS, ROWS, CELL, gen, build, solvable, eff, dry, idx, cr, nb, ctr, rng });
  R.MAPS.MT29530 = {
    indoor: true, battleRoom: "mtField",
    bgm: "sounds/bgm-mm.mp3",      // 借（沒有專屬 BGM）
    w: W, h: H,
    walk: [{ x: 0, y: 0, w: W, h: H }],
    solids: [],
    level: L, seed: L.seed,
    churchRect: { x: CH[0].x - CELL / 2, y: CH[0].y - CELL / 2, w: CELL * 2, h: CELL * 2 },
    arrive: { x: A0.x, y: A0.y - 30 },
    portal: near(idx(cr(L.A)[0], cr(L.A)[1] + 1), 0, 10),
    zone: { dy: 62, r: 46 },
    randomSpots: [Object.assign({ label: "鐘樓的另一邊" }, near(idx(cr(L.A)[0], cr(L.A)[1] + 1), 0, 10))],
    shops: [], potions: [],
    enemyWander: 70, enemySpeed: 40,
    enemies,
    npcs: [
      Object.assign({ id: "keeper", color: "#5a6a7a", face: "潮" }, near(L.A, -60, 30), S.keeper || {}),
      Object.assign({ id: "veil", color: "#c8c8d8", face: "月" }, near(L.houses[0] ?? L.A, -50, 40), S.veil || {}),
      Object.assign({ id: "child", color: "#c8c8d8", face: "童" }, near(L.houses[1] ?? L.A, 50, 40), S.child || {}),
    ],
  };
})();
