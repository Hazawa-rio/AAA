/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/drowned-king.js": "20261229052120" });
// #SC00999 被詛咒的沉沒王城：沉沒的國王的海浪、水、三叉戟特效（使用者 12/27：多點海浪、水、三叉戟的技能特效）
//   招式本身是 js/ai-bosses.js 的積木（kits.isDrownedKing）；這裡加：
//   ・新招「海神的三叉戟」（trident）：三叉戟朝你擲過來——三道並排的長條（三根尖），落點炸出一圈水花
//   ・所有國王的預告上面疊一層水：長條＝一波一波往前捲的浪、圓＝漩渦、半場＝整片大浪；打下來的瞬間噴出浪花和水珠
//   ・場地：地上一層慢慢流動的水紋
(function () {
  const R = (window.RPG = window.RPG || {});
  if (!R.CONFIG || !R.AI?.bossKit) return;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const MV = R.AI.bossKit.MOVES, alive = (b, u) => u.alive && !b.dead && b.phase !== "over";

  // ===== 新招：海神的三叉戟 =====
  MV.trident = async function (b, u, M, t) {
    b.enemySpend(u, M.ap);
    const w = M.words?.length ? M.words[Math.floor(Math.random() * M.words.length)] : null;
    b.say(w ? `${u.name}：「${w}」` : `${u.name} 擲出了${M.name}！`);
    const ang = Math.atan2(t.y - u.y, t.x - u.x), sp = ((M.spread || 14) * Math.PI) / 180, L = M.length || 900, once = { hit: false };
    u.state.trident = { ang, t0: performance.now(), dur: (M.reaction || 1) * 1000 + 400 };
    const prongs = [-sp, 0, sp].map((d) => b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: ang + d, length: L, width: M.width || 44, reaction: M.reaction || 1, noCover: true, waterFx: "prong" }, { base: M.base, label: `${u.name} 的${M.name}`, quiet: true, once, sound: M.sound }));
    await Promise.all(prongs);
    if (!alive(b, u)) return;
    // 落點（三叉戟插進地裡）炸出水花：一圈
    const ex = u.x + Math.cos(ang) * Math.min(L * 0.6, dist(u.x, u.y, t.x, t.y) + 40), ey = u.y + Math.sin(ang) * Math.min(L * 0.6, dist(u.x, u.y, t.x, t.y) + 40);
    await b.telegraph(u, { shape: "circle", x: ex, y: ey, radius: M.splash || 120, reaction: 0.45, burst: true, waterFx: "splash" }, { base: Math.round(M.base * 0.7), label: `${u.name} 的${M.name}（水花）`, quiet: true, sound: "sounds/slime-slam.mp3" });
  };

  // ===== 水的特效 =====
  const FX = [];
  const seen = new Map();
  function waterOverlay(c, t, now) {
    c.save();
    if (t.shape === "rect") {
      c.translate(t.x, t.y); c.rotate(t.ang);
      const L = t.length, W = t.width, k = 1 - Math.max(0, (t.deadline - performance.now()) / (t.total * 1000));
      c.beginPath(); c.rect(0, -W / 2, L, W); c.clip();
      c.fillStyle = `rgba(30,120,190,${0.18 + k * 0.22})`; c.fillRect(0, -W / 2, L, W);
      // 一波一波往前捲的浪：白色的浪頭
      c.strokeStyle = `rgba(230,250,255,${0.5 + k * 0.4})`; c.lineWidth = 3;
      for (let x = ((now / 4) % 60) - 60; x < L; x += 60) { c.beginPath(); for (let y = -W / 2; y <= W / 2; y += 6) { const xx = x + Math.sin(y / 9 + now / 200) * 6; y === -W / 2 ? c.moveTo(xx, y) : c.lineTo(xx, y); } c.stroke(); }
      if (t.waterFx === "prong") { c.fillStyle = `rgba(255,230,140,${0.3 + k * 0.5})`; c.fillRect(0, -3, L * k, 6); }
    } else if (t.shape === "circle") {
      c.translate(t.x, t.y);
      c.fillStyle = "rgba(30,120,190,.22)"; c.beginPath(); c.arc(0, 0, t.radius, 0, Math.PI * 2); c.fill();
      // 漩渦：螺旋線
      c.strokeStyle = "rgba(220,245,255,.7)"; c.lineWidth = 2.5;
      for (let arm = 0; arm < 3; arm++) { c.beginPath(); for (let s = 0; s < 40; s++) { const rr = (s / 40) * t.radius, a = s * 0.25 + arm * 2.09 + now / 260; s ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(0, 0); } c.stroke(); }
    }
    c.restore();
  }
  function spawnSplash(t) {
    const now = performance.now();
    if (t.shape === "rect") {
      const n = Math.max(6, Math.round(t.length / 70));
      for (let i = 0; i < n; i++) { const d = (i + 0.5) * (t.length / n), x = t.x + Math.cos(t.ang) * d, y = t.y + Math.sin(t.ang) * d; FX.push({ k: "crash", x, y, ang: t.ang, w: t.width, t0: now + i * 18, dur: 650 }); }
    } else if (t.shape === "circle") FX.push({ k: "ring", x: t.x, y: t.y, r: t.radius, t0: now, dur: 700 });
    for (let i = 0; i < 26; i++) { const x = t.shape === "circle" ? t.x : t.x + Math.cos(t.ang) * Math.random() * t.length, y = t.shape === "circle" ? t.y : t.y + Math.sin(t.ang) * Math.random() * t.length; FX.push({ k: "drop", x, y, vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 260, t0: now, dur: 800 }); }
  }
  function drawFx(c, now) {
    for (let i = FX.length - 1; i >= 0; i--) {
      const f = FX[i], k = (now - f.t0) / f.dur; if (k < 0) continue; if (k > 1) { FX.splice(i, 1); continue; }
      c.save();
      if (f.k === "crash") {        // 浪打下來：白色的浪花往兩側噴
        c.translate(f.x, f.y); c.rotate(f.ang + Math.PI / 2); c.globalAlpha = 1 - k;
        c.fillStyle = "rgba(240,252,255,.9)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * f.w * 0.3 * (0.6 + k), -k * 20, 14 * (1 - k * 0.5), 26 * (1 - k * 0.3), s * 0.5, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = "rgba(60,150,210,.5)"; c.beginPath(); c.ellipse(0, 0, f.w * 0.55, 10, 0, 0, Math.PI * 2); c.fill();
      } else if (f.k === "ring") {   // 水柱倒下：一圈往外擴的水環
        c.globalAlpha = 1 - k; c.strokeStyle = "rgba(220,245,255,.95)"; c.lineWidth = 8 * (1 - k) + 2; c.beginPath(); c.arc(f.x, f.y, f.r * (0.4 + k * 0.8), 0, Math.PI * 2); c.stroke();
        c.fillStyle = "rgba(50,140,210,.35)"; c.beginPath(); c.arc(f.x, f.y, f.r * (0.3 + k * 0.6), 0, Math.PI * 2); c.fill();
        if (k < 0.5) { c.fillStyle = `rgba(240,252,255,${0.8 - k})`; c.fillRect(f.x - 14, f.y - 160 * (1 - k * 2), 28, 160 * (1 - k * 2)); }
      } else {                       // 水珠
        const tt = k * f.dur / 1000; c.globalAlpha = 1 - k; c.fillStyle = "#cfefff";
        c.beginPath(); c.arc(f.x + f.vx * tt, f.y + f.vy * tt + 520 * tt * tt, 3.5, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }
  // 三叉戟：國王手上舉起來、擲出去時沿著方向飛
  function drawTrident(c, u, now) {
    const T = u.state?.trident; if (!T) return;
    const k = (now - T.t0) / T.dur; if (k > 1) { u.state.trident = null; return; }
    const d = Math.max(0, k - 0.6) / 0.4 * 520, x = u.x + Math.cos(T.ang) * (40 + d), y = u.y + Math.sin(T.ang) * (40 + d);
    c.save(); c.translate(x, y); c.rotate(T.ang); c.strokeStyle = "#e8c040"; c.fillStyle = "#e8c040"; c.lineWidth = 5; c.shadowColor = "#8af0e8"; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(-70, 0); c.lineTo(30, 0); c.stroke();
    for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(20, s * 14); c.lineTo(52, s * 14); c.stroke(); c.beginPath(); c.moveTo(52, s * 14 - 6); c.lineTo(64, s * 14); c.lineTo(52, s * 14 + 6); c.fill(); }
    c.beginPath(); c.moveTo(20, -14); c.lineTo(20, 14); c.stroke();
    c.restore();
  }

  const room = R.CONFIG.rooms.isField, v = room?.variants?.drownedKing;
  if (v) {
    Object.assign(v, {
      drawUnder(ctx, now, B) {
        room.drawUnder.call(this, ctx, now, B);
        // 地上一層慢慢流動的水紋
        const A = B.cfg.arena; ctx.save(); ctx.strokeStyle = "rgba(170,230,245,.25)"; ctx.lineWidth = 2;
        for (let y = 30; y < A.h; y += 52) { ctx.beginPath(); for (let x = 0; x <= A.w; x += 24) { const yy = y + Math.sin(x / 70 + now / 700 + y) * 7; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
        ctx.restore();
      },
      drawRoom(ctx, now, B) {
        const king = B.units.find((x) => x.kind === "isDrownedKing");
        const live = new Set();
        for (const t of B.threats || []) {
          if (t.owner?.kind !== "isDrownedKing" && t.owner?.kind !== "isDrowned") continue;
          live.add(t); if (!seen.has(t)) seen.set(t, 1);
          waterOverlay(ctx, t, now);
        }
        for (const t of [...seen.keys()]) if (!live.has(t)) { seen.delete(t); if (!t.cancelled && B.phase !== "over") spawnSplash(t); }
        if (king) drawTrident(ctx, king, now);
        drawFx(ctx, now);
      },
    });
    v.help = (v.help || "") + "<br>・海神的三叉戟：三根尖並排刺過來（站在尖和尖的縫隙），插進地裡炸出一圈水花";
  }
})();
