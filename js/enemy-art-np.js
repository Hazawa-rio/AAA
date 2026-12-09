/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/enemy-art-np.js": "20261206180851" });
// #NP12092 受洗之日（SS 戰役，使用者 12/4）的 Boss 造型：滅世朽帝
//   透過聖騎陣營的神器，把「受難之日」捏塑到國王的肉身上。照使用者的圖試做：
//   從一灘黑色的泥沼（往兩側噴出尖刺狀的黑色濺痕）裡站起來的細長黑色人影；
//   身上和頭冠是金色、像閃電一樣的輪廓（頭冠中央暗紅色），胸口一個金色的倒三角，往下滴出一道金色；
//   左肩長出金色的枝狀翅膀（像爪子，末端滴著暗紅色）；右肩是黑底金邊、鑲著紅色方塊的肩甲，金色的手臂往前伸；
//   頭上斜斜浮著一把巨大的紅色長槍（兩道暗紅色的新月形護手，尾端是一把暗紅色的鐮刀鉤）
(function () {
  const R = (window.RPG = window.RPG || {});
  const A = (R.EnemyArt = R.EnemyArt || {});
  const GOLD = "#f2b400", GOLD_D = "#b07a00", RED = "#e8202a", RED_D = "#8a0f1c", BLACK = "#050505";

  // 金色的閃電線：從 a 到 b，中間抖動（seed 固定，t 讓它偶爾跳動）
  function zig(ctx, pts, w, col, seed, jitter) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath();
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5);
    pts.forEach((p, i) => { const x = p[0] + (i && i < pts.length - 1 ? rnd() * jitter : 0), y = p[1] + (i && i < pts.length - 1 ? rnd() * jitter : 0); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
  }

  // 畫在自己的座標裡：腳底中央＝(0, 0)，往上是負的
  function decayEmperor(ctx, t, o = {}) {
    const flick = Math.floor(t / 90) % 7, sway = Math.sin(t / 900) * 0.04, breathe = Math.sin(t / 700) * 3;
    // ---- 黑色的泥沼：往兩側噴出尖刺狀的濺痕，往下滴 ----
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.moveTo(-250, 30);
    ctx.quadraticCurveTo(-120, -20, 0, -10); ctx.quadraticCurveTo(140, -24, 250, 26);
    ctx.quadraticCurveTo(180, 70, 120, 90); ctx.lineTo(110, 160); ctx.lineTo(-110, 160); ctx.lineTo(-120, 92); ctx.quadraticCurveTo(-190, 70, -250, 30); ctx.fill();
    for (let i = 0; i < 14; i++) {                   // 尖刺狀的濺痕（慢慢伸縮）
      const side = i % 2 ? 1 : -1, y = 8 + (i >> 1) * 7 + Math.sin(i * 3.1) * 4, L = 170 + ((i * 53) % 110) + Math.sin(t / 600 + i) * 14;
      ctx.beginPath(); ctx.moveTo(side * 120, y - 5); ctx.lineTo(side * (120 + L), y + Math.sin(i) * 3); ctx.lineTo(side * 120, y + 5); ctx.fill();
    }
    for (let i = 0; i < 5; i++) { const x = -90 + i * 45, d = 10 + ((t / 30 + i * 37) % 40); ctx.fillRect(x - 3, 150, 6, d); }   // 往下滴
    // ---- 細長的腳（從泥沼裡長出來）----
    ctx.strokeStyle = BLACK; ctx.lineCap = "round";
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-42, -185); ctx.quadraticCurveTo(-95, -120, -120, -4); ctx.stroke();
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-30, -170); ctx.quadraticCurveTo(-60, -90, -70, -2); ctx.stroke();
    ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(38, -180); ctx.quadraticCurveTo(80, -120, 98, -12); ctx.stroke();
    ctx.save(); ctx.translate(0, breathe); ctx.rotate(sway);
    // ---- 左肩：金色的枝狀翅膀（像爪子，末端滴著暗紅色）----
    const wing = Math.sin(t / 1100) * 6;
    const W = [[[-50, -300], [-120, -320 + wing], [-190, -318 + wing], [-250, -300 + wing]], [[-120, -320 + wing], [-130, -280], [-150, -262]], [[-190, -318 + wing], [-205, -280], [-215, -258]], [[-250, -300 + wing], [-262, -270], [-268, -246]], [[-80, -310], [-90, -350 + wing], [-70, -380]]];
    W.forEach((pts, i) => zig(ctx, pts, 5, GOLD, 11 + i + flick, 14));
    for (const [x, y] of [[-150, -262], [-215, -258], [-268, -246]]) { ctx.strokeStyle = RED_D; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 16 + Math.sin(t / 300 + x) * 3); ctx.stroke(); }
    // ---- 身體（黑色、細腰）----
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.moveTo(-58, -300); ctx.quadraticCurveTo(-74, -250, -40, -200); ctx.lineTo(-30, -160); ctx.lineTo(30, -160); ctx.lineTo(42, -200); ctx.quadraticCurveTo(76, -250, 58, -300); ctx.quadraticCurveTo(0, -326, -58, -300); ctx.fill();
    // 胸口：金色的閃電輪廓＋倒三角，往下滴出一道金色
    zig(ctx, [[-62, -298], [-70, -262], [-44, -226], [-36, -196], [-12, -206], [0, -184], [14, -206], [38, -198], [46, -228], [70, -262], [62, -298]], 5, GOLD, 3 + flick, 10);
    zig(ctx, [[-36, -276], [-20, -236], [0, -226], [20, -236], [36, -276]], 4, GOLD, 7 + flick, 6);
    zig(ctx, [[0, -184], [-6, -150], [6, -120], [-2, -86], [2, -60]], 4, GOLD, 9 + flick, 8);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-5, -80); ctx.lineTo(5, -80); ctx.lineTo(0, -52); ctx.fill();
    // ---- 頭冠：金色的尖刺往上放射，中央暗紅色 ----
    ctx.fillStyle = RED_D; ctx.beginPath(); ctx.ellipse(0, -318, 26, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c8200a"; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 10, -336); ctx.lineTo(-16 + i * 8, -300); ctx.stroke(); }
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i - 5) * 0.2, L = 58 + (i % 2) * 22 + (i === 5 ? 34 : 0);
      zig(ctx, [[Math.cos(a) * 18, -318 + Math.sin(a) * 18], [Math.cos(a) * L * 0.4, -318 + Math.sin(a) * L * 0.4], [Math.cos(a) * L * 0.75, -318 + Math.sin(a) * L * 0.75], [Math.cos(a) * L, -318 + Math.sin(a) * L]], 4, GOLD, 21 + i + flick, 12);
    }
    // 頭冠兩側往外彎的金色尖角
    for (const sg of [-1, 1]) zig(ctx, [[sg * 24, -308], [sg * 48, -330], [sg * 52, -362], [sg * 40, -386]], 4, GOLD, 41 + sg + flick, 8);
    zig(ctx, [[-30, -300], [-22, -330], [0, -342], [22, -330], [30, -300]], 4, GOLD, 31 + flick, 5);
    // ---- 右肩：黑底金邊的肩甲，鑲紅色方塊；金色的手臂往前伸 ----
    ctx.save(); ctx.translate(66, -262); ctx.rotate(-0.25);
    ctx.fillStyle = BLACK; ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(16, -30); ctx.lineTo(26, 10); ctx.lineTo(8, 34); ctx.lineTo(-18, 24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(18, 28); ctx.moveTo(22, -12); ctx.lineTo(-16, 14); ctx.stroke();
    ctx.fillStyle = RED_D; for (const [x, y] of [[-6, -14], [10, -18], [-8, 6], [12, 6], [4, 22]]) ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.restore();
    const reach = o.thrust || 0;
    ctx.save(); ctx.translate(82, -238); ctx.rotate(0.42 - reach * 0.3);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(110 + reach * 30, -2); ctx.lineTo(118 + reach * 30, 6); ctx.lineTo(0, 10); ctx.fill();
    ctx.fillStyle = GOLD_D; for (let i = 0; i < 6; i++) ctx.fillRect(10 + i * 16, -4, 8, 3);
    ctx.fillStyle = BLACK; ctx.beginPath(); ctx.ellipse(124 + reach * 30, 4, 12, 6, 0.2, 0, Math.PI * 2); ctx.fill();      // 黑色的手
    ctx.restore();
    ctx.restore();
    // ---- 頭上斜斜浮著的紅色長槍 ----
    const bob = Math.sin(t / 650) * 8, ang = 0.42 + Math.sin(t / 1300) * 0.03 + (o.spin || 0);
    ctx.save(); ctx.translate(140, -360 + bob); ctx.rotate(ang);
    const Lh = 330;     // 從中心往兩端
    ctx.fillStyle = RED;          // 槍刃：靠槍尖那一半比較寬、邊緣參差
    ctx.beginPath(); ctx.moveTo(-Lh - 30, 0); ctx.lineTo(-Lh + 40, -9); ctx.lineTo(-120, -14); ctx.lineTo(-60, -22); ctx.lineTo(-30, -12); ctx.lineTo(40, -16); ctx.lineTo(60, -6); ctx.lineTo(120, -10); ctx.lineTo(140, 0);
    ctx.lineTo(90, 10); ctx.lineTo(40, 14); ctx.lineTo(10, 26); ctx.lineTo(-20, 12); ctx.lineTo(-140, 12); ctx.lineTo(-Lh + 40, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = RED_D; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-Lh + 60, 0); ctx.lineTo(Lh - 20, 0); ctx.stroke();      // 槍柄
    ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(Lh - 30, 0); ctx.stroke();
    // 兩道新月形的護手
    for (const [x, r] of [[-Lh + 70, 24], [-170, 42]]) {
      ctx.strokeStyle = RED_D; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(x + r * 0.55, 0, r, Math.PI - 1.15, Math.PI + 1.15); ctx.stroke();      // 往槍尖彎的新月
      for (const sg of [-1, 1]) { const ex = x + r * 0.55 + Math.cos(Math.PI + sg * 1.15) * r, ey = Math.sin(Math.PI + sg * 1.15) * r; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.quadraticCurveTo(ex + 6, ey + sg * 10, ex + 14, ey + sg * 8); ctx.stroke(); }   // 尖端往外翹
    }
    // 尾端的鐮刀鉤
    ctx.fillStyle = RED_D; ctx.fillRect(Lh - 50, -9, 40, 18);
    ctx.beginPath(); ctx.moveTo(Lh - 14, -30); ctx.quadraticCurveTo(Lh + 34, 14, Lh - 30, 62); ctx.quadraticCurveTo(Lh + 14, 16, Lh - 22, -24); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  R.NpArt = { decayEmperor };

  // 戰鬥裡的造型（之後做戰鬥時用；kind 名稱暫定 npDecayEmperor）
  A.npDecayEmperor = (ctx, u, p, now) => {
    const s = (u.def?.artScale || 0.5);
    ctx.save(); ctx.globalAlpha = u.alive === false ? 0.3 : 1;
    ctx.translate(p.x, p.y + 30); ctx.scale(s * (Math.cos(u.facing ?? Math.PI) >= 0 ? 1 : -1), s);
    decayEmperor(ctx, now, u.state?.artPose || {});
    ctx.restore();
  };
  A.npDecayEmperor.top = 200;
})();
