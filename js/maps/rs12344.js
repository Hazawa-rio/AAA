/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/rs12344.js": "20261231060948" });
// 地圖：#RS12344 客房服務（A；使用者 12/30）——固定的結構（使用者畫的圖）：
//   上下兩條很長的橫走廊、四條直走廊（上下兩端都伸出去一截），每條直走廊中間是電梯間
//   門：沿著走廊兩邊的牆，每 doorGap 一扇（離路口、電梯間、走廊盡頭太近的不放）；房號 13xx
//   數值在 js/data/hotel.js；玩法在 js/worlds/rs12344.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const D = window.RPG.Data.get?.("hotel") || {}, G = D.map || {};
  const CW = G.cw || 240, h = CW / 2;
  const walk = [], vert = [], horiz = [], lobbies = [];
  G.hy.forEach((y, i) => { const [x0, x1] = G.hx[i]; const r = { x: x0, y: y - h, w: x1 - x0, h: CW, kind: "h" }; walk.push(r); horiz.push(r); });
  for (const x of G.vx) { const r = { x: x - h, y: G.vy[0], w: CW, h: G.vy[1] - G.vy[0], kind: "v" }; walk.push(r); vert.push(r); }
  for (const x of G.vx) { const [lw, lh] = G.lobby; const r = { x: x - lw / 2, y: G.lobbyY - lh / 2, w: lw, h: lh, kind: "lobby", cx: x, cy: G.lobbyY }; walk.push(r); lobbies.push(r); }
  // 門：走廊兩邊的牆上；n＝門朝走廊的方向（從房間出來的方向）
  const doors = [], gap = G.doorGap || 300;
  const near = (x, y) => G.vx.some((vx) => Math.abs(x - vx) < h + 160 && G.hy.some((hy) => Math.abs(y - hy) < h + 160)) || lobbies.some((L) => x > L.x - 140 && x < L.x + L.w + 140 && y > L.y - 140 && y < L.y + L.h + 140);
  let num = 1;
  horiz.forEach((r, i) => {
    for (let x = r.x + 160; x < r.x + r.w - 120; x += gap) for (const side of [-1, 1]) {
      const y = r.y + (side < 0 ? 0 : r.h);
      if (near(x, r.y + h) || G.vx.some((vx) => Math.abs(x - vx) < h + 80)) continue;
      doors.push({ id: "d" + doors.length, x, y, nx: 0, ny: -side, room: 1300 + num++ });
    }
  });
  vert.forEach((r) => {
    for (let y = r.y + 160; y < r.y + r.h - 120; y += gap) for (const side of [-1, 1]) {
      const x = r.x + (side < 0 ? 0 : r.w);
      if (near(r.x + h, y) || G.hy.some((hy) => Math.abs(y - hy) < h + 80)) continue;
      doors.push({ id: "d" + doors.length, x, y, nx: -side, ny: 0, room: 1300 + num++ });
    }
  });
  // 這一趟的 seed（哪些餐車有東西）
  let seed = 0;
  try {
    const t = JSON.parse(localStorage.getItem("rpg.trip") || "null");
    seed = t?.qdata?.RS12344?.seed || 0;
    if (!seed && t) { seed = 1 + Math.floor(Math.random() * 1e9); t.qdata = t.qdata || {}; t.qdata.RS12344 = Object.assign(t.qdata.RS12344 || {}, { seed }); localStorage.setItem("rpg.trip", JSON.stringify(t)); }
  } catch (e) { /* 忽略 */ }
  if (!seed) seed = 1 + Math.floor(Math.random() * 1e9);
  R.Hotel = Object.assign(R.Hotel || {}, { walk, vert, horiz, lobbies, doors, seed });
  R.MAPS.RS12344 = {
    indoor: true, battleRoom: "rsHall",
    bgm: "sounds/bgm-hotel.mp3",
    w: G.w, h: G.h,
    walk: walk.map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h })),
    solids: [],
    seed,
    arrive: { x: G.arrive.x, y: G.arrive.y },
    portal: null,      // 沒有酒館的門：搭電梯離開之後，門才會出現在電梯裡（js/worlds/rs12344.js）
    zone: { dy: 62, r: 46 },
    randomSpots: [], shops: [], potions: [],
    respawn: false,
    enemies: [], npcs: [],
  };
})();
