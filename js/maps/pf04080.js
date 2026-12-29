/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/pf04080.js": "20261230072414" });
// 地圖：#PF04080 紙的城鎮（S；使用者 12/30；固定設計）
//   一張紙＝3×2 塊（每塊 9×9 格、每格 100），放在桌面上（四周一圈桌面隨時走得到）
//   每一塊有正面和背面（各一張 9×9 的格子：'.' 路、'#' 房子、'X' 紙邊／剪開的地方）
//   路接不接得起來＝邊上的開口：正面照攤平時的位置設計（只有放對位置、正面朝上，路才接得起來）；背面的開口都在中間（接不上正面）
//   摺線：V1（第 1、2 排之間）、V2（第 2、3 排之間）、H（上下兩列之間）；端點在紙邊的桌面上
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const S = window.RPG.Data.get?.("paper") || {};
  const PC = 3, PR = 2, N = 9, CELL = 100, P = N * CELL, M = 200;      // 3×2 塊、每塊 9 格、桌面寬 M
  const W = PC * P + M * 2, H = PR * P + M * 2;
  const HC = [2, 4, 6];      // 上下兩列之間的開口（第幾格），每一排不一樣
  // 正面的開口（照攤平時的位置）
  function frontOpen(c, r) {
    return {
      w: c === 0 ? [4] : c === 1 ? [2, 6] : [1, 5],
      e: c === 0 ? [2, 6] : c === 1 ? [1, 5] : [4],
      n: r === 0 ? [4] : [HC[c]],
      s: r === PR - 1 ? [4] : [HC[c]],
    };
  }
  const backOpen = () => ({ w: [4], e: [4], n: [2, 6], s: [2, 6] });
  function face(open, front, id) {
    const g = Array.from({ length: N }, () => new Array(N).fill("."));
    for (let i = 0; i < N; i++) { g[0][i] = g[N - 1][i] = g[i][0] = g[i][N - 1] = "X"; }
    for (const k of open.n) g[0][k] = "."; for (const k of open.s) g[N - 1][k] = "."; for (const k of open.w) g[k][0] = "."; for (const k of open.e) g[k][N - 1] = ".";
    // 房子：正面＝奇數格（路是偶數的行列）；背面＝(r+c)%3==0（中間那一行、那兩列是路）
    for (let r = 1; r < N - 1; r++) for (let c = 1; c < N - 1; c++) {
      if (front ? r % 2 === 1 && c % 2 === 1 && (r * 7 + c * 3 + id) % 5 !== 0 : (r + c + id) % 3 === 0 && r !== 4 && c !== 2 && c !== 6) g[r][c] = "#";
    }
    // 開口往裡面清兩格（一定接得到路）
    for (const k of open.n) { g[1][k] = g[2][k] = "."; } for (const k of open.s) { g[N - 2][k] = g[N - 3][k] = "."; }
    for (const k of open.w) { g[k][1] = g[k][2] = "."; } for (const k of open.e) { g[k][N - 2] = g[k][N - 3] = "."; }
    if (!front) { for (let i = 1; i < N - 1; i++) { g[4][i] = "."; g[i][2] = "."; g[i][6] = "."; } }
    return g;
  }
  // 正面的河（裝飾，不擋路）：攤平時一條河流過五塊——每塊從哪一邊進、哪一邊出（放對了才連得起來）
  const RIVER = { 0: ["w", "e"], 1: ["w", "s"], 4: ["n", "e"], 5: ["w", "n"], 2: ["s", "e"] };
  const panels = [];
  for (let r = 0; r < PR; r++) for (let c = 0; c < PC; c++) {
    const id = r * PC + c;
    panels.push({ id, home: { c, r }, front: face(frontOpen(c, r), true, id), back: face(backOpen(), false, id), river: RIVER[id] || null, tint: ["#f4efe2", "#f2ece4", "#f4f0e0", "#f0ece2", "#f4eee6", "#f2efe0"][id] });
  }
  // 住在紙上的人、魔物：綁在某一塊的某一面（local＝在那一塊裡的位置）。那一面朝上才看得到
  const npcs = [
    Object.assign({ id: "f1", panel: 0, side: "front", lx: 450, ly: 650, color: "#3a3a4a", face: "紙" }, S.npcs?.f1 || {}),
    Object.assign({ id: "f2", panel: 4, side: "front", lx: 250, ly: 450, color: "#3a3a4a", face: "紙" }, S.npcs?.f2 || {}),
    Object.assign({ id: "b1", panel: 1, side: "back", lx: 450, ly: 450, color: "#5a5a60", face: "影" }, S.npcs?.b1 || {}),
    Object.assign({ id: "b2", panel: 5, side: "back", lx: 650, ly: 450, color: "#5a5a60", face: "影" }, S.npcs?.b2 || {}),
  ];
  const foes = [
    { id: "pf-e1", kind: "ppInks", panel: 1, side: "front", lx: 650, ly: 250 },
    { id: "pf-e2", kind: "ppCrabs", panel: 3, side: "front", lx: 450, ly: 650 },
    { id: "pf-e3", kind: "ppInks", panel: 5, side: "front", lx: 250, ly: 250 },
    { id: "pf-e4", kind: "ppShades", panel: 2, side: "back", lx: 450, ly: 450 },
    { id: "pf-e5", kind: "ppShades", panel: 3, side: "back", lx: 650, ly: 250 },
    { id: "pf-e6", kind: "ppCrabs", panel: 0, side: "back", lx: 250, ly: 650 },
  ];
  // 摺線的端點（桌面上，紙的兩端各一個）
  const tabs = [
    { line: "V1", x: M + P, y: M / 2 }, { line: "V1", x: M + P, y: H - M / 2 },
    { line: "V2", x: M + 2 * P, y: M / 2 }, { line: "V2", x: M + 2 * P, y: H - M / 2 },
    { line: "H", x: M / 2, y: M + P }, { line: "H", x: W - M / 2, y: M + P },
  ];
  R.Paper = Object.assign(R.Paper || {}, { PC, PR, N, CELL, P, M, W, H, panels });
  R.MAPS.PF04080 = {
    indoor: true, battleRoom: "ppField",
    bgm: "sounds/bgm-mm.mp3",      // 借（沒有專屬 BGM）
    w: W, h: H,
    walk: [{ x: 0, y: 0, w: W, h: H }],
    solids: [],
    paper: { x: M, y: M, w: PC * P, h: PR * P },
    tabs, foes, paperNpcs: npcs,
    center: { x: M + 1.5 * P, y: M + P },
    arrive: { x: M + 1.5 * P, y: H - M / 2 },
    portal: { x: M / 2, y: H - M / 2 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: M / 2, y: H - M / 2, label: "桌角" }],
    shops: [], potions: [],
    enemyWander: 60, enemySpeed: 40,
    enemies: foes.map((f) => ({ id: f.id, kind: f.kind, x: -9999, y: -9999 })),      // 位置由時空程式照紙的狀態擺
    npcs: npcs.map((n) => Object.assign({}, n, { x: -9999, y: -9999 })),
  };
})();
