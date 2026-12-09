/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/lb51726-art.js": "20261206180851" });
// #LB51726 洛比遊戲秀：洛比的造型（地圖、戰鬥共用）
//   R.LbArt(ctx) → { ROB, robbie（參加券上的洛比／布偶裝）, robFace, moth（羽化失敗的蝴蝶）, MOTH_HEAD }
(function () {
  const R = (window.RPG = window.RPG || {});
  R.LbArt = function (ctx) {
      const ROB = { y: "#f8e060", b: "#3a78e0", ink: "#111" };
      function robbie(x, y, s, now, o = {}) {
        const f = o.face || "happy", sh = (k) => Math.sin(now / 320 + k) * 3 * s;
        const segs = [
          { x: x + sh(0), y: y - 30 * s, r: 30 * s, k: "ring" },
          { x: x - 3 * s + sh(1), y: y - 87 * s, r: 28.5 * s, k: "ring" },
          { x: x + 2 * s + sh(2), y: y - 143 * s, r: 30 * s, k: "split" },
        ];
        const hx = x + 8 * s + sh(3), hy = y - 200 * s, hr = 30 * s;   // 照參加券上的洛比（使用者 11/29）
        ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y, 34 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ROB.ink; ctx.lineWidth = 3 * s;
        for (const g of segs) {
          ctx.lineWidth = 4.5 * s; ctx.strokeStyle = ROB.ink;
          if (g.k === "split") {
            ctx.fillStyle = ROB.b; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = ROB.y; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.arc(g.x, g.y, g.r, 0.11, 1.35); ctx.closePath(); ctx.fill();
            ctx.lineWidth = 4.5 * s; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.stroke();
          } else {
            ctx.fillStyle = ROB.y; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = ROB.b; ctx.lineWidth = 4.5 * s; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * 0.44, 0, Math.PI * 2); ctx.stroke();
          }
        }
        if (f === "crack") { ctx.strokeStyle = ROB.ink; ctx.lineWidth = 1.2 * s; const g = segs[2]; ctx.beginPath(); ctx.moveTo(g.x + 8 * s, g.y - 26 * s); ctx.lineTo(g.x + 2 * s, g.y - 6 * s); ctx.lineTo(g.x + 10 * s, g.y + 6 * s); ctx.lineTo(g.x + 4 * s, g.y + 26 * s); ctx.moveTo(segs[1].x + 12 * s, segs[1].y - 24 * s); ctx.lineTo(segs[1].x + 6 * s, segs[1].y - 2 * s); ctx.stroke(); }
        ctx.fillStyle = ROB.y; ctx.strokeStyle = ROB.ink;
        // 頭
        ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.stroke();
        if (!o.back) robFace(hx, hy, hr, s, f, now);
        ctx.restore();
      }
      function robFace(hx, hy, hr, s, f, now) {
        const k = ctx; k.lineWidth = 2.5 * s; k.strokeStyle = ROB.ink; k.fillStyle = ROB.ink;
        const cheeks = () => { k.fillStyle = ROB.b; k.beginPath(); k.arc(hx - hr * 0.6, hy + hr * 0.1, hr * 0.2, 0, Math.PI * 2); k.arc(hx + hr * 0.55, hy + hr * 0.2, hr * 0.2, 0, Math.PI * 2); k.fill(); k.fillStyle = ROB.ink; };
        if (f === "happy") {
          cheeks();
          for (const ex of [-0.38, 0.22]) { k.beginPath(); k.arc(hx + ex * hr, hy - hr * 0.3, hr * 0.16, Math.PI * 1.1, Math.PI * 1.9); k.stroke(); }
          k.fillStyle = ROB.b; k.beginPath(); k.moveTo(hx - hr * 0.4, hy + hr * 0.15); k.quadraticCurveTo(hx, hy + hr * 0.75, hx + hr * 0.3, hy + hr * 0.1); k.closePath(); k.fill(); k.stroke();
        } else if (f === "surprise") {
          cheeks(); k.fillStyle = ROB.ink;
          for (const ex of [-0.3, 0.25]) { k.beginPath(); k.ellipse(hx + ex * hr, hy - hr * 0.28, hr * 0.09, hr * 0.17, 0, 0, Math.PI * 2); k.fill(); }
          k.fillStyle = ROB.b; k.beginPath(); k.ellipse(hx - hr * 0.08, hy + hr * 0.35, hr * 0.2, hr * 0.15, -0.2, 0, Math.PI * 2); k.fill(); k.stroke();
        } else if (f === "cry") {
          cheeks(); k.lineWidth = 2.5 * s;
          k.beginPath(); k.moveTo(hx - hr * 0.55, hy - hr * 0.5); k.lineTo(hx - hr * 0.15, hy - hr * 0.3); k.moveTo(hx + hr * 0.5, hy - hr * 0.5); k.lineTo(hx + hr * 0.1, hy - hr * 0.3); k.stroke();
          k.fillStyle = ROB.b; k.beginPath(); k.moveTo(hx - hr * 0.3, hy + hr * 0.5); k.quadraticCurveTo(hx - hr * 0.05, hy, hx + hr * 0.2, hy + hr * 0.5); k.closePath(); k.fill(); k.stroke();
          const dr = ((now / 600) % 1) * hr * 0.5; k.strokeStyle = "#4ae0f0"; k.lineWidth = 2.5 * s;
          for (const ex of [-0.3, 0.3]) { k.beginPath(); k.moveTo(hx + ex * hr, hy - hr * 0.2); k.lineTo(hx + ex * hr, hy + hr * 0.4 + dr); k.stroke(); }
        } else if (f === "grin") {
          for (const ex of [-0.38, 0.32]) { k.fillStyle = "#fff"; k.beginPath(); k.arc(hx + ex * hr, hy - hr * 0.32, hr * 0.26, 0, Math.PI * 2); k.fill(); k.stroke(); k.lineWidth = 1.2 * s; k.beginPath(); for (let t = 0; t < 14; t += 0.3) { const rr = t * hr * 0.016, a = t + now / 150; k.lineTo(hx + ex * hr + Math.cos(a) * rr, hy - hr * 0.32 + Math.sin(a) * rr); } k.stroke(); k.lineWidth = 2.5 * s; }
          k.fillStyle = "#fff"; k.beginPath(); k.moveTo(hx - hr * 0.62, hy + hr * 0.05); k.quadraticCurveTo(hx, hy + hr * 0.9, hx + hr * 0.75, hy - hr * 0.05); k.quadraticCurveTo(hx + hr * 0.05, hy + hr * 0.2, hx - hr * 0.62, hy + hr * 0.05); k.fill(); k.stroke();
          k.lineWidth = 1.2 * s; for (let i = -3; i <= 3; i++) { const tx = hx + i * hr * 0.17; k.beginPath(); k.moveTo(tx, hy + hr * 0.12); k.lineTo(tx + hr * 0.02, hy + hr * 0.55 - Math.abs(i) * hr * 0.06); k.stroke(); }
        } else {   // teeth／crack：黑洞一樣的眼睛
          for (const [ex, er] of [[-0.38, 0.24], [0.32, 0.22]]) { k.fillStyle = ROB.ink; k.beginPath(); k.ellipse(hx + ex * hr, hy - hr * 0.3, hr * er, hr * er * 1.2, 0.3, 0, Math.PI * 2); k.fill(); }
          if (f === "teeth") {
            k.fillStyle = ROB.ink; k.beginPath(); k.moveTo(hx - hr * 0.62, hy + hr * 0.05); k.quadraticCurveTo(hx, hy + hr * 0.95, hx + hr * 0.75, hy - hr * 0.05); k.quadraticCurveTo(hx + hr * 0.05, hy + hr * 0.2, hx - hr * 0.62, hy + hr * 0.05); k.fill();
            k.fillStyle = "#fff"; for (let r = 0; r < 3; r++) for (let i = -3; i <= 3; i++) { const tx = hx + i * hr * 0.15 + (r % 2) * hr * 0.07, ty = hy + hr * (0.18 + r * 0.14); if (Math.abs(i) > 3 - r) continue; k.beginPath(); k.moveTo(tx - hr * 0.05, ty); k.lineTo(tx + hr * 0.05, ty); k.lineTo(tx, ty + hr * 0.1); k.fill(); }
          } else {
            k.lineWidth = 1.2 * s; k.beginPath(); k.moveTo(hx - hr * 0.1, hy - hr); k.lineTo(hx - hr * 0.2, hy - hr * 0.5); k.lineTo(hx - hr * 0.05, hy - hr * 0.3); k.lineTo(hx - hr * 0.25, hy + hr * 0.2); k.moveTo(hx + hr * 0.6, hy + hr * 0.1); k.lineTo(hx + hr * 0.3, hy + hr * 0.3); k.lineTo(hx + hr * 0.4, hy + hr * 0.7); k.moveTo(hx - hr * 0.8, hy + hr * 0.3); k.lineTo(hx - hr * 0.5, hy + hr * 0.45); k.stroke();
          }
        }
      }
      // ===== 恐怖形象：羽化失敗的蝴蝶（使用者 11/28，shots/ref-sj/lb-robbie-7.png）=====
      //   長長的脖子把頭高高抬起、從嘴裡吐出三根口器；背上是殘缺的翅膀；灰色細長的身體、末端沾紅的細長腳；身上還黏著撐破的洛比外皮。
      //   面向右（o.dir＝-1 面向左）；(x, y)＝腹部中心；o.neck＝脖子伸出來的程度（0～1）、o.wing＝翅膀張開的程度；回傳頭的世界座標（追逐戰用頭判定）
      const MOTH_HEAD = { x: 175, y: -215 };
      function moth(x, y, s, now, o = {}) {
        const t = now / 1000, red = "#8a0018", red2 = "#c8102a", gray = "#86868a", pale = "#c8c8cc";
        const neck = o.neck ?? 1, wing = o.wing ?? 1;
        const dir = o.dir || 1;
        ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
        if (o.alpha != null) ctx.globalAlpha = o.alpha;
        const leg = (bx, side, i) => {   // 細長的腳：髖 → 高高的膝 → 沾紅的腳尖
          const ph = t * 8 + i * 1.9 + (side > 0 ? 0 : Math.PI), lift = Math.max(0, Math.sin(ph)) * 22, sw = Math.cos(ph) * 26;
          const kx = bx + 18 + sw * 0.4, ky = -58 - lift * 0.4 + side * 8, fx = bx + 40 + sw, fy = 150 - lift + side * 12;
          const mx = fx - (fx - kx) * 0.22, my = fy - (fy - ky) * 0.22;
          ctx.strokeStyle = side > 0 ? "#9a9aa0" : pale; ctx.lineWidth = side > 0 ? 3.5 : 4.5;
          ctx.beginPath(); ctx.moveTo(bx, 6); ctx.lineTo(kx, ky); ctx.lineTo(mx, my); ctx.stroke();
          ctx.lineWidth = 1.2; for (let h = 0.3; h < 0.9; h += 0.2) { const hx = kx + (mx - kx) * h, hy = ky + (my - ky) * h; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 6, hy - 3); ctx.stroke(); }
          ctx.fillStyle = pale; ctx.beginPath(); ctx.arc(kx, ky, 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = red; ctx.lineWidth = side > 0 ? 4 : 5.5; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(fx, fy); ctx.stroke();
        };
        // 遠側的腳
        [-60, 0, 50].forEach((bx, i) => leg(bx, 1, i));
        // 殘缺的翅膀（遠側：只剩一截）
        const fl = Math.sin(t * 11) * 0.06 * wing + (1 - wing) * 0.9;
        ctx.save(); ctx.translate(30, -28); ctx.rotate(-0.5 + fl);
        ctx.fillStyle = "#5a0010"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60 * wing, -50 * wing); ctx.lineTo(-42 * wing, -30 * wing); ctx.lineTo(-70 * wing, -18 * wing); ctx.lineTo(-30 * wing, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
        // 腹部（分節）
        ctx.fillStyle = gray; ctx.strokeStyle = pale; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-150, 6); ctx.quadraticCurveTo(-90, -46, 20, -36); ctx.quadraticCurveTo(70, -20, 60, 14); ctx.quadraticCurveTo(-40, 42, -150, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#6a6a70"; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const sx = -130 + i * 26; ctx.beginPath(); ctx.moveTo(sx, -24 + Math.abs(i - 3) * 3); ctx.quadraticCurveTo(sx + 6, 0, sx, 22 - Math.abs(i - 3) * 3); ctx.stroke(); }
        ctx.fillStyle = "#bdbdc2"; ctx.beginPath(); ctx.ellipse(-20, 10, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
        // 胸部（毛茸茸）
        ctx.fillStyle = "#9a9aa0"; ctx.beginPath(); ctx.arc(62, -18, 30, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pale; ctx.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(62 + Math.cos(a) * 26, -18 + Math.sin(a) * 26); ctx.lineTo(62 + Math.cos(a) * 34, -18 + Math.sin(a) * 34 + Math.sin(t * 5 + i) * 2); ctx.stroke(); }
        // 撐破的洛比外皮：黃色的碎片還黏在身上（有一塊帶著藍色圓圈），黑色的滲液往下滴
        const shell = (px, py, r, a0, a1, ring) => { ctx.fillStyle = ROB.y; ctx.strokeStyle = ROB.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, r, a0, a1); ctx.lineTo(px + Math.cos((a0 + a1) / 2) * r * 0.35, py + Math.sin((a0 + a1) / 2) * r * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); if (ring) { ctx.strokeStyle = ROB.b; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, r * 0.5, a0 + 0.2, a1 - 0.2); ctx.stroke(); } };
        shell(-110, 4, 30, 2.0, 3.4, true); shell(-40, -8, 26, -2.4, -1.2, false); shell(30, 4, 22, 0.4, 1.7, false);
        ctx.strokeStyle = "rgba(40,0,8,.85)"; ctx.lineWidth = 2.5; for (const [dx, ph] of [[-96, 0], [-30, 1.3], [40, 2.4]]) { const dl = 10 + ((t * 30 + ph * 20) % 30); ctx.beginPath(); ctx.moveTo(dx, 22); ctx.lineTo(dx + 1, 22 + dl); ctx.stroke(); ctx.fillStyle = "rgba(40,0,8,.85)"; ctx.beginPath(); ctx.arc(dx + 1, 24 + dl, 2.5, 0, Math.PI * 2); ctx.fill(); }
        // 殘缺的翅膀（近側）：破洞、撕裂的邊、亮紅色的翅脈；有氣無力地拍
        ctx.save(); ctx.translate(40, -36); ctx.rotate(-0.25 + fl * 1.4); ctx.scale(wing, wing);
        ctx.fillStyle = red; ctx.beginPath(); ctx.moveTo(0, 0);
        const edge = [[-30, -70], [-52, -112], [-78, -96], [-92, -140], [-118, -118], [-140, -126], [-150, -92], [-128, -70], [-160, -52], [-130, -30], [-150, -6], [-100, 6], [-60, 14]];
        edge.forEach(([ex, ey], i) => ctx.lineTo(ex + Math.sin(t * 6 + i) * 2, ey + Math.cos(t * 5 + i) * 2));
        ctx.closePath();
        ctx.moveTo(-70, -60); ctx.arc(-80, -60, 10, 0, Math.PI * 2, true);       // 破洞
        ctx.moveTo(-112, -40); ctx.ellipse(-118, -40, 8, 13, 0.4, 0, Math.PI * 2, true);
        ctx.moveTo(-40, -30); ctx.arc(-46, -30, 5, 0, Math.PI * 2, true);
        ctx.fill("evenodd");
        ctx.strokeStyle = red2; ctx.lineWidth = 2.2;
        for (const [ex, ey] of [[-88, -132], [-140, -110], [-150, -60], [-140, -10]]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(ex * 0.5, ey * 0.5 + 10, ex * 0.92, ey * 0.92); ctx.stroke(); }
        ctx.fillStyle = "#3a0008"; ctx.beginPath(); ctx.moveTo(-150, -92); ctx.lineTo(-166, -70); ctx.lineTo(-146, -76); ctx.fill();  // 撕下來還連著的一角
        ctx.restore();
        // 近側的腳
        [-60, 0, 50].forEach((bx, i) => leg(bx + 8, -1, i + 3));
        // 長長的脖子：從胸口往前上方伸出去，一節一節；neck＝0 時縮在胸口
        const nx0 = 80, ny0 = -30, hx = nx0 + (MOTH_HEAD.x - nx0) * neck + Math.sin(t * 1.7) * 6 * neck, hy = ny0 + (MOTH_HEAD.y - ny0) * neck + Math.sin(t * 2.3) * 8 * neck;
        const cx1 = nx0 + 60 * neck, cy1 = ny0 - 10 * neck, cx2 = hx - 40 * neck, cy2 = hy + 90 * neck;
        for (let i = 0; i <= 14; i++) {
          const k = i / 14, u = 1 - k, px = u * u * u * nx0 + 3 * u * u * k * cx1 + 3 * u * k * k * cx2 + k * k * k * hx, py = u * u * u * ny0 + 3 * u * u * k * cy1 + 3 * u * k * k * cy2 + k * k * k * hy;
          ctx.fillStyle = i % 2 ? gray : "#9a9aa0"; ctx.beginPath(); ctx.arc(px, py, 11 - k * 4, 0, Math.PI * 2); ctx.fill();
          if (i % 3 === 1) { ctx.strokeStyle = pale; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(px - 5, py - 16); ctx.stroke(); }
        }
        // 頭：小小的、灰色、兩顆大黑眼、帶紅尖的羽狀觸角
        const ang = o.look ?? 0.25;
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
        for (const [ax, ay, ln] of [[-70, -80, 1], [-40, -100, 0.9], [-90, -50, 0.8]]) {
          const ex = ax * ln + Math.sin(t * 4 + ax) * 4, ey = ay * ln + Math.cos(t * 3 + ay) * 4;
          ctx.strokeStyle = "#8a8a8e"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(ex * 0.78, ey * 0.78); ctx.stroke();
          ctx.lineWidth = 1; for (let f = 0.25; f < 0.78; f += 0.1) { const fx = ex * f, fy = ey * f; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 6, fy + 3); ctx.moveTo(fx, fy); ctx.lineTo(fx + 3, fy - 6); ctx.stroke(); }
          ctx.strokeStyle = red; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(ex * 0.78, ey * 0.78); ctx.lineTo(ex, ey); ctx.stroke();
        }
        ctx.fillStyle = pale; ctx.beginPath(); ctx.moveTo(-20, -6); ctx.quadraticCurveTo(-10, -30, 12, -18); ctx.lineTo(24, 4); ctx.lineTo(10, 30); ctx.lineTo(-12, 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(14, -14, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(-4, -4, 3, 0, Math.PI * 2); ctx.arc(12, -16, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // 三根口器：從嘴裡吐出來（伸長、扭動，縮回去時捲成螺旋）；o.spit＝0～1
        const spit = o.spit ?? 1;
        const mx = hx + Math.cos(ang) * 16 - Math.sin(ang) * 22, my = hy + Math.sin(ang) * 16 + Math.cos(ang) * 22;
        for (let i = 0; i < 3; i++) {
          const ext = spit * (0.55 + 0.45 * Math.max(0, Math.sin(t * 2.6 + i * 2.1))), len = (90 + i * 35) * ext, base = 0.35 + (i - 1) * 0.45;
          ctx.strokeStyle = i === 1 ? "#e0e0e4" : "#cfcfd4"; ctx.lineWidth = 3.2 - i * 0.4; ctx.beginPath(); ctx.moveTo(mx, my);
          let px = mx, py = my, a = base;
          for (let k = 1; k <= 16; k++) { a = base + Math.sin(t * 5 + k * 0.6 + i) * 0.35 * (k / 16); px += Math.cos(a) * len / 16; py += Math.sin(a) * len / 16; ctx.lineTo(px, py); }
          // 末端：沒伸長的部分捲成螺旋，尖端是濕的紅
          const coil = (1 - ext) * 14 + 4;
          for (let k = 0; k < 12; k++) { const aa = a + k * 0.55, rr = coil * (1 - k / 14); ctx.lineTo(px + Math.cos(aa + Math.PI / 2) * rr - Math.cos(a + Math.PI / 2) * coil, py + Math.sin(aa + Math.PI / 2) * rr - Math.sin(a + Math.PI / 2) * coil); }
          ctx.stroke();
          ctx.fillStyle = red2; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        return { x: x + hx * s * dir, y: y + hy * s };
      }
      return { ROB, robbie, robFace, moth, MOTH_HEAD };
  };
})();
