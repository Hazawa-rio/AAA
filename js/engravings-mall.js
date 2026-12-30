/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings-mall.js": "20261230094122" });
// #SH23590 打烊後的商場的刻印（使用者 12/30）：效果與畫面。資料、貼圖在 js/data/engravings.js
//   經典美式披薩（薇薇菈）、不鏽鋼鍋鏟（瑪莉卡）、直行衝鋒的輪子（霍夫曼，效果寫在 hoffman.js 的壓縮加速機）、洋芋片（弗爾斯勒）、手推購物車（蒼幽，畫法給 cangyou.js 用）
(function () {
  const R = window.RPG, E = R.Engravings;
  if (!E) return;
  const K = E.code, FX = E.FX, TAU = Math.PI * 2, dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const enemies = (b) => b.enemies().filter((e) => e.alive && !e.demon);
  const delayDmg = (b, t, f) => { const o = b.hitDelay; b.hitDelay = t; try { f(); } finally { b.hitDelay = o; } };

  // ===================== 薇薇菈：經典美式披薩 =====================
  // 一直是三片的披薩：每場戰鬥前三次菇菇快跑，吃掉一片回血
  function pizza(c, x, y, s, left) {
    c.save(); c.translate(x, y);
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 2 + (i - 1) * 0.55;
      c.globalAlpha = i < left ? 1 : 0.18;
      c.fillStyle = "#f0c050"; c.strokeStyle = "#a86a1a"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s, a0 - 0.26, a0 + 0.26); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#c8302a"; c.beginPath(); c.arc(Math.cos(a0) * s * 0.6, Math.sin(a0) * s * 0.6, s * 0.12, 0, TAU); c.fill();
    }
    c.restore();
  }
  K.slPizza = {
    on: {
      shroomRun(b, u) {
        b.mk = b.mk || {};
        const left = b.mk.pizza ?? E.num("slPizza", "slices", 3);
        if (left <= 0) return;
        b.mk.pizza = left - 1;
        b.emit({ type: "mkPizza", x: u.x, y: u.y, left: left - 1 });
        b.heal(u, Math.max(1, Math.round(E.power(u, "slPizza", "heal"))), `（經典美式披薩・這場還剩 ${left - 1} 片）`);
      },
    },
    draw(c, now, b, u, H) { const left = b.mk?.pizza ?? E.num("slPizza", "slices", 3); if (!u.alive || left <= 0) return; const p = H.pos ? H.pos(u) : u; pizza(c, p.x - 34, p.y + 30, 11, left); },
  };
  FX.mkPizza = { dur: () => 900, draw(c, ev, k) { c.globalAlpha = 1 - k; pizza(c, ev.x, ev.y - 40 - k * 40, 16, ev.left + 1); c.globalAlpha = 1; } };

  // ===================== 瑪莉卡：不鏽鋼鍋鏟 =====================
  // 瑪莉卡的回合開始時，每塊燃燒區域有機率翻起一顆火球，翻滾著落到附近的敵人身上
  function flipFire(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, Math.cos(rot * 1.7));
    const g = c.createRadialGradient(0, 0, 1, 0, 0, s); g.addColorStop(0, "#fff4a0"); g.addColorStop(0.5, "#f8a020"); g.addColorStop(1, "rgba(220,60,20,.2)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill();
    c.fillStyle = "#e85a1a"; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6); c.lineTo(Math.cos(a + 0.3) * s * 1.35, Math.sin(a + 0.3) * s * 1.35); c.lineTo(Math.cos(a + 0.6) * s * 0.6, Math.sin(a + 0.6) * s * 0.6); c.fill(); }
    c.restore();
  }
  K.slSpatula = {
    on: {
      turnStart(b, u, n, d) {
        if (d.unit !== u || !u.alive) return;
        const zs = b.zones.filter((z) => z.type === "fire" && z.owner === u);
        let k = 0;
        for (const z of zs) {
          if (Math.random() >= E.num("slSpatula", "chance", 0.4)) continue;
          const reach = E.num("slSpatula", "reach", 300);
          const t = enemies(b).filter((e) => dist(e.x, e.y, z.x, z.y) <= reach + e.r).sort(() => Math.random() - 0.5)[0];
          if (!t) continue;
          const delay = k * 0.25; k++;
          b.emit({ type: "mkFlipFire", from: { x: z.x, y: z.y }, to: { x: t.x, y: t.y }, delay });
          b.emit({ type: "sfx", sound: "sounds/marika-fire.mp3", rate: 1.3, delay });
          delayDmg(b, delay + 0.6, () => E.hit(b, u, "slSpatula", t));
        }
        if (k) b.say(`不鏽鋼鍋鏟：燃燒區域翻起了 ${k} 顆火球`);
      },
    },
  };
  FX.mkFlipFire = {
    dur: (ev) => 700 + (ev.delay || 0) * 1000,
    draw(c, ev, k) {
      const T = 700 + (ev.delay || 0) * 1000, t = k * T - (ev.delay || 0) * 1000; if (t < 0) return;
      const q = Math.min(1, t / 650), x = ev.from.x + (ev.to.x - ev.from.x) * q, y = ev.from.y + (ev.to.y - ev.from.y) * q - Math.sin(q * Math.PI) * 120;
      if (q < 1) flipFire(c, x, y, 13, q * TAU * 2);
      else { c.globalAlpha = 1 - (t - 650) / 50; flipFire(c, x, y, 22, 0); c.globalAlpha = 1; }
    },
  };

  // ===================== 弗爾斯勒：洋芋片 =====================
  // 普攻時有機率往地上撒餅乾碎（2 回合）；回合開始時站在上面的敵人踩滑，行動點 −1
  const crumbs = (b) => ((b.mk = b.mk || {}).crumbs = b.mk.crumbs || []);
  K.slChips = {
    on: {
      arrow(b, u, n, d) {
        if (d.q || Math.random() >= E.num("slChips", "chance", 0.35)) return;
        const L = d.arrows || [], end = L[Math.floor(L.length / 2)]?.to || { x: u.x, y: u.y }, A = b.cfg.arena, r = E.num("slChips", "r", 34);
        const cs = crumbs(b), N = E.num("slChips", "n", 3);
        for (let i = 0; i < N; i++) {
          const k = (i + 1) / (N + 1), x = u.x + (end.x - u.x) * k + (Math.random() - 0.5) * 50, y = u.y + (end.y - u.y) * k + (Math.random() - 0.5) * 50;
          cs.push({ x: Math.max(r, Math.min(A.w - r, x)), y: Math.max(r, Math.min(A.h - r, y)), r, left: E.num("slChips", "turns", 2), seed: Math.random() * 1000, at: performance.now() + i * 90 });
        }
        b.say("洋芋片：一把餅乾碎撒在地上");
      },
      turnStart(b, u, n, d) {
        const cs = crumbs(b); if (!cs.length) return;
        if (d.unit === u) { for (const c0 of cs) c0.left--; b.mk.crumbs = cs.filter((c0) => c0.left > 0); return; }
        const e = d.unit; if (e.team !== "enemy" || !e.alive || e.demon) return;
        if (cs.some((c0) => dist(c0.x, c0.y, e.x, e.y) <= c0.r + e.r * 0.6) && e.ap > 0) {
          e.ap--; b.emit({ type: "apDrain", unit: e, amount: 1 }); b.emit({ type: "buff", unit: e, text: "踩到餅乾碎", color: "#c8a040" });
          b.say(`${e.name} 踩到餅乾碎滑了一下（行動點 −1）`);
        }
      },
    },
    draw(c, now, b) {
      for (const q of b.mk?.crumbs || []) {
        if (now < q.at) continue;
        c.globalAlpha = q.left <= 1 ? 0.55 : 0.9;
        for (let i = 0; i < 9; i++) { const a = q.seed + i * 2.4, rr = (q.r * 0.85 * ((i * 37) % 10)) / 10; c.fillStyle = i % 3 ? "#f4d060" : "#d8a838"; c.beginPath(); c.ellipse(q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr * 0.6, 4 + (i % 3), 3, a, 0, TAU); c.fill(); }
      }
      c.globalAlpha = 1;
    },
  };

  // ===================== 蒼幽：手推購物車 =====================
  // 蝠鱝夫人坐在購物車上（cangyou.js 畫）、撞到的敵人被擊退；遊行的魚也坐在購物車上
  function cart(c, x, y, a, s = 1, front = false) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const flip = Math.cos(a) < 0 ? -1 : 1; c.scale(flip, 1);
    c.strokeStyle = "#c8ccd4"; c.lineWidth = 3;
    if (!front) { c.fillStyle = "rgba(180,190,200,.25)"; c.beginPath(); c.moveTo(-34, -6); c.lineTo(30, -6); c.lineTo(24, 22); c.lineTo(-28, 22); c.closePath(); c.fill(); }
    c.beginPath(); c.moveTo(-34, -6); c.lineTo(30, -6); c.lineTo(24, 22); c.lineTo(-28, 22); c.closePath(); c.stroke();
    c.lineWidth = 1.2; c.strokeStyle = "rgba(200,204,212,.8)"; for (let i = -24; i <= 20; i += 9) { c.beginPath(); c.moveTo(i, -6); c.lineTo(i * 0.92, 22); c.stroke(); } c.beginPath(); c.moveTo(-31, 8); c.lineTo(27, 8); c.stroke();
    c.lineWidth = 3; c.strokeStyle = "#c8ccd4"; c.beginPath(); c.moveTo(-34, -6); c.lineTo(-44, -18); c.stroke();      // 把手
    c.fillStyle = "#c83a2a"; c.fillRect(-48, -21, 8, 5);
    c.fillStyle = "#3a3a42"; for (const wx of [-22, 18]) { c.beginPath(); c.arc(wx, 28, 5, 0, TAU); c.fill(); }
    c.restore();
  }
  K.slCart = {
    on: {
      // 一般的蝠鱝夫人：撞到的敵人順著衝出去的方向被擊退
      manta(b, u, n, d) { for (const e of d.hits || []) if (e.alive && !e.def.immovable) b.knockback(e, e.x - d.dx * 10, e.y - d.dy * 10, E.num("slCart", "push", 110)); },
      // 靜謐遊行：撞到的敵人被推開
      mantaHit(b, u, n, d) { const e = d.e; if (e?.alive && !e.def.immovable) b.knockback(e, e.x - Math.cos(d.a) * 10, e.y - Math.sin(d.a) * 10, E.num("slCart", "push", 110) * 0.6); },
    },
  };
  E.cartArt = cart;
})();
