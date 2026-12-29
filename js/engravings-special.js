/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings-special.js": "20261229134409" });
// 綁定特定時空的刻印（使用者 12/29）：效果與畫面。資料、貼圖在 js/data/engravings.js
//   極簡水墨畫（彌華姬）＝蒙德里安的理想國・照畫架上指定的圖案畫出來
//   霓虹高手（魅影）＝克亞貝魯巴斯諾（街機的內部世界）
(function () {
  const R = window.RPG, E = R.Engravings;
  if (!E) return;
  const K = E.code, FX = E.FX, dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const delayDmg = (b, t, f) => { const o = b.hitDelay; b.hitDelay = t; try { f(); } finally { b.hitDelay = o; } };
  const enemies = (b) => b.enemies().filter((e) => e.alive && !e.demon);

  // ===================== 彌華姬：極簡水墨畫 =====================
  // 渡冥隱子出現時（E 向冥之河），隱子和彌華姬的周圍隨機擴散四色格子（蒙德里安的紅、黃、藍、黑）
  //   每種顏色＝一種異常（每場戰鬥隨機分配，格子上寫字）；格子出現時、敵人回合開始時站在格子上＝那種異常一層；格子維持 2 回合
  const INK_COL = { r: "#d8302a", y: "#f0c020", b: "#2a4ab8", k: "#1a1a1a" };
  const AILS = {
    poison: { t: "毒", name: "中毒", apply(b, e, w) { w.addPoison?.(e, 1, 0); } },
    slow: { t: "緩", name: "緩速", apply(b, e) { e.state.slowUntil = Math.max(e.state.slowUntil || 0, b.round); e.state.slowMult = 0.5; e.state.slowLabel = "緩速"; b.emit({ type: "buff", unit: e, text: "緩速", color: "#3a6ab8" }); } },
    weak: { t: "弱", name: "虛弱", apply(b, e) { b.weaken(e, 0.75, 1); } },
    defDown: { t: "破", name: "破防", apply(b, e) { e.state.defDownUntil = Math.max(e.state.defDownUntil || 0, b.round + 1); e.state.defDownMult = 0.6; b.emit({ type: "buff", unit: e, text: "破防", color: "#8a5a2a" }); } },
    flaw: { t: "綻", name: "破綻", apply(b, e) { e.state.flawUntil = Math.max(e.state.flawUntil || 0, b.round + 1); e.state.flawMult = 1.2; e.state.flawLabel = "破綻"; b.emit({ type: "buff", unit: e, text: "破綻", color: "#c8302a" }); } },
  };
  function inkMap(b) {
    b.mk = b.mk || {};
    if (!b.mk.inkMap) { const keys = Object.keys(AILS).sort(() => Math.random() - 0.5); b.mk.inkMap = { r: keys[0], y: keys[1], b: keys[2], k: keys[3] }; }
    return b.mk.inkMap;
  }
  function inkApply(b, u, c, e, why) {
    const a = AILS[inkMap(b)[c.c]]; if (!a || !e.alive) return;
    a.apply(b, e, c);
    if (why) b.say(`${e.name} 踩在${{ r: "紅", y: "黃", b: "藍", k: "黑" }[c.c]}色的格子上：${a.name} 一層`);
  }
  K.igInkMondrian = {
    on: {
      advisor(b, u, n, d) {
        b.mk = b.mk || {}; const M = inkMap(b), cs = (b.mk.ink = []), sz = E.num("igInkMondrian", "cell", 64), N = E.num("igInkMondrian", "cells", 8);
        const A = b.cfg.arena, centers = [{ x: d.x, y: d.y }, { x: u.x, y: u.y }];
        for (let i = 0, tries = 0; i < N && tries < 80; tries++) {
          const o = centers[i % 2], a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 150;
          const x = Math.round((o.x + Math.cos(a) * r) / sz) * sz, y = Math.round((o.y + Math.sin(a) * r) / sz) * sz;
          if (x < sz / 2 || y < sz / 2 || x > A.w - sz / 2 || y > A.h - sz / 2 || cs.some((q) => q.x === x && q.y === y)) continue;
          cs.push({ x, y, s: sz, c: ["r", "y", "b", "k"][i % 4], left: E.num("igInkMondrian", "turns", 2), at: performance.now() + (d.delay || 0) * 1000 + i * 70, addPoison: d.addPoison });
          i++;
        }
        b.say(`極簡水墨畫：四色格子在地上散開（紅＝${AILS[M.r].name}、黃＝${AILS[M.y].name}、藍＝${AILS[M.b].name}、黑＝${AILS[M.k].name}）`);
        for (const c of cs) for (const e of enemies(b)) if (Math.abs(e.x - c.x) <= c.s / 2 && Math.abs(e.y - c.y) <= c.s / 2) inkApply(b, u, c, e, false);
      },
      turnStart(b, u, n, { unit }) {
        const cs = b.mk?.ink; if (!cs?.length) return;
        if (unit === u) { for (const c of cs) c.left--; b.mk.ink = cs.filter((c) => c.left > 0); return; }
        if (unit.team !== "enemy" || !unit.alive || unit.demon) return;
        const c = cs.find((q) => Math.abs(unit.x - q.x) <= q.s / 2 + unit.r * 0.3 && Math.abs(unit.y - q.y) <= q.s / 2 + unit.r * 0.3);
        if (c) inkApply(b, u, c, unit, true);
      },
    },
    // 畫法：水墨的筆觸——平塗的色格，外面一圈粗粗的墨線（邊緣不整齊），格子中間寫異常的字
    draw(c, now, b) {
      const cs = b.mk?.ink; if (!cs?.length) return; const M = inkMap(b);
      for (const q of cs) {
        const k = Math.min(1, Math.max(0, (now - q.at) / 260)); if (k <= 0) continue;
        const s = q.s * (0.6 + 0.4 * k), x = q.x - s / 2, y = q.y - s / 2;
        c.save(); c.globalAlpha = 0.78 * k;
        c.fillStyle = INK_COL[q.c]; c.fillRect(x, y, s, s);
        c.globalAlpha = 0.9 * k; c.strokeStyle = "#141414"; c.lineCap = "round";
        for (let i = 0; i < 4; i++) { const w = 5 + (((q.x + q.y + i * 7) % 5)); c.lineWidth = w; c.beginPath(); const p = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]][i], p2 = [[x + s, y], [x + s, y + s], [x, y + s], [x, y]][i]; c.moveTo(p[0] - 3, p[1] - 2); c.lineTo(p2[0] + 2, p2[1] + 3); c.stroke(); }
        c.globalAlpha = k; c.fillStyle = q.c === "y" ? "#1a1a1a" : "#fff8e8"; c.font = "900 18px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(AILS[M[q.c]].t, q.x, q.y);
        c.restore();
      }
    },
  };

  // ===================== 魅影：霓虹高手 =====================
  // 預告信命中的敵人頭上出現一顆像素炸彈（場上最多一顆），跟著牠走；輪到牠行動時掉到地上爆炸——牠和周圍的敵人都可能閃掉
  function pixelBomb(c, x, y, s, t, blink) {
    const P = s / 8, glow = 0.5 + 0.5 * Math.sin(t / 120);
    const map = ["..kkkk..", ".kbbbbk.", "kbbwbbbk", "kbbbbbbk", "kbbbbbbk", "kbbbbbbk", ".kbbbbk.", "..kkkk.."];
    c.save(); c.translate(x - s / 2, y - s / 2);
    c.shadowColor = "#ff3ad8"; c.shadowBlur = 10 + glow * 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const ch = map[j][i]; if (ch === ".") continue; c.fillStyle = ch === "k" ? "#ff3ad8" : ch === "w" ? "#ffffff" : blink ? "#ff5050" : "#2a1a4a"; c.fillRect(i * P, j * P, P + 0.5, P + 0.5); }
    c.shadowBlur = 0; c.fillStyle = "#3aefff"; c.fillRect(s / 2 - P / 2, -P * 2, P, P * 2); c.fillStyle = Math.floor(t / 100) % 2 ? "#fff04a" : "#ff8a2a"; c.fillRect(s / 2 - P, -P * 3, P * 2, P);      // 引信、火花
    c.restore();
  }
  FX.mkPixelBoom = { dur: () => 750, draw(c, ev, k, t) {
    const P = 10, n = Math.floor(ev.r / P);
    c.save(); c.globalAlpha = 1 - k;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j); if (d > n * (0.3 + k * 0.7) || d < n * k * 0.6) continue; c.fillStyle = ["#ff3ad8", "#3aefff", "#fff04a", "#ff8a2a"][(i * 3 + j * 5 + Math.floor(k * 8)) & 3]; c.fillRect(ev.x + i * P - P / 2, ev.y + j * P - P / 2, P - 1, P - 1); }
    c.fillStyle = "#fff"; c.font = "900 22px monospace"; c.textAlign = "center"; c.fillText("BOOM!", ev.x, ev.y - ev.r * 0.5 - k * 16);
    c.restore(); } };
  FX.mkPixelDrop = { dur: () => 300, draw(c, ev, k, t) { pixelBomb(c, ev.x, ev.y - 46 + k * 46, 22, t, true); } };
  K.igNeonAce = {
    on: {
      notice(b, u, n, { target, fly }) {
        b.mk = b.mk || {};
        if (b.mk.bomb?.target?.alive) return;      // 最多一顆
        b.mk.bomb = { target, at: performance.now() + (fly || 0) * 1000 };
        b.emit({ type: "buff", unit: target, text: "像素炸彈", color: "#ff3ad8", delay: fly });
      },
      turnStart(b, u, n, { unit }) {
        const B0 = b.mk?.bomb; if (!B0 || unit !== B0.target) return;
        b.mk.bomb = null;
        if (!unit.alive) return;
        const r = E.num("igNeonAce", "radius", 110), x = unit.x, y = unit.y;
        b.emit({ type: "mkPixelDrop", x, y });
        b.emit({ type: "mkPixelBoom", x, y, r, delay: 0.3 });
        b.emit({ type: "sfx", sound: "sounds/slime-slam.mp3", delay: 0.3, rate: 1.4 });
        b.say(`像素炸彈從 ${unit.name} 頭上掉下來，爆炸了！`);
        const list = enemies(b).filter((e) => dist(e.x, e.y, x, y) <= r + e.r);
        delayDmg(b, 0.35, () => {
          for (const e of list) {
            const ch = e.def?.dodge ? E.num("igNeonAce", "dodgeSmart", 0.45) : E.num("igNeonAce", "dodge", 0.2);
            if (Math.random() < ch) { b.emit({ type: "miss", x: e.x, y: e.y, text: "閃開了" }); b.say(`${e.name} 閃開了像素炸彈`); continue; }
            E.hit(b, u, "igNeonAce", e);
          }
        });
      },
    },
    draw(c, now, b) { const B0 = b.mk?.bomb; if (!B0?.target?.alive || now < B0.at) return; const e = B0.target; pixelBomb(c, e.x, e.y - e.r - 34 + Math.sin(now / 200) * 3, 22, now, false); },
  };
})();
