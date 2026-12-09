/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/enemy-art-lb.js": "20261206180851" });
// #LB51726 洛比遊戲秀・最後一個遊戲的戰鬥造型和背景（使用者 11/29 的圖）
//   lbRobbie：羽化失敗的蝴蝶（js/lb51726-art.js 的 moth），背上勾著威亞（從天花板垂下來的鋼索）；摔暈時躺在地上
//   lbCannon 大麻煩：灰色的四節，上面三節各有一個標誌（藍底白色驚嘆號、紅色禁止、黃色警告三角形）和兩側的砲管，最下面是臉（黑色的眼睛、張開的嘴）
//   lbScorp 壞心眼：紫色的四節，每節有深紫色的橢圓和兩側的尖刺，最下面的臉是 V 字的眼睛，長出一根像蠍尾的尖刺
//   lbSaw 轉不停：橘色的菱形頭（黃邊）、一圈長著紅色鋸齒的鏈條、底下一個小菱形的臉（皺眉）
//   lbRedGuard 新守衛：紅色的三節，每張臉都有睜開的黑眼睛（紅色瞳孔）和咧開的嘴、白色的牙
(function () {
  const R = (window.RPG = window.RPG || {});
  const A = (R.EnemyArt = R.EnemyArt || {});
  const T = (R.Terrains = R.Terrains || {});
  const arts = new WeakMap();
  const art = (ctx) => { let a = arts.get(ctx); if (!a) { a = R.LbArt(ctx); arts.set(ctx, a); } return a; };
  const alive = (ctx, u) => { ctx.globalAlpha = u.alive === false ? 0.3 : 1; };
  function circ(ctx, x, y, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
  function bar(ctx, x, y, w, k, col, label) {
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10);
    ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * Math.max(0, k), 6);
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px 'Noto Sans TC', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(label, x, y - 3);
  }

  // ===== 洛比 =====
  A.lbRobbie = (ctx, u, p, now) => {
    const S = u.state || {}, air = S.air !== false, dir = Math.cos(u.facing ?? 0) >= 0 ? 1 : -1, s = 0.42;
    const lift = air ? 70 + Math.sin(now / 500) * 8 : 0, x = p.x, y = p.y - lift;
    ctx.save(); alive(ctx, u);
    ctx.fillStyle = `rgba(0,0,0,${air ? 0.18 : 0.35})`; ctx.beginPath(); ctx.ellipse(p.x, p.y + 30, 70, 16, 0, 0, Math.PI * 2); ctx.fill();
    if (air) {
      // 威亞：從天花板垂下來，勾在背上
      const k = (S.wire ?? 1) / (S.wireMax || 1), ax = x - dir * 10, ay = y - 30;
      ctx.strokeStyle = k > 0.35 ? "#c8ccd4" : "#e8a0a0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax + Math.sin(now / 700) * 6, 0); ctx.lineTo(ax, ay); ctx.stroke();
      if (k < 0.5) for (let i = 0; i < 4; i++) { const fy = ay * (0.2 + i * 0.18); ctx.strokeStyle = "#e8a0a0"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax, fy); ctx.lineTo(ax + (i % 2 ? 8 : -8), fy + 6); ctx.stroke(); }
      ctx.fillStyle = "#5a5a62"; ctx.fillRect(ax - 6, ay - 4, 12, 10);
      // 攻擊的動作（js/ai-lbrobbie.js 的 anim）：蓄力（紅框倒數）→ 打下去 → 收回來
      const an = S.anim && now < S.anim.end ? S.anim : null;
      const wind = an ? Math.min(1, (now - an.t0) / Math.max(1, an.hit - an.t0)) : 0;       // 0～1：蓄力
      const st = an && now >= an.hit ? (now - an.hit) / (an.end - an.hit) : -1;                 // 0～1：打出去、收回來
      const out = st < 0 ? 0 : st < 0.25 ? st / 0.25 : Math.max(0, 1 - (st - 0.4) / 0.6);       // 伸出去的程度
      let o = { dir, neck: 0.8, wing: 1, look: 0.4, spit: 0.6 }, bx = x, by = y;
      if (an?.kind === "prob") o = { dir, neck: 0.8 - wind * 0.45 + out * 0.6, wing: 1, look: 0.4 + out * 0.4, spit: st < 0 ? 0.6 - wind * 0.55 : 0.05 + out };   // 口器收回去蓄力，再一起吐出去
      if (an?.kind === "dive") { o = { dir, neck: 0.5, wing: st < 0 ? 1 - wind * 0.8 : 0.2 + out * 0.8, look: 0.8, spit: 0.3 }; by -= wind * 18 * (st < 0 ? 1 : 1 - out); bx -= Math.cos(an.ang) * wind * 20 * (st < 0 ? 1 : 0); }   // 收起翅膀、往後一縮
      if (an?.kind === "sting" || an?.kind === "saw") { o.neck = 0.8 + out * 0.2; o.look = 0.6; }
      const head = art(ctx).moth(bx, by, s, now, o);
      // 三根口器真的吐出去：從頭朝三個方向伸長
      if (an?.kind === "prob" && st >= 0 && head) {
        for (let i = 0; i < (an.n || 3); i++) {
          // 口器從嘴裡伸出去，尖端沿著紅框（從洛比腳下的中心出發的直線）一路刺到底
          const a = an.ang + (i - 1) * (an.spread || 0.3), L = (an.len || 500) * out;
          if (L < 4) continue;
          const ex = p.x + Math.cos(a) * L, ey = p.y + Math.sin(a) * L;
          ctx.strokeStyle = "#c8102a"; ctx.lineWidth = 7 - i % 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(head.x, head.y);
          const mx = (head.x + ex) / 2 + Math.cos(a + Math.PI / 2) * Math.sin(now / 60 + i) * 14, my = (head.y + ey) / 2 + Math.sin(a + Math.PI / 2) * Math.sin(now / 60 + i) * 14;
          ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
          ctx.strokeStyle = "#ffb0b8"; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      // 手上的武器：攻擊的時候跟著動作
      const hx = bx + dir * 20, hy = by + 62, wpn = an && (an.kind === "sting" || an.kind === "saw") ? an.weapon : S.weapon;
      if (wpn === "lbScorp") {
        if (an?.kind === "sting") {
          // 壞心眼：往後拉（蓄力）→ 轉向目標、毒尾刺出去（很長的直線）→ 收回來
          const aim = an.ang - Math.PI / 2, back = (st < 0 ? wind : 1 - Math.min(1, st * 4)) * -dir * 0.9;
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(st < 0 ? back * (0.6 + 0.4 * Math.sin(now / 50) * wind * 0.2) : aim * Math.min(1, out * 2 + 0.3)); drawScorp(ctx, 0, 0, 0.55, now, true); ctx.restore();
          if (st >= 0 && out > 0.02) {
            const L = (an.len || 600) * out, tx = hx + Math.cos(an.ang) * (40 + L), ty = hy + Math.sin(an.ang) * (40 + L);
            ctx.strokeStyle = "#6a2a5a"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hx + Math.cos(an.ang) * 40, hy + Math.sin(an.ang) * 40); ctx.lineTo(tx, ty); ctx.stroke();
            ctx.strokeStyle = "#a04aa0"; ctx.lineWidth = 4; ctx.stroke();
            const n = Math.floor(L / 34); for (let k = 1; k <= n; k++) { const qx = hx + Math.cos(an.ang) * (40 + k * 34), qy = hy + Math.sin(an.ang) * (40 + k * 34); circ(ctx, qx, qy, 6, "#a04aa0", "#6a2a5a", 2); }
            ctx.save(); ctx.translate(tx, ty); ctx.rotate(an.ang); ctx.fillStyle = "#3a0a30"; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-6, -11); ctx.lineTo(-6, 11); ctx.closePath(); ctx.fill(); ctx.restore();
          }
        } else drawScorp(ctx, hx, hy, 0.55, now, true);
      }
      if (wpn === "lbSaw") {
        if (an?.kind === "saw") {
          // 轉不停：舉高（蓄力，轉得越來越快）→ 甩到紅圈上 → 拉回手上；鏈條連著手
          let sx = hx, sy = hy - 2 - wind * 70;
          if (st >= 0) { const go = Math.min(1, st / 0.2), ret = st > 0.55 ? (st - 0.55) / 0.45 : 0, e = go * (1 - ret); sx = hx + ((an.tx ?? hx) - hx) * e; sy = (hy - 70) + (((an.ty ?? hy) - 50) - (hy - 70)) * e; }
          ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(hx, hy - 10); ctx.lineTo(sx, sy); ctx.stroke(); ctx.setLineDash([]);
          drawSaw(ctx, sx, sy, 0.5, now * (1 + wind * 2), true);
          if (st >= 0 && st < 0.6) { ctx.strokeStyle = `rgba(248,200,32,${0.8 - st})`; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = now / 40 + k; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 30, sy + 40 + Math.sin(a) * 12); ctx.lineTo(sx + Math.cos(a) * 52, sy + 40 + Math.sin(a) * 22); ctx.stroke(); } }   // 火花
        } else drawSaw(ctx, hx, hy - 2, 0.5, now, true);
      }
      bar(ctx, p.x, p.y - lift - 120, 120, k, k > 0.35 ? "#c8ccd4" : "#e85a5a", `威亞 ${S.wire ?? 0} / ${S.wireMax ?? 0}`);
    } else {
      // 摔暈了：翅膀垂下來，躺在地上；頭上轉著星星
      ctx.save(); ctx.translate(x, y + 10); ctx.rotate(dir * 0.35); art(ctx).moth(0, 0, s * 0.95, now, { dir, neck: 0.25, wing: 0.35, look: 1.2, spit: 0.1 }); ctx.restore();
      if (u.alive !== false) for (let i = 0; i < 3; i++) { const a = now / 300 + (i * Math.PI * 2) / 3; ctx.fillStyle = "#ffd84a"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", x + dir * 60 + Math.cos(a) * 34, y - 80 + Math.sin(a) * 10); }
      if (S.stun > 0) bar(ctx, p.x, p.y - 130, 120, 1, "#ffd84a", `摔暈了（傷害 ×1.5）`);
    }
    ctx.restore();
  };
  A.lbRobbie.top = 150;

  // ===== 大麻煩 =====
  function drawCannon(ctx, x, y, s, now, facing) {
    const segs = [-48, -16, 16];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    segs.forEach((sy, i) => {
      const rec = Math.max(0, Math.sin(now / 200 + i)) * 2;
      for (const side of [-1, 1]) { ctx.fillStyle = "#7a7a80"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2.5; const bx = side > 0 ? 14 - rec * side : -40 - rec * side; ctx.beginPath(); ctx.rect(bx, sy - 6, 26, 12); ctx.fill(); ctx.stroke(); }
      circ(ctx, 0, sy, 16, "#86868a", "#111", 2.5);
      if (i === 0) { ctx.fillStyle = "#3a50c8"; ctx.fillRect(-8, sy - 9, 16, 18); ctx.fillStyle = "#fff"; ctx.fillRect(-1.5, sy - 6, 3, 9); ctx.fillRect(-1.5, sy + 5, 3, 3); }
      if (i === 1) { ctx.strokeStyle = "#e8202a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, sy, 9, 0, Math.PI * 2); ctx.moveTo(-6, sy - 6); ctx.lineTo(6, sy + 6); ctx.stroke(); }
      if (i === 2) { ctx.fillStyle = "#f8e020"; ctx.beginPath(); ctx.moveTo(0, sy - 10); ctx.lineTo(10, sy + 8); ctx.lineTo(-10, sy + 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(-1.2, sy - 4, 2.4, 7); ctx.fillRect(-1.2, sy + 4.5, 2.4, 2); }
    });
    circ(ctx, 0, 50, 18, "#86868a", "#111", 2.5);
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(-7, 45, 4, 5, 0, 0, Math.PI * 2); ctx.ellipse(7, 45, 4, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 57, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    void facing;
  }
  A.lbCannon = (ctx, u, p, now) => { ctx.save(); alive(ctx, u); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 30, 34, 9, 0, 0, Math.PI * 2); ctx.fill(); drawCannon(ctx, p.x, p.y - 10, 0.8, now, u.facing); ctx.restore(); };
  A.lbCannon.top = 46;

  // ===== 壞心眼 =====
  function drawScorp(ctx, x, y, s, now, held) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    const sw = held ? Math.sin(now / 160) * 0.25 : 0;
    for (const [sy, r] of [[-66, 22], [-26, 21], [14, 23]]) {
      for (const side of [-1, 1]) { ctx.fillStyle = "#6a2a5a"; ctx.beginPath(); ctx.moveTo(side * r * 0.8, sy - 4); ctx.lineTo(side * (r + 16), sy - 2); ctx.lineTo(side * r * 0.8, sy + 6); ctx.fill(); }
      circ(ctx, 0, sy, r, "#a04aa0");
      ctx.strokeStyle = "#6a2a5a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, sy, 5, 9, 0.1, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, 0, sy + r, 5, "#6a2a5a");
    }
    circ(ctx, 0, 54, 22, "#a04aa0");
    ctx.strokeStyle = "#111"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-12, 46); ctx.lineTo(-5, 56); ctx.moveTo(12, 46); ctx.lineTo(5, 56); ctx.stroke();
    ctx.save(); ctx.translate(0, 70); ctx.rotate(sw); ctx.fillStyle = "#6a2a5a"; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(2, 56); ctx.lineTo(-2, 56); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  A.lbScorp = (ctx, u, p, now) => { ctx.save(); alive(ctx, u); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 26, 40, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 2 * 0.92); drawScorp(ctx, 0, 0, 0.55, now, false); ctx.restore(); };
  A.lbScorp.top = 30;

  // ===== 轉不停 =====
  function drawSaw(ctx, x, y, s, now, held) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    const run = held ? now / 40 : 0;
    // 鏈條（兩條長長的線，往下連到小菱形）＋紅色的鋸齒
    ctx.strokeStyle = "#e8202a"; ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 22, -20); ctx.lineTo(side * 22, 110); ctx.stroke();
      for (let k = 0; k < 9; k++) { const ty = -16 + ((k * 15 + run * side) % 130 + 130) % 130; ctx.beginPath(); ctx.moveTo(side * 22, ty); ctx.lineTo(side * 32, ty); ctx.moveTo(side * 32, ty - 4); ctx.lineTo(side * 32, ty + 4); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(-22, 110); ctx.quadraticCurveTo(0, 130, 22, 110); ctx.stroke();
    // 大菱形的頭
    ctx.fillStyle = "#f8842a"; ctx.strokeStyle = "#f8c820"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(42, -36); ctx.lineTo(0, 6); ctx.lineTo(-42, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 小菱形的臉（皺眉）
    ctx.beginPath(); ctx.moveTo(0, 108); ctx.lineTo(16, 124); ctx.lineTo(0, 140); ctx.lineTo(-16, 124); ctx.closePath(); ctx.fillStyle = "#f8842a"; ctx.fill(); ctx.strokeStyle = "#f8c820"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "#111"; ctx.lineWidth = 1.6; for (const ex of [-5, 5]) { ctx.beginPath(); ctx.ellipse(ex, 121, 2.6, 3.6, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-4, 131); ctx.quadraticCurveTo(0, 127, 4, 131); ctx.stroke();
    ctx.restore();
  }
  A.lbSaw = (ctx, u, p, now) => { ctx.save(); alive(ctx, u); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 24, 44, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 2 * 0.95); drawSaw(ctx, 0, -30, 0.5, now, false); ctx.restore(); };
  A.lbSaw.top = 30;

  // ===== 新守衛（紅色的、有眼睛的蓋德）=====
  function redFace(ctx, x, y, r, now, k) {
    circ(ctx, x, y, r, "#e8202a", "#8a0010", 3);
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(x - r * 0.05, y - r * 0.32, r * 0.42, r * 0.28, -0.15, 0, Math.PI * 2); ctx.fill();
    circ(ctx, x + r * 0.02 + Math.sin(now / 400 + k) * r * 0.08, y - r * 0.32, r * 0.15, "#e8202a");
    const open = 0.25 + 0.12 * Math.sin(now / 160 + k);
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.moveTo(x - r * 0.65, y + r * 0.08); ctx.quadraticCurveTo(x, y + r * (0.3 + open * 1.4), x + r * 0.66, y + r * 0.02); ctx.quadraticCurveTo(x, y + r * 0.2, x - r * 0.65, y + r * 0.08); ctx.fill();
    ctx.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { const t = i / 6, tx = x - r * 0.55 + t * r * 1.12; ctx.beginPath(); ctx.arc(tx, y + r * 0.14 + Math.sin(t * Math.PI) * r * 0.06, r * 0.06, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(tx, y + r * 0.1 + r * (0.3 + open * 1.4) * 0.55 * Math.sin(t * Math.PI), r * 0.055, 0, Math.PI * 2); ctx.fill(); }
  }
  A.lbRedGuard = (ctx, u, p, now) => {
    ctx.save(); alive(ctx, u);
    const ang = u.facing ?? Math.PI / 2, bx = -Math.cos(ang), by = -Math.sin(ang);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 22, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 2; i >= 0; i--) { const wob = Math.sin(now / 140 + i * 1.3) * 3; redFace(ctx, p.x + bx * i * 22, p.y + by * i * 22 - i * 4 + wob, 22 - i * 1.5, now, i); }
    ctx.restore();
  };
  A.lbRedGuard.top = 26;

  // ===== 攝影棚的背景（最後一個遊戲）=====
  T.lbStudio = {
    bg(g, W, H) {
      g.fillStyle = "#0c0a10"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#2a2430"; g.fillRect(40, 60, W - 80, H - 100);
      g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2; for (let x = 40; x < W - 40; x += 80) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x, H - 40); g.stroke(); }
      // 舞台中央的大圓圈（洛比的號碼牌顏色）
      g.strokeStyle = "rgba(248,224,96,.35)"; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, H / 2, 200, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(58,120,224,.3)"; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, H / 2, 160, 0, Math.PI * 2); g.stroke();
      // 上方的鋼架
      g.fillStyle = "#3a3a42"; g.fillRect(0, 0, W, 26);
      for (let x = 0; x < W; x += 40) { g.strokeStyle = "#1a1a20"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 26); g.moveTo(x + 40, 0); g.lineTo(x, 26); g.stroke(); }
    },
    draw(ctx, now, W, H) {
      // 掃來掃去的聚光燈
      for (let i = 0; i < 3; i++) { const x = W * (0.2 + i * 0.3) + Math.sin(now / 1400 + i * 2) * 160; const gr = ctx.createRadialGradient(x, H * 0.6, 10, x, H * 0.6, 170); gr.addColorStop(0, "rgba(255,240,180,.12)"); gr.addColorStop(1, "rgba(255,240,180,0)"); ctx.fillStyle = gr; ctx.fillRect(x - 170, H * 0.6 - 170, 340, 340); }
    },
  };
})();
