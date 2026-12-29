/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/yokai-barrage.js": "20261229233816" });
// 妖怪 Boss 的特色彈幕（使用者 12/29：發展一些特色彈幕貼圖和彈幕釋放方式）
//   貼圖：R.ProjArt[kind]（battle-ui.js 的 drawProjectiles 會用）——每個 Boss 自己的子彈長相，不是紅色光彈、也不是文字
//   釋放方式：bossKit 的招式 { use: "barrage", pattern, kind, ... }（js/data/yokai.js 的 kits）
//     ring（一圈，每波轉一點）、spiral（幾條手臂邊轉邊射）、fan（瞄準你的扇形，好幾波）、aimed（連射瞄準）、
//     rainTop（從場地上緣落下，留一條縫）、sweep（扇形從一邊掃到另一邊）、bloom（先射出去、停住、再朝你飛）
//   數值：n（每波幾顆）、waves、interval（秒）、speed、r、base、spread（度）、twist（每波轉幾度）、arms、range、bounce
(function () {
  const R = (window.RPG = window.RPG || {});
  const P = (R.ProjArt = R.ProjArt || {});
  const TAU = Math.PI * 2;

  // ===================== 貼圖 =====================
  // 紅色的蛇目傘（茨木童子）：轉著飛
  P.ykUmbrella = (c, b, t) => {
    const s = b.r * 1.3; c.save(); c.translate(b.x, b.y); c.rotate(t / 160 + b.x * 0.01);
    c.fillStyle = "#c8302a"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.strokeStyle = "#3a0a0a"; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#f4ecd8"; c.lineWidth = s * 0.22; c.beginPath(); c.arc(0, 0, s * 0.62, 0, TAU); c.stroke();      // 蛇目的白圈
    c.strokeStyle = "#3a0a0a"; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * s, Math.sin(a) * s); c.stroke(); }
    c.fillStyle = "#3a0a0a"; c.beginPath(); c.arc(0, 0, s * 0.15, 0, TAU); c.fill(); c.restore();
  };
  // 酒盃（酒吞童子）：紅漆的平杯，邊飛邊灑出酒
  P.ykSakeCup = (c, b, t) => {
    const s = b.r * 1.2; c.save(); c.translate(b.x, b.y);
    c.fillStyle = "rgba(240,220,160,.35)"; for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(-Math.cos(b.ang) * i * 7, -Math.sin(b.ang) * i * 7, s * 0.3 / i + 1, 0, TAU); c.fill(); }      // 灑出來的酒
    c.rotate(Math.sin(t / 120 + b.y) * 0.5);
    c.fillStyle = "#a8201e"; c.beginPath(); c.ellipse(0, s * 0.15, s, s * 0.5, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#c8302a"; c.beginPath(); c.ellipse(0, 0, s, s * 0.42, 0, 0, TAU); c.fill(); c.strokeStyle = "#e8c040"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#f4ecd0"; c.beginPath(); c.ellipse(0, 0, s * 0.72, s * 0.26, 0, 0, TAU); c.fill(); c.restore();
  };
  // 雷珠（大嶽丸）：黃色的電球＋閃爍的鋸齒
  P.ykThunder = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y);
    c.fillStyle = "rgba(255,240,120,.3)"; c.beginPath(); c.arc(0, 0, s * 1.8, 0, TAU); c.fill();
    c.fillStyle = "#fff4a0"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.strokeStyle = "#e8b020"; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#fffbe0"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = t / 90 + i * 2.1; c.beginPath(); c.moveTo(Math.cos(a) * s, Math.sin(a) * s); c.lineTo(Math.cos(a + 0.3) * s * 1.6, Math.sin(a + 0.3) * s * 1.6); c.lineTo(Math.cos(a - 0.1) * s * 2.1, Math.sin(a - 0.1) * s * 2.1); c.stroke(); }
    c.restore();
  };
  // 小刀刃（大通連、小通連、顯明連）：銀色的小刀，刀尖朝前、轉著飛
  P.ykBlade = (c, b, t) => {
    const s = b.r * 1.6; c.save(); c.translate(b.x, b.y); c.rotate(t / 70);
    c.fillStyle = "#e8f0ff"; c.strokeStyle = "#4a5a7a"; c.lineWidth = 1.5;
    for (const k of [0, Math.PI]) { c.save(); c.rotate(k); c.beginPath(); c.moveTo(0, -2); c.lineTo(s, 0); c.lineTo(0, 2); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = "#c8a040"; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore();
  };
  // 狐火（玉藻前）：青白色的鬼火，尾巴拖在後面
  P.ykFoxFire = (c, b, t) => {
    const s = b.r * 1.3; c.save(); c.translate(b.x, b.y); c.rotate(b.ang + Math.PI);
    c.fillStyle = "rgba(160,220,255,.25)"; c.beginPath(); c.arc(0, 0, s * 1.5, 0, TAU); c.fill();
    const w = Math.sin(t / 80 + b.x) * s * 0.15;
    c.beginPath(); c.moveTo(-s * 0.7, 0); c.bezierCurveTo(-s * 0.6, -s * 0.9, s * 0.8, -s * 0.6, s * 2 + w, 0); c.bezierCurveTo(s * 0.8, s * 0.6, -s * 0.6, s * 0.9, -s * 0.7, 0); c.closePath();
    c.fillStyle = "#8ad0ff"; c.fill(); c.strokeStyle = "#1a3a6a"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#f4fbff"; c.beginPath(); c.arc(-s * 0.1, 0, s * 0.42, 0, TAU); c.fill(); c.restore();
  };
  // 殺生石的碎片（白面金毛九尾）：紫黑色的尖石，冒著毒氣
  P.ykStone = (c, b, t) => {
    const s = b.r * 1.3; c.save(); c.translate(b.x, b.y);
    c.fillStyle = "rgba(140,60,180,.25)"; c.beginPath(); c.arc(0, 0, s * 1.5 + Math.sin(t / 150 + b.y) * 2, 0, TAU); c.fill();
    c.rotate(b.ang); c.fillStyle = "#3a2a4a"; c.strokeStyle = "#c8a0ff"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(s * 1.3, 0); c.lineTo(0, -s * 0.7); c.lineTo(-s, -s * 0.2); c.lineTo(-s * 0.7, s * 0.6); c.lineTo(0, s * 0.7); c.closePath(); c.fill(); c.stroke(); c.restore();
  };
  // 八岐大蛇的八種吐息（形狀各不同，不用字）
  const EL = {
    fire: (c, s, t) => { c.fillStyle = "#e8602a"; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 1.2, s * 1.4, 0); c.quadraticCurveTo(0, s * 1.2, -s, 0); c.fill(); c.fillStyle = "#ffd060"; c.beginPath(); c.arc(0, 0, s * 0.45, 0, TAU); c.fill(); },
    water: (c, s) => { c.fillStyle = "#3a8ae8"; c.beginPath(); c.moveTo(s * 1.4, 0); c.quadraticCurveTo(-s * 0.2, -s, -s, 0); c.quadraticCurveTo(-s * 0.2, s, s * 1.4, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(-s * 0.2, -s * 0.25, s * 0.22, 0, TAU); c.fill(); },
    thunder: (c, s) => { c.strokeStyle = "#ffe040"; c.lineWidth = s * 0.5; c.lineJoin = "round"; c.beginPath(); c.moveTo(-s, -s * 0.5); c.lineTo(0, s * 0.3); c.lineTo(-s * 0.1, -s * 0.3); c.lineTo(s * 1.1, s * 0.5); c.stroke(); },
    poison: (c, s, t) => { c.fillStyle = "#8a4ab8"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.fillStyle = "#c8a0e8"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(Math.cos(i * 2 + t / 200) * s * 0.5, Math.sin(i * 2 + t / 200) * s * 0.5, s * 0.22, 0, TAU); c.fill(); } },
    wind: (c, s) => { c.strokeStyle = "#7ac8a0"; c.lineWidth = s * 0.4; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, s, -1.2, 1.2); c.stroke(); c.beginPath(); c.arc(-s * 0.5, 0, s * 0.6, -1, 1); c.stroke(); },
    rock: (c, s) => { c.fillStyle = "#8a7a5a"; c.beginPath(); c.moveTo(s, -s * 0.3); c.lineTo(s * 0.3, -s); c.lineTo(-s * 0.8, -s * 0.6); c.lineTo(-s, s * 0.4); c.lineTo(0, s); c.lineTo(s * 0.9, s * 0.5); c.closePath(); c.fill(); c.strokeStyle = "#3a3020"; c.lineWidth = 1.5; c.stroke(); },
    ice: (c, s) => { c.strokeStyle = "#c8f0ff"; c.lineWidth = s * 0.28; c.lineCap = "round"; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; c.beginPath(); c.moveTo(Math.cos(a) * s * 1.1, Math.sin(a) * s * 1.1); c.lineTo(-Math.cos(a) * s * 1.1, -Math.sin(a) * s * 1.1); c.stroke(); } c.fillStyle = "#ffffff"; c.beginPath(); c.arc(0, 0, s * 0.3, 0, TAU); c.fill(); },
    dark: (c, s, t) => { c.fillStyle = "#1a0a2a"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.strokeStyle = "#8a4ae8"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, s * (0.6 + 0.2 * Math.sin(t / 120)), 0, TAU); c.stroke(); },
  };
  for (const [k, f] of Object.entries(EL)) P["ykEl_" + k] = (c, b, t) => { const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(b.ang); c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.arc(0, 0, s * 1.5, 0, TAU); c.fill(); f(c, s, t); c.restore(); };

  // ===================== 釋放方式 =====================
  const MOVES = R.AI?.bossKit?.MOVES;
  if (!MOVES) return;
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";
  const deg = (d) => (d * Math.PI) / 180;
  function shoot(b, u, x, y, a, M, o = {}) {
    b.spawnBullet(u, x, y, a, { speed: o.speed || M.speed || 220, r: M.r || 11, base: M.base || 10, kind: o.kind || M.kind, range: M.range || 0, bounce: M.bounce || 0 });
  }
  const edge = (u, a) => ({ x: u.x + Math.cos(a) * (u.r + 6), y: u.y + Math.sin(a) * (u.r + 6) });
  MOVES.barrage = async function (b, u, M, t) {
    t = t || b.player;
    b.enemySpend(u, M.ap || 2);
    b.skillTag?.(u, M.name || "彈幕");
    b.say(`${u.name} 的${M.name || "彈幕"}！`);
    await b.wait(0.35);
    const aim = () => Math.atan2(t.y - u.y, t.x - u.x);
    const waves = M.waves || 3, iv = M.interval ?? 0.45, n = M.n || 8;
    const sfx = () => M.sound && b.emit({ type: "sfx", sound: M.sound });
    switch (M.pattern) {
      case "ring":      // 一圈，每波轉 twist 度
        for (let w = 0; w < waves && alive(b, u); w++) { const off = deg((M.twist || 0) * w) + (M.aimed ? aim() : 0); for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU, p = edge(u, a); shoot(b, u, p.x, p.y, a, M); } sfx(); await b.wait(iv); }
        break;
      case "spiral": {   // arms 條手臂，每 tick 轉 step 度
        const arms = M.arms || 3, ticks = M.ticks || 12, st = deg(M.step || 14), a0 = Math.random() * TAU;
        for (let k = 0; k < ticks && alive(b, u); k++) { for (let j = 0; j < arms; j++) { const a = a0 + k * st + (j / arms) * TAU, p = edge(u, a); shoot(b, u, p.x, p.y, a, M); } if (k % 3 === 0) sfx(); await b.wait(iv); }
        break;
      }
      case "fan":       // 瞄準你的扇形
        for (let w = 0; w < waves && alive(b, u); w++) { const c = aim(), sp = deg(M.spread || 60); for (let i = 0; i < n; i++) { const a = c - sp / 2 + (n === 1 ? sp / 2 : (sp * i) / (n - 1)), p = edge(u, a); shoot(b, u, p.x, p.y, a, M); } sfx(); await b.wait(iv); }
        break;
      case "aimed":     // 連射瞄準（每一發重新瞄）
        for (let k = 0; k < n && alive(b, u); k++) { const a = aim() + (Math.random() - 0.5) * deg(M.jitter || 6), p = edge(u, a); shoot(b, u, p.x, p.y, a, M); if (k % 2 === 0) sfx(); await b.wait(iv); }
        break;
      case "sweep": {   // 扇形從一邊掃到另一邊
        const c = aim(), sp = deg(M.spread || 120), steps = M.ticks || 14;
        for (let k = 0; k <= steps && alive(b, u); k++) { const a = c - sp / 2 + (sp * k) / steps, p = edge(u, a); shoot(b, u, p.x, p.y, a, M); for (const off of M.lanes || []) { const a2 = a + deg(off), p2 = edge(u, a2); shoot(b, u, p2.x, p2.y, a2, M); } if (k % 3 === 0) sfx(); await b.wait(iv); }
        break;
      }
      case "rainTop": { // 從場地上緣落下（每波留一條縫，在你附近）
        const A = b.cfg.arena, gapW = M.gap || 120;
        for (let w = 0; w < waves && alive(b, u); w++) {
          const gx = Math.max(gapW, Math.min(A.w - gapW, t.x + (Math.random() - 0.5) * 260));
          for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * A.w + (Math.random() - 0.5) * 20; if (Math.abs(x - gx) < gapW / 2) continue; shoot(b, u, x, 4, Math.PI / 2 + (Math.random() - 0.5) * 0.12, M); }
          sfx(); await b.wait(iv);
        }
        break;
      }
      case "bloom": {   // 先往外射一圈、停一下，再全部朝你飛（用兩段：外圈短射程 → 在落點重新朝你射）
        const pts = [];
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU, d = M.bloomR || 140; pts.push({ x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d, a }); const p = edge(u, a); b.spawnBullet(u, p.x, p.y, a, { speed: d / 0.45, r: M.r || 11, base: M.base || 10, kind: M.kind, range: d - u.r - 6 }); }
        sfx(); await b.wait(0.75);
        if (!alive(b, u)) break;
        for (const q of pts) { const A = b.cfg.arena; if (q.x < 0 || q.y < 0 || q.x > A.w || q.y > A.h) continue; const a = Math.atan2(t.y - q.y, t.x - q.x); shoot(b, u, q.x, q.y, a, M, { speed: (M.speed || 220) * 1.1 }); }
        sfx();
        break;
      }
    }
    await b.wait(0.2);
  };
})();
