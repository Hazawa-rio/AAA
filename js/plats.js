/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/plats.js": "20261225230615" });
// #PLATS 無人家具城（使用者 12/25，A 級）：擺錯地方的家具＝敵人（AI 用 js/ai-bosses.js 的 bossKit；招式表、數值在 js/data/plats.js）
//   這裡：註冊敵人（platsSofa…）、戰鬥房間（plats，變體＝地圖上的一組家具）、家具的畫法（R.PlatsArt：戰鬥、地圖共用）
//   家具不是人形：畫成家具本身＋一雙生氣的眼睛
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("plats");
  if (!D) return;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const kindOf = (f) => `plats${cap(f)}`;

  // ===== 畫法：ctx 上，以 (x, y) 為中心、大小 s（≈半徑）=====
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const box = (c, x, y, w, h, fill, edge = "rgba(0,0,0,.45)", r = 6) => { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); };
  function eyes(c, x, y, s, angry) {
    for (const k of [-1, 1]) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x + k * s * 0.28, y, s * 0.16, s * 0.13, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + k * s * 0.26, y + 1, s * 0.07, 0, Math.PI * 2); c.fill(); }
    if (angry) { c.strokeStyle = "#1a1a1a"; c.lineWidth = Math.max(2, s * 0.06); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.44, y - s * 0.2); c.lineTo(x + k * s * 0.12, y - s * 0.1); c.stroke(); } }
  }
  const ART = {
    sofa(c, x, y, s, col) { box(c, x - s, y - s * 0.55, s * 2, s * 0.6, col); box(c, x - s * 1.1, y - s * 0.3, s * 0.35, s * 0.9, col); box(c, x + s * 0.75, y - s * 0.3, s * 0.35, s * 0.9, col); box(c, x - s * 0.78, y, s * 1.56, s * 0.55, "#8aa8c4"); return y - s * 0.3; },
    bed(c, x, y, s, col) { box(c, x - s * 0.8, y - s, s * 1.6, s * 0.35, "#6a4a32"); box(c, x - s * 0.75, y - s * 0.7, s * 1.5, s * 1.6, "#f4f0e8"); box(c, x - s * 0.75, y - s * 0.1, s * 1.5, s, col); box(c, x - s * 0.5, y - s * 0.62, s, s * 0.3, "#fff"); return y - s * 0.4; },
    wardrobe(c, x, y, s, col) { box(c, x - s * 0.75, y - s * 1.1, s * 1.5, s * 2.1, col); c.strokeStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x, y + s * 0.9); c.stroke(); c.fillStyle = "#e8c860"; c.fillRect(x - 6, y, 3, 10); c.fillRect(x + 3, y, 3, 10); return y - s * 0.55; },
    bookshelf(c, x, y, s, col) { box(c, x - s * 0.8, y - s * 1.1, s * 1.6, s * 2.1, col); const B = ["#c84a3a", "#3a6ac8", "#e8b83a", "#4a8a4a", "#8a4ac8"]; for (let r = 0; r < 3; r++) { c.fillStyle = "#4a3422"; c.fillRect(x - s * 0.72, y - s * 0.4 + r * s * 0.5, s * 1.44, 3); for (let i = 0; i < 6; i++) { c.fillStyle = B[(i + r) % 5]; c.fillRect(x - s * 0.68 + i * s * 0.23, y - s * 0.4 + r * s * 0.5 - s * 0.36, s * 0.18, s * 0.36); } } return y - s * 0.8; },
    lamp(c, x, y, s, col) { c.fillStyle = "#3a3a44"; c.fillRect(x - 2, y - s * 0.6, 4, s * 1.6); c.beginPath(); c.ellipse(x, y + s, s * 0.5, s * 0.15, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.2); c.lineTo(x + s * 0.45, y - s * 0.2); c.lineTo(x + s * 0.28, y - s * 0.95); c.lineTo(x - s * 0.28, y - s * 0.95); c.closePath(); c.fill(); c.strokeStyle = "rgba(0,0,0,.4)"; c.stroke(); return y - s * 0.55; },
    chair(c, x, y, s, col) { box(c, x - s * 0.6, y - s * 1.1, s * 1.2, s * 0.9, col); box(c, x - s * 0.7, y - s * 0.15, s * 1.4, s * 0.4, col); c.strokeStyle = "#5a5a64"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + s * 0.25); c.lineTo(x, y + s * 0.7); c.moveTo(x - s * 0.6, y + s * 0.8); c.lineTo(x + s * 0.6, y + s * 0.8); c.stroke(); for (const k of [-0.6, 0, 0.6]) { c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + k * s, y + s * 0.88, 3, 0, Math.PI * 2); c.fill(); } return y - s * 0.65; },
    table(c, x, y, s, col) { box(c, x - s, y - s * 0.55, s * 2, s * 0.9, col, "rgba(0,0,0,.45)", 4); c.fillStyle = "#6a4a2a"; for (const k of [-0.85, 0.75]) c.fillRect(x + k * s, y + s * 0.3, s * 0.12, s * 0.6); return y - s * 0.1; },
    drawer(c, x, y, s, col) { box(c, x - s * 0.8, y - s, s * 1.6, s * 1.9, col); for (let i = 0; i < 4; i++) { box(c, x - s * 0.7, y - s * 0.92 + i * s * 0.45, s * 1.4, s * 0.38, "#e8e0d0", "rgba(0,0,0,.3)", 3); c.fillStyle = "#5a5a64"; c.fillRect(x - 8, y - s * 0.75 + i * s * 0.45, 16, 3); } return null; },
    flatpack(c, x, y, s, col) { box(c, x - s, y - s * 0.6, s * 2, s * 1.3, col, "rgba(0,0,0,.45)", 2); c.strokeStyle = "rgba(90,60,30,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s, y - s * 0.2); c.lineTo(x + s, y - s * 0.2); c.stroke(); c.fillStyle = "#3a6ac8"; c.fillRect(x - s * 0.4, y + s * 0.1, s * 0.8, s * 0.3); c.fillStyle = "#fff"; c.font = `900 ${Math.round(s * 0.24)}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("PLATS", x, y + s * 0.26); return y - s * 0.45; },
    bathtub(c, x, y, s, col) { box(c, x - s, y - s * 0.6, s * 2, s * 1.2, col, "rgba(60,80,100,.5)", s * 0.4); box(c, x - s * 0.8, y - s * 0.42, s * 1.6, s * 0.84, "#8ac4e0", "rgba(60,80,100,.3)", s * 0.3); c.fillStyle = "#c0c8d0"; c.fillRect(x + s * 0.7, y - s * 0.9, 6, s * 0.4); return y - s * 0.1; },
  };
  // 畫一件家具（angry＝會攻擊；地圖上沒察覺時不畫眼睛）
  function draw(c, f, x, y, s, angry, col) {
    const ey = ART[f](c, x, y, s, col || D.furniture[f].color);
    if (angry && ey != null) eyes(c, x, ey, s, true);
    else if (angry) eyes(c, x, y - s * 0.6, s, true);
  }
  R.PlatsArt = { draw, kindOf, ART };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies;
    for (const [f, F] of Object.entries(D.furniture)) {
      E[kindOf(f)] = { name: F.name, ai: "bossKit", kit: F.kit, color: F.color, hp: F.hp, atk: F.atk, df: F.df, spd: F.spd, ap: F.ap, moveCost: 1, r: F.r, sounds: { move: "sounds/slime-move.mp3" } };
    }
    const variants = {};
    for (const [k, rm] of Object.entries(D.rooms)) {
      const help = rm.list.map(([f]) => f).filter((f, i, a) => a.indexOf(f) === i).map((f) => `<b>${D.furniture[f].name}</b>：${D.furniture[f].kit.help}`).join("<br>");
      variants[k] = { name: rm.name, desc: `無人家具城：${rm.name}`, xp: 360, gold: [70, 100], playerStart: { x: 640, y: 600 }, wave: rm.list.map(([f, x, y]) => ({ kind: kindOf(f), x, y })), help };
    }
    R.CONFIG.rooms.plats = {
      name: "無人家具城", desc: "擺錯地方的家具", hidden: true,
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      bgm: "sounds/bgm-battle.mp3", variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        ctx.fillStyle = "#d8d4cc"; ctx.fillRect(0, 0, A.w, A.h);
        ctx.strokeStyle = "rgba(0,0,0,.06)"; ctx.lineWidth = 1;
        for (let x = 0; x < A.w; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, A.h); ctx.stroke(); }
        for (let y = 0; y < A.h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(A.w, y); ctx.stroke(); }
        // 地上的導覽箭頭
        ctx.fillStyle = "rgba(230,190,40,.35)";
        for (let i = 0; i < 6; i++) { const x = 140 + i * 200, y = 640; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 40, y); ctx.lineTo(x, y + 14); ctx.closePath(); ctx.fill(); }
      },
    };
  }
  const EA = (R.EnemyArt = R.EnemyArt || {});
  for (const f of Object.keys(D.furniture)) { EA[kindOf(f)] = (ctx, u, p) => draw(ctx, f, p.x, p.y, u.r, true); EA[kindOf(f)].top = 22; }
})();
