/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/er00120.js": "20261228041321" });
// 地圖：#ER00120 煎熬長廊（過渡時空・險地；有點偏執的急診室的延伸；使用者 12/4）
//   四條筆直的長廊（由上到下 0～3），長廊之間的牆裡是手術室：
//     有些手術室的門打開又是一條筆直的長廊（通道：連到上下兩條長廊），有些只是房間（葡萄糖針、病歷、空的）
//   有些長廊一走進去就停電：出現「後悔也沒用」（js/worlds/er00120.js）
//   從第 0 條長廊的左邊出發，最深的第 3 條長廊右邊盡頭是電梯（出口）
//   每一趟的配置用 run.seed 隨機產生（通道的位置、哪些長廊停電、房間裡有什麼）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 3600, LH = 150, GAP = 240, LY = (i) => 150 + i * (LH + GAP), N = 4, H = LY(N - 1) + LH + 150;
  const SLOTS = [360, 760, 1160, 1560, 1960, 2360, 2760, 3160];
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const NOTES = [
    "病歷：病人在麻醉前說，他後悔了。手術照常進行。",
    "交班紀錄：三號長廊的燈又壞了。不要在裡面停下來。",
    "便條：心電圖停了不代表結束。它只是在等你。",
    "病歷：術後狀態——完美。病人的意見——不採納。",
    "手寫的字：走廊不會變長。是你走得太慢。",
    "護理紀錄：葡萄糖針放在手術室的推車上。不夠的話……就不夠。",
  ];
  const MAP = (R.MAPS.ER00120 = {
    indoor: true, transit: true,
    // 使用者 12/27：有難度的分支時空（B 級）——走到電梯＝正規化（js/worlds/er00120.js 回報進度）
    normalizeProgress: (trip) => trip.tx?.np || 0, normalized: (trip) => (trip.tx?.np || 0) >= 1, normalizeText: (trip) => trip.tx?.nt || "走到最深那條長廊盡頭的電梯",
    bgm: "sounds/bgm-er.mp3",
    w: W, h: H,
    walk: [], solids: [], enemies: [], npcs: [],
    arrive: { x: 230, y: LY(0) + LH / 2 },
    portal: { x: -999, y: -999 },                   // 過渡時空沒有回酒館的門
    // 出口都在電梯裡（按鈕）：固定出口＝連到這裡的時空，隨機出口＝沒有標示的按鈕（js/transit.js 決定開哪幾個）
    exits: [["ER00119", "有點偏執的急診室"], ["MJ44444", "彼岸花盛開的事務所"], ["LI44444", "李家大宅"], ["CD02016", "童年時的黑市"], ["HP00001", "醫院大廳"]].map(([to, label]) => ({ to, label, x: W - 150, y: LY(N - 1) + LH / 2 })),
    randomSpots: [{ x: W - 150, y: LY(N - 1) + LH / 2, label: "沒有標示的按鈕" }],
    zone: { dy: 62, r: 46 },
    lanes: [], rooms: [], doors: [], passages: [], dark: [],
    elevator: { x: W - 150, y: LY(N - 1) + LH / 2 },
    LY, LH, GAP, N,
    prepare(trip, run) {
      run.er = run.er || {};
      if (!run.er.seed) run.er.seed = (Math.random() * 1e9) | 0;
      const rnd = rng(run.er.seed), pick = (a) => a[Math.floor(rnd() * a.length)];
      const lanes = Array.from({ length: N }, (_, i) => ({ i, x: 60, y: LY(i), w: W - 120, h: LH }));
      // 停電的長廊：第 2 條一定停電，第 1、3 條其中一條也可能
      const dark = [2]; if (rnd() < 0.7) dark.push(rnd() < 0.5 ? 1 : 3);
      const rooms = [], doors = [], passages = [];
      for (let band = 0; band < N - 1; band++) {
        const top = LY(band) + LH, bot = LY(band + 1);
        // 通道（打開又是一條筆直的長廊）：蛇行——第 0、2 段在右半邊，第 1 段在左半邊；再隨機多一條
        const main = band % 2 === 0 ? 4 + Math.floor(rnd() * 4) : Math.floor(rnd() * 3);
        const used = new Set([main]);
        let extra = -1; if (rnd() < 0.55) { do extra = Math.floor(rnd() * SLOTS.length); while (Math.abs(extra - main) < 2); used.add(extra); }
        for (const k of [main, extra]) if (k >= 0) {
          const x = SLOTS[k], id = `p${band}_${k}`;
          passages.push({ id, x: x - 50, y: top - 12, w: 100, h: bot - top + 24, band });
          doors.push({ id, kind: "pass", x: x - 50, y: top - 12, w: 100, h: bot - top + 24, cx: x, band });
        }
        // 其他的格子：手術室（門開在上面或下面的長廊）或牆
        SLOTS.forEach((x, k) => {
          if (used.has(k) || rnd() < 0.3) return;
          const up = rnd() < 0.5, id = `r${band}_${k}`;     // up＝門開在上面那條長廊
          const room = { id, x: x - 125, y: top + 26, w: 250, h: bot - top - 52, band, up, cx: x };
          const r = rnd(); room.item = r < 0.36 ? "glucose" : r < 0.62 ? "note" : r < 0.8 ? "table" : "empty";
          if (room.item === "note") room.note = pick(NOTES);
          rooms.push(room);
          doors.push(up ? { id, kind: "room", x: x - 42, y: top - 12, w: 84, h: 40, cx: x, band } : { id, kind: "room", x: x - 42, y: bot - 28, w: 84, h: 40, cx: x, band });
        });
      }
      Object.assign(MAP, { lanes, rooms, doors, passages, dark });
      MAP.walk = [...lanes, ...rooms, ...passages, ...doors];
      MAP.miniWalk = lanes;
    },
  });
})();
