/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/lq98741.js": "20270101021513" });
// #LQ98741 碎水（使用者 12/28）：大水珠、溺亡者的畫法（照使用者的兩張圖），溺亡者的敵人資料、戰鬥房間 lqField
//   world.html、battle.html 都載入；數值在 js/data/lq98741.js
//   大水珠：淡藍色、上圓下面滴著水的一團，兩個深藍的橢圓眼睛、一個小圓嘴（地圖上遊蕩，一碰就變水花）
//   溺亡者：同樣的形狀，黑色、紅眼睛紅嘴（比較強、會遠距離壓制的史萊姆；一場最多五隻）
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("lq98741");
  if (!D) return;

  // 一團會滴水的鬼：x,y＝身體中心，s＝大小；body／eye 顏色；t＝時間（滴下來的水會晃）
  function dropGhost(c, x, y, s, body, eye, t = 0, alpha = 1) {
    c.save(); c.globalAlpha = alpha;
    const w = s * 1.1, top = y - s * 0.95, mid = y + s * 0.35;
    c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.ellipse(x, y + s * 1.25, s * 0.8, s * 0.2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(x - w / 2, mid);
    c.lineTo(x - w / 2, top + s * 0.35); c.quadraticCurveTo(x - w / 2, top, x - w / 2 + s * 0.35, top);
    c.lineTo(x + w / 2 - s * 0.35, top); c.quadraticCurveTo(x + w / 2, top, x + w / 2, top + s * 0.35);
    c.lineTo(x + w / 2, mid);
    // 底下滴著的水（長短不一的水柱）
    const drips = [0.42, 0.18, 0.7, 0.3, 0.55, 0.22];
    for (let i = 0; i < 6; i++) {
      const xi = x + w / 2 - (i + 0.5) * (w / 6), len = s * (0.25 + drips[i] * (1 + 0.15 * Math.sin(t / 400 + i * 1.7)));
      c.lineTo(xi + w / 12, mid); c.lineTo(xi + w / 14, mid + len); c.arc(xi, mid + len, w / 14, 0, Math.PI); c.lineTo(xi - w / 12, mid);
    }
    c.closePath(); c.fill();
    // 眼睛、嘴
    c.fillStyle = eye;
    c.beginPath(); c.ellipse(x - s * 0.26, y - s * 0.4, s * 0.17, s * 0.21, 0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + s * 0.26, y - s * 0.4, s * 0.17, s * 0.21, -0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x, y - s * 0.02, s * 0.07, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  const bigDrop = (c, x, y, s, t, a) => dropGhost(c, x, y, s, "#9adcf0", "#3a3ac8", t, a);
  const drowned = (c, x, y, s, t, a) => dropGhost(c, x, y, s, "#26262c", "#ee2020", t, a);

  R.LQ = { D, dropGhost, bigDrop, drowned };

  // ===== 溺亡者（敵人）＝比較強、會遠距離壓制的史萊姆 =====
  const EA = (R.EnemyArt = R.EnemyArt || {});
  EA.lqDrowned = function (c, u, p, t) { drowned(c, p.x, p.y, (u.r || 30) * 1.15, t, u.alive ? 1 : 0.4); };
  EA.lqDrowned.top = 10;
  if (R.CONFIG?.enemies) {
    const E = R.CONFIG.enemies, slime = E.slime || {}, F = D.enemy.lqDrowned, KA = R.EnemyKit?.ASSIGN || {};
    E.lqDrowned = Object.assign({}, slime, F, { ai: "slime", ram: Object.assign({}, slime.ram, F.ram), slam: Object.assign({}, slime.slam, F.slam), sounds: Object.assign({}, slime.sounds) }, KA.lqDrowned || {});
    // 戰鬥：一場 1～5 隻（lqDrown1～lqDrown5）
    const spots = [[640, 150], [400, 210], [880, 210], [260, 120], [1020, 120]], variants = {};
    for (let k = 1; k <= 5; k++) variants["lqDrown" + k] = {
      name: `${k} 個溺亡者`, desc: "#LQ98741：一攤死水", xp: D.xpEach * k, gold: [D.goldEach[0] * k, D.goldEach[1] * k], playerStart: { x: 640, y: 600 },
      wave: spots.slice(0, k).map(([x, y]) => ({ kind: "lqDrowned", x, y })),
      help: "<b>溺亡者</b>：比較強、會遠距離壓制的史萊姆——撞擊（正前方的紅框）、壓制（遠處的大圓，下次輪到牠才落下，打得很遠）",
    };
    R.CONFIG.rooms.lqField = {
      name: "#LQ98741 一攤死水", desc: "黑色浴缸之間", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      // 地面：詭異的磁磚＋黑水的浴缸（跟地圖一樣的畫法）
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        deadTiles(ctx, 0, 0, A.w, A.h, now);
        for (const [x, y] of [[90, 90], [A.w - 240, 90], [90, A.h - 140], [A.w - 240, A.h - 140]]) tub(ctx, x, y, 150, 80, "#08080a", now, true);
      },
    };
  }

  // ===== 地圖、戰鬥共用的畫法 =====
  // 白色的小磁磚（碎水）／發綠的舊磁磚（一攤死水）
  function tiles(c, x0, y0, w, h) {
    c.fillStyle = "#e8eef0"; c.fillRect(x0, y0, w, h);
    c.strokeStyle = "rgba(120,150,160,.35)"; c.lineWidth = 1.5;
    for (let x = Math.ceil(x0 / 40) * 40; x < x0 + w; x += 40) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.stroke(); }
    for (let y = Math.ceil(y0 / 40) * 40; y < y0 + h; y += 40) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); }
  }
  function deadTiles(c, x0, y0, w, h, now) {
    c.fillStyle = "#4a5a48"; c.fillRect(x0, y0, w, h);
    for (let j = Math.floor(y0 / 40); j * 40 < y0 + h; j++) for (let i = Math.floor(x0 / 40); i * 40 < x0 + w; i++) {
      const hsh = ((i * 73856093) ^ (j * 19349663)) >>> 0;
      c.fillStyle = hsh % 7 === 0 ? "#2e3a2c" : hsh % 5 === 0 ? "#5a6a50" : "#46563f"; c.fillRect(i * 40 + 1, j * 40 + 1, 38, 38);
      if (hsh % 11 === 0) { c.strokeStyle = "rgba(10,10,10,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(i * 40 + 4, j * 40 + 6); c.lineTo(i * 40 + 30, j * 40 + 34); c.stroke(); }      // 裂痕
    }
    // 閃爍的燈光
    const fl = Math.sin(now / 90) > 0.93 ? 0.35 : 0.12;
    c.fillStyle = `rgba(0,10,0,${fl})`; c.fillRect(x0, y0, w, h);
  }
  // 浴缸：白色的缸＋裡面的水（water 顏色）；dark＝一攤死水的樣子
  function tub(c, x, y, w, h, water, now = 0, dark = false) {
    c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(x + 4, y + h - 4, w, 10);
    c.fillStyle = dark ? "#a8aca0" : "#fbfbf8"; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
    c.strokeStyle = dark ? "#6a6e60" : "#c8d0d4"; c.lineWidth = 2; c.stroke();
    c.fillStyle = water; c.beginPath(); c.roundRect(x + 10, y + 10, w - 20, h - 20, (h - 20) / 2); c.fill();
    c.fillStyle = dark ? "rgba(120,20,20,.25)" : "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(x + w * 0.35 + Math.sin(now / 900 + x) * 6, y + h * 0.45, w * 0.12, 4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = dark ? "#5a5a52" : "#b8c0c4"; c.beginPath(); c.arc(x + w - 18, y + h / 2, 5, 0, Math.PI * 2); c.fill();      // 水龍頭
  }
  Object.assign(R.LQ, { tiles, deadTiles, tub });
})();
