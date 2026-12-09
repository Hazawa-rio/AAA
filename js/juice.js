/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/juice.js": "20261206180851" });
// 動畫手感層（使用者 11/23：畫面簡約、動畫更好）——戰鬥畫面共用的「打擊感」工具
//   補間＋緩動：R.Juice.tween(物件, {屬性: 目標}, 毫秒, 緩動, {delay, done})
//   畫面震動（創傷值）：shake(0～1)；越大震得越兇，平滑地衰減（取代舊的固定隨機震動）
//   命中停頓：hitstop(毫秒)——畫面停在這一幀（遊戲規則照常跑），停完接著播
//   單位：squash(單位, 寬倍率, 高倍率, 毫秒) 壓扁回彈、flash(單位) 受擊閃白、nudge(單位, 角度, 距離) 往某個方向撲一下再回來
//   粒子：burst(x, y, {n, color, speed, life, size, gravity, shape: spark|dust|shard|feather|wisp, ang, spread, toward})
//   全畫面：dim(濃度, 毫秒) 壓暗（蓄力）、flashScreen(顏色, 毫秒)
//   受到傷害會自動：目標壓扁、閃白、噴一點火花、依傷害比例震動；一次扣很多血（≥ 最大生命 18%）會有短短的命中停頓
//   第一版的樣板：彌華姬的啼哭之雀、伊爾舒的突刺和斬擊（使用者指定）
//   11/26 第二版（使用者：強化自機的技能特效、敵人的受傷反饋）：施放技能 onCast（普攻／技能／大招＋橫幅，每個角色自己的粒子）、
//     受傷多了打退、星芒、紅色殘光、大傷害碎片；敵人倒下 onDeath；血條殘影 hpGhost；傷害數字彈出（battle-ui）
//   之後要疊 PixiJS 特效畫布（使用者 11/23 決定）：沙盒連不到 CDN，要等 pixi.min.js 放進專案再做
(function () {
  const R = (window.RPG = window.RPG || {});
  const now = () => performance.now();

  // ===== 緩動 =====
  const E = {
    linear: (t) => t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inCubic: (t) => t * t * t,
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  };

  // ===== 補間 =====
  let tweens = [];
  function tween(obj, to, ms, ease = "outCubic", o = {}) {
    const tw = { obj, to, from: null, ms: Math.max(1, ms), ease: typeof ease === "function" ? ease : E[ease] || E.outCubic, t0: now() + (o.delay || 0), done: o.done };
    tweens.push(tw);
    return tw;
  }
  function stepTweens(t) {
    if (!tweens.length) return;
    const keep = [];
    for (const tw of tweens) {
      if (t < tw.t0) { keep.push(tw); continue; }
      if (!tw.from) { tw.from = {}; for (const k in tw.to) tw.from[k] = tw.obj[k] ?? 0; }
      const k = Math.min(1, (t - tw.t0) / tw.ms), e = tw.ease(k);
      for (const p in tw.to) tw.obj[p] = tw.from[p] + (tw.to[p] - tw.from[p]) * e;
      if (k < 1) keep.push(tw); else tw.done?.();
    }
    tweens = keep;
  }

  // ===== 畫面震動（創傷值：震動量＝創傷²，平滑的雜訊） =====
  let trauma = 0, lastT = now();
  const shake = (a) => { trauma = Math.min(1, trauma + a); };
  function offset(t, legacyUntil) {
    if (legacyUntil && t < legacyUntil) trauma = Math.max(trauma, 0.42);     // 舊的 shakeUntil 也走這裡
    if (trauma <= 0.001) return null;
    const s = trauma * trauma, n = (f, p) => Math.sin(t / f + p) * 0.6 + Math.sin(t / (f * 0.43) + p * 2.1) * 0.4;
    return { x: 16 * s * n(37, 1.3), y: 16 * s * n(41, 4.7), rot: 0.02 * s * n(53, 2.2) };
  }

  // ===== 命中停頓 =====
  let stopUntil = 0, lastStop = 0;
  function hitstop(ms) { const t = now(); stopUntil = Math.max(stopUntil, t + ms); lastStop = t; }
  const frozen = (t) => t < stopUntil;

  // ===== 單位：壓扁、閃白、撲一下 =====
  const U = new Map();         // id → { sx, sy, ox, oy, flash }
  const st = (u) => { let s = U.get(u.id); if (!s) U.set(u.id, (s = { sx: 1, sy: 1, ox: 0, oy: 0, flash: 0, hurt: 0 })); return s; };
  function squash(u, sx, sy, ms = 260) {
    if (!u) return;
    const s = st(u); s.sx = sx; s.sy = sy;
    tween(s, { sx: 1, sy: 1 }, ms, "outElastic");
  }
  function flash(u, ms = 140) { if (!u) return; const s = st(u); s.flash = 1; tween(s, { flash: 0 }, ms, "outQuad"); }
  // 往 ang 方向撲 d 再回來（預備動作：先往反方向縮一點）
  function nudge(u, ang, d = 14, o = {}) {
    if (!u) return;
    const s = st(u), c = Math.cos(ang), n = Math.sin(ang), back = o.back ?? d * 0.4, pre = o.pre ?? 70;
    tween(s, { ox: -c * back, oy: -n * back }, pre, "outQuad", { delay: o.delay || 0 });
    tween(s, { ox: c * d, oy: n * d }, 80, "outExpo", { delay: (o.delay || 0) + pre });
    tween(s, { ox: 0, oy: 0 }, 260, "outCubic", { delay: (o.delay || 0) + pre + 90 });
  }
  // 快速閃動：在附近亂跳幾下（每下都閃一下白），再慢慢回到原位（霍夫曼的殘影，使用者 11/26）
  function jitter(u, o = {}) {
    if (!u) return;
    const s = st(u), n = o.n ?? 5, step = o.step ?? 45, amp = o.amp ?? 18;
    for (let i = 0; i < n; i++) setTimeout(() => { s.ox = (Math.random() - 0.5) * 2 * amp; s.oy = (Math.random() - 0.5) * 2 * amp; s.flash = 0.7; }, i * step);
    setTimeout(() => { tween(s, { ox: 0, oy: 0 }, o.back ?? 520, "outCubic"); tween(s, { flash: 0 }, 120, "outQuad"); }, n * step);
  }
  const unit = (u) => { const s = U.get(u.id); return s && (s.sx !== 1 || s.sy !== 1 || s.ox || s.oy || s.flash > 0.01 || s.hurt > 0.01) ? s : null; };
  // 受擊後的紅色殘光（閃白之後接著褪掉）
  function hurt(u, ms = 360) { if (!u) return; const s = st(u); s.hurt = 1; tween(s, { hurt: 0 }, ms, "inCubic", { delay: 60 }); }
  // 往外被打退一下（沒有預備動作）
  function knock(u, ang, d, ms = 320) { if (!u) return; const s = st(u); tween(s, { ox: Math.cos(ang) * d, oy: Math.sin(ang) * d }, 60, "outExpo", { done: () => tween(s, { ox: 0, oy: 0 }, ms, "outBack") }); }

  // ===== 血條的殘影：扣血之後白色的那一截停一下才慢慢縮回來 =====
  const GH = new Map();
  function hpGhost(u, r, t = now()) {
    let g = GH.get(u.id);
    if (!g) GH.set(u.id, (g = { r, v: r, hold: 0, last: t }));
    const dt = Math.min(0.05, (t - g.last) / 1000); g.last = t;
    if (r < g.r - 1e-4) g.hold = t + 380;          // 剛扣血：殘影先停住
    g.r = r;
    if (r >= g.v) g.v = r;                           // 補血：直接跟上
    else if (t > g.hold) g.v = Math.max(r, g.v - Math.max(0.02, (g.v - r) * 5) * dt);
    return g.v;
  }

  // ===== 粒子 =====
  let parts = [];
  function burst(x, y, o = {}) {
    const n = o.n ?? 10, cols = [].concat(o.color || "#fff");
    for (let i = 0; i < n; i++) {
      const a = o.ang != null ? o.ang + (Math.random() - 0.5) * (o.spread ?? Math.PI * 2) : Math.random() * Math.PI * 2;
      const sp = (o.speed ?? 260) * (0.45 + Math.random() * 0.75);
      let px = x, py = y, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      if (o.toward) { const r = o.radius ?? 90; px = x + Math.cos(a) * r; py = y + Math.sin(a) * r; vx = -Math.cos(a) * sp; vy = -Math.sin(a) * sp; }      // 往中心聚集（蓄力）
      parts.push({ x: px, y: py, vx, vy, t0: now() + (o.delay || 0) * 1000, life: (o.life ?? 520) * (0.6 + Math.random() * 0.6), size: (o.size ?? 5) * (0.6 + Math.random() * 0.8), col: cols[i % cols.length], g: o.gravity ?? 0, drag: o.drag ?? 3.2, shape: o.shape || "spark", rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
    }
  }
  // 單發的特效粒子（不會動）：衝擊環、星芒
  function ring(x, y, r, o = {}) { parts.push({ x, y, vx: 0, vy: 0, t0: now() + (o.delay || 0) * 1000, life: o.life ?? 420, size: r, r0: o.r0 ?? r * 0.25, lw: o.lw ?? 5, col: o.color || "#fff", g: 0, drag: 0, shape: "ring", rot: 0, vr: 0 }); }
  function star(x, y, size, o = {}) { parts.push({ x, y, vx: 0, vy: 0, t0: now() + (o.delay || 0) * 1000, life: o.life ?? 200, size, col: o.color || "#fff", g: 0, drag: 0, shape: "star", rot: Math.random() * 0.8, vr: 0 }); }
  // 符咒（觀知命的吉凶，使用者 11/26 的圖）：吉＝淡黃符紙、橘字、藍色閃光；凶＝粉紅符紙、紅字、後面竄出紅色火焰
  function fuda(x, y, good, o = {}) { parts.push({ x, y, vx: 0, vy: 0, t0: now() + (o.delay || 0) * 1000, life: o.life ?? 1400, size: o.size ?? 1, col: "", g: 0, drag: 0, shape: "fuda", rot: (Math.random() - 0.5) * 0.3, vr: 0, good, rise: o.rise ?? 46 }); }
  function drawFuda(ctx, p, t, k) {
    const ms = k * p.life, pop = ms < 220 ? E.outBack(ms / 220) : 1, fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
    const y = p.y - p.rise * E.outCubic(Math.min(1, ms / 360)) - (k > 0.75 ? (k - 0.75) * 40 : 0), sw = Math.sin(t / 260 + p.rot * 10) * 0.08;
    const W = 30 * p.size, H = 56 * p.size;
    ctx.save(); ctx.globalAlpha = Math.max(0, fade); ctx.translate(p.x, y); ctx.rotate(p.rot + sw); ctx.scale(pop, pop);
    const dark = "#7a0a18";
    if (!p.good) {   // 凶：符紙後面竄出來的紅色火焰（使用者 11/26：深紅的角改成紅色火焰），在原本角的位置（左上、右上、左下）
      const flame = (x0, y0, dir, s, ph) => {
        const fl = Math.sin(t / 70 + ph) * 3 * s, tall = (22 + 5 * Math.sin(t / 110 + ph)) * s;
        for (const [col, k] of [["rgba(232,32,42,.95)", 1], ["rgba(255,120,40,.95)", 0.66], ["rgba(255,220,120,.95)", 0.36]]) {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0 - 7 * s * k, y0 + 6 * s);
          ctx.quadraticCurveTo(x0 + dir * 10 * s * k - 4 * s * k, y0 - tall * 0.45 * k, x0 + dir * 7 * s + fl, y0 - tall * k);
          ctx.quadraticCurveTo(x0 + dir * 14 * s * k, y0 - tall * 0.35 * k, x0 + 8 * s * k, y0 + 6 * s); ctx.closePath(); ctx.fill();
        }
      };
      flame(-W * 0.22, -H * 0.4, -1, p.size, 0); flame(W * 0.3, -H * 0.42, 1, p.size * 1.2, 1.7); flame(-W * 0.42, H * 0.22, -1, p.size * 1.05, 3.1);
    }
    // 符紙：上下邊微微波浪
    ctx.fillStyle = p.good ? "#fff0b8" : "#f6a0a8";
    ctx.beginPath(); ctx.moveTo(-W / 2, -H / 2 + 3);
    ctx.quadraticCurveTo(-W / 4, -H / 2 - 3, 0, -H / 2 + 1); ctx.quadraticCurveTo(W / 4, -H / 2 + 4, W / 2, -H / 2 - 1);
    ctx.lineTo(W / 2 - 2, H / 2 - 2); ctx.quadraticCurveTo(W / 4, H / 2 + 3, 0, H / 2); ctx.quadraticCurveTo(-W / 4, H / 2 - 3, -W / 2 + 1, H / 2 + 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p.good ? "rgba(212,160,23,.5)" : "rgba(122,10,24,.35)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.font = `900 ${Math.round(24 * p.size)}px 'Noto Sans TC', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = p.good ? "#f07a1a" : "#e8262c"; ctx.fillText(p.good ? "吉" : "凶", 0, 1);
    if (p.good) {    // 吉：兩個角落一閃一閃的藍色菱形
      const tw = (ph) => 0.6 + 0.4 * Math.abs(Math.sin(t / 180 + ph));
      const dia = (x0, y0, s) => { ctx.beginPath(); ctx.moveTo(x0, y0 - 8 * s); ctx.lineTo(x0 + 4 * s, y0); ctx.lineTo(x0, y0 + 8 * s); ctx.lineTo(x0 - 4 * s, y0); ctx.closePath(); ctx.stroke(); };
      ctx.strokeStyle = "#1aa3e8"; ctx.lineWidth = 2;
      dia(-W / 2 - 6, -H / 2 + 6, p.size * tw(0)); dia(W / 2 + 4, H / 2 - 2, p.size * tw(1.7));
    }
    ctx.restore();
  }
  function drawParticles(ctx, t, dt) {
    if (!parts.length) return;
    const keep = [];
    ctx.save();
    for (const p of parts) {
      if (t < p.t0) { keep.push(p); continue; }
      const k = (t - p.t0) / p.life;
      if (k >= 1) continue;
      keep.push(p);
      const f = Math.exp(-p.drag * dt);
      p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = 1 - k * k;
      ctx.globalAlpha = a;
      if (p.shape === "spark") {
        // 拉長的火花：沿著速度方向
        const v = Math.hypot(p.vx, p.vy), L = Math.min(26, 3 + v * 0.05) * (1 - k * 0.5);
        ctx.strokeStyle = p.col; ctx.lineWidth = p.size * (1 - k * 0.6); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - (p.vx / (v || 1)) * L, p.y - (p.vy / (v || 1)) * L); ctx.stroke();
      } else if (p.shape === "shard") {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col;
        const s = p.size * 1.6 * (1 - k * 0.4); ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.5, s * 0.45); ctx.lineTo(-s * 0.3, -s * 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (p.shape === "feather") {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.4); ctx.fillStyle = p.col;
        const s = p.size * 2; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.32, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke(); ctx.restore();
      } else if (p.shape === "fuda") {
        drawFuda(ctx, p, t, k);
      } else if (p.shape === "ring") {
        // 擴散的衝擊環：size＝最後的半徑
        const e = 1 - Math.pow(1 - k, 3);
        ctx.strokeStyle = p.col; ctx.lineWidth = (p.lw || 4) * (1 - k); ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (p.size - p.r0) * e, 0, Math.PI * 2); ctx.stroke();
      } else if (p.shape === "star") {
        // 命中的瞬間：放射狀的白色星芒
        const L = p.size * (0.6 + k * 0.8);
        ctx.strokeStyle = p.col; ctx.lineCap = "round";
        for (let i = 0; i < 8; i++) { const a = p.rot + (i * Math.PI) / 4, l = i % 2 ? L * 0.55 : L; ctx.lineWidth = (i % 2 ? 2 : 3.5) * (1 - k); ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * l * 0.25, p.y + Math.sin(a) * l * 0.25); ctx.lineTo(p.x + Math.cos(a) * l, p.y + Math.sin(a) * l); ctx.stroke(); }
      } else if (p.shape === "wisp") {
        // 煙霧般的一團（心魔、陰霾）
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + k * 1.6), 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    parts = keep;
  }

  // ===== 全畫面：壓暗、閃光 =====
  const scr = { dim: 0, flash: 0, col: "#fff" };
  function dim(a, ms = 600, hold = 0) { tween(scr, { dim: a }, 160, "outQuad"); tween(scr, { dim: 0 }, ms, "inOutSine", { delay: 160 + hold }); }
  function flashScreen(col = "#fff", ms = 160, a = 0.55) { scr.col = col; scr.flash = a; tween(scr, { flash: 0 }, ms, "outQuad"); }
  function drawScreen(ctx, w, h) {
    if (scr.dim > 0.005) { ctx.save(); const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, `rgba(8,4,14,${scr.dim * 0.55})`); g.addColorStop(1, `rgba(8,4,14,${scr.dim})`); ctx.fillStyle = g; ctx.fillRect(-40, -40, w + 80, h + 80); ctx.restore(); }
    if (scr.flash > 0.005) { ctx.save(); ctx.globalAlpha = scr.flash; ctx.fillStyle = scr.col; ctx.fillRect(-40, -40, w + 80, h + 80); ctx.restore(); }
    drawBanner(ctx, w, h);
  }

  // ===== 每一幀 =====
  function update(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    stepTweens(t);
    trauma = Math.max(0, trauma - dt * 1.6);
    return dt;
  }

  // ===== 受傷的通用反應（battle-ui 的 damage 事件呼叫） =====
  function onDamage(u, amount, src, o = {}) {
    if (!u || !(amount > 0)) return;
    const ratio = amount / Math.max(1, u.maxHp || 100), big = ratio >= 0.18 || o.big;
    const ang = src && (src.x !== u.x || src.y !== u.y) ? Math.atan2(u.y - src.y, u.x - src.x) : -Math.PI / 2;
    const s = Math.min(0.32, 0.1 + ratio * 0.9), r = u.r || 22;
    squash(u, 1 + s * Math.abs(Math.cos(ang)) - s * 0.5, 1 + s * Math.abs(Math.sin(ang)) - s * 0.5, 300);
    flash(u, big ? 200 : 130);
    hurt(u, big ? 520 : 360);
    // 命中點在面向攻擊者的那一側
    const hx = u.x - Math.cos(ang) * r * 0.7, hy = u.y - Math.sin(ang) * r * 0.7;
    if (u.team !== "player") {
      if (!u.def?.bigBar && !u.def?.boss) knock(u, ang, Math.min(18, 5 + ratio * 60));      // 大型 Boss 不被打退，只壓扁
      star(hx, hy, big ? 46 : 30, { color: big ? "#fff3c4" : "#fff" });
      if (big) { ring(hx, hy, 70, { color: "rgba(255,210,120,.9)", lw: 6, life: 380 }); burst(hx, hy, { n: 8, shape: "shard", color: ["#fff", u.def?.color || "#e8a83a"], ang, spread: 1.2, speed: 460, life: 420, size: 4, gravity: 600 }); }
    }
    burst(hx, hy, { n: big ? 12 : 6, color: o.color || ["#fff", "#ffd27a"], speed: big ? 380 : 260, life: 360, size: 3.2, ang, spread: 1.6 });
    shake(Math.min(0.5, 0.06 + ratio * 1.2) * (u.team === "player" ? 1.2 : 1));
    if (big && now() - lastStop > 220) hitstop(o.stop ?? 70);
  }

  // ===== 敵人倒下：碎成方塊、一圈衝擊環 =====
  function onDeath(u) {
    if (!u || u.team === "player") return;
    const col = u.def?.color || "#8a8478", r = u.r || 22;
    flash(u, 260);
    burst(u.x, u.y, { n: 16, shape: "shard", color: [col, "#fff", "#1d1d1f"], speed: 420, life: 620, size: Math.min(7, 3 + r / 12), gravity: 520 });
    burst(u.x, u.y, { n: 10, shape: "dust", color: ["rgba(60,50,40,.35)", "rgba(255,255,255,.6)"], speed: 140, life: 700, size: 7 });
    ring(u.x, u.y, r * 2.6, { color: "rgba(255,255,255,.95)", lw: 6, life: 460 });
    shake(0.22);
    if (now() - lastStop > 220) hitstop(60);
  }

  // ===== 自機施放技能（battle.js 的 cast 事件）：每個角色有自己的顏色、粒子 =====
  //   普攻：小小的預備動作＋往出手方向撲一下；技能：腳下的光環＋粒子；大招：壓暗、聚氣、閃光、衝擊環、橫幅
  const STYLE = {
    bastian: { shape: "shard", color: ["#9a6a2a", "#e8c070", "#fff"] },
    cangyou: { shape: "wisp", color: ["rgba(31,58,138,.55)", "rgba(120,200,255,.6)", "#fff"] },
    firsler: { shape: "feather", color: ["#c2477a", "#ffb0d0", "#fff"] },
    guan: { shape: "dust", color: ["#2f6fd6", "#1d1d1f", "#fff"] },
    hoffman: { shape: "shard", color: ["#a8784e", "#d8b070", "#5a4a3a"] },
    ilshu: { shape: "wisp", color: ["rgba(58,45,112,.65)", "rgba(20,14,30,.6)", "#b8a8ff"] },
    marika: { shape: "spark", color: ["#d8402a", "#ffb84a", "#fff3c4"] },
    miyahime: { shape: "feather", color: ["#e8e0d0", "#c8142a", "#fff"] },
    phantom: { shape: "wisp", color: ["rgba(122,63,176,.6)", "rgba(20,10,30,.55)", "#e0c0ff"] },
    vivilla: { shape: "dust", color: ["#3d9a5b", "#c8e8a0", "#f4e6c0"] },
    youyan: { shape: "shard", color: ["#8a0f14", "#1d1d1f", "#ff2a3a"] },
    zhimeng: { shape: "feather", color: ["#9a4aa0", "#1e0b5a", "#f4e0f0"] },      // 織夢：紫色的花瓣
  };
  const scrB = { banner: null };
  function onCast(u, o = {}) {
    if (!u) return;
    const S = STYLE[o.char] || { shape: "spark", color: [o.color || "#fff", "#fff"] }, col = o.color || S.color[0], ang = o.ang ?? -Math.PI / 2;
    if (o.kind === "basic") {
      if (!o.bespoke) { squash(u, 0.9, 1.12, 260); nudge(u, ang, 9, { back: 4, pre: 50 }); }
      burst(u.x + Math.cos(ang) * 26, u.y + Math.sin(ang) * 26, { n: 5, shape: S.shape, color: S.color, ang, spread: 0.8, speed: 300, life: 300, size: 3, delay: 0.05 });
      return;
    }
    if (o.kind === "skill") {
      squash(u, 1.12, 0.88, 320);
      ring(u.x, u.y, 64, { color: col, lw: 5, life: 420 });
      burst(u.x, u.y, { n: 12, shape: S.shape, color: S.color, speed: 240, life: 520, size: 4 });
      if (o.ang != null) burst(u.x, u.y, { n: 6, shape: "spark", color: ["#fff", col], ang, spread: 0.6, speed: 420, life: 280, size: 3 });
      shake(0.08);
      return;
    }
    // 大招
    dim(0.6, 700, 260);
    burst(u.x, u.y, { n: 26, shape: S.shape, color: S.color, toward: true, radius: 150, speed: 520, life: 300, size: 4 });     // 聚氣
    squash(u, 0.8, 1.25, 260);
    if (o.banner) scrB.banner = { name: o.name || "", who: o.who || "", col, t0: now() };      // 橫幅：使用者 11/26 說先不用（傳 banner: true 才會出現）
    at(0.26, () => {
      squash(u, 1.35, 0.72, 460);
      flashScreen(col, 240, 0.32);
      ring(u.x, u.y, 160, { color: col, lw: 9, life: 520 });
      ring(u.x, u.y, 240, { color: "rgba(255,255,255,.9)", lw: 4, life: 640, delay: 0.06 });
      burst(u.x, u.y, { n: 30, shape: S.shape, color: S.color, speed: 520, life: 700, size: 5 });
      shake(0.42);
      hitstop(80);
    });
  }
  // 大招的橫幅：從左邊切進來、停一下、往右滑出（畫在畫面最上層）
  function drawBanner(ctx, w, h) {
    const b = scrB.banner; if (!b) return;
    const t = (now() - b.t0) / 1000, D = 1.15;
    if (t > D) { scrB.banner = null; return; }
    const inK = E.outExpo(Math.min(1, t / 0.18)), outK = t > D - 0.22 ? E.inCubic((t - (D - 0.22)) / 0.22) : 0;
    const y = h * 0.36, bh = 74, x0 = -w * (1 - inK) + w * 1.1 * outK;
    ctx.save(); ctx.translate(x0, 0);
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = "#1d1d1f"; ctx.beginPath(); ctx.moveTo(-40, y - bh / 2 - 6); ctx.lineTo(w + 40, y - bh / 2 + 10); ctx.lineTo(w + 40, y + bh / 2 + 10); ctx.lineTo(-40, y + bh / 2 - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.col; ctx.beginPath(); ctx.moveTo(-40, y - bh / 2 + 2); ctx.lineTo(w + 40, y - bh / 2 + 18); ctx.lineTo(w + 40, y - bh / 2 + 24); ctx.lineTo(-40, y - bh / 2 + 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-40, y + bh / 2 - 14); ctx.lineTo(w + 40, y + bh / 2 + 2); ctx.lineTo(w + 40, y + bh / 2 + 6); ctx.lineTo(-40, y + bh / 2 - 10); ctx.closePath(); ctx.fill();
    // 速度線
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const yy = y - bh / 2 + 14 + i * 6.5, xx = ((i * 197 + t * 1800) % (w + 300)) - 150; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 120, yy + 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const tx = w / 2 + (1 - E.outCubic(Math.min(1, t / 0.5))) * 60;
    if (b.who) { ctx.font = "bold 14px 'Noto Sans TC', sans-serif"; ctx.fillStyle = b.col; ctx.fillText(b.who, tx - 4, y - 30); }
    ctx.font = "900 34px 'Noto Sans TC', sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = b.col; ctx.strokeText(b.name, tx, y + 8); ctx.fillStyle = "#fff"; ctx.fillText(b.name, tx, y + 8);
    ctx.restore();
  }
  // 延遲執行（配合事件的 delay）
  const at = (sec, fn) => (sec > 0 ? setTimeout(fn, sec * 1000) : fn());

  R.Juice = { E, tween, update, shake, offset, hitstop, frozen, squash, flash, nudge, unit, burst, drawParticles, dim, flashScreen, drawScreen, onDamage, onDeath, onCast, STYLE, ring, star, fuda, jitter, hurt, knock, hpGhost, at, _dbg: () => ({ tweens: tweens.length, parts: parts.length, trauma, stopUntil }) };
})();
